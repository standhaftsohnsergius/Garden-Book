import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { SEED_CROPS, SEED_REGIONS } from "./seed-data";
import {
  buildDefaultPassport,
  mergePassportWithDefaults,
  type CropPassport,
} from "./crop-standard";
import { getSeedPassport, SEED_CROP_PASSPORTS } from "./passports";
import { AVAILABLE_MONTH_PHOTOS, AVAILABLE_SHELTER_MONTHS } from "./photo-manifest";
import {
  compareCropsByCategoryAndName,
  type CropBase,
  type CropCategory,
  type CropMedia,
  type CropWithRegion,
  type MediaStage,
  type MediaType,
  type Region,
  type RegionalSchedule,
  type VisualProfile,
} from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "sadatlas.db");

declare global {
  var __sadAtlasDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (globalThis.__sadAtlasDb) {
    return globalThis.__sadAtlasDb;
  }
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  syncMissingSeedCrops(db);
  backfillSeedPassports(db);
  syncSeedMedia(db);
  globalThis.__sadAtlasDb = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS regions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      climate_zone TEXT NOT NULL DEFAULT 'USDA 4–5',
      frost_free_days INTEGER NOT NULL DEFAULT 130,
      avg_last_frost TEXT NOT NULL DEFAULT '15 мая',
      avg_first_frost TEXT NOT NULL DEFAULT '25 сентября',
      shift_days INTEGER NOT NULL DEFAULT 0,
      winter_min_c INTEGER NOT NULL DEFAULT -30,
      notes TEXT NOT NULL DEFAULT '',
      is_custom INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS crops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      latin_name TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'Средний',
      sun_requirement TEXT NOT NULL DEFAULT 'Полное солнце',
      soil_ph TEXT NOT NULL DEFAULT '6.0–7.0',
      soil_type TEXT NOT NULL DEFAULT 'Плодородный суглинок',
      watering_freq TEXT NOT NULL DEFAULT '1 раз в неделю',
      frost_hardiness_c INTEGER NOT NULL DEFAULT -25,
      spacing_cm INTEGER NOT NULL DEFAULT 100,
      planting_depth_cm INTEGER NOT NULL DEFAULT 30,
      pit_width_cm INTEGER NOT NULL DEFAULT 50,
      pit_depth_cm INTEGER NOT NULL DEFAULT 50,
      root_collar_offset_cm INTEGER NOT NULL DEFAULT 0,
      cover_image TEXT NOT NULL DEFAULT '/images/crops/apple.jpg',
      visual_profile TEXT NOT NULL,
      passport TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crop_regional_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crop_id INTEGER NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      region_id INTEGER REFERENCES regions(id) ON DELETE CASCADE,
      planting_months TEXT NOT NULL DEFAULT '[]',
      planting_guide TEXT NOT NULL DEFAULT '',
      care_months TEXT NOT NULL DEFAULT '[]',
      care_guide TEXT NOT NULL DEFAULT '',
      pruning_months TEXT NOT NULL DEFAULT '[]',
      pruning_guide TEXT NOT NULL DEFAULT '',
      treatment_months TEXT NOT NULL DEFAULT '[]',
      treatment_guide TEXT NOT NULL DEFAULT '',
      harvest_months TEXT NOT NULL DEFAULT '[]',
      regional_notes TEXT NOT NULL DEFAULT '',
      recommended_cultivars TEXT NOT NULL DEFAULT '',
      winter_shelter_required INTEGER NOT NULL DEFAULT 0,
      UNIQUE(crop_id, region_id)
    );

    CREATE TABLE IF NOT EXISTS crop_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crop_id INTEGER NOT NULL REFERENCES crops(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      media_type TEXT NOT NULL DEFAULT 'image',
      url TEXT NOT NULL,
      stage TEXT NOT NULL DEFAULT 'general',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const cropCols = db.prepare("PRAGMA table_info(crops)").all() as Array<{ name: string }>;
  if (!cropCols.some((c) => c.name === "passport")) {
    db.exec("ALTER TABLE crops ADD COLUMN passport TEXT NOT NULL DEFAULT '{}';");
  }
}

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) as cnt FROM regions").get() as { cnt: number };
  if (row && row.cnt > 0) return;

  const insertRegion = db.prepare(`
    INSERT INTO regions (slug, name, short_name, climate_zone, frost_free_days, avg_last_frost, avg_first_frost, shift_days, winter_min_c, notes, is_custom)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);

  const regionIdBySlug = new Map<string, number>();
  for (const r of SEED_REGIONS) {
    const res = insertRegion.run(
      r.slug,
      r.name,
      r.short_name,
      r.climate_zone,
      r.frost_free_days,
      r.avg_last_frost,
      r.avg_first_frost,
      r.shift_days,
      r.winter_min_c,
      r.notes
    );
    regionIdBySlug.set(r.slug, Number(res.lastInsertRowid));
  }

  const insertCrop = db.prepare(`
    INSERT INTO crops (
      slug, name, latin_name, category, short_desc, difficulty, sun_requirement,
      soil_ph, soil_type, watering_freq, frost_hardiness_c, spacing_cm,
      planting_depth_cm, pit_width_cm, pit_depth_cm, root_collar_offset_cm,
      cover_image, visual_profile, passport
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSchedule = db.prepare(`
    INSERT INTO crop_regional_data (
      crop_id, region_id, planting_months, planting_guide, care_months, care_guide,
      pruning_months, pruning_guide, treatment_months, treatment_guide,
      harvest_months, regional_notes, recommended_cultivars, winter_shelter_required
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMedia = db.prepare(`
    INSERT INTO crop_media (crop_id, title, caption, media_type, url, stage, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of SEED_CROPS) {
    const passport = getSeedPassport(c.slug, c.category, c.name);
    const cropRes = insertCrop.run(
      c.slug,
      c.name,
      c.latin_name,
      c.category,
      c.short_desc,
      c.difficulty,
      c.sun_requirement,
      c.soil_ph,
      c.soil_type,
      c.watering_freq,
      c.frost_hardiness_c,
      c.spacing_cm,
      c.planting_depth_cm,
      c.pit_width_cm,
      c.pit_depth_cm,
      c.root_collar_offset_cm,
      c.cover_image,
      JSON.stringify(c.visual_profile),
      JSON.stringify(passport)
    );
    const cropId = Number(cropRes.lastInsertRowid);

    for (const s of c.schedules) {
      const regionId = s.region_slug ? (regionIdBySlug.get(s.region_slug) ?? null) : null;
      insertSchedule.run(
        cropId,
        regionId,
        JSON.stringify(s.planting_months),
        s.planting_guide,
        JSON.stringify(s.care_months),
        s.care_guide,
        JSON.stringify(s.pruning_months),
        s.pruning_guide,
        JSON.stringify(s.treatment_months),
        s.treatment_guide,
        JSON.stringify(s.harvest_months),
        s.regional_notes,
        s.recommended_cultivars,
        s.winter_shelter_required ? 1 : 0
      );
    }

    c.media.forEach((m, idx) => {
      insertMedia.run(cropId, m.title, m.caption, m.media_type, m.url, m.stage, idx);
    });
  }

  const getCropIdBySlug = db.prepare("SELECT id FROM crops WHERE slug = ?");
  for (const c of SEED_CROPS) {
    const found = getCropIdBySlug.get(c.slug) as { id: number } | undefined;
    if (!found) continue;
    const extras = getSeedExtraMediaForCrop(c.slug, c.category);
    extras.forEach(([title, caption, type, url, stage], idx) => {
      insertMedia.run(found.id, title, caption, type, url, stage, c.media.length + idx);
    });
  }
}

type SeedExtraMediaItem = [string, string, MediaType, string, MediaStage];

function getSeedExtraMediaForCrop(slug: string, category: CropCategory): SeedExtraMediaItem[] {
  const items: SeedExtraMediaItem[] = [];
  if (slug === "apple") {
    items.push([
      "Фото-анимация: обрезка яблони До / После",
      "Реальная съёмка загущённой и сформированной кроны яблони",
      "gif",
      "/images/crops/pruning-real.gif",
      "pruning",
    ]);
  } else if (slug === "strawberry") {
    items.push([
      "Фото-анимация: от цветка до ягоды клубники",
      "Живой таймлапс от белых цветков до спелого урожая на соломе",
      "gif",
      "/images/crops/berry-cycle.gif",
      "harvest",
    ]);
  }

  const availMonths = AVAILABLE_MONTH_PHOTOS[slug] || [];
  const seasonalMeta: [number, string, string, MediaStage][] = [
    [5, "Весна · Май", "Реальное фото культуры в мае", "care"],
    [7, "Лето · Июль", "Реальное фото культуры в июле", "harvest"],
    [10, "Осень · Октябрь", "Реальное фото культуры в октябре", "care"],
    [1, "Зима · Январь", "Реальное фото культуры в январе", "care"],
  ];
  for (const [m, title, caption, stage] of seasonalMeta) {
    if (availMonths.includes(m)) {
      const mm = String(m).padStart(2, "0");
      items.push([title, caption, "image", `/images/months/${slug}_m${mm}.jpg`, stage]);
    }
  }

  const availShelters = AVAILABLE_SHELTER_MONTHS[slug] || [];
  if (availShelters.includes(1)) {
    const title =
      slug === "thuja-conifers"
        ? "Притеночный экран от солнца (Январь)"
        : category === "vegetables"
        ? "Зимняя теплица / укрытие грядки (Январь)"
        : "Зимнее укрытие культуры (Январь)";
    const caption =
      slug === "thuja-conifers"
        ? "Защита хвои сеткой/мешковиной от зимне-весеннего солнца"
        : category === "vegetables"
        ? "Состояние грядки или теплицы в зимний период"
        : "Защитное укрытие культуры под снегом";
    items.push([title, caption, "image", `/images/shelters/${slug}_shelter_m01.jpg`, "care"]);
  }

  return items;
}

function syncSeedMedia(db: DatabaseSync) {
  const legacyRealUrls = [
    "/images/real/planting_pit.jpg",
    "/images/real/spring_blossom.jpg",
    "/images/real/winter_shelter.jpg",
    "/images/real/berry_bloom.jpg",
    "/images/real/vine_shoots.jpg",
  ];
  const delReal = db.prepare("DELETE FROM crop_media WHERE url = ?");
  for (const badUrl of legacyRealUrls) {
    delReal.run(badUrl);
  }

  const gifOwners: [string, string][] = [
    ["/images/crops/berry-cycle.gif", "strawberry"],
    ["/images/crops/pruning-real.gif", "apple"],
    ["/images/crops/apple-cycle.gif", "apple"],
    ["/images/crops/grape-pruning.gif", "grape"],
  ];
  const delForeignGif = db.prepare(
    "DELETE FROM crop_media WHERE url = ? AND crop_id IN (SELECT id FROM crops WHERE slug != ?)"
  );
  for (const [gifUrl, ownerSlug] of gifOwners) {
    delForeignGif.run(gifUrl, ownerSlug);
  }

  const getCropIdBySlug = db.prepare("SELECT id FROM crops WHERE slug = ?");
  const getUrlsForCrop = db.prepare("SELECT url, sort_order FROM crop_media WHERE crop_id = ?");
  const insertMedia = db.prepare(`
    INSERT INTO crop_media (crop_id, title, caption, media_type, url, stage, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of SEED_CROPS) {
    const found = getCropIdBySlug.get(c.slug) as { id: number } | undefined;
    if (!found) continue;
    const rows = getUrlsForCrop.all(found.id) as Array<{ url: string; sort_order: number }>;
    const existingUrls = new Set(rows.map((r) => String(r.url)));
    let nextSort = rows.reduce((max, r) => Math.max(max, Number(r.sort_order) + 1), 0);

    for (const m of c.media) {
      if (!existingUrls.has(m.url)) {
        insertMedia.run(found.id, m.title, m.caption, m.media_type, m.url, m.stage, nextSort++);
        existingUrls.add(m.url);
      }
    }
    for (const [title, caption, type, url, stage] of getSeedExtraMediaForCrop(c.slug, c.category)) {
      if (!existingUrls.has(url)) {
        insertMedia.run(found.id, title, caption, type, url, stage, nextSort++);
        existingUrls.add(url);
      }
    }
  }
}

function syncMissingSeedCrops(db: DatabaseSync) {
  const existingRows = db.prepare("SELECT slug FROM crops").all() as Array<{ slug: string }>;
  const existingSlugs = new Set(existingRows.map((r) => r.slug));

  const missing = SEED_CROPS.filter((c) => !existingSlugs.has(c.slug));
  if (!missing.length) return;

  const regionRows = db.prepare("SELECT id, slug FROM regions").all() as Array<{
    id: number;
    slug: string;
  }>;
  const regionIdBySlug = new Map(regionRows.map((r) => [r.slug, Number(r.id)]));

  const insertCrop = db.prepare(`
    INSERT INTO crops (
      slug, name, latin_name, category, short_desc, difficulty, sun_requirement,
      soil_ph, soil_type, watering_freq, frost_hardiness_c, spacing_cm,
      planting_depth_cm, pit_width_cm, pit_depth_cm, root_collar_offset_cm,
      cover_image, visual_profile, passport
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSchedule = db.prepare(`
    INSERT INTO crop_regional_data (
      crop_id, region_id, planting_months, planting_guide, care_months, care_guide,
      pruning_months, pruning_guide, treatment_months, treatment_guide,
      harvest_months, regional_notes, recommended_cultivars, winter_shelter_required
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMedia = db.prepare(`
    INSERT INTO crop_media (crop_id, title, caption, media_type, url, stage, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of missing) {
    const passport = getSeedPassport(c.slug, c.category, c.name);
    const cropRes = insertCrop.run(
      c.slug,
      c.name,
      c.latin_name,
      c.category,
      c.short_desc,
      c.difficulty,
      c.sun_requirement,
      c.soil_ph,
      c.soil_type,
      c.watering_freq,
      c.frost_hardiness_c,
      c.spacing_cm,
      c.planting_depth_cm,
      c.pit_width_cm,
      c.pit_depth_cm,
      c.root_collar_offset_cm,
      c.cover_image,
      JSON.stringify(c.visual_profile),
      JSON.stringify(passport)
    );
    const cropId = Number(cropRes.lastInsertRowid);

    for (const s of c.schedules) {
      const regionId = s.region_slug ? (regionIdBySlug.get(s.region_slug) ?? null) : null;
      insertSchedule.run(
        cropId,
        regionId,
        JSON.stringify(s.planting_months),
        s.planting_guide,
        JSON.stringify(s.care_months),
        s.care_guide,
        JSON.stringify(s.pruning_months),
        s.pruning_guide,
        JSON.stringify(s.treatment_months),
        s.treatment_guide,
        JSON.stringify(s.harvest_months),
        s.regional_notes,
        s.recommended_cultivars,
        s.winter_shelter_required ? 1 : 0
      );
    }

    c.media.forEach((m, idx) => {
      insertMedia.run(cropId, m.title, m.caption, m.media_type, m.url, m.stage, idx);
    });
    const extras = getSeedExtraMediaForCrop(c.slug, c.category);
    extras.forEach(([title, caption, type, url, stage], idx) => {
      insertMedia.run(cropId, title, caption, type, url, stage, c.media.length + idx);
    });
  }
}

function backfillSeedPassports(db: DatabaseSync) {
  const rows = db
    .prepare("SELECT id, slug, category, name, passport FROM crops")
    .all() as Array<{ id: number; slug: string; category: string; name: string; passport: string }>;

  const updateStmt = db.prepare(
    "UPDATE crops SET passport = ?, updated_at = datetime('now') WHERE id = ?"
  );

  for (const row of rows) {
    const parsed = safeJsonParse<Partial<CropPassport> | null>(
      String(row.passport || "{}"),
      null
    );
    if (parsed && (parsed as { _userEdited?: boolean })._userEdited) {
      continue;
    }

    const seedPassport = SEED_CROP_PASSPORTS[row.slug];
    if (seedPassport) {
      const nextJson = JSON.stringify(seedPassport);
      if (
        !parsed ||
        !("beginnerPlan" in parsed) ||
        JSON.stringify(parsed) !== nextJson
      ) {
        updateStmt.run(nextJson, row.id);
      }
      continue;
    }

    if (!parsed || !("beginnerPlan" in parsed)) {
      const fallback = buildDefaultPassport(row.category as CropCategory, {
        name: row.name,
      });
      updateStmt.run(JSON.stringify(fallback), row.id);
    }
  }
}

function safeJsonParse<T>(str: string, fallback: T): T {
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

function shiftMonths(months: number[], shiftDays: number): number[] {
  const monthShift = Math.round(shiftDays / 25);
  if (monthShift === 0) return months;
  const shifted = months
    .map((m) => ((((m - 1 + monthShift) % 12) + 12) % 12) + 1)
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .sort((a, b) => a - b);
  return shifted;
}

function parseCropRow(row: Record<string, unknown>): CropBase {
  const category = row.category as CropCategory;
  const slug = String(row.slug);
  const name = String(row.name);
  const soil_ph = String(row.soil_ph);
  const frost_hardiness_c = Number(row.frost_hardiness_c);
  const spacing_cm = Number(row.spacing_cm);

  const rawPassport = safeJsonParse<Partial<CropPassport> | null>(
    String(row.passport || "{}"),
    null
  );
  const hasRichPassport =
    rawPassport &&
    typeof rawPassport === "object" &&
    "beginnerPlan" in rawPassport &&
    "profile" in rawPassport;

  const passport = hasRichPassport
    ? mergePassportWithDefaults(category, rawPassport, {
        name,
        soil_ph,
        frost_hardiness_c,
        spacing_cm,
      })
    : getSeedPassport(slug, category, name);

  return {
    id: Number(row.id),
    slug,
    name,
    latin_name: String(row.latin_name || ""),
    category,
    short_desc: String(row.short_desc),
    difficulty: (row.difficulty as CropBase["difficulty"]) || "Средний",
    sun_requirement: String(row.sun_requirement),
    soil_ph,
    soil_type: String(row.soil_type),
    watering_freq: String(row.watering_freq),
    frost_hardiness_c,
    spacing_cm,
    planting_depth_cm: Number(row.planting_depth_cm),
    pit_width_cm: Number(row.pit_width_cm),
    pit_depth_cm: Number(row.pit_depth_cm),
    root_collar_offset_cm: Number(row.root_collar_offset_cm),
    cover_image: String(row.cover_image),
    visual_profile: safeJsonParse<VisualProfile>(
      String(row.visual_profile),
      DEFAULT_VISUAL_PROFILE
    ),
    passport,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function parseScheduleRow(row: Record<string, unknown>, regionSlug?: string): RegionalSchedule {
  return {
    id: Number(row.id),
    crop_id: Number(row.crop_id),
    region_id: row.region_id === null || row.region_id === undefined ? null : Number(row.region_id),
    region_slug: regionSlug,
    planting_months: safeJsonParse<number[]>(String(row.planting_months), []),
    planting_guide: String(row.planting_guide || ""),
    care_months: safeJsonParse<number[]>(String(row.care_months), []),
    care_guide: String(row.care_guide || ""),
    pruning_months: safeJsonParse<number[]>(String(row.pruning_months), []),
    pruning_guide: String(row.pruning_guide || ""),
    treatment_months: safeJsonParse<number[]>(String(row.treatment_months), []),
    treatment_guide: String(row.treatment_guide || ""),
    harvest_months: safeJsonParse<number[]>(String(row.harvest_months), []),
    regional_notes: String(row.regional_notes || ""),
    recommended_cultivars: String(row.recommended_cultivars || ""),
    winter_shelter_required: Boolean(Number(row.winter_shelter_required)),
  };
}

export const DEFAULT_VISUAL_PROFILE: VisualProfile = {
  habit: "bush",
  leafColor: "#3D7344",
  leafColorAutumn: "#C78B36",
  fruitColor: "#C83E3B",
  fruitSecondaryColor: "#E3B24C",
  blossomColor: "#FCEAEF",
  barkColor: "#6B4E3B",
  fruitShape: "round",
  pruningStyle: "Санитарная и формирующая обрезка",
  pruningSteps: [
    {
      title: "Осмотр растения",
      description: "Найдите сухие, повреждённые и загущающие побеги.",
      tip: "Используйте чистый острый секатор.",
    },
    {
      title: "Санитарная чистка",
      description: "Удалите больные и слабые ветви у основания.",
      tip: "Обработайте крупные срезы садовым варом.",
    },
    {
      title: "Формирующее укорачивание",
      description: "Укоротите побеги под углом 45° над наружной почкой.",
      tip: "Не загущайте центр кроны или куста.",
    },
    {
      title: "Сформированное растение",
      description: "Равномерное освещение повышает урожайность и иммунитет.",
      tip: "Подкормите растение после весенней обрезки.",
    },
  ],
  plantingLayers: {
    drainageCm: 10,
    drainageMaterial: "Гравий или керамзит",
    soilMix: "Садовая земля + компост + комплексное минеральное удобрение",
    collarRule: "Корневая шейка на уровне почвы",
    mulchMaterial: "Компост или сухая трава слоем 5–7 см",
  },
  stages: [
    { monthRange: [1, 3], name: "Покой", description: "Зимовка и подготовка к сезону.", visualState: "dormant" },
    { monthRange: [4, 4], name: "Пробуждение", description: "Весенняя обрезка и старт роста.", visualState: "budding" },
    { monthRange: [5, 5], name: "Цветение", description: "Формирование цветков и опыление.", visualState: "blooming" },
    { monthRange: [6, 7], name: "Рост и завязь", description: "Полив, подкормки и защита от вредителей.", visualState: "fruiting" },
    { monthRange: [8, 9], name: "Плодоношение", description: "Сбор урожая и калийное питание.", visualState: "harvest" },
    { monthRange: [10, 12], name: "Подготовка к зиме", description: "Санитарная уборка, влагозарядка и укрытие.", visualState: "autumn" },
  ],
};

function resolveSchedule(
  db: DatabaseSync,
  crop: CropBase,
  region: Region | null
): RegionalSchedule {
  const rows = db
    .prepare("SELECT * FROM crop_regional_data WHERE crop_id = ?")
    .all(crop.id) as Record<string, unknown>[];

  const baseRow = rows.find((r) => r.region_id === null);
  const exactRow = region ? rows.find((r) => Number(r.region_id) === region.id) : undefined;

  if (exactRow) {
    return parseScheduleRow(exactRow, region?.slug);
  }

  const base: RegionalSchedule = baseRow
    ? parseScheduleRow(baseRow, "central")
    : {
        region_id: null,
        planting_months: [4, 5],
        planting_guide: "Высаживайте в прогретую плодородную почву с дренажом.",
        care_months: [5, 6, 7, 8],
        care_guide: "Регулярный полив, мульчирование и сезонные подкормки.",
        pruning_months: [4],
        pruning_guide: "Санитарная и формирующая обрезка весной.",
        treatment_months: [4, 5, 7],
        treatment_guide: "Профилактика грибковых болезней и вредителей.",
        harvest_months: [7, 8],
        regional_notes: "",
        recommended_cultivars: "",
        winter_shelter_required: false,
      };

  if (!region || region.slug === "central") {
    return { ...base, region_slug: region?.slug ?? "central", is_computed: false };
  }

  // Automatically adapt schedule to a newly created custom region using shift_days and winter_min_c
  const shelterNeeded =
    base.winter_shelter_required || region.winter_min_c < crop.frost_hardiness_c;
  const shiftLabel =
    region.shift_days > 0
      ? `Сроки сдвинуты позже на ~${region.shift_days} дн. относительно Средней полосы.`
      : region.shift_days < 0
      ? `Сроки сдвинуты раньше на ~${Math.abs(region.shift_days)} дн. относительно Средней полосы.`
      : "Сроки совпадают с базовым графиком Средней полосы.";

  return {
    ...base,
    region_id: region.id,
    region_slug: region.slug,
    planting_months: shiftMonths(base.planting_months, region.shift_days),
    care_months: shiftMonths(base.care_months, region.shift_days),
    pruning_months: shiftMonths(base.pruning_months, region.shift_days),
    treatment_months: shiftMonths(base.treatment_months, region.shift_days),
    harvest_months: shiftMonths(base.harvest_months, region.shift_days),
    winter_shelter_required: shelterNeeded,
    regional_notes: `${shiftLabel} ${
      shelterNeeded
        ? `Зимний минимум региона (${region.winter_min_c} °C) ниже порога культуры (${crop.frost_hardiness_c} °C) — рекомендуется укрытие.`
        : ""
    } ${region.notes}`.trim(),
    is_computed: true,
  };
}

export function getAllRegions(): Region[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM regions ORDER BY is_custom ASC, id ASC").all() as Record<
    string,
    unknown
  >[];
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    short_name: String(r.short_name),
    climate_zone: String(r.climate_zone),
    frost_free_days: Number(r.frost_free_days),
    avg_last_frost: String(r.avg_last_frost),
    avg_first_frost: String(r.avg_first_frost),
    shift_days: Number(r.shift_days),
    winter_min_c: Number(r.winter_min_c),
    notes: String(r.notes),
    is_custom: Number(r.is_custom),
  }));
}

export function getRegionBySlug(slug?: string | null): Region | null {
  const db = getDb();
  const target = slug || "central";
  const row = db.prepare("SELECT * FROM regions WHERE slug = ?").get(target) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    const first = db.prepare("SELECT * FROM regions ORDER BY id ASC LIMIT 1").get() as
      | Record<string, unknown>
      | undefined;
    if (!first) return null;
    return {
      id: Number(first.id),
      slug: String(first.slug),
      name: String(first.name),
      short_name: String(first.short_name),
      climate_zone: String(first.climate_zone),
      frost_free_days: Number(first.frost_free_days),
      avg_last_frost: String(first.avg_last_frost),
      avg_first_frost: String(first.avg_first_frost),
      shift_days: Number(first.shift_days),
      winter_min_c: Number(first.winter_min_c),
      notes: String(first.notes),
      is_custom: Number(first.is_custom),
    };
  }
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    short_name: String(row.short_name),
    climate_zone: String(row.climate_zone),
    frost_free_days: Number(row.frost_free_days),
    avg_last_frost: String(row.avg_last_frost),
    avg_first_frost: String(row.avg_first_frost),
    shift_days: Number(row.shift_days),
    winter_min_c: Number(row.winter_min_c),
    notes: String(row.notes),
    is_custom: Number(row.is_custom),
  };
}

export function createRegion(input: {
  name: string;
  short_name?: string;
  climate_zone: string;
  frost_free_days: number;
  avg_last_frost: string;
  avg_first_frost: string;
  shift_days: number;
  winter_min_c: number;
  notes: string;
}): Region {
  const db = getDb();
  const baseSlug = slugify(input.short_name || input.name) || `region-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;
  while (db.prepare("SELECT id FROM regions WHERE slug = ?").get(slug)) {
    slug = `${baseSlug}-${counter++}`;
  }
  const shortName = (input.short_name || input.name).trim();
  const res = db
    .prepare(
      `INSERT INTO regions (slug, name, short_name, climate_zone, frost_free_days, avg_last_frost, avg_first_frost, shift_days, winter_min_c, notes, is_custom)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      slug,
      input.name.trim(),
      shortName,
      input.climate_zone.trim() || "USDA 4–5",
      Number.isFinite(Number(input.frost_free_days)) ? Number(input.frost_free_days) : 120,
      input.avg_last_frost.trim() || "20 мая",
      input.avg_first_frost.trim() || "20 сентября",
      Number.isFinite(Number(input.shift_days)) ? Number(input.shift_days) : 0,
      Number.isFinite(Number(input.winter_min_c)) ? Number(input.winter_min_c) : -30,
      input.notes.trim() || ""
    );

  return getRegionBySlug(slug)!;
}

export function deleteRegion(id: number): boolean {
  const db = getDb();
  const region = db.prepare("SELECT is_custom FROM regions WHERE id = ?").get(id) as
    | { is_custom: number }
    | undefined;
  if (!region || region.is_custom === 0) return false;
  db.prepare("DELETE FROM regions WHERE id = ?").run(id);
  return true;
}

export function getCropsForRegion(
  regionSlug?: string | null,
  options?: { category?: string | null; q?: string | null }
): CropWithRegion[] {
  const db = getDb();
  const region = getRegionBySlug(regionSlug);
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM crop_media m WHERE m.crop_id = c.id) as media_count
       FROM crops c ORDER BY c.id ASC`
    )
    .all() as Record<string, unknown>[];

  const q = options?.q?.trim().toLowerCase() || "";
  const category = options?.category && options.category !== "all" ? options.category : null;

  const allMediaRows = db
    .prepare("SELECT * FROM crop_media ORDER BY sort_order ASC, id ASC")
    .all() as Record<string, unknown>[];
  const mediaByCropId = new Map<number, CropMedia[]>();
  for (const m of allMediaRows) {
    const cid = Number(m.crop_id);
    const list = mediaByCropId.get(cid) || [];
    list.push({
      id: Number(m.id),
      crop_id: cid,
      title: String(m.title),
      caption: String(m.caption || ""),
      media_type: m.media_type as MediaType,
      url: String(m.url),
      stage: m.stage as MediaStage,
      sort_order: Number(m.sort_order),
      created_at: String(m.created_at),
    });
    mediaByCropId.set(cid, list);
  }

  const result: CropWithRegion[] = [];
  for (const row of rows) {
    const crop = parseCropRow(row);
    if (category && crop.category !== category) continue;
    const schedule = resolveSchedule(db, crop, region);
    if (q) {
      const hay = `${crop.name} ${crop.latin_name} ${crop.short_desc} ${schedule.recommended_cultivars}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    const cropMedia = mediaByCropId.get(crop.id) || [];
    result.push({
      ...crop,
      schedule,
      media_count: cropMedia.length,
      media: cropMedia,
    });
  }
  result.sort(compareCropsByCategoryAndName);
  return result;
}

