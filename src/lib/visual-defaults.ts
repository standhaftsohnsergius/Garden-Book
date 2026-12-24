import type { VisualProfile } from "./types";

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
