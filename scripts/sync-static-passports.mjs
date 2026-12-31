import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_HTML = path.join(ROOT, "docs", "index.html");
const STANDALONE_HTML =
  process.env.GARDEN_BOOK_ARTIFACT ||
  "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/860ce5f9-0357-4543-91e4-855cdb4a071e/Garden-Book.html";
const BUILD_DIR = path.join(os.tmpdir(), "gb-passports-build");

const SEED_CATEGORY_MAP = {
  apple: "fruit_trees",
  cherry: "fruit_trees",
  pear: "fruit_trees",
  raspberry: "berry_bushes",
  currant: "berry_bushes",
  strawberry: "berries",
  grape: "vines",
  tomato: "vegetables",
  cucumber: "vegetables",
  rose: "ornamentals",
  hydrangea: "ornamentals",
  "pepper-sweet": "vegetables",
  "pepper-hot": "vegetables",
  eggplant: "vegetables",
  onion: "vegetables",
  garlic: "vegetables",
  parsley: "vegetables",
  dill: "vegetables",
  "lettuce-arugula": "vegetables",
  "herbs-greens": "vegetables",
  "duke-cherry": "fruit_trees",
  "sweet-cherry": "fruit_trees",
  plum: "fruit_trees",
  "cherry-plum": "fruit_trees",
  apricot: "fruit_trees",
  peach: "fruit_trees",
  mulberry: "fruit_trees",
  "red-currant": "berry_bushes",
  gooseberry: "berry_bushes",
  honeysuckle: "berry_bushes",
  "sea-buckthorn": "berry_bushes",
  blueberry: "berry_bushes",
  blackberry: "berry_bushes",
  "zucchini-pumpkin": "vegetables",
  carrot: "vegetables",
  beet: "vegetables",
  potato: "vegetables",
  peony: "ornamentals",
  "thuja-conifers": "ornamentals",
};

function checkInlineScripts(filePath) {
  const html = fs.readFileSync(filePath, "utf8");
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  if (!scripts.length) {
    throw new Error(`No <script> blocks found in ${filePath}`);
  }
  scripts.forEach((m, idx) => {
    const tmpFile = path.join(os.tmpdir(), `gb-check-${path.basename(filePath)}-${idx}.js`);
    fs.writeFileSync(tmpFile, m[1], "utf8");
    try {
      execFileSync(process.execPath, ["--check", tmpFile], { stdio: "pipe" });
    } catch (err) {
      throw new Error(`JS syntax check failed for ${filePath} script #${idx}: ${err.stderr?.toString() || err.message}`);
    } finally {
      fs.rmSync(tmpFile, { force: true });
    }
  });
}