export function getCropDetail(
  idOrSlug: string,
  regionSlug?: string | null
): CropWithRegion | null {
  const db = getDb();
  const isNumeric = /^\d+$/.test(idOrSlug);
  const row = (
    isNumeric
      ? db.prepare("SELECT * FROM crops WHERE id = ?").get(Number(idOrSlug))
      : db.prepare("SELECT * FROM crops WHERE slug = ?").get(idOrSlug)
  ) as Record<string, unknown> | undefined;

  if (!row) return null;
  const crop = parseCropRow(row);
  const region = getRegionBySlug(regionSlug);
  const schedule = resolveSchedule(db, crop, region);

  const mediaRows = db
    .prepare("SELECT * FROM crop_media WHERE crop_id = ? ORDER BY sort_order ASC, id ASC")
    .all(crop.id) as Record<string, unknown>[];

  const media: CropMedia[] = mediaRows.map((m) => ({
    id: Number(m.id),
    crop_id: Number(m.crop_id),
    title: String(m.title),
    caption: String(m.caption || ""),
    media_type: m.media_type as MediaType,
    url: String(m.url),
    stage: m.stage as MediaStage,
    sort_order: Number(m.sort_order),
    created_at: String(m.created_at),
  }));

  const allRegions = getAllRegions();
  const regionSlugMap = new Map(allRegions.map((r) => [r.id, r.slug]));
  const overrideRows = db
    .prepare("SELECT * FROM crop_regional_data WHERE crop_id = ? ORDER BY region_id ASC")
    .all(crop.id) as Record<string, unknown>[];

  const all_regional_overrides = overrideRows.map((r) =>
    parseScheduleRow(
      r,
      r.region_id === null ? "central" : regionSlugMap.get(Number(r.region_id))
    )
  );

  return {
    ...crop,
    schedule,
    media_count: media.length,
    media,
    all_regional_overrides,
  };
}

