import type { CropCategory } from "./types";

export type CropStandardGroup =
  | "vegetable"
  | "fruit_tree"
  | "berry"
  | "vine"
  | "ornamental";

export type PassportTabKey =
  | "basics"
  | "seasons"
  | "care"
  | "diagnosis"
  | "plan";

export interface SeasonalCareBlock {
  period: string;
  mustDo: string;
  optionalDo: string;
  mustNotDo: string;
  inspectYoung?: string;
  inspectMature?: string;
  inspect?: string;
  risks: string;
}

export interface BeginnerMistake {
  mistake: string;
  consequence: string;
  fix: string;
}

export interface DiagnosticRow {
  symptom: string;
  cause: string;
  checkFirst: string;
  action: string;
}

export interface MonthlyCalendarRow {
  month: number; // 1..12
  tasks: string;
  attention: string;
  criticalRisks: string;
}

export interface TrainingVariant {
  id: string;
  name: string;
  diagramKey: string;
  bestFor: string;
  heightOrScale: string;
  summary: string;
  steps: string[];
  pros: string;
  cons: string;
  beforeLabel: string;
  afterLabel: string;
}

export interface CultivationModeSpec {
  timing: string;
  varieties: string;
  microclimate: string;
  wateringAndFeeding: string;
  training: string;
  risks: string;
}

export interface GreenhouseSeasonBlock {
  season: string;
  washing: string;
  disinfection: string;
  soilWork: string;
  structureCheck: string;
}

export interface CultivationEnvironments {
  openGroundAndTunnel: CultivationModeSpec;
  greenhouse: CultivationModeSpec;
  greenhouseSeasonalCare: GreenhouseSeasonBlock[];
}

export interface CropPassport {
  /** 1. Краткий профиль культуры */
  profile: {
    lifecycle: string;
    regionFit: string;
    bearingAge: string;
    purpose: string;
    cultivationModes: string;
  };
  /** 2. Выбор сорта, типа и подвоя */
  varieties: {
    typesAndGroups: string;
    forBeginner: string;
    rootstockOrMethod: string;
    selectionCriteria: string;
    selectionMistakes: string;
  };
  /** 3. Место, почва, предшественники и соседи */
  siteAndConditions: {
    microclimateAndTemp: string;
    soilAndDrainage: string;
    groundwaterAndRelief: string;
    pollinatorsOrSupport: string;
    predecessors: string;
    companionsGood: string;
    companionsBad: string;
  };
  /** 4. Посев, рассада и посадка */
  plantingDetails: {
    bestTiming: string;
    seedlingOrSeedPrep: string;
    sitePrep: string;
    spacingAndDepth: string;
    afterPlanting: string;
    goodStartSigns: string;
  };
  /** 5. Уход по сезонам (7 сезонов) / фазам (6 фаз для овощей) */
  seasonalCare: SeasonalCareBlock[];
  /** 6. Полив */
  watering: {
    afterPlanting: string;
    growthAndFruiting: string;
    heatAndCold: string;
    reductionOrAutumn: string;
    overwateringSigns: string;
    underwateringSigns: string;
  };
  /** 7. Подкормки */
  feeding: {
    youngOrStart: string;
    fruitingOrMature: string;
    nitrogenRule: string;
    keyElements: string;
    safeBeginnerPlan: string;
    deficiencyAndExcess: string;
    mineralPreparations: string;
    organicAnalogs: string;
    compatibilityWarnings: string;
  };
  /** 8. Формировка, обрезка и опоры */
  trainingAndPruning: {
    formOrMethod: string;
    youngAndYearly: string;
    fruitingWoodOrRules: string;
    mustRemove: string;
    mustNotRemove: string;
    timingAndSafety: string;
    generalPrinciples: string;
    varietyNuances: string;
    trainingVariants: TrainingVariant[];
  };
  /** 9. Цветение, опыление, завязь и плодоношение */
  pollinationAndFruiting?: {
    pollinators: string;
    pollinationIssues: string;
    thinningAndPeriodicity: string;
    qualityFactors: string;
  };
  /** 10. Болезни, вредители и проблемы */
  pestsAndDiseases: {
    mainDiseases: string;
    mainPests: string;
    regionalHotspots: string;
    earlySymptoms: string;
    prevention: string;
    firstActions: string;
    stressDifferential: string;
  };
  /** 11. Урожай и хранение (для декоративных — волны цветения и срезка) */
  harvestAndStorage: {
    firstAndWindow: string;
    ripenessSigns: string;
    pickingRules: string;
    beginnerYieldNorm: string;
    storageAndProcessing: string;
  };
  /** 12. После уборки (для декоративных — после волн цветения и осень) */
  postHarvest: {
    cleanupAndSanitation: string;
    soilOrNutrition: string;
    nextSeasonPrep: string;
  };
  /** 13. Перезимовка и защита (для овощей — защита от заморозков) */
  wintering?: {
    shelterNeeded: string;
    threatList: string;
    prepAndCover: string;
    springUncover: string;
  };
  /** 14. Типичные ошибки новичков (10 шт.) */
  beginnerMistakes: BeginnerMistake[];
  /** 15. Быстрая диагностика (таблица) */
  diagnostics: DiagnosticRow[];
  /** 16. Календарь работ (12 месяцев) */
  monthlyCalendar: MonthlyCalendarRow[];
  /** 17. Минимальный безопасный план для новичка */
  beginnerPlan: {
    mustDo: string[];
    niceToHave: string[];
    skipFirstYear: string[];
    simpleScenario: string;
  };
  /** 18. Открытый грунт / парник vs Теплица и сезонный уход за теплицей (обязательно для овощей) */
  cultivationEnvironments?: CultivationEnvironments;
  _userEdited?: boolean;
}

export interface PassportSectionMeta {
  id: keyof Omit<CropPassport, "_userEdited">;
  number: number;
  title: string;
  groupTitles?: Partial<Record<CropStandardGroup, string>>;
  tab: PassportTabKey;
  requiredFor: CropStandardGroup[];
}

export const STANDARD_GROUP_LABELS: Record<CropStandardGroup, string> = {
  vegetable: "Овощная культура (16 разделов · ОГ + теплица)",
  fruit_tree: "Плодовое дерево (17 разделов)",
  berry: "Ягодная культура (16 разделов)",
  vine: "Виноград / лиана (17 разделов)",
  ornamental: "Декоративная культура (16 разделов)",
};

export const PASSPORT_TAB_LABELS: Record<PassportTabKey, string> = {
  basics: "1. Профиль, сорт и посадка",
  seasons: "2. Сезоны, полив и питание",
  care: "3. Обрезка, защита, урожай и зима",
  diagnosis: "4. Ошибки и диагностика",
  plan: "5. Календарь и план новичка",
};

export function getStandardGroup(category: CropCategory): CropStandardGroup {
  if (category === "vegetables") return "vegetable";
  if (category === "fruit_trees") return "fruit_tree";
  if (category === "vines") return "vine";
  if (category === "ornamentals") return "ornamental";
  return "berry";
}

