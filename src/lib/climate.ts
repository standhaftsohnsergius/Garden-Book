import { MONTH_FULL, Region } from "./types";
import { AVAILABLE_MONTH_PHOTOS, AVAILABLE_SHELTER_MONTHS } from "./photo-manifest";

export type SeasonKey = "winter" | "spring" | "summer" | "autumn";

export const REGION_MONTHLY_TEMPS: Record<string, [number, number][]> = {
  // [typical night/min °C, typical day/max °C] for Jan..Dec
  central: [
    [-12, -5], [-11, -4], [-5, 3], [2, 12], [8, 19], [12, 23],
    [14, 25], [12, 23], [7, 16], [2, 8], [-3, 1], [-9, -3],
  ],
  south: [
    [-2, 6], [-1, 7], [3, 13], [8, 19], [13, 24], [17, 28],
    [19, 32], [19, 31], [14, 25], [8, 18], [3, 11], [0, 7],
  ],
  ural: [
    [-18, -11], [-16, -8], [-9, 0], [0, 10], [6, 18], [11, 23],
    [14, 25], [11, 22], [5, 14], [-1, 5], [-9, -3], [-15, -9],
  ],
  siberia: [
    [-22, -14], [-20, -10], [-11, -1], [-1, 9], [5, 18], [11, 24],
    [14, 26], [11, 23], [5, 15], [-2, 6], [-12, -5], [-19, -12],
  ],
  northwest: [
    [-9, -4], [-9, -3], [-4, 2], [1, 9], [7, 16], [11, 21],
    [14, 23], [13, 21], [8, 15], [3, 8], [-2, 2], [-6, -2],
  ],
};

export const CROPS_WITH_SAME_SPOT_SEASONS = new Set(Object.keys(AVAILABLE_MONTH_PHOTOS));

export const CROPS_WITH_SHELTER_PHOTO = new Set(Object.keys(AVAILABLE_SHELTER_MONTHS));

export function formatTemp(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

export function getRegionMonthTemp(region: Region, month1to12: number): {
  min: number;
  max: number;
  label: string;
} {
  const idx = Math.max(0, Math.min(11, month1to12 - 1));
  const known = REGION_MONTHLY_TEMPS[region.slug];
  if (known) {
    const [min, max] = known[idx];
    return { min, max, label: `${formatTemp(min)}…${formatTemp(max)} °C` };
  }
  // Estimate custom region temperatures smoothly from central baseline + winter_min_c & shift_days
  const [baseMin, baseMax] = REGION_MONTHLY_TEMPS.central[idx];
  const deltaWinter = (region.winter_min_c - -30) * 0.45;
  const deltaShift = -region.shift_days * 0.12;
  const winterWeight =
    month1to12 === 12 || month1to12 <= 2 ? 1 :
    month1to12 === 3 || month1to12 === 11 ? 0.65 :
    month1to12 === 4 || month1to12 === 10 ? 0.25 : 0;
  const delta = Math.round(deltaWinter * winterWeight + deltaShift * (1 - winterWeight));
  const min = baseMin + delta;
  const max = baseMax + delta;
  return { min, max, label: `${formatTemp(min)}…${formatTemp(max)} °C` };
}

export function getSeasonKey(month1to12: number): SeasonKey {
  if (month1to12 === 12 || month1to12 <= 2) return "winter";
  if (month1to12 >= 3 && month1to12 <= 5) return "spring";
  if (month1to12 >= 6 && month1to12 <= 8) return "summer";
  return "autumn";
}

export function getRussianDateInfo(date: Date = new Date()): {
  month: number;
  day: number;
  monthName: string;
  formattedDate: string;
  seasonKey: SeasonKey;
  seasonLabel: string;
} {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const genitiveMonths = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
  ];
  const seasonKey = getSeasonKey(month);
  const seasonNames: Record<SeasonKey, string> = {
    winter: "Зима",
    spring: "Весна",
    summer: "Лето",
    autumn: "Осень",
  };
  return {
    month,
    day,
    monthName: MONTH_FULL[month - 1],
    formattedDate: `${day} ${genitiveMonths[month - 1]}`,
    seasonKey,
    seasonLabel: seasonNames[seasonKey],
  };
}