export interface UpsertCropPayload {
  name: string;
  latin_name?: string;
  category: CropCategory;
  short_desc: string;
  difficulty?: CropBase["difficulty"];
  sun_requirement?: string;
  soil_ph?: string;
  soil_type?: string;
  watering_freq?: string;
  frost_hardiness_c?: number;
  spacing_cm?: number;
  planting_depth_cm?: number;
  pit_width_cm?: number;
  pit_depth_cm?: number;
  root_collar_offset_cm?: number;
  cover_image?: string;
  visual_profile?: VisualProfile;
  passport?: Partial<CropPassport>;
  region_slug?: string | null;
  schedule?: {
    planting_months: number[];
    planting_guide: string;
    care_months: number[];
    care_guide: string;
    pruning_months: number[];
    pruning_guide: string;
    treatment_months: number[];
    treatment_guide: string;
    harvest_months: number[];
    regional_notes: string;
    recommended_cultivars: string;
    winter_shelter_required: boolean;
  };
}

export function createCrop(payload: UpsertCropPayload): CropWithRegion {
  const db = getDb();
  const baseSlug = slugify(payload.name) || `crop-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;
  while (db.prepare("SELECT id FROM crops WHERE slug = ?").get(slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const visualProfile: VisualProfile = {
    ...DEFAULT_VISUAL_PROFILE,
    ...(payload.visual_profile || {}),
  };

  const passport = mergePassportWithDefaults(payload.category, payload.passport, {
    name: payload.name,
    soil_ph: payload.soil_ph,
    frost_hardiness_c: payload.frost_hardiness_c,
    spacing_cm: payload.spacing_cm,
    winter_shelter_required: payload.schedule?.winter_shelter_required,
  });

  const coverImage = payload.cover_image?.trim() || "/images/crops/apple.jpg";

  const res = db
    .prepare(
      `INSERT INTO crops (
        slug, name, latin_name, category, short_desc, difficulty, sun_requirement,
        soil_ph, soil_type, watering_freq, frost_hardiness_c, spacing_cm,
        planting_depth_cm, pit_width_cm, pit_depth_cm, root_collar_offset_cm,
        cover_image, visual_profile, passport
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      payload.name.trim(),
      (payload.latin_name || "").trim(),
      payload.category,
      payload.short_desc.trim(),
      payload.difficulty || "Средний",
      payload.sun_requirement || "Полное солнце",
      payload.soil_ph || "6.0–7.0",
      payload.soil_type || "Плодородный суглинок",
      payload.watering_freq || "1 раз в неделю",
      Number(payload.frost_hardiness_c ?? -25),
      Number(payload.spacing_cm ?? 100),
      Number(payload.planting_depth_cm ?? 35),
      Number(payload.pit_width_cm ?? 50),
      Number(payload.pit_depth_cm ?? 50),
      Number(payload.root_collar_offset_cm ?? 0),
      coverImage,
      JSON.stringify(visualProfile),
      JSON.stringify(passport)
    );

  const cropId = Number(res.lastInsertRowid);

  const sched = payload.schedule || {
    planting_months: [4, 5],
    planting_guide: "Высаживайте в прогретую дренированную почву с внесением перегноя.",
    care_months: [5, 6, 7, 8],
    care_guide: "Полив под корень, мульчирование и сезонные подкормки.",
    pruning_months: [4],
    pruning_guide: "Весенняя санитарная и формирующая обрезка.",
    treatment_months: [4, 5, 7],
    treatment_guide: "Весенняя профилактика грибковых болезней и контроль вредителей.",
    harvest_months: [7, 8],
    regional_notes: "",
    recommended_cultivars: "",
    winter_shelter_required: false,
  };

  // Always create base schedule (region_id = NULL)
  db.prepare(
    `INSERT INTO crop_regional_data (
      crop_id, region_id, planting_months, planting_guide, care_months, care_guide,
      pruning_months, pruning_guide, treatment_months, treatment_guide,
      harvest_months, regional_notes, recommended_cultivars, winter_shelter_required
    ) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    cropId,
    JSON.stringify(sched.planting_months),
    sched.planting_guide,
    JSON.stringify(sched.care_months),
    sched.care_guide,
    JSON.stringify(sched.pruning_months),
    sched.pruning_guide,
    JSON.stringify(sched.treatment_months),
    sched.treatment_guide,
    JSON.stringify(sched.harvest_months),
    sched.regional_notes,
    sched.recommended_cultivars,
    sched.winter_shelter_required ? 1 : 0
  );

  // If added with a specific non-central region, also store explicit override for that region
  if (payload.region_slug && payload.region_slug !== "central") {
    const reg = getRegionBySlug(payload.region_slug);
    if (reg) {
      db.prepare(
        `INSERT INTO crop_regional_data (
          crop_id, region_id, planting_months, planting_guide, care_months, care_guide,
          pruning_months, pruning_guide, treatment_months, treatment_guide,
          harvest_months, regional_notes, recommended_cultivars, winter_shelter_required
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        cropId,
        reg.id,
        JSON.stringify(sched.planting_months),
        sched.planting_guide,
        JSON.stringify(sched.care_months),
        sched.care_guide,
        JSON.stringify(sched.pruning_months),
        sched.pruning_guide,
        JSON.stringify(sched.treatment_months),
        sched.treatment_guide,
        JSON.stringify(sched.harvest_months),
        sched.regional_notes,
        sched.recommended_cultivars,
        sched.winter_shelter_required ? 1 : 0
      );
    }
  }

  // Add cover image into media gallery
  db.prepare(
    `INSERT INTO crop_media (crop_id, title, caption, media_type, url, stage, sort_order)
     VALUES (?, ?, ?, 'image', ?, 'general', 0)`
  ).run(cropId, payload.name.trim(), payload.short_desc.trim(), coverImage);

  return getCropDetail(String(cropId), payload.region_slug)!;
}