function optimizeStandalonePhotos(photosMap, maxJsonBytes = 9.4 * 1024 * 1024) {
  const tmpJsonIn = path.join(os.tmpdir(), "gb-standalone-photos-in.json");
  const tmpJsonOut = path.join(os.tmpdir(), "gb-standalone-photos-out.json");
  fs.writeFileSync(tmpJsonIn, JSON.stringify(photosMap), "utf8");
  const py = `
import base64, io, json
from PIL import Image, ImageSequence

with open(${JSON.stringify(tmpJsonIn)}, "r", encoding="utf-8") as f:
    photos = json.load(f)

max_bytes = ${Math.floor(maxJsonBytes)}
reencoded_covers = 0
reencoded_months = 0
reencoded_shelters = 0
reencoded_gifs = 0

def encode_jpg(raw_bytes, size, quality):
    im = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    if im.size[0] > size[0] or im.size[1] > size[1]:
        im = im.resize(size, Image.Resampling.LANCZOS)
    out = io.BytesIO()
    im.save(out, format="JPEG", quality=quality, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(out.getvalue()).decode("ascii")

for k, uri in list(photos.items()):
    if not isinstance(uri, str) or not uri.startswith("data:image/"):
        continue
    header, b64 = uri.split(",", 1)
    if k.startswith("gif_"):
        raw = base64.b64decode(b64)
        im = Image.open(io.BytesIO(raw))
        all_frames = [fr.convert("RGB") for fr in ImageSequence.Iterator(im)]
        step = max(1, len(all_frames) // 8)
        frames = [fr.resize((240, 180), Image.Resampling.LANCZOS) for fr in all_frames[::step]][:8]
        if not frames:
            continue
        pal_frames = [fr.quantize(colors=64, method=Image.Quantize.MEDIANCUT) for fr in frames]
        dur = max(160, int(im.info.get("duration", 150)) * step)
        out = io.BytesIO()
        pal_frames[0].save(out, format="GIF", save_all=True, append_images=pal_frames[1:], loop=0, duration=dur, optimize=True, disposal=2)
        new_uri = "data:image/gif;base64," + base64.b64encode(out.getvalue()).decode("ascii")
        if len(new_uri) < len(uri):
            photos[k] = new_uri
            reencoded_gifs += 1
    elif header.startswith("data:image/jpeg"):
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (320, 240), 52)
            reencoded_shelters += 1
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (380, 285), 58)
            reencoded_months += 1
        elif len(uri) > 42 * 1024:
            new_uri = encode_jpg(raw, (440, 330), 68)
            if len(new_uri) < len(uri):
                photos[k] = new_uri
                reencoded_covers += 1

def cur_size():
    return len(json.dumps(photos, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))

pass_num = 1
if cur_size() > max_bytes:
    pass_num = 2
    for k, uri in list(photos.items()):
        if not isinstance(uri, str) or not uri.startswith("data:image/jpeg"):
            continue
        _, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (280, 210), 46)
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (340, 255), 50)

if cur_size() > max_bytes:
    pass_num = 3
    for k, uri in list(photos.items()):
        if not isinstance(uri, str) or not uri.startswith("data:image/jpeg"):
            continue
        _, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (240, 180), 40)
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (300, 225), 44)
        else:
            photos[k] = encode_jpg(raw, (380, 285), 58)

if cur_size() > max_bytes:
    pass_num = 4
    for k, uri in list(photos.items()):
        if not isinstance(uri, str) or not uri.startswith("data:image/jpeg"):
            continue
        _, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (220, 165), 36)
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (260, 195), 40)
        else:
            photos[k] = encode_jpg(raw, (340, 255), 52)

if cur_size() > max_bytes:
    pass_num = 5
    for k, uri in list(photos.items()):
        if not isinstance(uri, str) or not uri.startswith("data:image/jpeg"):
            continue
        _, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (192, 144), 32)
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (224, 168), 36)
        else:
            photos[k] = encode_jpg(raw, (300, 225), 48)

if cur_size() > max_bytes:
    pass_num = 6
    for k, uri in list(photos.items()):
        if not isinstance(uri, str) or not uri.startswith("data:image/jpeg"):
            continue
        _, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        if "_shelter_m" in k:
            photos[k] = encode_jpg(raw, (160, 120), 28)
        elif "_m" in k:
            photos[k] = encode_jpg(raw, (192, 144), 32)
        else:
            photos[k] = encode_jpg(raw, (260, 195), 44)

serialized = json.dumps(photos, ensure_ascii=False, separators=(",", ":"))
with open(${JSON.stringify(tmpJsonOut)}, "w", encoding="utf-8") as f:
    f.write(serialized)
print(f"standalone_opt(pass={pass_num}): covers={reencoded_covers}, months={reencoded_months}, shelters={reencoded_shelters}, gifs={reencoded_gifs}, json={(len(serialized.encode('utf-8'))/1024/1024):.2f}MB")
`;
  try {
    const out = execFileSync("python3", ["-c", py], { encoding: "utf8" }).trim();
    const optimized = JSON.parse(fs.readFileSync(tmpJsonOut, "utf8"));
    return { optimized, log: out };
  } finally {
    fs.rmSync(tmpJsonIn, { force: true });
    fs.rmSync(tmpJsonOut, { force: true });
  }
}

