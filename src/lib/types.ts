export type CropCategory =
  | "fruit_trees"
  | "berry_bushes"
  | "berries"
  | "vegetables"
  | "vines"
  | "ornamentals";

export type CropHabit = "tree" | "bush" | "vine" | "rosette" | "herbaceous";

export type MediaType = "image" | "gif" | "video";

export type MediaStage =
  | "general"
  | "planting"
  | "pruning"
  | "treatment"
  | "care"
  | "harvest";

export interface Region {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  climate_zone: string;
  frost_free_days: number;
  avg_last_frost: string;
  avg_first_frost: string;
  shift_days: number;
  winter_min_c: number;
  notes: string;
  is_custom: number;
}

export interface VisualProfile {
  habit: CropHabit;
  leafColor: string;
  leafColorAutumn: string;
  fruitColor: string;
  fruitSecondaryColor?: string;
  blossomColor: string;
  barkColor: string;
  fruitShape: "round" | "pear" | "cluster" | "berry" | "elongated" | "flower";
  pruningStyle: string;
  pruningSteps: {
    title: string;
    description: string;
    tip: string;
  }[];
  plantingLayers: {
    drainageCm: number;
    drainageMaterial: string;
    soilMix: string;
    collarRule: string;
    mulchMaterial: string;
  };
  stages: {
    monthRange: [number, number];
    name: string;
    description: string;
    visualState: "dormant" | "budding" | "blooming" | "fruiting" | "harvest" | "autumn";
  }[];
}

export interface RegionalSchedule {
  id?: number;
  crop_id?: number;
  region_id: number | null;
  region_slug?: string;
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
  is_computed?: boolean;
}

export interface CropMedia {
  id: number;
  crop_id: number;
  title: string;
  caption: string;
  media_type: MediaType;
  url: string;
  stage: MediaStage;
  sort_order: number;
  created_at: string;
}

import type { CropPassport } from "./crop-standard";

export type {
  BeginnerMistake,
  ChecklistItemResult,
  CropCompletenessReport,
  CropPassport,
  CropStandardGroup,
  CultivationEnvironments,
  CultivationModeSpec,
  DiagnosticRow,
  GreenhouseSeasonBlock,
  MonthlyCalendarRow,
  PassportSectionMeta,
  PassportTabKey,
  SeasonalCareBlock,
  TrainingVariant,
} from "./crop-standard";

export interface CropBase {
  id: number;
  slug: string;
  name: string;
  latin_name: string;
  category: CropCategory;
  short_desc: string;
  difficulty: "Лёгкий" | "Средний" | "Требует внимания";
  sun_requirement: string;
  soil_ph: string;
  soil_type: string;
  watering_freq: string;
  frost_hardiness_c: number;
  spacing_cm: number;
  planting_depth_cm: number;
  pit_width_cm: number;
  pit_depth_cm: number;
  root_collar_offset_cm: number;
  cover_image: string;
  visual_profile: VisualProfile;
  passport: CropPassport;
  created_at: string;
  updated_at: string;
}

export interface CropWithRegion extends CropBase {
  schedule: RegionalSchedule;
  media_count: number;
  media?: CropMedia[];
  all_regional_overrides?: RegionalSchedule[];
}

export const CATEGORY_LABELS: Record<CropCategory, string> = {
  fruit_trees: "Плодовые деревья",
  berry_bushes: "Ягодные кустарники",
  berries: "Ягодные культуры",
  vines: "Виноград и лианы",
  vegetables: "Овощные культуры",
  ornamentals: "Декоративные",
};

export const CATEGORY_ORDER: CropCategory[] = [
  "fruit_trees",
  "berry_bushes",
  "berries",
  "vines",
  "vegetables",
  "ornamentals",
];

export function compareCropsByCategoryAndName(
  a: { category: string; name: string },
  b: { category: string; name: string }
): number {
  const ia = CATEGORY_ORDER.indexOf(a.category as CropCategory);
  const ib = CATEGORY_ORDER.indexOf(b.category as CropCategory);
  const oa = ia === -1 ? 999 : ia;
  const ob = ib === -1 ? 999 : ib;
  if (oa !== ob) return oa - ob;
  return a.name.localeCompare(b.name, "ru", { sensitivity: "base" });
}

export const MONTH_SHORT = [
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек",
];

export const MONTH_FULL = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export const STAGE_LABELS: Record<MediaStage, string> = {
  general: "Общий вид",
  planting: "Посадка",
  pruning: "Обрезка",
  treatment: "Обработка",
  care: "Уход",
  harvest: "Урожай",
};