export function updateCrop(
  id: number,
  payload: Partial<UpsertCropPayload>
): CropWithRegion | null {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM crops WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return null;

  const cur = parseCropRow(existing);
  const nextCategory = payload.category ?? cur.category;
  const nextVisual = payload.visual_profile
    ? { ...cur.visual_profile, ...payload.visual_profile }
    : cur.visual_profile;
  const nextPassport = payload.passport
    ? mergePassportWithDefaults(
        nextCategory,
        { ...cur.passport, ...payload.passport, _userEdited: true },
        {
          name: payload.name ?? cur.name,
          soil_ph: payload.soil_ph ?? cur.soil_ph,
          frost_hardiness_c: payload.frost_hardiness_c ?? cur.frost_hardiness_c,
          spacing_cm: payload.spacing_cm ?? cur.spacing_cm,
          winter_shelter_required: payload.schedule?.winter_shelter_required,
        }
      )
    : cur.passport;

  db.prepare(
    `UPDATE crops SET
      name = ?, latin_name = ?, category = ?, short_desc = ?, difficulty = ?,
      sun_requirement = ?, soil_ph = ?, soil_type = ?, watering_freq = ?,
      frost_hardiness_c = ?, spacing_cm = ?, planting_depth_cm = ?,
      pit_width_cm = ?, pit_depth_cm = ?, root_collar_offset_cm = ?,
      cover_image = ?, visual_profile = ?, passport = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    payload.name?.trim() ?? cur.name,
    payload.latin_name?.trim() ?? cur.latin_name,
    nextCategory,
    payload.short_desc?.trim() ?? cur.short_desc,
    payload.difficulty ?? cur.difficulty,
    payload.sun_requirement ?? cur.sun_requirement,
    payload.soil_ph ?? cur.soil_ph,
    payload.soil_type ?? cur.soil_type,
    payload.watering_freq ?? cur.watering_freq,
    Number.isFinite(Number(payload.frost_hardiness_c)) ? Number(payload.frost_hardiness_c) : cur.frost_hardiness_c,
    Number(payload.spacing_cm ?? cur.spacing_cm),
    Number(payload.planting_depth_cm ?? cur.planting_depth_cm),
    Number(payload.pit_width_cm ?? cur.pit_width_cm),
    Number(payload.pit_depth_cm ?? cur.pit_depth_cm),
    Number(payload.root_collar_offset_cm ?? cur.root_collar_offset_cm),
    payload.cover_image?.trim() || cur.cover_image,
    JSON.stringify(nextVisual),
    JSON.stringify(nextPassport),
    id
  );

  if (payload.schedule) {
    const s = payload.schedule;
    let targetRegionId: number | null = null;
    if (payload.region_slug && payload.region_slug !== "central") {
      const reg = getRegionBySlug(payload.region_slug);
      targetRegionId = reg ? reg.id : null;
    }

    const existingSched =
      targetRegionId === null
        ? db
            .prepare("SELECT id FROM crop_regional_data WHERE crop_id = ? AND region_id IS NULL")
            .get(id)
        : db
            .prepare("SELECT id FROM crop_regional_data WHERE crop_id = ? AND region_id = ?")
            .get(id, targetRegionId);

    if (existingSched && typeof (existingSched as { id: number }).id === "number") {
      db.prepare(
        `UPDATE crop_regional_data SET
          planting_months = ?, planting_guide = ?, care_months = ?, care_guide = ?,
          pruning_months = ?, pruning_guide = ?, treatment_months = ?, treatment_guide = ?,
          harvest_months = ?, regional_notes = ?, recommended_cultivars = ?,
          winter_shelter_required = ?
         WHERE id = ?`
      ).run(
        JSON.stringify(s.planting_months),
        s.planting_guide,
        JSON.stringify(s.care_months),
        s.care_guide,
        JSON.stringify(s.pruning_months),
        s.pruning_guide,
        JSON.stringify(s.treatment_months),
        s.treatment_guide,
        JSON.stringify(s.harvest_months),
        s.regional_notes,
        s.recommended_cultivars,
        s.winter_shelter_required ? 1 : 0,
        (existingSched as { id: number }).id
      );
    } else {
      db.prepare(
        `INSERT INTO crop_regional_data (
          crop_id, region_id, planting_months, planting_guide, care_months, care_guide,
          pruning_months, pruning_guide, treatment_months, treatment_guide,
          harvest_months, regional_notes, recommended_cultivars, winter_shelter_required
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        targetRegionId,
        JSON.stringify(s.planting_months),
        s.planting_guide,
        JSON.stringify(s.care_months),
        s.care_guide,
        JSON.stringify(s.pruning_months),
        s.pruning_guide,
        JSON.stringify(s.treatment_months),
        s.treatment_guide,
        JSON.stringify(s.harvest_months),
        s.regional_notes,
        s.recommended_cultivars,
        s.winter_shelter_required ? 1 : 0
      );
    }
  }

  return getCropDetail(String(id), payload.region_slug);
}