export function getSeasonAlmanac(
  month1to12: number,
  region: Region
): {
  seasonKey: SeasonKey;
  seasonLabel: string;
  headline: string;
  summary: string;
  actions: string[];
} {
  const seasonKey = getSeasonKey(month1to12);
  const isWarmSouth = region.slug === "south" || region.winter_min_c >= -18;
  const isSevereCold = region.winter_min_c <= -36;

  if (seasonKey === "winter") {
    if (isWarmSouth) {
      return {
        seasonKey,
        seasonLabel: "Мягкая зима",
        headline: "Сейчас мягкая зима — наблюдайте за оттепелями и готовьте обрезку",
        summary:
          "В южном климате почки могут тронуться рано: в сухие дни при +2…+6 °C можно начинать санитарную обрезку семечковых и обновлять побелку штамбов.",
        actions: [
          "Санитарная обрезка в сухую погоду",
          "Проветривание при оттепелях",
          "Проверка запаса семян и препаратов",
        ],
      };
    }
    return {
      seasonKey,
      seasonLabel: "Зима",
      headline: isSevereCold
        ? "Сейчас суровая зима — берегите укрытия, подсыпайте снег и наблюдайте"
        : "Сейчас зима — наблюдайте за садом, проверяйте укрытия и планируйте обрезку",
      summary:
        "Культуры в глубоком покое. Следите за целостностью воздушно-сухих укрытий, стряхивайте тяжёлый мокрый снег с ветвей и утаптывайте приствольные круги от грызунов.",
      actions: [
        "Контроль зимних укрытий и снега",
        "Защита штамбов от мышей и ожогов",
        "Подготовка секатора к ранней обрезке",
      ],
    };
  }

  if (seasonKey === "spring") {
    const temp = getRegionMonthTemp(region, month1to12);
    if (temp.max <= 2) {
      return {
        seasonKey,
        seasonLabel: "Предвесенье",
        headline: "Снег ещё держится — берегите укрытия, защищайте от солнца и готовьте инструмент",
        summary:
          "В этом регионе почва и воздух ещё холодные. Притеняйте хвойные и штамбы от мартовского солнца, готовьте семена на рассаду и не начинайте обрезку при морозах ниже -5 °C.",
        actions: [
          "Защита штамбов и хвойных от ожогов",
          "Ревизия укрытий и талых вод",
          "Рассада и заточка секатора",
        ],
      };
    }
    if (month1to12 <= 4 && temp.min < 6 && !isWarmSouth) {
      return {
        seasonKey,
        seasonLabel: "Ранняя весна",
        headline: "Весна пробуждает сад — время обрезки, обработок по почкам и посадки",
        summary:
          "Пока не началось сокодвижение, успейте сформировать кроны плодовых, провести первую искореняющую обработку медью и подготовить посадочные ямы.",
        actions: [
          "Формирующая обрезка до почек",
          "Обработка медьсодержащими",
          "Весенняя посадка саженцев и рассада",
        ],
      };
    }
    return {
      seasonKey,
      seasonLabel: isWarmSouth && month1to12 === 4 ? "Активная весна" : "Поздняя весна",
      headline: "Пик цветения и высадки — защищайте бутоны и высаживайте рассаду",
      summary:
        "Держите спанбонд наготове на случай возвратных заморозков, по активной листве и цветкам искореняющую 3% медь не применяйте — высаживайте теплолюбивые культуры в прогретую почву.",
      actions: [
        "Защита цветков от заморозков",
        "Высадка томатов, огурцов и перцев",
        "Мульчирование грядок и весенний азот",
      ],
    };
  }

  if (seasonKey === "summer") {
    return {
      seasonKey,
      seasonLabel: "Лето",
      headline: "Разгар сезона — поливайте, пасынкуйте, защищайте и собирайте урожай",
      summary:
        "Ключ к здоровому урожаю летом — равномерный полив под корень, проветривание кустов, биозащита от вредителей и калийные подкормки для сладости плодов.",
      actions: [
        "Полив под корень и мульчирование",
        "Пасынкование и зелёные операции",
        "Биообработки и сбор урожая",
      ],
    };
  }

  return {
    seasonKey,
    seasonLabel: "Осень",
    headline: "Осенняя подготовка — собирайте урожай, подкармливайте калием и укрывайте сад",
    summary:
      "Время посадки зимостойких плодовых и кустарников, осенней обрезки смородины и винограда, влагозарядкового полива, побелки штамбов и установки сухих укрытий.",
    actions: [
      "Влагозарядковый полив и побелка",
      "Обрезка смородины и винограда",
      "Установка зимних укрытий при -5 °C",
    ],
  };
}

export const MONTH_VISUAL_HINTS: Record<number, string> = {
  1: "Глубокая зима: плотный снежный покров, иней и морозный покой",
  2: "Поздняя зима: яркое февральское солнце, синие тени на насте",
  3: "Ранняя весна: таяние снега, проталины и набухание первых почек",
  4: "Апрель: прогрев почвы, распускание листьев и первые бутоны",
  5: "Май: пик весеннего цветения и активный старт вегетации",
  6: "Июнь: завязывание и налив зелёных плодов, густая листва",
  7: "Июль: начало созревания и разгар летнего роста",
  8: "Август: пик спелого урожая и летнего изобилия",
  9: "Сентябрь: бархатный сезон, дозревание и первые золотые листья",
  10: "Октябрь: золотая осень, листопад и подготовка к покою",
  11: "Ноябрь: предзимье, оголённые ветви и первый утренний иней",
  12: "Декабрь: первый пушистый снег и тихое пасмурное начало зимы",
};

