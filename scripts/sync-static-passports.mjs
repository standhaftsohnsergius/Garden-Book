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
      "src/lib/passports/index.ts",
    ],
    { cwd: ROOT, stdio: "inherit" },
  );

  const { evaluateCropCompleteness } = require(path.join(BUILD_DIR, "crop-standard.js"));
  const { PRUNING_DIAGRAMS } = require(path.join(BUILD_DIR, "pruning-diagrams.js"));
  const { CROP_REGION_NUANCES } = require(path.join(BUILD_DIR, "regional-season.js"));
  const { COMPOST_ORGANICS_DATA } = require(path.join(BUILD_DIR, "compost-organics.js"));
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
      `${ok ? "PASS" : "FAIL"} ${slug.padEnd(12)} [${category.padEnd(12)}] ${res.completed}/${res.total} (${res.percent}%) variants=${variants.length} regions=${5 - badRegions.length}/5${missing.length ? " missing: " + missing.join(", ") : ""}${badKeys.length ? " badDiagramKeys: " + badKeys.join(", ") : ""}${badRegions.length ? " badRegions: " + badRegions.join(", ") : ""}`,
    );
    if (res.percent < 100) {
      failed = true;
    }
  }
  const diagramKeys = Object.keys(PRUNING_DIAGRAMS);
  const expectedNuances = Object.keys(SEED_CATEGORY_MAP).length * ARCHETYPES.length;
  console.log(`=== Pruning Diagrams: ${diagramKeys.length} defined, ${variantCount} referenced ===`);
  console.log(`=== Regional Nuances: ${nuanceCount}/${expectedNuances} validated ===`);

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

  if (failed || nuanceCount !== expectedNuances) {
    process.exitCode = 1;
    throw new Error(`Validation failed: passport completeness, pruning diagrams, ${expectedNuances} regional nuances, or compost/organics incomplete.`);
  }

  // Inject into docs/index.html
  const docsHtml = fs.readFileSync(DOCS_HTML, "utf8");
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

  fs.writeFileSync(DOCS_HTML, updatedDocs, "utf8");
  checkInlineScripts(DOCS_HTML);
  console.log(
    `Updated ${DOCS_HTML} (${(safeJson.length / 1024).toFixed(1)} KB passports, ${(safeDiagJson.length / 1024).toFixed(1)} KB diagrams, ${(safeRegJson.length / 1024).toFixed(1)} KB regional nuances, ${(safeCompostJson.length / 1024).toFixed(1)} KB compost/organics, JS syntax OK)`,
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
        if (isLegacySeasonKey(k) || mergedPhotos[k]) continue;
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
    const mergedPhotosStr = JSON.stringify(mergedPhotos);
    const standalone = updatedDocs
      .replace(/^[ \t]*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*\/?>[ \t]*\r?\n?/gim, "")
      .replace(/const PHOTOS = \{[\s\S]*?\};/, () => `const PHOTOS = ${mergedPhotosStr};`);

    if (/fonts\.(?:googleapis|gstatic)\.com/i.test(standalone)) {
      throw new Error("Google Fonts reference remained in standalone Garden-Book.html!");
    }

    fs.writeFileSync(STANDALONE_HTML, standalone, "utf8");
    checkInlineScripts(STANDALONE_HTML);
    const mb = fs.statSync(STANDALONE_HTML).size / (1024 * 1024);
    if (mb >= 12) {
      throw new Error(`Standalone artifact too large: ${mb.toFixed(2)} MB (limit 12 MB)`);
    }
    console.log(`Updated ${STANDALONE_HTML} (${mb.toFixed(2)} MB, +${newlyEncoded} embedded photos, 0 Google Fonts refs, JS syntax OK)`);
  } else {
    console.log(`Skipped standalone artifact (not found at ${STANDALONE_HTML})`);
  }
} finally {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