export function deleteCrop(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM crops WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function addCropMedia(
  cropId: number,
  input: {
    title: string;
    caption?: string;
    media_type: MediaType;
    url: string;
    stage?: MediaStage;
  }
): CropMedia {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO crop_media (crop_id, title, caption, media_type, url, stage, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM crop_media WHERE crop_id = ?))`
    )
    .run(
      cropId,
      input.title.trim(),
      (input.caption || "").trim(),
      input.media_type,
      input.url.trim(),
      input.stage || "general",
      cropId
    );
  const row = db
    .prepare("SELECT * FROM crop_media WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return {
    id: Number(row.id),
    crop_id: Number(row.crop_id),
    title: String(row.title),
    caption: String(row.caption || ""),
    media_type: row.media_type as MediaType,
    url: String(row.url),
    stage: row.stage as MediaStage,
    sort_order: Number(row.sort_order),
    created_at: String(row.created_at),
  };
}

export function deleteCropMedia(cropId: number, mediaId: number): boolean {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM crop_media WHERE id = ? AND crop_id = ?")
    .run(mediaId, cropId);
  return Number(res.changes) > 0;
}

function slugify(text: string): string {
  const cyrMap: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return text
    .toLowerCase()
    .split("")
    .map((ch) => cyrMap[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}