export const SHELTER_MONTHS = new Set([11, 12, 1, 2, 3]);

export function isShelterSeasonMonth(month1to12: number): boolean {
  return SHELTER_MONTHS.has(month1to12);
}

export const SHELTER_MONTH_HINTS: Record<number, string> = {
  11: "Ноябрь (с укрытием): установка сухого каркаса и спанбонда при первых заморозках",
  12: "Декабрь (с укрытием): первый пушистый снег на укрытии, защита от ранних морозов",
  1: "Январь (с укрытием): надёжная снежная шуба поверх укрытия в пик зимних холодов",
  2: "Февраль (с укрытием): защита от яркого февральского солнца, наста и перепадов",
  3: "Март (с укрытием): весеннее солнце — пора приоткрывать торцы на проветривание",
};

export function getWinterShelterFilter(_month1to12: number): string | undefined {
  // Each shelter month (Nov–Mar) now has its own dedicated photographic image file
  return undefined;
}

export function hasShelterPhotoForMonth(slug: string, month1to12: number): boolean {
  const m = Math.max(1, Math.min(12, Math.round(month1to12)));
  const shAvail = AVAILABLE_SHELTER_MONTHS[slug];
  return Boolean(shAvail && shAvail.includes(m));
}

export function resolveNearestMonth(
  available: number[] | undefined,
  target: number
): number | null {
  if (!available || available.length === 0) return null;
  if (available.includes(target)) return target;
  const isCold = SHELTER_MONTHS.has(target);
  const sameBucket = available.filter((x) => SHELTER_MONTHS.has(x) === isCold);
  if (sameBucket.length === 0) return null;
  let best = sameBucket[0];
  let bestDist = 99;
  for (const x of sameBucket) {
    const dist = Math.min(Math.abs(x - target), 12 - Math.abs(x - target));
    if (dist < bestDist) {
      best = x;
      bestDist = dist;
    }
  }
  return best;
}

export function getCropMonthPhoto(
  slug: string,
  coverImage: string,
  month1to12: number,
  shelterActive: boolean,
  prefix = "/images"
): string {
  const m = Math.max(1, Math.min(12, Math.round(month1to12)));
  const mm = String(m).padStart(2, "0");

  if (SHELTER_MONTHS.has(m) && shelterActive) {
    const shAvail = AVAILABLE_SHELTER_MONTHS[slug];
    if (shAvail && shAvail.includes(m)) {
      return `${prefix}/shelters/${slug}_shelter_m${mm}.jpg`;
    }
  }

  const mAvail = AVAILABLE_MONTH_PHOTOS[slug];
  const best = resolveNearestMonth(mAvail, m);
  if (best !== null) {
    return `${prefix}/months/${slug}_m${String(best).padStart(2, "0")}.jpg`;
  }

  return coverImage;
}

export function getCropSeasonPhotos(
  slug: string,
  coverImage: string,
  winterShelterRequired: boolean,
  prefix = "/images"
): {
  winter: string;
  winterNoShelter: string;
  winterWithShelter: string | null;
  hasShelterVariant: boolean;
  spring: string;
  summer: string;
  autumn: string;
} {
  const hasOwn = CROPS_WITH_SAME_SPOT_SEASONS.has(slug);
  const hasShelter = CROPS_WITH_SHELTER_PHOTO.has(slug) && hasShelterPhotoForMonth(slug, 1);

  const winterNoShelter = hasOwn
    ? getCropMonthPhoto(slug, coverImage, 1, false, prefix)
    : `${prefix}/real/winter_orchard.jpg`;
  const winterWithShelter = hasShelter
    ? getCropMonthPhoto(slug, coverImage, 1, true, prefix)
    : `${prefix}/real/winter_shelter.jpg`;

  return {
    winter: winterShelterRequired ? winterWithShelter : winterNoShelter,
    winterNoShelter,
    winterWithShelter,
    hasShelterVariant: hasShelter,
    spring: hasOwn ? getCropMonthPhoto(slug, coverImage, 5, false, prefix) : `${prefix}/real/spring_blossom.jpg`,
    summer: hasOwn ? getCropMonthPhoto(slug, coverImage, 7, false, prefix) : coverImage,
    autumn: hasOwn ? getCropMonthPhoto(slug, coverImage, 10, false, prefix) : `${prefix}/real/autumn_foliage.jpg`,
  };
}
