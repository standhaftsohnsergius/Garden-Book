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
      "src/lib/passports/index.ts",
    ],
    { cwd: ROOT, stdio: "inherit" },
  );

  const { evaluateCropCompleteness } = require(path.join(BUILD_DIR, "crop-standard.js"));
  const { SEED_CROP_PASSPORTS } = require(path.join(BUILD_DIR, "passports", "index.js"));

  let failed = false;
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
    console.log(
      `${res.percent === 100 ? "PASS" : "FAIL"} ${slug.padEnd(12)} [${category.padEnd(12)}] ${res.completed}/${res.total} (${res.percent}%)${missing.length ? " missing: " + missing.join(", ") : ""}`,
    );
    if (res.percent < 100) {
      failed = true;
    }
  }
  if (failed) {
    process.exitCode = 1;
    throw new Error("One or more crop passports are below 100% completeness.");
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
  const updatedDocs =
    docsHtml.slice(0, sIdx) +
    `${startMarker}\n    const PASSPORTS = ${safeJson};\n    ${endMarker}` +
    docsHtml.slice(eIdx + endMarker.length);

  fs.writeFileSync(DOCS_HTML, updatedDocs, "utf8");
  checkInlineScripts(DOCS_HTML);
  console.log(`Updated ${DOCS_HTML} (${(safeJson.length / 1024).toFixed(1)} KB passports JSON, JS syntax OK)`);

  // Rebuild standalone artifact if present
  if (fs.existsSync(STANDALONE_HTML)) {
    const prevStandalone = fs.readFileSync(STANDALONE_HTML, "utf8");
    const photosMatch = prevStandalone.match(/const PHOTOS = (\{[\s\S]*?\});/);
    if (!photosMatch) {
      throw new Error(`Could not extract embedded PHOTOS map from ${STANDALONE_HTML}`);
    }
    let standalone = updatedDocs
      .replace(/^[ \t]*<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*\/?>[ \t]*\r?\n?/gim, "")
      .replace(/const PHOTOS = \{[\s\S]*?\};/, () => `const PHOTOS = ${photosMatch[1]};`);

    fs.writeFileSync(STANDALONE_HTML, standalone, "utf8");
    checkInlineScripts(STANDALONE_HTML);
    const mb = fs.statSync(STANDALONE_HTML).size / (1024 * 1024);
    console.log(`Updated ${STANDALONE_HTML} (${mb.toFixed(2)} MB, JS syntax OK)`);
  } else {
    console.log(`Skipped standalone artifact (not found at ${STANDALONE_HTML})`);
  }
} finally {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