try {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
  execFileSync(
    "npx",
    [
      "tsc",
      "--outDir",
      BUILD_DIR,
      "--module",
      "commonjs",
      "--target",
      "es2022",
      "--esModuleInterop",
      "--skipLibCheck",
      "src/lib/crop-standard.ts",
      "src/lib/pruning-diagrams.ts",
      "src/lib/regional-season.ts",
      "src/lib/compost-organics.ts",
      "src/lib/garden-groups.ts",
      "src/lib/garden-tools.ts",
      "src/lib/passports/index.ts",
    ],
    { cwd: ROOT, stdio: "inherit" },
  );

  const { evaluateCropCompleteness } = require(path.join(BUILD_DIR, "crop-standard.js"));
  const { PRUNING_DIAGRAMS } = require(path.join(BUILD_DIR, "pruning-diagrams.js"));
  const { CROP_REGION_NUANCES } = require(path.join(BUILD_DIR, "regional-season.js"));
  const { COMPOST_ORGANICS_DATA } = require(path.join(BUILD_DIR, "compost-organics.js"));
  const { GARDEN_GROUPS_GUIDE, BEGINNER_ORCHARD_RULES, GARDEN_GROUPS_DATA } = require(path.join(BUILD_DIR, "garden-groups.js"));
  const { GARDEN_TOOLS_DATA } = require(path.join(BUILD_DIR, "garden-tools.js"));
  const { SEED_CROP_PASSPORTS } = require(path.join(BUILD_DIR, "passports", "index.js"));

  const ARCHETYPES = ["central", "south", "ural", "siberia", "northwest"];
  let failed = false;
  let variantCount = 0;
  let nuanceCount = 0;
  console.log("=== Crop Passport Completeness Check ===");
  for (const [slug, category] of Object.entries(SEED_CATEGORY_MAP)) {
    const passport = SEED_CROP_PASSPORTS[slug];
    if (!passport) {
      console.error(`FAIL ${slug}: missing passport`);
      failed = true;
      continue;
    }
    const res = evaluateCropCompleteness(category, passport);
    const missing = res.items.filter((i) => i.required && !i.filled).map((i) => `${i.number}.${i.id} (${i.detail})`);
    const variants = passport.trainingAndPruning?.trainingVariants || [];
    const badKeys = [];
    for (const v of variants) {
      variantCount += 1;
      if (!v.diagramKey || !PRUNING_DIAGRAMS[v.diagramKey]) {
        badKeys.push(`${v.id || v.name}:${v.diagramKey || "empty"}`);
      }
    }
    const badRegions = [];
    for (const arch of ARCHETYPES) {
      const n = CROP_REGION_NUANCES[slug]?.[arch];
      if (!n || !n.fitSummary || !n.pruningRegional || !n.hotspotsRegional || !n.winteringRegional) {
        badRegions.push(arch);
        continue;
      }
      if (category === "vegetables") {
        const gh = n.greenhouseRegional;
        if (!gh || !gh.ogTiming || !gh.ghTiming || !gh.ghPriority) {
          badRegions.push(`${arch}:gh`);
          continue;
        }
      }
      nuanceCount += 1;
    }
    if (badKeys.length || badRegions.length) {
      failed = true;
    }
    const ok = res.percent === 100 && badKeys.length === 0 && badRegions.length === 0;
    console.log(
      `${ok ? "PASS" : "FAIL"} ${slug.padEnd(15)} [${category.padEnd(12)}] ${res.completed}/${res.total} (${res.percent}%) variants=${variants.length} regions=${5 - badRegions.length}/5${missing.length ? " missing: " + missing.join(", ") : ""}${badKeys.length ? " badDiagramKeys: " + badKeys.join(", ") : ""}${badRegions.length ? " badRegions: " + badRegions.join(", ") : ""}`,
    );
    if (res.percent < 100) {
      failed = true;
    }
  }
  const diagramKeys = Object.keys(PRUNING_DIAGRAMS);
  const expectedNuances = Object.keys(SEED_CATEGORY_MAP).length * ARCHETYPES.length;
  console.log(`=== Pruning Diagrams: ${diagramKeys.length} defined, ${variantCount} referenced ===`);
  console.log(`=== Regional Nuances: ${nuanceCount}/${expectedNuances} validated ===`);
  const ggCount = GARDEN_GROUPS_GUIDE?.length || 0;
  const brCount = BEGINNER_ORCHARD_RULES?.length || 0;
  console.log(`=== Garden Groups: groups=${ggCount}, rules=${brCount} ===`);
  if (ggCount !== 7 || brCount < 6) {
    failed = true;
  }

  const manureCount = COMPOST_ORGANICS_DATA?.animalManures?.length || 0;
  const plantCount = COMPOST_ORGANICS_DATA?.plantDiyFertilizers?.length || 0;
  const incompatCount = COMPOST_ORGANICS_DATA?.incompatibilities?.length || 0;
  const compostRegionsOk = ARCHETYPES.every((a) => {
    const rc = COMPOST_ORGANICS_DATA?.compostGuide?.regionalCare?.[a];
    return rc && rc.seasons?.winter && rc.seasons?.spring && rc.seasons?.summer && rc.seasons?.autumn;
  });
  const svgOk = Boolean(COMPOST_ORGANICS_DATA?.svgMarkup?.bin && COMPOST_ORGANICS_DATA?.svgMarkup?.pit);
  console.log(
    `=== Compost & Organics: manures=${manureCount}, plantDIY=${plantCount}, incompat=${incompatCount}, regions=${compostRegionsOk ? "5/5" : "FAIL"}, svg=${svgOk ? "OK" : "FAIL"} ===`,
  );
  if (manureCount !== 6 || plantCount < 4 || incompatCount < 6 || !compostRegionsOk || !svgOk) {
    failed = true;
  }

  const calcCount = GARDEN_TOOLS_DATA?.calcItems?.length || 0;
  const compatCount = GARDEN_TOOLS_DATA?.compatRules?.length || 0;
  const pollCount = GARDEN_TOOLS_DATA?.pollination?.length || 0;
  const rotCount = GARDEN_TOOLS_DATA?.rotation?.length || 0;
  const diagChipCount = GARDEN_TOOLS_DATA?.diagnosticChips?.length || 0;
  console.log(
    `=== Garden Tools: calc=${calcCount}, compatRules=${compatCount}, pollination=${pollCount}, rotation=${rotCount}, diagChips=${diagChipCount} ===`,
  );
  if (calcCount < 16 || compatCount < 11 || pollCount < 15 || rotCount < 15 || diagChipCount < 8) {
    failed = true;
  }

  // Permanent Cross-Crop Media & Planting Archetype Guard
  const docsHtml = fs.readFileSync(DOCS_HTML, "utf8");
  const archetypeFiles = ["planting_pit.jpg", "planting_bush.jpg", "planting_bed.jpg"];
  const docsPhotosJsonMatch = docsHtml.match(/const PHOTOS = (\{[\s\S]*?\});/);
  const docsPhotosMap = docsPhotosJsonMatch ? JSON.parse(docsPhotosJsonMatch[1]) : {};
  for (const fn of archetypeFiles) {
    const key = fn.replace(/\.jpg$/, "");
    const pPub = path.join(ROOT, "public", "images", "real", fn);
    const pDoc = path.join(ROOT, "docs", "images", "real", fn);
    if (!fs.existsSync(pPub) || !fs.existsSync(pDoc)) {
      throw new Error(`Media Guard FAIL: missing planting archetype file ${fn} in public/ or docs/`);
    }
    if (!fs.readFileSync(pPub).equals(fs.readFileSync(pDoc))) {
      throw new Error(`Media Guard FAIL: planting archetype ${fn} differs between public/ and docs/`);
    }
    if (docsPhotosMap[key] !== `./images/real/${fn}`) {
      throw new Error(`Media Guard FAIL: docs/index.html PHOTOS.${key} missing or wrong`);
    }
  }

  const OWN_GIF_OWNER = {
    gif_apple: "apple",
    gif_pruning: "apple",
    gif_berry: "strawberry",
    gif_grape: "grape",
  };
  const initStart = docsHtml.indexOf("const INIT_CROPS =");
  const initEnd = docsHtml.indexOf("/* PASSPORTS_START */");
  if (initStart === -1 || initEnd === -1 || initEnd <= initStart) {
    throw new Error("Media Guard FAIL: could not locate INIT_CROPS block in docs/index.html");
  }
  const initChunk = docsHtml.slice(initStart, initEnd);
  const cropExtraMatches = [
    ...initChunk.matchAll(/(?:"slug"|slug)\s*:\s*"([^"]+)"[\s\S]*?(?:"extraPhotos"|extraPhotos)\s*:\s*(\[[^\]]*\])/g),
  ];
  if (cropExtraMatches.length !== Object.keys(SEED_CATEGORY_MAP).length) {
    throw new Error(
      `Media Guard FAIL: parsed ${cropExtraMatches.length} INIT_CROPS extraPhotos entries, expected ${Object.keys(SEED_CATEGORY_MAP).length}`,
    );
  }
  for (const m of cropExtraMatches) {
    const slug = m[1];
    const extras = JSON.parse(m[2]);
    for (const k of extras) {
      const okGif = OWN_GIF_OWNER[k] === slug;
      const okOwn = k.startsWith(`${slug}_`);
      if (!okGif && !okOwn) {
        throw new Error(`Media Guard FAIL: docs/index.html INIT_CROPS crop "${slug}" references forbidden/foreign extraPhotos key "${k}"`);
      }
    }
  }
  if (/addCrop[\s\S]{0,1800}extraPhotos\s*:\s*\[[^\]]+/.test(docsHtml) || /extraPhotos:\["planting_pit"/.test(docsHtml)) {
    throw new Error("Media Guard FAIL: addCrop or docs/index.html assigns legacy planting_pit/spring_blossom to extraPhotos");
  }

  // Check Next.js seed-data.ts media arrays & db.ts positive seeding (excluding syncSeedMedia DELETE lists)
  const forbiddenRealUrls = [
    "/images/real/planting_pit.jpg",
    "/images/real/spring_blossom.jpg",
    "/images/real/winter_shelter.jpg",
    "/images/real/berry_bloom.jpg",
    "/images/real/vine_shoots.jpg",
  ];
  const gifUrlOwner = {
    "/images/crops/apple-cycle.gif": "apple",
    "/images/crops/pruning-real.gif": "apple",
    "/images/crops/berry-cycle.gif": "strawberry",
    "/images/crops/grape-pruning.gif": "grape",
  };
  const seedDataSrc = fs.readFileSync(path.join(ROOT, "src", "lib", "seed-data.ts"), "utf8");
  for (const bad of forbiddenRealUrls) {
    if (seedDataSrc.includes(bad)) {
      throw new Error(`Media Guard FAIL: seed-data.ts references forbidden cross-crop stock image ${bad}`);
    }
  }
  for (const block of seedDataSrc.split(/\n  \{\n\s+slug:\s*"/).slice(1)) {
    const slugMatch = block.match(/^([^"]+)"/);
    if (!slugMatch) continue;
    const slug = slugMatch[1];
    const mediaMatch = block.match(/media:\s*\[([\s\S]*?)\]/);
    if (!mediaMatch) continue;
    for (const urlM of mediaMatch[1].matchAll(/url:\s*"([^"]+)"/g)) {
      const u = urlM[1];
      if (gifUrlOwner[u] && gifUrlOwner[u] !== slug) {
        throw new Error(`Media Guard FAIL: seed-data.ts assigns ${u} to "${slug}" (owner is "${gifUrlOwner[u]}")`);
      }
      if (u.startsWith("/images/crops/") && u.endsWith(".jpg") && u !== `/images/crops/${slug}.jpg`) {
        throw new Error(`Media Guard FAIL: seed-data.ts assigns foreign cover ${u} to "${slug}"`);
      }
    }
  }

  const dbSrc = fs.readFileSync(path.join(ROOT, "src", "lib", "db.ts"), "utf8");
  const getSeedFnMatch = dbSrc.match(/function getSeedExtraMediaForCrop[\s\S]*?\n\}/);
  if (!getSeedFnMatch) {
    throw new Error("Media Guard FAIL: missing getSeedExtraMediaForCrop in src/lib/db.ts");
  }
  for (const bad of forbiddenRealUrls) {
    if (getSeedFnMatch[0].includes(bad)) {
      throw new Error(`Media Guard FAIL: getSeedExtraMediaForCrop references forbidden stock image ${bad}`);
    }
  }
  if (/const extraRealMedia/.test(dbSrc)) {
    throw new Error("Media Guard FAIL: legacy extraRealMedia array still present in src/lib/db.ts");
  }
  console.log(
    `=== Media Cross-Crop Guard: ${cropExtraMatches.length}/${Object.keys(SEED_CATEGORY_MAP).length} crops clean (0 cross-crop refs), ${archetypeFiles.length}/${archetypeFiles.length} planting archetypes OK ===`,
  );

  if (failed || nuanceCount !== expectedNuances) {
    process.exitCode = 1;
    throw new Error(`Validation failed: passport completeness, pruning diagrams, ${expectedNuances} regional nuances, garden groups, compost/organics, or garden tools incomplete.`);
  }

  // Inject into docs/index.html
  const startMarker = "/* PASSPORTS_START */";
  const endMarker = "/* PASSPORTS_END */";
  const sIdx = docsHtml.indexOf(startMarker);
  const eIdx = docsHtml.indexOf(endMarker);
  if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) {
    throw new Error("Could not find PASSPORTS_START / PASSPORTS_END markers in docs/index.html");
  }
  const safeJson = JSON.stringify(SEED_CROP_PASSPORTS).replace(/<\//g, "<\\/");
  let updatedDocs =
    docsHtml.slice(0, sIdx) +
    `${startMarker}\n    const PASSPORTS = ${safeJson};\n    ${endMarker}` +
    docsHtml.slice(eIdx + endMarker.length);

  const dStartMarker = "/* PRUNING_DIAGRAMS_START */";
  const dEndMarker = "/* PRUNING_DIAGRAMS_END */";
  const dsIdx = updatedDocs.indexOf(dStartMarker);
  const deIdx = updatedDocs.indexOf(dEndMarker);
  if (dsIdx === -1 || deIdx === -1 || deIdx <= dsIdx) {
    throw new Error("Could not find PRUNING_DIAGRAMS_START / PRUNING_DIAGRAMS_END markers in docs/index.html");
  }
  const safeDiagJson = JSON.stringify(PRUNING_DIAGRAMS).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, dsIdx) +
    `${dStartMarker}\n    const PRUNING_DIAGRAMS = ${safeDiagJson};\n    ${dEndMarker}` +
    updatedDocs.slice(deIdx + dEndMarker.length);

  const rStartMarker = "/* REGIONAL_NUANCES_START */";
  const rEndMarker = "/* REGIONAL_NUANCES_END */";
  const rsIdx = updatedDocs.indexOf(rStartMarker);
  const reIdx = updatedDocs.indexOf(rEndMarker);
  if (rsIdx === -1 || reIdx === -1 || reIdx <= rsIdx) {
    throw new Error("Could not find REGIONAL_NUANCES_START / REGIONAL_NUANCES_END markers in docs/index.html");
  }
  const safeRegJson = JSON.stringify(CROP_REGION_NUANCES).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, rsIdx) +
    `${rStartMarker}\n    const CROP_REGION_NUANCES = ${safeRegJson};\n    ${rEndMarker}` +
    updatedDocs.slice(reIdx + rEndMarker.length);

  const cStartMarker = "/* COMPOST_ORGANICS_START */";
  const cEndMarker = "/* COMPOST_ORGANICS_END */";
  const csIdx = updatedDocs.indexOf(cStartMarker);
  const ceIdx = updatedDocs.indexOf(cEndMarker);
  if (csIdx === -1 || ceIdx === -1 || ceIdx <= csIdx) {
    throw new Error("Could not find COMPOST_ORGANICS_START / COMPOST_ORGANICS_END markers in docs/index.html");
  }
  const safeCompostJson = JSON.stringify(COMPOST_ORGANICS_DATA).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, csIdx) +
    `${cStartMarker}\n    const COMPOST_ORGANICS_DATA = ${safeCompostJson};\n    ${cEndMarker}` +
    updatedDocs.slice(ceIdx + cEndMarker.length);

  const gStartMarker = "/* GARDEN_GROUPS_START */";
  const gEndMarker = "/* GARDEN_GROUPS_END */";
  const gsIdx = updatedDocs.indexOf(gStartMarker);
  const geIdx = updatedDocs.indexOf(gEndMarker);
  if (gsIdx === -1 || geIdx === -1 || geIdx <= gsIdx) {
    throw new Error("Could not find GARDEN_GROUPS_START / GARDEN_GROUPS_END markers in docs/index.html");
  }
  const safeGroupsJson = JSON.stringify(GARDEN_GROUPS_DATA).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, gsIdx) +
    `${gStartMarker}\n    const GARDEN_GROUPS_DATA = ${safeGroupsJson};\n    ${gEndMarker}` +
    updatedDocs.slice(geIdx + gEndMarker.length);

  const tStartMarker = "/* GARDEN_TOOLS_START */";
  const tEndMarker = "/* GARDEN_TOOLS_END */";
  const tsIdx = updatedDocs.indexOf(tStartMarker);
  const teIdx = updatedDocs.indexOf(tEndMarker);
  if (tsIdx === -1 || teIdx === -1 || teIdx <= tsIdx) {
    throw new Error("Could not find GARDEN_TOOLS_START / GARDEN_TOOLS_END markers in docs/index.html");
  }
  const safeToolsJson = JSON.stringify(GARDEN_TOOLS_DATA).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, tsIdx) +
    `${tStartMarker}\n    const GARDEN_TOOLS_DATA = ${safeToolsJson};\n    ${tEndMarker}` +
    updatedDocs.slice(teIdx + tEndMarker.length);

  // Scan monthly & shelter photos and generate src/lib/photo-manifest.ts
  const monthManifest = {};
  const shelterManifest = {};
  let totalMonths = 0;
  let fullMonthsCrops = 0;
  let totalShelters = 0;
  let fullSheltersCrops = 0;
  const shelterOrder = [11, 12, 1, 2, 3];
  for (const slug of Object.keys(SEED_CATEGORY_MAP)) {
    const availM = [];
    for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, "0");
      const dPath = path.join(ROOT, "docs", "images", "months", `${slug}_m${mm}.jpg`);
      const pPath = path.join(ROOT, "public", "images", "months", `${slug}_m${mm}.jpg`);
      if (fs.existsSync(dPath) && fs.existsSync(pPath)) {
        availM.push(m);
      } else if (fs.existsSync(dPath) !== fs.existsSync(pPath)) {
        throw new Error(`Mismatch between public/ and docs/ for ${slug}_m${mm}.jpg`);
      }
    }
    if (availM.length) monthManifest[slug] = availM;
    totalMonths += availM.length;
    if (availM.length === 12) fullMonthsCrops += 1;

    const availSh = [];
    for (const m of shelterOrder) {
      const mm = String(m).padStart(2, "0");
      const dPath = path.join(ROOT, "docs", "images", "shelters", `${slug}_shelter_m${mm}.jpg`);
      const pPath = path.join(ROOT, "public", "images", "shelters", `${slug}_shelter_m${mm}.jpg`);
      if (fs.existsSync(dPath) && fs.existsSync(pPath)) {
        availSh.push(m);
      } else if (fs.existsSync(dPath) !== fs.existsSync(pPath)) {
        throw new Error(`Mismatch between public/ and docs/ for ${slug}_shelter_m${mm}.jpg`);
      }
    }
    if (availSh.length) shelterManifest[slug] = availSh;
    totalShelters += availSh.length;
    if (availSh.length === 5) fullSheltersCrops += 1;
  }
  const photoManifestData = { months: monthManifest, shelters: shelterManifest };
  const manifestTsPath = path.join(ROOT, "src", "lib", "photo-manifest.ts");
  fs.writeFileSync(
    manifestTsPath,
    `// Auto-generated by scripts/sync-static-passports.mjs — do not edit by hand\n` +
      `export const AVAILABLE_MONTH_PHOTOS: Record<string, number[]> = ${JSON.stringify(monthManifest, null, 2)};\n\n` +
      `export const AVAILABLE_SHELTER_MONTHS: Record<string, number[]> = ${JSON.stringify(shelterManifest, null, 2)};\n`,
    "utf8",
  );
  console.log(
    `=== Monthly & Shelter Photos: ${totalMonths}/${Object.keys(SEED_CATEGORY_MAP).length * 12} months (${fullMonthsCrops}/${Object.keys(SEED_CATEGORY_MAP).length} full), ${totalShelters}/${Object.keys(SEED_CATEGORY_MAP).length * 5} shelters (${fullSheltersCrops}/${Object.keys(SEED_CATEGORY_MAP).length} full) ===`,
  );

  const pmStartMarker = "/* PHOTO_MANIFEST_START */";
  const pmEndMarker = "/* PHOTO_MANIFEST_END */";
  const pmsIdx = updatedDocs.indexOf(pmStartMarker);
  const pmeIdx = updatedDocs.indexOf(pmEndMarker);
  if (pmsIdx === -1 || pmeIdx === -1 || pmeIdx <= pmsIdx) {
    throw new Error("Could not find PHOTO_MANIFEST_START / PHOTO_MANIFEST_END markers in docs/index.html");
  }
  const safePhotoManifest = JSON.stringify(photoManifestData).replace(/<\//g, "<\\/");
  updatedDocs =
    updatedDocs.slice(0, pmsIdx) +
    `${pmStartMarker}\n    const PHOTO_MANIFEST = ${safePhotoManifest};\n    ${pmEndMarker}` +
    updatedDocs.slice(pmeIdx + pmEndMarker.length);

  fs.writeFileSync(DOCS_HTML, updatedDocs, "utf8");
  checkInlineScripts(DOCS_HTML);
  console.log(
    `Updated ${DOCS_HTML} (${(safeJson.length / 1024).toFixed(1)} KB passports, ${(safeDiagJson.length / 1024).toFixed(1)} KB diagrams, ${(safeRegJson.length / 1024).toFixed(1)} KB regional nuances, ${(safeCompostJson.length / 1024).toFixed(1)} KB compost/organics, ${(safeGroupsJson.length / 1024).toFixed(1)} KB garden groups, JS syntax OK)`,
  );

  // Rebuild standalone artifact if present
  if (fs.existsSync(STANDALONE_HTML)) {
    const prevStandalone = fs.readFileSync(STANDALONE_HTML, "utf8");
    const photosMatch = prevStandalone.match(/const PHOTOS = (\{[\s\S]*?\});/);
    if (!photosMatch) {
      throw new Error(`Could not extract embedded PHOTOS map from ${STANDALONE_HTML}`);
    }
    const docsPhotosMatch = updatedDocs.match(/const PHOTOS = (\{[\s\S]*?\});/);
    const mergedPhotos = JSON.parse(photosMatch[1]);
    const isLegacySeasonKey = (k) => /_(spring|autumn|winter|winter_shelter)$/.test(k);
    for (const k of Object.keys(mergedPhotos)) {
      if (isLegacySeasonKey(k)) delete mergedPhotos[k];
    }
    let newlyEncoded = 0;
    if (docsPhotosMatch) {
      const docsPhotos = JSON.parse(docsPhotosMatch[1]);
      for (const [k, v] of Object.entries(docsPhotos)) {
        const isCropCover = typeof v === "string" && v.startsWith("./images/crops/") && v.endsWith(".jpg");
        const isRealPhoto = typeof v === "string" && v.startsWith("./images/real/") && v.endsWith(".jpg");
        if (isLegacySeasonKey(k) || (!isCropCover && !isRealPhoto && mergedPhotos[k])) continue;
        if (typeof v === "string" && v.startsWith("./")) {
          const absImg = path.join(ROOT, "docs", v.slice(2));
          if (!fs.existsSync(absImg)) {
            throw new Error(`Missing image referenced in docs/index.html PHOTOS.${k}: ${absImg}`);
          }
          const ext = path.extname(absImg).toLowerCase();
          const mime = ext === ".png" ? "image/png" : ext === ".gif" ? "image/gif" : "image/jpeg";
          const b64 = fs.readFileSync(absImg).toString("base64");
          mergedPhotos[k] = `data:${mime};base64,${b64}`;
          newlyEncoded += 1;
        } else {
          mergedPhotos[k] = v;
        }
      }
    }

    // Always freshly encode ALL monthly & shelter JPEGs from docs/images/ (overwriting any stale cached frames!)
    const monthsDir = path.join(ROOT, "docs", "images", "months");
    let freshMonths = 0;
    if (fs.existsSync(monthsDir)) {
      for (const fn of fs.readdirSync(monthsDir).sort()) {
        if (!fn.endsWith(".jpg")) continue;
        const key = fn.replace(/\.jpg$/, "");
        const b64 = fs.readFileSync(path.join(monthsDir, fn)).toString("base64");
        mergedPhotos[key] = `data:image/jpeg;base64,${b64}`;
        freshMonths += 1;
      }
    }
    const sheltersDir = path.join(ROOT, "docs", "images", "shelters");
    let freshShelters = 0;
    if (fs.existsSync(sheltersDir)) {
      for (const fn of fs.readdirSync(sheltersDir).sort()) {
        if (!fn.endsWith(".jpg")) continue;
        const key = fn.replace(/\.jpg$/, "");
        const b64 = fs.readFileSync(path.join(sheltersDir, fn)).toString("base64");
        mergedPhotos[key] = `data:image/jpeg;base64,${b64}`;
        freshShelters += 1;
      }
    }

    const { optimized, log: optLog } = optimizeStandalonePhotos(mergedPhotos);
    const mergedPhotosStr = JSON.stringify(optimized);
    const standalone = updatedDocs
      .replace(/^[ \t]*<!-- YANDEX_METRIKA_START -->[\s\S]*?<!-- YANDEX_METRIKA_END -->[ \t]*\r?\n?/gm, "")
      .replace(/^[ \t]*<!-- YANDEX_METRIKA_NOSCRIPT_START -->[\s\S]*?<!-- YANDEX_METRIKA_NOSCRIPT_END -->[ \t]*\r?\n?/gm, "")
      .replace(/^[ \t]*<meta[^>]*name="(?:yandex-verification|google-site-verification)"[^>]*\/?>[ \t]*\r?\n?/gim, "")
      .replace(/ · статистика: Яндекс\.Метрика/g, "")
      .replace(/^[ \t]*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*\/?>[ \t]*\r?\n?/gim, "")
      .replace(/^[ \t]*<link[^>]*rel="(?:manifest|apple-touch-icon|icon)"[^>]*\/?>[ \t]*\r?\n?/gim, "")
      .replace(/const PHOTOS = \{[\s\S]*?\};/, () => `const PHOTOS = ${mergedPhotosStr};`);

    if (/fonts\.(?:googleapis|gstatic)\.com/i.test(standalone)) {
      throw new Error("Google Fonts reference remained in standalone Garden-Book.html!");
    }
    if (/mc\.yandex\.ru/i.test(standalone)) {
      throw new Error("Yandex.Metrika reference remained in standalone Garden-Book.html!");
    }

    fs.writeFileSync(STANDALONE_HTML, standalone, "utf8");
    checkInlineScripts(STANDALONE_HTML);
    const mb = fs.statSync(STANDALONE_HTML).size / (1024 * 1024);
    if (mb >= 12) {
      throw new Error(`Standalone artifact too large: ${mb.toFixed(2)} MB (limit 12 MB)`);
    }
    console.log(`Updated ${STANDALONE_HTML} (${mb.toFixed(2)} MB, +${newlyEncoded} new covers, fresh months=${freshMonths}, shelters=${freshShelters}, ${optLog}, 0 Google Fonts refs, 0 Yandex.Metrika refs, JS syntax OK)`);
  } else {
    console.log(`Skipped standalone artifact (not found at ${STANDALONE_HTML})`);
  }
} finally {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