export const CROP_STANDARD_SECTIONS: PassportSectionMeta[] = [
  {
    id: "profile",
    number: 1,
    title: "Краткий профиль культуры",
    tab: "basics",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "varieties",
    number: 2,
    title: "Выбор сорта и типа",
    groupTitles: {
      fruit_tree: "Выбор сорта и подвоя",
      vine: "Выбор сорта и срока созревания",
      ornamental: "Выбор группы и сорта",
    },
    tab: "basics",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "siteAndConditions",
    number: 3,
    title: "Место, условия и соседи",
    groupTitles: {
      fruit_tree: "Место посадки, УГВ и опылители",
    },
    tab: "basics",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "plantingDetails",
    number: 4,
    title: "Посадка",
    groupTitles: {
      vegetable: "Посев, рассада и посадка",
    },
    tab: "basics",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "seasonalCare",
    number: 5,
    title: "Уход по сезонам",
    groupTitles: {
      vegetable: "Уход по сезонам и фазам (6 фаз)",
      fruit_tree: "Уход по сезонам (7 сезонов)",
      berry: "Уход по сезонам (7 сезонов)",
      vine: "Уход по сезонам (7 сезонов)",
      ornamental: "Уход по сезонам (7 сезонов)",
    },
    tab: "seasons",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "watering",
    number: 6,
    title: "Полив (перелив vs недолив)",
    tab: "seasons",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "feeding",
    number: 7,
    title: "Подкормки: готовые препараты, органика и совместимость",
    tab: "seasons",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "trainingAndPruning",
    number: 8,
    title: "Формировка, обрезка и опоры",
    groupTitles: {
      vegetable: "Формировка и агротехника",
      fruit_tree: "Формировка и обрезка кроны",
      vine: "Формировка, шпалера и зелёные операции",
    },
    tab: "care",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "pollinationAndFruiting",
    number: 9,
    title: "Цветение, завязь и плодоношение",
    tab: "care",
    requiredFor: ["fruit_tree", "vine"],
  },
  {
    id: "pestsAndDiseases",
    number: 10,
    title: "Болезни, вредители и отличие от стрессов",
    tab: "care",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "harvestAndStorage",
    number: 11,
    title: "Урожай и хранение",
    groupTitles: {
      ornamental: "Волны цветения и срезка",
    },
    tab: "care",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "postHarvest",
    number: 12,
    title: "После сбора урожая",
    groupTitles: {
      vegetable: "После уборки",
      ornamental: "После волн цветения и осень",
    },
    tab: "care",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "wintering",
    number: 13,
    title: "Перезимовка и защита",
    groupTitles: {
      vegetable: "Защита от возвратных заморозков",
      berry: "Подготовка к зиме и укрытие",
      ornamental: "Перезимовка и сухое укрытие",
    },
    tab: "care",
    requiredFor: ["fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "beginnerMistakes",
    number: 14,
    title: "Типичные ошибки новичков (10 шт.)",
    tab: "diagnosis",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "diagnostics",
    number: 15,
    title: "Быстрая диагностика (таблица)",
    tab: "diagnosis",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "monthlyCalendar",
    number: 16,
    title: "Календарь работ (12 месяцев)",
    tab: "plan",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "beginnerPlan",
    number: 17,
    title: "Минимальный безопасный план для новичка",
    tab: "plan",
    requiredFor: ["vegetable", "fruit_tree", "berry", "vine", "ornamental"],
  },
  {
    id: "cultivationEnvironments",
    number: 18,
    title: "Открытый грунт / парник vs Теплица и уход за теплицей",
    tab: "basics",
    requiredFor: ["vegetable"],
  },
];

export function getSectionTitle(
  meta: PassportSectionMeta,
  group: CropStandardGroup
): string {
  return meta.groupTitles?.[group] || meta.title;
}

function nonEmpty(v: unknown): boolean {
  return typeof v === "string" && v.trim().length > 0;
}

function allFilled(obj: Record<string, unknown> | undefined, keys: string[]): boolean {
  if (!obj) return false;
  return keys.every((k) => nonEmpty(obj[k]));
}

function countFilled(obj: Record<string, unknown> | undefined, keys: string[]): number {
  if (!obj) return 0;
  return keys.filter((k) => nonEmpty(obj[k])).length;
}

export interface ChecklistItemResult {
  id: PassportSectionMeta["id"];
  number: number;
  title: string;
  tab: PassportTabKey;
  required: boolean;
  filled: boolean;
  detail: string;
}

export interface CropCompletenessReport {
  group: CropStandardGroup;
  groupLabel: string;
  completed: number;
  total: number;
  percent: number;
  items: ChecklistItemResult[];
}

export function evaluateCropCompleteness(
  category: CropCategory,
  passport: CropPassport | null | undefined
): CropCompletenessReport {
  const group = getStandardGroup(category);
  const p = passport || undefined;

  const items: ChecklistItemResult[] = CROP_STANDARD_SECTIONS.map((meta) => {
    const required = meta.requiredFor.includes(group);
    const title = getSectionTitle(meta, group);
    let filled = false;
    let detail = "Не заполнено";

    switch (meta.id) {
      case "profile": {
        const keys = ["lifecycle", "regionFit", "bearingAge", "purpose", "cultivationModes"];
        const c = countFilled(p?.profile as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "varieties": {
        const keys = [
          "typesAndGroups",
          "forBeginner",
          "rootstockOrMethod",
          "selectionCriteria",
          "selectionMistakes",
        ];
        const c = countFilled(p?.varieties as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "siteAndConditions": {
        const keys = [
          "microclimateAndTemp",
          "soilAndDrainage",
          "groundwaterAndRelief",
          "pollinatorsOrSupport",
          "predecessors",
          "companionsGood",
          "companionsBad",
        ];
        const c = countFilled(p?.siteAndConditions as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "plantingDetails": {
        const keys = [
          "bestTiming",
          "seedlingOrSeedPrep",
          "sitePrep",
          "spacingAndDepth",
          "afterPlanting",
          "goodStartSigns",
        ];
        const c = countFilled(p?.plantingDetails as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "seasonalCare": {
        const need = group === "vegetable" ? 6 : 7;
        const arr = p?.seasonalCare || [];
        const valid = arr.filter(
          (b) => nonEmpty(b.period) && nonEmpty(b.mustDo) && nonEmpty(b.mustNotDo) && nonEmpty(b.risks)
        ).length;
        filled = valid >= need;
        detail = `${valid}/${need} ${group === "vegetable" ? "фаз" : "сезонов"}`;
        break;
      }
      case "watering": {
        const keys = [
          "afterPlanting",
          "growthAndFruiting",
          "heatAndCold",
          "reductionOrAutumn",
          "overwateringSigns",
          "underwateringSigns",
        ];
        const c = countFilled(p?.watering as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "feeding": {
        const keys = [
          "youngOrStart",
          "fruitingOrMature",
          "nitrogenRule",
          "keyElements",
          "safeBeginnerPlan",
          "deficiencyAndExcess",
          "mineralPreparations",
          "organicAnalogs",
          "compatibilityWarnings",
        ];
        const c = countFilled(p?.feeding as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "trainingAndPruning": {
        const keys = [
          "formOrMethod",
          "youngAndYearly",
          "fruitingWoodOrRules",
          "mustRemove",
          "mustNotRemove",
          "timingAndSafety",
          "generalPrinciples",
          "varietyNuances",
        ];
        const c = countFilled(p?.trainingAndPruning as unknown as Record<string, unknown>, keys);
        const variants = (p?.trainingAndPruning?.trainingVariants || []).filter(
          (v) =>
            nonEmpty(v.name) &&
            nonEmpty(v.diagramKey) &&
            nonEmpty(v.summary) &&
            nonEmpty(v.pros) &&
            nonEmpty(v.cons) &&
            Array.isArray(v.steps) &&
            v.steps.filter(nonEmpty).length >= 2
        ).length;
        filled = c === keys.length && variants >= 2;
        detail = `${c}/${keys.length} полей + ${variants} схем`;
        break;
      }
      case "pollinationAndFruiting": {
        const keys = ["pollinators", "pollinationIssues", "thinningAndPeriodicity", "qualityFactors"];
        const c = countFilled(p?.pollinationAndFruiting as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей${required ? "" : " (опц.)"}`;
        break;
      }
      case "pestsAndDiseases": {
        const keys = [
          "mainDiseases",
          "mainPests",
          "regionalHotspots",
          "earlySymptoms",
          "prevention",
          "firstActions",
          "stressDifferential",
        ];
        const c = countFilled(p?.pestsAndDiseases as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "harvestAndStorage": {
        const keys = [
          "firstAndWindow",
          "ripenessSigns",
          "pickingRules",
          "beginnerYieldNorm",
          "storageAndProcessing",
        ];
        const c = countFilled(p?.harvestAndStorage as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "postHarvest": {
        const keys = ["cleanupAndSanitation", "soilOrNutrition", "nextSeasonPrep"];
        const c = countFilled(p?.postHarvest as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей`;
        break;
      }
      case "wintering": {
        const keys = ["shelterNeeded", "threatList", "prepAndCover", "springUncover"];
        const c = countFilled(p?.wintering as unknown as Record<string, unknown>, keys);
        filled = c === keys.length;
        detail = `${c}/${keys.length} полей${required ? "" : " (опц.)"}`;
        break;
      }
      case "beginnerMistakes": {
        const valid = (p?.beginnerMistakes || []).filter(
          (m) => nonEmpty(m.mistake) && nonEmpty(m.consequence) && nonEmpty(m.fix)
        ).length;
        filled = valid >= 10;
        detail = `${valid}/10 ошибок`;
        break;
      }
      case "diagnostics": {
        const valid = (p?.diagnostics || []).filter(
          (d) =>
            nonEmpty(d.symptom) &&
            nonEmpty(d.cause) &&
            nonEmpty(d.checkFirst) &&
            nonEmpty(d.action)
        ).length;
        filled = valid >= 6;
        detail = `${valid} строк (мин. 6)`;
        break;
      }
      case "monthlyCalendar": {
        const months = new Set(
          (p?.monthlyCalendar || [])
            .filter(
              (r) =>
                r.month >= 1 &&
                r.month <= 12 &&
                nonEmpty(r.tasks) &&
                nonEmpty(r.attention) &&
                nonEmpty(r.criticalRisks)
            )
            .map((r) => r.month)
        );
        filled = months.size === 12;
        detail = `${months.size}/12 мес.`;
        break;
      }
      case "beginnerPlan": {
        const bp = p?.beginnerPlan;
        const okMust = (bp?.mustDo || []).filter(nonEmpty).length >= 2;
        const okNice = (bp?.niceToHave || []).filter(nonEmpty).length >= 1;
        const okSkip = (bp?.skipFirstYear || []).filter(nonEmpty).length >= 1;
        const okScen = nonEmpty(bp?.simpleScenario);
        filled = okMust && okNice && okSkip && okScen;
        const parts = [okMust, okNice, okSkip, okScen].filter(Boolean).length;
        detail = `${parts}/4 блока`;
        break;
      }
      case "cultivationEnvironments": {
        const ce = p?.cultivationEnvironments;
        const modeKeys = [
          "timing",
          "varieties",
          "microclimate",
          "wateringAndFeeding",
          "training",
          "risks",
        ];
        const ogOk =
          countFilled(ce?.openGroundAndTunnel as unknown as Record<string, unknown>, modeKeys) ===
          modeKeys.length;
        const ghOk =
          countFilled(ce?.greenhouse as unknown as Record<string, unknown>, modeKeys) ===
          modeKeys.length;
        const ghSeasons = (ce?.greenhouseSeasonalCare || []).filter(
          (b) =>
            nonEmpty(b.season) &&
            nonEmpty(b.washing) &&
            nonEmpty(b.disinfection) &&
            nonEmpty(b.soilWork) &&
            nonEmpty(b.structureCheck)
        ).length;
        filled = ogOk && ghOk && ghSeasons >= 4;
        detail = `${ogOk ? "ОГ ✓" : "ОГ !"} · ${ghOk ? "Теплица ✓" : "Теплица !"} · ${ghSeasons}/4 сез.${required ? "" : " (опц.)"}`;
        break;
      }
    }

    return { id: meta.id, number: meta.number, title, tab: meta.tab, required, filled, detail };
  });

  const requiredItems = items.filter((i) => i.required);
  const completed = requiredItems.filter((i) => i.filled).length;
  const total = requiredItems.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 100;

  return {
    group,
    groupLabel: STANDARD_GROUP_LABELS[group],
    completed,
    total,
    percent,
    items,
  };
}

export interface PassportHints {
  name?: string;
  soil_ph?: string;
  frost_hardiness_c?: number;
  spacing_cm?: number;
  winter_shelter_required?: boolean;
}

export function buildDefaultPassport(
  category: CropCategory,
  hints: PassportHints = {}
): CropPassport {
  const group = getStandardGroup(category);
  const ph = hints.soil_ph || "6.0–7.0";
  const spacing = hints.spacing_cm ? `${hints.spacing_cm} см` : "по размеру взрослого растения";
  const frost = hints.frost_hardiness_c ?? (group === "vegetable" ? 0 : -25);
  const shelter = hints.winter_shelter_required ?? false;

  const isVeg = group === "vegetable";
  const isTreeOrVine = group === "fruit_tree" || group === "vine";

  const seasonalCare: SeasonalCareBlock[] = isVeg
    ? [
        {
          period: "Подготовка до посева",
          mustDo: "Проверить всхожесть семян, подготовить рыхлую плодородную грядку и прогреть почву до +12…+15 °C.",
          optionalDo: "Внести перегной (4–5 кг/м²) и золу (1 стакан/м²), накрыть грядку плёнкой для прогрева.",
          mustNotDo: "Не высаживать в холодную переувлажнённую землю и на место культур того же семейства.",
          inspect: "Температура почвы на глубине 10 см, влажность кома, чистота от сорняков.",
          risks: "Гниение семян и задержка старта при холодной почве.",
        },
        {
          period: "Всходы / приживание рассады",
          mustDo: "Обеспечить свет, умеренную влажность и притенение в первые 3–5 дней после высадки.",
          optionalDo: "Накрыть дуги спанбондом-30…42 на ночь при угрозе понижения ниже +8 °C.",
          mustNotDo: "Не заливать ледяной водой и не давать ударные дозы азота сразу после пересадки.",
          inspect: "Тургор листьев утром, отсутствие полегания стебля у земли («чёрная ножка»).",
          risks: "Возвратные заморозки в мае, солнечный ожог, прикорневые гнили.",
        },
        {
          period: "Активный рост",
          mustDo: "Регулярно рыхлить/мульчировать, подвязать при необходимости и провести первую подкормку.",
          optionalDo: "Органо-минеральная подкормка и профилактическое опрыскивание биофунгицидом.",
          mustNotDo: "Не загущать посадки и не повреждать поверхностные корни глубокой тяпкой.",
          inspect: "Цвет и упругость верхушки, скорость прироста, наличие тли на нижней стороне листа.",
          risks: "Жирование от лишнего азота, пересыхание верхнего слоя почвы.",
        },
        {
          period: "Цветение и завязывание",
          mustDo: "Поддерживать ровный полив под корень, проветривать теплицу утром и днём.",
          optionalDo: "Лёгкое встряхивание цветущих кистей или внекорневая подкормка бором.",
          mustNotDo: "Не поливать по цветкам и не закрывать теплицу наглухо в жару выше +28 °C.",
          inspect: "Осыпание бутонов, процент завязавшихся плодов, влажность воздуха в теплице.",
          risks: "Стерильность пыльцы в жару, осыпание завязей из-за перепада температур.",
        },
        {
          period: "Налив и рост урожая",
          mustDo: "Перейти на калийно-фосфорные подкормки, регулярно собирать зрелые плоды и удалять больные листья.",
          optionalDo: "Подложить мульчу под плоды, прищипнуть верхушку в августе для дозревания.",
          mustNotDo: "Не давать резких скачков «засуха → потоп» (вызывает растрескивание плодов).",
          inspect: "Равномерность окраски, признаки фитофторы/гнилей и вредителей.",
          risks: "Вершинная и серая гниль, растрескивание, резкий рост влажности в августе.",
        },
        {
          period: "Конец сезона",
          mustDo: "Снять весь урожай до первых заморозков, полностью убрать растительные остатки с грядки.",
          optionalDo: "Посеять сидераты (фацелию, вику-овёс или рожь; горчицу — кроме крестоцветных) и промыть/проветрить теплицу.",
          mustNotDo: "Не закладывать в компост ботву с признаками грибковых болезней.",
          inspect: "Чистота почвы, состояние опор и плёнки/поликарбоната.",
          risks: "Зимовка спор патогенов и вредителей в растительных остатках.",
        },
      ]
    : [
        {
          period: "Зима",
          mustDo: "Контролировать снежный покров, защищать от грызунов и проверять целостность укрытий (если применяются).",
          optionalDo: "При оттепелях осторожно стряхивать тяжёлый мокрый снег с ветвей.",
          mustNotDo: "Не обрезать при морозах ниже -5 °C и не оставлять голой кору при резких оттепелях.",
          inspectYoung: "Целостность обвязки штамба, отсутствие подкопа мышами, плотность снега вокруг корней.",
          inspectMature: "Отсутствие разломов скелетных ветвей и трещин коры (морозобоин).",
          risks: "Иссушение побегов, солнечные ожоги в феврале, повреждение грызунами.",
        },
        {
          period: "Ранняя весна",
          mustDo: "Провести санитарную и формирующую обрезку до сокодвижения, сделать обработку медью по спящим почкам.",
          optionalDo: "Приоткрыть торцы зимних укрытий на проветривание в пасмурную погоду.",
          mustNotDo: "Не затягивать со снятием плёночных укрытий и не обрабатывать в мороз/дождь.",
          inspectYoung: "Состояние почек после зимы, целостность прививки и отсутствие выпревания.",
          inspectMature: "Подмёрзшие концы, зимующие кладки вредителей, состояние старых срезов.",
          risks: "Выпревание под укрытием, раннее пробуждение почек в оттепель.",
        },
        {
          period: "Весна",
          mustDo: "Внести первую азотную подкормку, замульчировать приствольный круг/грядку и защитить бутоны от болезней.",
          optionalDo: "Приготовить спанбонд на случай майских возвратных заморозков ниже 0 °C.",
          mustNotDo: "Не опрыскивать инсектицидами в фазу массового цветения (опасно для пчёл!).",
          inspectYoung: "Равномерность распускания листьев и отсутствие перетяжек от подвязок.",
          inspectMature: "Активность опыления, отсутствие цветоеда, тли и усыхания соцветий.",
          risks: "Майские заморозки по цветкам, вспышка грибковых болезней во влажную весну.",
        },
        {
          period: "Начало лета",
          mustDo: "Обеспечить глубокий регулярный полив, проконтролировать завязь и первые симптомы вредителей.",
          optionalDo: "Провести зелёные операции (прищипка волчков/лишних побегов) и подкормку по листу.",
          mustNotDo: "Не допускать пересушки почвы в момент формирования завязей.",
          inspectYoung: "Прирост побегов текущего года (хорошо — 15–30+ см в зависимости от вида).",
          inspectMature: "Осыпание завязей, первые пятна парши/пятнистостей, колонии тли и клеща.",
          risks: "Засуха в июне, повреждение гусеницами, загущение кроны/куста.",
        },
        {
          period: "Пик лета",
          mustDo: "Поливать в засуху под корень, защищать урожай биопрепаратами и собирать созревающие плоды/ягоды.",
          optionalDo: "Поставить подпорки под тяжёлые ветви и обновить мульчу.",
          mustNotDo: "Не давать высокие дозы азота после середины июля — побеги не вызреют к зиме.",
          inspectYoung: "Устойчивость к жаре, отсутствие хлороза и солнечных ожогов на листьях.",
          inspectMature: "Качество и плотность плодов, очаги гнилей после затяжных дождей.",
          risks: "Перегрев корней, грибковые гнили в сырую тёплую погоду, плодожорка.",
        },
        {
          period: "Конец лета",
          mustDo: "Убрать урожай, внести фосфорно-калийное питание для вызревания древесины и закладки почек.",
          optionalDo: "Вырезать отплодоносившие побеги (для ягодников) и провести профилактику пятнистостей.",
          mustNotDo: "Не заливать культуру без необходимости и не стимулировать новый рост азотом.",
          inspectYoung: "Начало одревеснения молодых побегов и чистота листвы.",
          inspectMature: "Истощение куста/дерева после урожая, состояние листвы на предмет раннего листопада.",
          risks: "Вторичный рост невызревших побегов, ослабление перед зимой.",
        },
        {
          period: "Осень",
          mustDo: "Собрать опавшую больную листву/падалицу, сделать влагозарядковый полив и подготовить защиту на зиму.",
          optionalDo: "Провести осеннюю побелку штамбов и искореняющую обработку по опавшей листве.",
          mustNotDo: "Не укрывать на зиму слишком рано при стабильно плюсовых температурах (выпреет).",
          inspectYoung: "Уровень корневой шейки, крепёж опор и готовность защиты от грызунов.",
          inspectMature: "Чистота приствольного круга, отсутствие открытых крупных ран и дупел.",
          risks: "Зимнее иссушение при сухой осени, выпревание при раннем укрытии, мыши.",
        },
      ];

  const baseCalendar: MonthlyCalendarRow[] = [
    { month: 1, tasks: isVeg ? "Проверка запаса семян и грунта, план севооборота." : "Зимний покой: контроль снега, укрытий и следов грызунов.", attention: isVeg ? "Срок годности семян." : "Устойчивость укрытий и ветвей под снегом.", criticalRisks: isVeg ? "Просроченные семена." : "Морозные повреждения и грызуны." },
    { month: 2, tasks: isVeg ? "Проверка ламп и ёмкостей; выбор районированных сортов для вашего региона." : "Осмотр штамбов/кустов, обновление побелки в оттепель.", attention: isVeg ? "Подготовка грунта." : "Яркое февральское солнце и оттепели.", criticalRisks: isVeg ? "Дефицит света для ранней рассады." : "Солнечные ожоги и морозобоины." },
    { month: 3, tasks: isVeg ? "Посев на рассаду (по срокам культуры) и досветка." : "Санитарная обрезка до сокодвижения, контроль укрытий.", attention: isVeg ? "Температура всходов +22…+25 °C." : "Температура при обрезке не ниже -5 °C.", criticalRisks: isVeg ? "Вытягивание рассады, чёрная ножка." : "Обрезка в мороз, подопревание под плёнкой." },
    { month: 4, tasks: isVeg ? "Пикировка/закаливание рассады, подготовка грядок." : "Обработка медью по почкам, снятие укрытий, весенняя посадка.", attention: isVeg ? "Прогрев почвы." : "Фаза зелёного конуса.", criticalRisks: isVeg ? "Перерастание рассады." : "Заморозки, ожог открытых растений солнцем." },
    { month: 5, tasks: isVeg ? "Высадка в теплицу/ОГ под дуги после прогрева земли." : "Защита по розовому бутону, азот, мульчирование.", attention: isVeg ? "Ночные минимумы." : "Заморозки в цветение.", criticalRisks: isVeg ? "Гибель рассады от майского заморозка." : "Потеря завязи, опрыскивание по цветкам." },
    { month: 6, tasks: isVeg ? "Формировка, подвязка, полив под корень, профилактика." : "Полив на завязь, контроль тли и пятнистостей, зелёные операции.", attention: isVeg ? "Проветривание теплицы." : "Регулярность влаги.", criticalRisks: isVeg ? "Перелив холодной водой." : "Июньская засуха и вредители." },
    { month: 7, tasks: isVeg ? "Регулярные подкормки P/K, сбор первых плодов." : "Полив в жару, биозащита, сбор раннего урожая.", attention: isVeg ? "Удаление старых нижних листьев." : "Начало налива и защита от гнилей.", criticalRisks: isVeg ? "Фитофтора/пероноспороз и жара." : "Солнечные ожоги плодов, избыток азота." },
    { month: 8, tasks: isVeg ? "Массовый сбор, сокращение полива при дозревании, прищипка." : "Сбор урожая, фосфорно-калийное питание, санитарная вырезка.", attention: isVeg ? "Холодные росы." : "Вызревание побегов к зиме.", criticalRisks: isVeg ? "Вспышка гнилей в августе." : "Азотная подкормка (невызревание древесины)." },
    { month: 9, tasks: isVeg ? "Завершение сборов, уборка ботвы, посев сидератов." : "Сбор поздних сортов, осенняя посадка, влагозарядковый полив.", attention: isVeg ? "Дезинфекция грядки." : "Влажность почвы в корневой зоне.", criticalRisks: isVeg ? "Заморозки по неубранному урожаю." : "Уход в зиму с сухой почвой." },
    { month: 10, tasks: isVeg ? "Осенняя заправка грядки, очистка и мытьё теплицы." : "Уборка листвы, побелка штамбов, искореняющая обработка, подготовка укрытий.", attention: isVeg ? "Закрытие сезона." : "Стабильное похолодание до -3…-5 °C.", criticalRisks: isVeg ? "Хранение больных остатков на участке." : "Раннее укрытие в тёплую погоду." },
    { month: 11, tasks: isVeg ? "Консервация теплицы, снятие снега при обильных осадках." : "Финальная установка укрытий при устойчивом минусе, защита от мышей.", attention: isVeg ? "Устойчивость каркаса." : "Сухость под укрытием.", criticalRisks: isVeg ? "Снеговая нагрузка на поликарбонат." : "Вымерзание при бесснежном морозе." },
    { month: 12, tasks: isVeg ? "Хранение урожая, планирование схем посадки на весну." : "Осмотр укрытий и приствольных кругов после первых снегопадов.", attention: isVeg ? "Температура и влажность погреба." : "Защита штамбов снегом.", criticalRisks: isVeg ? "Гнили при хранении." : "Мыши и ледяная корка." },
  ];

  const genericMistakes: BeginnerMistake[] = [
    { mistake: "Посадка в затенённом сыром углу", consequence: "Слабый рост, кислые плоды и постоянные грибковые болезни.", fix: "Выбрать солнечное проветриваемое место с дренажом." },
    { mistake: "Загущённая посадка ближе нормы", consequence: "Плохое проветривание, вспышка гнилей и мелкий урожай.", fix: `Соблюдать шаг ${spacing} и формировать светлый куст/крону.` },
    { mistake: "Неверная глубина посадки / засыпка шейки", consequence: "Подопревание коры или угнетение роста с первого сезона.", fix: "Проверить правило корневой шейки именно для этой культуры." },
    { mistake: "Частый поверхностный полив по листьям", consequence: "Корни остаются сухими, а мокрая листва провоцирует грибки.", fix: "Поливать редко, но глубоко, строго под корень." },
    { mistake: "Перекорм азотом во второй половине сезона", consequence: "Буйная зелень вместо урожая, плохое вызревание к зиме.", fix: "Азот — только весной и в начале лета; с конца июля — P/K." },
    { mistake: "Полный отказ от профилактики болезней", consequence: "При появлении пятен лечить уже сложнее и приходится терять урожай.", fix: "Делать базовую профилактику (медь весной / био летом)." },
    { mistake: "Опрыскивание инсектицидами во время цветения", consequence: "Гибель пчёл и отсутствие опыления (нет завязей).", fix: "Обрабатывать только до распускания бутонов или после цветения." },
    { mistake: "Оставление больных листьев и падалицы под растением", consequence: "Зимовка спор грибков и повторное заражение весной.", fix: "Регулярно убирать и утилизировать больные остатки." },
    { mistake: "Слишком раннее или герметичное зимнее укрытие", consequence: "Выпревание почек и коры при осенних и зимних оттепелях.", fix: "Ставить дышащий спанбонд при стабильном минусе (-3…-5 °C)." },
    { mistake: "Выбор нерайонированного сорта по красивой картинке", consequence: "Подмерзание зимой или нехватка тепла для вызревания в вашем регионе.", fix: "Выбирать районированные сорта для вашего региона с устойчивостью к болезням." },
  ];

  const genericDiagnostics: DiagnosticRow[] = [
    { symptom: "Бледные или желтоватые листья", cause: "Дефицит азота, железа или переувлажнение", checkFirst: "Влажность почвы и pH", action: "Подсушить при переливе; при сухом грунте — азот (весной) или хелат железа." },
    { symptom: "Увядание днём при влажной земле", cause: "Перелив, загнивание корней или перегрев", checkFirst: "Корневую шейку и запах почвы", action: "Прекратить полив, прорыхлить, пролить биофунгицидом и притенить." },
    { symptom: "Скручивание листьев и липкий налёт", cause: "Колонии тли на молодых верхушках", checkFirst: "Обратную сторону молодых листьев", action: "Обработать биопрепаратом («Фитоверм») или смыть мыльно-зольным настоем." },
    { symptom: "Белый мучнистый налёт на листьях", cause: "Мучнистая роса", checkFirst: "Влажность и загущённость посадки", action: "Проредить, обработать «Топаз»/«Скор» или «Фитоспорин» (до сбора)." },
    { symptom: "Осыпание цветков и завязей", cause: "Заморозок, жара, засуха или нет опылителя", checkFirst: "Погоду в цветение и влажность грунта", action: "Выровнять полив; для перекрёстных культур подсадить сорт-опылитель." },
    { symptom: "Красноватый/фиолетовый оттенок листьев", cause: "Холодная почва или дефицит фосфора", checkFirst: "Ночную температуру почвы", action: "Прогреть/замульчировать почву и дать растворимый фосфор." },
    { symptom: "Подсыхание краёв листьев («краевой ожог»)", cause: "Дефицит калия или ожог удобрением", checkFirst: "Недавние подкормки и жару", action: "Пролить чистой водой и внести сульфат калия по инструкции." },
  ];

  return {
    profile: {
      lifecycle: isVeg ? "Однолетняя культура в практике огородника." : "Многолетняя садовая культура.",
      regionFit: `Подходит для умеренного климата (при соблюдении сроков вашего региона и зимостойкости до ${frost} °C).`,
      bearingAge: isVeg ? "Урожай в год посева (в среднем 60–110 дней)." : "Полноценное плодоношение / цветение на 2–4 год (уточните под сорт).",
      purpose: group === "ornamental" ? "Декоративность сада, повторное цветение, срезка." : "Свежее потребление, заготовки, хранение или переработка.",
      cultivationModes: isVeg ? "Открытый грунт, парник, теплица или высокая грядка — разделяйте сроки и полив." : "Выбор режима зависит от возраста (молодое/взрослое), формы кроны/куста и типа почвы.",
    },
    varieties: {
      typesAndGroups: isVeg ? "Разделяйте по срокам (ранние / среднеспелые / поздние) и типу роста." : "Разделяйте по сроку созревания, силе роста и типу плодоношения.",
      forBeginner: "Выбирайте районированные для Средней полосы сорта с комплексной устойчивостью к болезням.",
      rootstockOrMethod: isTreeOrVine ? "Учитывайте подвой и формировку: они определяют высоту, опору и срок первого урожая." : "Подбирайте по устойчивости к влажности и зимним перепадам МО.",
      selectionCriteria: "Срок созревания, зимостойкость, устойчивость к грибкам, вкус, урожайность и лёжкость.",
      selectionMistakes: "Покупка южных сортов без учёта суммы температур, отсутствие опылителя или игнорирование сроков созревания.",
    },
    siteAndConditions: {
      microclimateAndTemp: "Солнечное, проветриваемое место с защитой от холодного северного ветра.",
      soilAndDrainage: `Плодородный рыхлый суглинок с хорошим дренажом, рекомендуемая кислотность pH ${ph}.`,
      groundwaterAndRelief: "Избегайте низин с застоем холодного воздуха и высокого уровня грунтовых вод.",
      pollinatorsOrSupport: isTreeOrVine ? "Предусмотрите сорт-опылитель или крепкую опору/шпалеру." : "Продумайте опору или подвязку, если побеги полегают под весом урожая.",
      predecessors: isVeg ? "Соблюдайте севооборот: не возвращайте на место культур того же семейства 3–4 года." : "Не сажайте сразу на место старого больного куста/дерева того же вида.",
      companionsGood: "Бархатцы, зелень, лук/чеснок (отпугивание вредителей) и культуры без общей конкуренции за свет.",
      companionsBad: "Близкие родственники с общими болезнями и агрессивные влаголюбивые сорняки/высокие деревья, дающие тень.",
    },
    plantingDetails: {
      bestTiming: isVeg ? "Рассада весной, высадка после прогрева почвы и ухода возвратных заморозков." : "В умеренном климате надёжнее ранняя весна до распускания почек или ранняя осень (для зимостойких видов).",
      seedlingOrSeedPrep: isVeg ? "Откалибруйте семена, проверьте всхожесть и закалите рассаду за 7–10 дней." : "Осмотрите корни (живые, светлые на срезе) и целостность коры/почек.",
      sitePrep: "Заправьте яму/грядку перегноем, дренажом (при необходимости) и минеральной базой за 1–2 недели.",
      spacingAndDepth: `Шаг посадки: ${spacing}. Соблюдайте уровень корневой шейки/заглубления строго по виду культуры.`,
      afterPlanting: "Обильный полив под корень, мульчирование (5–7 см), опора или притенение в первые дни.",
      goodStartSigns: "Упругая листва, распустившиеся почки и появление новых побегов в течение 2–4 недель.",
    },
    seasonalCare,
    watering: {
      afterPlanting: "Поддерживайте почву умеренно влажной, не допуская пересыхания или болота.",
      growthAndFruiting: "Глубокий редкий полив строго под корень в период активного роста и налива плодов.",
      heatAndCold: "В жару поливайте утром/вечером и держите мульчу; в холод и дожди полив сокращайте.",
      reductionOrAutumn: isVeg ? "Снизьте полив перед финальным созреванием, чтобы плоды не трескались." : "Проведите влагозарядковый полив осенью перед устойчивыми морозами.",
      overwateringSigns: "Пожелтение нижних листьев, затхлый запах грунта, застой воды, увядание при сырой земле.",
      underwateringSigns: "Потеря тургора днём, остановка роста, осыпание завязей, мелкие плотные плоды.",
    },
    feeding: {
      youngOrStart: isVeg ? "Лёгкий старт с фосфором для корней после приживания рассады." : "В первый год достаточно заправки посадочной ямы; избыток удобрений опасен.",
      fruitingOrMature: "Весной — азот, в бутонизацию/налив — комплекс + калий, в конце сезона — фосфор и калий (золу вносить отдельно!).",
      nitrogenRule: "Азот полезен весной и в начале роста, но вреден во время налива/к осени (вызывает жирование и вымерзание).",
      keyElements: "Фосфор — корни и почки; калий — сладость и зимостойкость; кальций/магний — прочность тканей.",
      safeBeginnerPlan: "1 весенняя азотная подкормка + 1–2 летние комплексные + осенью фосфорно-калийное удобрение ИЛИ отдельно древесная зола.",
      deficiencyAndExcess: "Бледная листва — мало азота; фиолетовый тон — мало фосфора/холод; бурный рост без плодов — перекорм азотом.",
      mineralPreparations: isVeg
        ? "Старт: монофосфат калия (10–15 г/10 л). Налив: сульфат калия (15–20 г/10 л), при необходимости кальциевая селитра отдельно от фосфора."
        : "Весна: мочевина (20–25 г/м²). Август: суперфосфат (30–40 г/м²) + сульфат калия (20–30 г/м²).",
      organicAnalogs: isVeg
        ? "Зрелый компост или перегной (конский/коровий/кроличий); травяная бродиловка (1:10) или настой коровяка (1:10) / помёта (1:20) строго по влажной почве; настой древесной золы (1 ст./10 л) в отдельную неделю."
        : "Весна: мульча зрелым компостом/перегноем (с отступом от штамба/стебля), бродиловка из скошенной травы (1:10) или коровяк (1:10) до конца июня; вторая половина лета — древесная зола (150–200 г/м²).",
      compatibilityWarnings:
        "НЕ смешивать золу/доломитку с мочевиной, навозом и суперфосфатом (интервал ≥ 2–3 нед.). НЕ смешивать кальциевую селитру с сульфатами и фосфатами. Не использовать свежий навоз/помёт к корням и газонную траву после гербицидов!",
    },
    trainingAndPruning: {
      formOrMethod: "Светлая проветриваемая форма, удобная для сбора урожая и профилактических обработок.",
      youngAndYearly: "Ежегодно выдерживайте правильный баланс между ростом новых побегов и нагрузкой урожаем.",
      fruitingWoodOrRules: "Сначала определите, на каких побегах (текущего, однолетнего или многолетнего возраста) идёт урожай.",
      mustRemove: "Сухие, больные, поломанные, перекрещивающиеся и загущающие центр ветви/побеги.",
      mustNotRemove: "Молодые здоровые плодовые образования без понимания типа плодоношения культуры.",
      timingAndSafety: "Используйте чистый острый секатор; крупные срезы обрабатывайте садовым варом/бальзамом.",
      generalPrinciples:
        "Сначала убедитесь, на каких побегах формируется урожай. Режьте на кольцо без пенька или на наружную почку под 45°, дезинфицируйте инструмент и не удаляйте за один раз более 20–25% живой массы.",
      varietyNuances:
        "Учитывайте группу и силу роста сорта: компактные, кустовые и штамбовые формы обрезают минимально, а сильнорослые и лианы требуют системной формировки и опоры.",
      trainingVariants:
        group === "fruit_tree"
          ? [
              {
                id: "default-tiered",
                name: "Разреженно-ярусная крона",
                diagramKey: "apple-tiered",
                bestFor: "Сильнорослые и среднерослые сорта",
                heightOrScale: "3,5–4,5 м",
                summary: "Классическая устойчивая крона с центральным проводником и 2–3 ярусами ветвей под углом 45–60°.",
                steps: [
                  "Уберите больные, сухие и растущие внутрь кроны ветви.",
                  "Вырежьте острые развилки (<35°) и вертикальные волчки на кольцо.",
                  "Оставьте 3–4 скелетные ветви в нижнем ярусе и переведите верхушку на слабую боковую ветвь.",
                ],
                pros: "Долговечный прочный скелет, выдерживает тяжёлый урожай.",
                cons: "Занимает больше места, требует контроля высоты.",
                beforeLabel: "Загущённая крона с волчками и острыми углами",
                afterLabel: "Светлые ярусы с углами 45–60°",
              },
              {
                id: "default-bowl",
                name: "Чашеобразная (без проводника)",
                diagramKey: "apple-bowl",
                bestFor: "Низкий удобный сбор в небольшом саду",
                heightOrScale: "2,2–3,0 м",
                summary: "Раскрытая «чаша» из 3–4 равноценных ветвей с полностью осветлённой серединой.",
                steps: [
                  "Удалите центральный проводник над 3–4 сильными боковыми ветвями.",
                  "Вычистите побеги, растущие внутрь чаши.",
                  "Ежегодно сдерживайте рост переводом на внешнее разветвление.",
                ],
                pros: "Максимум солнца, удобно собирать урожай и обрабатывать.",
                cons: "При сильном урожае/снегопаде требует страховки от разлома.",
                beforeLabel: "Центр перекрыт проводником и побегами",
                afterLabel: "Раскрытая светлая чаша",
              },
            ]
          : group === "vine"
          ? [
              {
                id: "default-fan",
                name: "Бесштамбовый веер (укрывной)",
                diagramKey: "grape-fan",
                bestFor: "Большинство укрывных участков Средней полосы",
                heightOrScale: "4 рукава на шпалере",
                summary: "Гибкие многолетние рукава, которые легко пригнуть к земле и укрыть на зиму.",
                steps: [
                  "Осенью после листопада оставьте на каждом рукаве плодовое звено.",
                  "Нижнюю лозу обрежьте на сучок замещения (2–3 глазка), верхнюю — на плодовую стрелку (6–8 глазков).",
                  "Вырежьте отплодоносившую стрелку текущего года и невызревшие зелёные концы.",
                ],
                pros: "Простая замена старых рукавов и удобное укрытие.",
                cons: "Нужно ежегодно различать сучок замещения и стрелку.",
                beforeLabel: "Перегруженный куст с невызревшими побегами",
                afterLabel: "Чёткий веер: сучки 2–3 гл. и стрелки 6–8 гл.",
              },
              {
                id: "default-cordon",
                name: "Наклонный укрывной кордон",
                diagramKey: "grape-cordon",
                bestFor: "Стабильная нагрузка и ровная шпалера",
                heightOrScale: "1–2 плеча по проволоке",
                summary: "Постоянное горизонтальное плечо с равномерными рожками через 25–30 см.",
                steps: [
                  "Закрепите плечо на нижней проволоке с плавным наклоном от корня.",
                  "Поддерживайте рожки с сучками замещения и плодовыми лозами.",
                  "Удаляйте лишние побеги и поросль ниже нижней проволоки.",
                ],
                pros: "Равномерное проветривание и крупные грозди.",
                cons: "Требует чуть больше времени на закладку в первые 3 года.",
                beforeLabel: "Заросшие вертикальные побеги на кордоне",
                afterLabel: "Упорядоченные рожки на горизонтальном плече",
              },
            ]
          : group === "vegetable"
          ? [
              {
                id: "default-gh-1",
                name: "Тепличная формировка на шпалере",
                diagramKey: "tomato-indet-1",
                bestFor: "Высокая теплица (поликарбонат / стекло)",
                heightOrScale: "1 стебель на шпагате",
                summary: "Вертикальная подвязка с регулярным удалением лишних пасынков и нижних листьев.",
                steps: [
                  "Подвяжите главный стебель к шпалере и регулярно обкручивайте вокруг шпагата.",
                  "Удаляйте лишние пасынки длиной 3–5 см острым чистым инструментом.",
                  "Постепенно убирайте нижние листья у земли для проветривания.",
                ],
                pros: "Высокий урожай с м², сухое проветривание, лёгкий сбор.",
                cons: "Требует еженедельного контроля пасынков и шпалеры.",
                beforeLabel: "Загущённый куст с пасынками",
                afterLabel: "Проветриваемый куст на вертикальной опоре",
              },
              {
                id: "default-og",
                name: "Открытый грунт / парник",
                diagramKey: "tomato-det",
                bestFor: "Низкие грядки и дуги со спанбондом",
                heightOrScale: "Компактный куст в 2–3 стебля",
                summary: "Более щадящая формировка для раннего урожая в короткое лето.",
                steps: [
                  "Убирайте нижние листья, касающиеся земли и мульчи.",
                  "Нормируйте только сильно загущающие внутренние побеги.",
                  "В конце лета прищипните точки роста для ускоренного налива.",
                ],
                pros: "Меньше трудозатрат и устойчивее к ветру.",
                cons: "Сильнее зависит от погоды и холодных рос.",
                beforeLabel: "Густая масса побегов у земли",
                afterLabel: "Аккуратный куст на опоре с чистым низом",
              },
            ]
          : group === "ornamental"
          ? [
              {
                id: "default-shrub",
                name: "Кустовая весенняя обрезка",
                diagramKey: "rose-hybrid-tea",
                bestFor: "Кустовые, чайно-гибридные и флорибунда",
                heightOrScale: "3–5 почек на побеге",
                summary: "Санитарная вырезка подмёрзшего и укорачивание здоровых побегов на наружную почку.",
                steps: [
                  "Вырежьте чёрные, сухие, сломанные и тонкие слепые побеги до здоровой ткани.",
                  "Удалите дикую поросль от самого основания ниже прививки.",
                  "Укоротите здоровые стебли под 45° над наружной почкой.",
                ],
                pros: "Пышное и крупное цветение на побегах текущего года.",
                cons: "Нужно различать привитую группу и дичок.",
                beforeLabel: "Куст с тёмными зимними и тонкими побегами",
                afterLabel: "Компактный каркас со срезами на наружную почку",
              },
              {
                id: "default-climber",
                name: "Сохранение плетей на опоре",
                diagramKey: "rose-climber",
                bestFor: "Плетистые сорта и шрабы",
                heightOrScale: "Горизонтальный / веерный каркас",
                summary: "Сохранение основных здоровых плетей с укорачиванием боковых цветоносных веточек.",
                steps: [
                  "Разведите главные плети веером или наклонно для пробуждения боковых почек.",
                  "Вырежьте старые отплодоносившие побеги старше 3–4 лет.",
                  "Укоротите боковые приросты (у повторноцветущих клаймберов) на 3–5 почек.",
                ],
                pros: "Обильное цветение по всей длине арки или опоры.",
                cons: "Требует бережного пригибания и укрытия на зиму.",
                beforeLabel: "Спутанные старые и молодые плети",
                afterLabel: "Разведённый веер на опоре",
              },
            ]
          : [
              {
                id: "default-berry-renew",
                name: "Омоложение по возрасту веток",
                diagramKey: "currant-black",
                bestFor: "Ежегодное поддержание урожая кустарника",
                heightOrScale: "Сбалансированный разновозрастной куст",
                summary: "Вырезка старых, лежачих и загущающих ветвей у самой земли с сохранением молодых сильных побегов.",
                steps: [
                  "Удалите старые тёмные ветки с ослабленным приростом под ноль.",
                  "Вырежьте больные, поломанные и лежащие на земле побеги.",
                  "Оставьте крепкие молодые побеги замещения, равномерно распределяя их по кругу.",
                ],
                pros: "Крупные ягоды и хорошее проветривание куста.",
                cons: "Нужно ежегодно обновлять часть веток.",
                beforeLabel: "Загущённый куст со старыми ветвями",
                afterLabel: "Светлый разновозрастной куст",
              },
              {
                id: "default-berry-trellis",
                name: "Разреженная шпалера / прореживание",
                diagramKey: "raspberry-summer",
                bestFor: "Побеги, склонные к полеганию и загущению",
                heightOrScale: "Ряд на опоре с шагом 15–20 см",
                summary: "Чёткое разделение отплодоносивших и молодых побегов с подвязкой для сухой проветриваемой листвы.",
                steps: [
                  "Сразу после плодоношения вырежьте старые отплодоносившие побеги без пеньков.",
                  "Оставьте только самые сильные здоровые побеги замещения.",
                  "Подвяжите к шпалере веером, не допуская тесноты.",
                ],
                pros: "Минимум гнилей, чистые ягоды и удобный сбор.",
                cons: "Требует простой шпалеры из 2 рядов проволоки.",
                beforeLabel: "Смесь старых и молодых побегов в загущении",
                afterLabel: "Аккуратный проветриваемый ряд на шпалере",
              },
            ],
    },
    pollinationAndFruiting: {
      pollinators: "Уточните, является ли сорт самоплодным или требуется второй сорт-опылитель рядом.",
      pollinationIssues: "Холод, дожди во время цветения, отсутствие пчёл или обработка инсектицидом по бутонам.",
      thinningAndPeriodicity: "При перегрузе завязями нормируйте урожай — это защищает ветви и снижает периодичность.",
      qualityFactors: "Солнце, равномерная влага, достаточный калий и здоровая листва без грибков.",
    },
    pestsAndDiseases: {
      mainDiseases: "Грибковые пятнистости, мучнистая роса, плодовые и прикорневые гнили.",
      mainPests: "Тля, клещи, листогрызущие гусеницы и профильные вредители культуры.",
      regionalHotspots: "Главный триггер в умеренном климате — перепады влажности, холодные росы и затяжные дожди.",
      earlySymptoms: "Мелкие пятна, скрученные верхушки, паутинка, липкий налёт или белый пушок на листе.",
      prevention: "Проветривание, мульча, севооборот/санитария, весенняя медь и биозащита.",
      firstActions: "Удалить поражённые части, изолировать источник и обработать профильным препаратом по инструкции.",
      stressDifferential: "Стресс (холод/жара/перелив/дефицит) проявляется симметрично по растению, болезнь — очагами с пятнами/налётом.",
    },
    harvestAndStorage: {
      firstAndWindow: isVeg ? "Собирать по мере созревания, не передерживая перезревшие плоды." : "Снимать в оптимальном окне зрелости по сортовой группе.",
      ripenessSigns: "Типичная окраска, аромат, лёгкое отделение плодоножки и плотность мякоти.",
      pickingRules: "Собирать в сухую погоду без травмирования кожицы и плодовых веточек.",
      beginnerYieldNorm: "Стабильный здоровый урожай без потерь от болезней в первый полный сезон — уже хороший результат.",
      storageAndProcessing: "Быстрое охлаждение, сортировка повреждённых плодов и хранение по температурному режиму вида.",
    },
    postHarvest: {
      cleanupAndSanitation: "Полностью убрать больные листья, ботву и падалицу (не оставлять как источник инфекции).",
      soilOrNutrition: isVeg ? "Внести компост и посеять сидераты (фацелия, вика-овёс; горчицу — кроме крестоцветных). Золу не смешивать с навозом и фосфором." : "Фосфорно-калийная поддержка и обновление мульчи.",
      nextSeasonPrep: "Проверить опоры, записать наблюдения по сорту и наметить место/обрезку на следующий год.",
    },
    wintering: {
      shelterNeeded: shelter
        ? "Да — в регионах с морозами ниже порога культуры рекомендуется воздушно-сухое укрытие."
        : isVeg
        ? "Для рассады весной и конца сезона желательны дуги со спанбондом от заморозков."
        : "В обычные зимы средней полосы укрытие обычно не требуется (только защита штамбов/мульча).",
      threatList: isVeg
        ? "Возвратные майские и ранние сентябрьские заморозки, холодная почва."
        : "Мороз, выпревание в оттепели, солнечные ожоги, мыши, ледяная корка и поломка снегом.",
      prepAndCover: isVeg
        ? "При угрозе ниже +2 °C накидывайте спанбонд-42…60 в 1–2 слоя на дуги без касания листьев."
        : "Укрывать при устойчивых -3…-5 °C по сухой земле с воздухом внутри (спанбонд-60 по дугам).",
      springUncover: "Снимать постепенно в пасмурную погоду после оттаивания почвы, начиная с проветривания торцов.",
    },
    beginnerMistakes: genericMistakes,
    diagnostics: genericDiagnostics,
    monthlyCalendar: baseCalendar,
    beginnerPlan: {
      mustDo: [
        "Посадить районированный устойчивый сорт на солнечное место с дренажом.",
        "Соблюдать схему посадки, поливать под корень и мульчировать землю.",
        "Сделать базовую профилактику болезней и убрать больные остатки в конце сезона.",
      ],
      niceToHave: [
        "Поставить капельный полив или дуги со спанбондом на случай заморозков.",
        "Вести короткие заметки о сроках цветения, урожая и болезнях.",
      ],
      skipFirstYear: [
        "Сложные коллекционные схемы формировки и редкие сорта.",
        "Агрессивные обработки без конкретных симптомов.",
      ],
      simpleScenario:
        "Выберите 1–2 надёжных сорта для Средней полосы, посадите на солнце в рыхлый грунт, замульчируйте, поливайте под корень, подкормите весной азотом и в середине лета фосфором-калием, а осенью уберите остатки.",
    },
    ...(isVeg
      ? {
          cultivationEnvironments: {
            openGroundAndTunnel: {
              timing: "Высадка в ОГ после ухода возвратных заморозков (сроки смотрите в профиле выбранного региона); под дугами со спанбондом — на 10–14 дней раньше.",
              varieties: "Выбирайте ранние, компактные и устойчивые к похолоданиям сорта/гибриды.",
              microclimate: "Днём торцы парника открывать для проветривания; при ночных похолоданиях закрывать спанбондом-42…60.",
              wateringAndFeeding: "Полив тёплой водой под корень с поправкой на дожди; мульча 5–7 см обязательна.",
              training: "Компактная формировка без оголения куста от лишнего удаления листьев.",
              risks: "Возвратные заморозки, ветер, холодные августовские росы и грибковые вспышки.",
            },
            greenhouse: {
              timing: "Высадка в поликарбонатную теплицу на 2–3 недели раньше ОГ (при прогреве почвы от +14…+16 °C).",
              varieties: "Высокорослые или партенокарпические гибриды F1 с устойчивостью к тепличным болезням.",
              microclimate: "Регулярное проветривание форточками и дверями, чтобы не допускать перегрева выше +28…+30 °C и конденсата.",
              wateringAndFeeding: "Дождевые осадки не попадают — полив строго контролируемый (удобен капельный), регулярные подкормки по фазам.",
              training: "Строгая вертикальная формировка на шпалере с учётом типа роста/опыления.",
              risks: "Перегрев, конденсат, паутинный клещ, белокрылка и накопление спор в бессменном грунте.",
            },
            greenhouseSeasonalCare: [
              {
                season: "Весна (до посадки)",
                washing: "Промыть поликарбонат/стекло мягкой губкой тёплой водой с зелёным или хозяйственным мылом; абразивы и хлор запрещены.",
                disinfection: "При прошлых болезнях — безопасная обработка стен и каркаса «Фармайодом», раствором перекиси или надуксусной кислотой. ВАЖНО: серную шашку НЕЛЬЗЯ в оцинкованной металлической теплице с поликарбонатом (вызывает коррозию цинка и помутнение листов)!",
                soilWork: "Убрать осенние остатки, заделать перезревшие сидераты, внести компост/золу и пролить тёплой «Триходермой» при t грунта выше +12 °C.",
                structureCheck: "Проверить саморезы, уплотнители, двери и вернуть термоцилиндры автофорточек. Прогреть землю под плёнкой 7–10 дней.",
              },
              {
                season: "Лето (вегетация)",
                washing: "При сильном перегреве притенить сеткой 35–45% или слегка прибелить мелом снаружи; регулярно удалять зелёный налёт в стыках.",
                disinfection: "Вместо жёсткой химии — профилактика сквозным проветриванием, удаление больных листьев и биопрепараты («Фитоспорин», «Фитоверм» по сроку ожидания).",
                soilWork: "Держать мульчу 5–7 см, не пересушивать и не заливать проходы, контролировать влажность почвы на глубине 10–15 см.",
                structureCheck: "Ежедневно проверять работу автофорточек и не допускать застоя конденсата к вечеру; осматривать подвязки и шпалеру.",
              },
              {
                season: "Осень (после уборки)",
                washing: "Тщательно снять все старые верёвки, шпагат, колышки и мульчу; вымыть внутренние стены и борта грядок тёплым мыльным раствором.",
                disinfection: "Безопасное обеззараживание «Фармайодом»/надуксусной кислотой по инструкции. Не жечь серную шашку на оцинкованном каркасе (серная кислота разрушает цинк и мутит поликарбонат); табачная шашка помогает только от части вредителей, но не от грибков.",
                soilWork: "Больную ботву вывезти/сжечь (не в компост!). Посеять сидераты (фацелия, вика-овёс, рожь; горчицу — кроме крестоцветных) или раз в 3–4 года заменить верхние 5–10 см грунта.",
                structureCheck: "Смазать петли, проверить целостность торцевых лент поликарбоната, убрать/подготовить капельный полив на хранение.",
              },
              {
                season: "Зима",
                washing: "Внутренняя мойка не требуется; при сильном налипании мокрого снега аккуратно сдвигать его мягкой щёткой без острых скребков.",
                disinfection: "Химия на морозе не работает — лучшая помощь зимой: проветривание в оттепель и естественное промораживание почвы.",
                soilWork: "На сухих лёгких почвах можно накидать 20–30 см снега внутрь (равномерно), но на сырых тяжёлых суглинках с высоким УГВ — не переувлажнять.",
                structureCheck: "Обязательно поставить деревянные Т-образные подпорки под конёк/дуги и снять термоцилиндры автофорточек по инструкции производителя.",
              },
            ],
          },
        }
      : {}),
  };
}

export function mergePassportWithDefaults(
  category: CropCategory,
  partial?: Partial<CropPassport> | null,
  hints: PassportHints = {}
): CropPassport {
  const def = buildDefaultPassport(category, hints);
  if (!partial || typeof partial !== "object") return def;

  const mergedTraining = {
    ...def.trainingAndPruning,
    ...(partial.trainingAndPruning || {}),
    generalPrinciples:
      partial.trainingAndPruning?.generalPrinciples?.trim() ||
      def.trainingAndPruning.generalPrinciples,
    varietyNuances:
      partial.trainingAndPruning?.varietyNuances?.trim() ||
      def.trainingAndPruning.varietyNuances,
    trainingVariants:
      Array.isArray(partial.trainingAndPruning?.trainingVariants) &&
      partial.trainingAndPruning.trainingVariants.length > 0
        ? partial.trainingAndPruning.trainingVariants
        : def.trainingAndPruning.trainingVariants,
  };

  const mergedCultivationEnvironments = def.cultivationEnvironments
    ? {
        openGroundAndTunnel: {
          ...def.cultivationEnvironments.openGroundAndTunnel,
          ...(partial.cultivationEnvironments?.openGroundAndTunnel || {}),
        },
        greenhouse: {
          ...def.cultivationEnvironments.greenhouse,
          ...(partial.cultivationEnvironments?.greenhouse || {}),
        },
        greenhouseSeasonalCare:
          Array.isArray(partial.cultivationEnvironments?.greenhouseSeasonalCare) &&
          partial.cultivationEnvironments.greenhouseSeasonalCare.length >= 4
            ? partial.cultivationEnvironments.greenhouseSeasonalCare
            : def.cultivationEnvironments.greenhouseSeasonalCare,
      }
    : partial.cultivationEnvironments;

  return {
    profile: { ...def.profile, ...(partial.profile || {}) },
    varieties: { ...def.varieties, ...(partial.varieties || {}) },
    siteAndConditions: { ...def.siteAndConditions, ...(partial.siteAndConditions || {}) },
    plantingDetails: { ...def.plantingDetails, ...(partial.plantingDetails || {}) },
    seasonalCare:
      Array.isArray(partial.seasonalCare) && partial.seasonalCare.length > 0
        ? partial.seasonalCare
        : def.seasonalCare,
    watering: { ...def.watering, ...(partial.watering || {}) },
    feeding: { ...def.feeding, ...(partial.feeding || {}) },
    trainingAndPruning: mergedTraining,
    pollinationAndFruiting: partial.pollinationAndFruiting
      ? { ...def.pollinationAndFruiting!, ...partial.pollinationAndFruiting }
      : def.pollinationAndFruiting,
    pestsAndDiseases: { ...def.pestsAndDiseases, ...(partial.pestsAndDiseases || {}) },
    harvestAndStorage: { ...def.harvestAndStorage, ...(partial.harvestAndStorage || {}) },
    postHarvest: { ...def.postHarvest, ...(partial.postHarvest || {}) },
    wintering: partial.wintering
      ? { ...def.wintering!, ...partial.wintering }
      : def.wintering,
    beginnerMistakes:
      Array.isArray(partial.beginnerMistakes) && partial.beginnerMistakes.length > 0
        ? partial.beginnerMistakes
        : def.beginnerMistakes,
    diagnostics:
      Array.isArray(partial.diagnostics) && partial.diagnostics.length > 0
        ? partial.diagnostics
        : def.diagnostics,
    monthlyCalendar:
      Array.isArray(partial.monthlyCalendar) && partial.monthlyCalendar.length === 12
        ? partial.monthlyCalendar
        : def.monthlyCalendar,
    beginnerPlan: {
      mustDo:
        Array.isArray(partial.beginnerPlan?.mustDo) && partial.beginnerPlan.mustDo.length > 0
          ? partial.beginnerPlan.mustDo
          : def.beginnerPlan.mustDo,
      niceToHave:
        Array.isArray(partial.beginnerPlan?.niceToHave) && partial.beginnerPlan.niceToHave.length > 0
          ? partial.beginnerPlan.niceToHave
          : def.beginnerPlan.niceToHave,
      skipFirstYear:
        Array.isArray(partial.beginnerPlan?.skipFirstYear) && partial.beginnerPlan.skipFirstYear.length > 0
          ? partial.beginnerPlan.skipFirstYear
          : def.beginnerPlan.skipFirstYear,
      simpleScenario:
        partial.beginnerPlan?.simpleScenario?.trim() || def.beginnerPlan.simpleScenario,
    },
    ...(mergedCultivationEnvironments
      ? { cultivationEnvironments: mergedCultivationEnvironments }
      : {}),
    ...(partial._userEdited ? { _userEdited: true } : {}),
  };
}

// Keep unused helper reference clean
export { allFilled };
