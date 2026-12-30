/**
 * Библиотека точных ботанических SVG-диаграмм обрезки «До / После» (83 варианта для 39 культур).
 *
 * Ключевой принцип: фон (`bg`) и скелет растения (`skeleton`) на 100% идентичны в обоих слоях.
 * При движении шторки «До / После» исчезают именно те ветви/волчки/пасынки/старые побеги (`beforeOnly`),
 * которые мешают урожаю, и открываются чистые срезы и осветлённый центр (`afterOnly` + `afterBadges`).
 *
 * Модуль не зависит от React/DOM, поэтому импортируется и в Next.js, и в scripts/sync-static-passports.mjs.
 */

export interface PruningDiagramData {
  key: string;
  title: string;
  sceneType: "outdoor" | "greenhouse";
  legendRemove: string;
  legendKeep: string;
  bg: string;
  skeleton: string;
  beforeOnly: string;
  cutMarkers: string;
  afterOnly: string;
  afterBadges: string;
}

const OUTDOOR_BG = `
  <rect x="0" y="0" width="680" height="420" fill="url(#__P__sky)"/>
  <circle cx="585" cy="68" r="38" fill="#FFF7D6" opacity="0.72"/>
  <circle cx="585" cy="68" r="24" fill="#FFEBA3" opacity="0.88"/>
  <ellipse cx="140" cy="364" rx="220" ry="30" fill="#DDE6CE" opacity="0.65"/>
  <ellipse cx="520" cy="366" rx="230" ry="32" fill="#D4DFC3" opacity="0.7"/>
  <rect x="0" y="352" width="680" height="68" fill="url(#__P__soil)"/>
  <path d="M0 354 Q170 346 340 355 T680 352" fill="none" stroke="#8C9F6E" stroke-width="4"/>
  <ellipse cx="340" cy="360" rx="150" ry="12" fill="#8B6B4A" opacity="0.45"/>
`;

const GREENHOUSE_BG = `
  <rect x="0" y="0" width="680" height="420" fill="url(#__P__ghsky)"/>
  <path d="M36 356 L36 165 Q36 28 340 28 Q644 28 644 165 L644 356" fill="#F2F8F1" fill-opacity="0.58" stroke="#8BA59B" stroke-width="5"/>
  <path d="M125 356 L125 140 Q125 58 340 58 Q555 58 555 140 L555 356" fill="none" stroke="#B7C9C1" stroke-width="2" stroke-dasharray="6 5"/>
  <line x1="36" y1="88" x2="644" y2="88" stroke="#7E968C" stroke-width="3.5"/>
  <line x1="36" y1="168" x2="644" y2="168" stroke="#9DB3AA" stroke-width="2" stroke-dasharray="5 5"/>
  <line x1="36" y1="262" x2="644" y2="262" stroke="#9DB3AA" stroke-width="1.5" stroke-dasharray="4 6"/>
  <rect x="0" y="352" width="680" height="68" fill="url(#__P__soil)"/>
  <rect x="64" y="346" width="552" height="18" rx="6" fill="#7D5D42"/>
  <ellipse cx="340" cy="350" rx="220" ry="9" fill="#C49E66" opacity="0.55"/>
`;

const badge = (x: number, y: number, w: number, text: string, bg: string, fg = "#FFF") =>
  `<g class="pd-badge"><rect x="${x}" y="${y}" width="${w}" height="21" rx="10" fill="${bg}" opacity="0.94"/><text x="${x + w / 2}" y="${y + 14.5}" text-anchor="middle" font-family="Manrope,system-ui,sans-serif" font-size="10.5" font-weight="700" fill="${fg}">${text}</text></g>`;

const cutLine = (x1: number, y1: number, x2: number, y2: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#E04132" stroke-width="3.5" stroke-dasharray="5 3" stroke-linecap="round"/><circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="4.5" fill="#E04132" stroke="#FFF" stroke-width="1.6"/>`;

const cutCap = (x: number, y: number, rot = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="3.6" transform="rotate(${rot} ${x} ${y})" fill="#F3E2BE" stroke="#8C5D34" stroke-width="1.5"/>`;

const sunBeam = (x1: number, y1: number, x2: number, y2: number, w = 26) =>
  `<polygon points="${x1 - 6},${y1} ${x1 + 6},${y1} ${x2 + w},${y2} ${x2 - w},${y2}" fill="#FFF1A8" opacity="0.24"/>`;

const leafCluster = (cx: number, cy: number, r = 16, col = "#6E9251") =>
  `<g opacity="0.9"><circle cx="${cx - r * 0.45}" cy="${cy + 3}" r="${r * 0.62}" fill="${col}"/><circle cx="${cx + r * 0.42}" cy="${cy + 2}" r="${r * 0.58}" fill="${col}"/><circle cx="${cx}" cy="${cy - r * 0.35}" r="${r * 0.68}" fill="${col}"/></g>`;

const fruitDots = (pts: [number, number][], col = "#D1493A", r = 6) =>
  pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#FFF" stroke-width="1.1"/>`).join("");

const TRELLIS_4 = `
  <line x1="88" y1="78" x2="88" y2="358" stroke="#6B5340" stroke-width="8" stroke-linecap="round"/>
  <line x1="592" y1="78" x2="592" y2="358" stroke="#6B5340" stroke-width="8" stroke-linecap="round"/>
  <line x1="88" y1="115" x2="592" y2="115" stroke="#8A9691" stroke-width="1.8"/>
  <line x1="88" y1="175" x2="592" y2="175" stroke="#8A9691" stroke-width="1.8"/>
  <line x1="88" y1="235" x2="592" y2="235" stroke="#8A9691" stroke-width="1.8"/>
  <line x1="88" y1="295" x2="592" y2="295" stroke="#8A9691" stroke-width="1.8"/>
`;

export const PRUNING_DIAGRAMS: Record<string, PruningDiagramData> = {
  // === 1. ЯБЛОНЯ ===
  "apple-tiered": {
    key: "apple-tiered",
    title: "Разреженно-ярусная крона (яблоня)",
    sceneType: "outdoor",
    legendRemove: "Волчки, острый угол (<35°), ветви внутрь кроны",
    legendKeep: "Ярусы 45–60°, проводник и плодовые кольчатки",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M327 360 Q332 285 335 205 Q337 145 340 82 L346 82 Q347 145 348 205 Q351 285 356 360 Z" fill="#5D4230"/>
      <path d="M333 272 Q265 256 178 212" fill="none" stroke="#5D4230" stroke-width="13" stroke-linecap="round"/>
      <path d="M348 268 Q418 250 502 206" fill="none" stroke="#5D4230" stroke-width="13" stroke-linecap="round"/>
      <path d="M336 196 Q276 184 216 146" fill="none" stroke="#5D4230" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M346 192 Q405 178 466 140" fill="none" stroke="#5D4230" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M236 240 Q218 214 198 192" fill="none" stroke="#684B37" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M442 235 Q460 208 484 190" fill="none" stroke="#684B37" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(185, 206, 20)}${leafCluster(232, 232, 14)}${leafCluster(494, 202, 20)}${leafCluster(446, 228, 14)}
      ${leafCluster(224, 142, 17)}${leafCluster(458, 136, 17)}${leafCluster(342, 86, 17)}
    `,
    beforeOnly: `
      <path d="M340 245 Q318 165 292 78" fill="none" stroke="#6E4E38" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M342 150 Q358 88 378 36" fill="none" stroke="#6E4E38" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M262 246 L260 120" fill="none" stroke="#7A5740" stroke-width="5" stroke-linecap="round"/>
      <path d="M412 240 L414 114" fill="none" stroke="#7A5740" stroke-width="5" stroke-linecap="round"/>
      <path d="M294 184 Q336 160 390 154" fill="none" stroke="#7A5740" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M372 198 Q330 220 282 224" fill="none" stroke="#7A5740" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M214 232 Q196 266 184 302" fill="none" stroke="#7A5740" stroke-width="4" stroke-linecap="round"/>
      <path d="M332 340 L282 316" fill="none" stroke="#7A5740" stroke-width="4" stroke-linecap="round"/>
      ${leafCluster(288, 92, 21, "#54723D")}${leafCluster(378, 52, 22, "#54723D")}${leafCluster(260, 128, 17, "#5A7842")}${leafCluster(414, 124, 18, "#5A7842")}${leafCluster(340, 166, 20, "#4F6C3A")}${leafCluster(318, 216, 17, "#54723D")}
    `,
    cutMarkers: `
      ${cutLine(306, 214, 332, 218)}
      ${cutLine(248, 226, 274, 226)}
      ${cutLine(400, 222, 426, 222)}
      ${cutLine(334, 88, 360, 82)}
      ${cutLine(298, 170, 326, 186)}
      ${badge(170, 110, 86, "волчки вверх", "#C73E2F")}
      ${badge(256, 210, 86, "острый угол", "#C73E2F")}
      ${badge(418, 108, 86, "внутрь кроны", "#C73E2F")}
      ${badge(354, 42, 92, "высота > 4 м", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(560, 40, 340, 250, 90)}
      ${cutCap(332, 236, -15)}${cutCap(262, 240, 0)}${cutCap(412, 236, 0)}${cutCap(342, 82, 25)}
      ${fruitDots([[192, 222], [234, 244], [492, 216], [446, 240], [228, 158], [456, 152]], "#D64937", 6.5)}
    `,
    afterBadges: `
      ${badge(102, 246, 104, "1-й ярус 45–60°", "#21573A")}
      ${badge(468, 244, 104, "кольчатки целы", "#21573A")}
      ${badge(286, 44, 112, "перевод на бок", "#21573A")}
      ${badge(280, 146, 122, "светлый центр", "#2F6B49")}
    `,
  },

  "apple-bowl": {
    key: "apple-bowl",
    title: "Чашеобразная крона (яблоня без проводника)",
    sceneType: "outdoor",
    legendRemove: "Центральный проводник и внутренние побеги",
    legendKeep: "3–4 равноценные ветви и раскрытая середина",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 L330 278 Q336 250 340 242 Q346 250 352 278 L356 360 Z" fill="#5D4230"/>
      <path d="M332 276 Q254 246 164 188" fill="none" stroke="#5D4230" stroke-width="13" stroke-linecap="round"/>
      <path d="M349 274 Q428 242 518 186" fill="none" stroke="#5D4230" stroke-width="13" stroke-linecap="round"/>
      <path d="M337 268 Q286 218 228 164" fill="none" stroke="#644633" stroke-width="9" stroke-linecap="round"/>
      <path d="M345 268 Q396 218 456 164" fill="none" stroke="#644633" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(170, 182, 20)}${leafCluster(232, 160, 16)}${leafCluster(452, 160, 16)}${leafCluster(512, 180, 20)}
    `,
    beforeOnly: `
      <path d="M340 256 L341 72" fill="none" stroke="#644633" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 168 L286 108" fill="none" stroke="#75523C" stroke-width="6" stroke-linecap="round"/>
      <path d="M340 154 L402 98" fill="none" stroke="#75523C" stroke-width="6" stroke-linecap="round"/>
      <path d="M258 226 Q312 184 340 184" fill="none" stroke="#75523C" stroke-width="5" stroke-linecap="round"/>
      <path d="M422 222 Q370 182 340 184" fill="none" stroke="#75523C" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(340, 78, 25, "#4E6B38")}${leafCluster(288, 114, 19, "#54723D")}${leafCluster(400, 108, 19, "#54723D")}${leafCluster(340, 178, 23, "#4A6636")}
    `,
    cutMarkers: `
      ${cutLine(326, 238, 356, 238)}
      ${cutLine(280, 194, 304, 214)}
      ${cutLine(380, 214, 404, 194)}
      ${badge(284, 52, 114, "убрать проводник", "#C73E2F")}
      ${badge(276, 152, 128, "загущает середину", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(340, 26, 340, 260, 115)}
      ${cutCap(341, 240, 0)}
      ${fruitDots([[176, 198], [234, 176], [450, 176], [506, 196], [282, 234], [402, 232]], "#D64937", 6.5)}
    `,
    afterBadges: `
      ${badge(272, 112, 136, "открытый центр", "#21573A")}
      ${badge(96, 224, 110, "удобный сбор", "#21573A")}
      ${badge(472, 224, 116, "высота 2,2–3 м", "#21573A")}
    `,
  },

  "apple-spindle": {
    key: "apple-spindle",
    title: "Стройное веретено (карлик / полукарлик)",
    sceneType: "outdoor",
    legendRemove: "Конкуренты проводника и толстые нижние сучья",
    legendKeep: "Короткие пологие ветви 70–85° пирамидой",
    bg: OUTDOOR_BG,
    skeleton: `
      <line x1="322" y1="74" x2="322" y2="360" stroke="#7D6249" stroke-width="5" stroke-linecap="round"/>
      <path d="M335 360 L338 66 L345 66 L348 360 Z" fill="#5D4230"/>
      <path d="M336 296 L246 286" fill="none" stroke="#5D4230" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M346 286 L438 276" fill="none" stroke="#5D4230" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M337 242 L262 232" fill="none" stroke="#644633" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M346 232 L422 222" fill="none" stroke="#644633" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M338 188 L278 180" fill="none" stroke="#644633" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M345 178 L406 168" fill="none" stroke="#644633" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M339 132 L296 124" fill="none" stroke="#6A4D38" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M344 124 L388 116" fill="none" stroke="#6A4D38" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(250, 282, 13)}${leafCluster(434, 272, 13)}${leafCluster(266, 228, 12)}${leafCluster(418, 218, 12)}${leafCluster(284, 174, 11)}${leafCluster(400, 164, 11)}${leafCluster(342, 74, 13)}
    `,
    beforeOnly: `
      <path d="M336 288 Q242 252 198 168" fill="none" stroke="#6F4F39" stroke-width="8" stroke-linecap="round"/>
      <path d="M346 236 Q426 196 472 118" fill="none" stroke="#6F4F39" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 120 L310 52" fill="none" stroke="#6F4F39" stroke-width="6" stroke-linecap="round"/>
      <path d="M292 238 L290 156" fill="none" stroke="#7D5A42" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(200, 170, 18, "#52703C")}${leafCluster(468, 124, 19, "#52703C")}${leafCluster(310, 56, 16, "#52703C")}
    `,
    cutMarkers: `
      ${cutLine(284, 260, 304, 280)}
      ${cutLine(394, 200, 412, 222)}
      ${cutLine(318, 86, 338, 80)}
      ${badge(152, 132, 98, "толстая ветвь", "#C73E2F")}
      ${badge(418, 88, 98, "конкурент вверх", "#C73E2F")}
    `,
    afterOnly: `
      <polygon points="341,54 226,304 456,304" fill="none" stroke="#2D6A46" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.65"/>
      ${cutCap(312, 278, -25)}${cutCap(398, 220, 25)}
      ${fruitDots([[260, 294], [420, 286], [274, 240], [408, 232], [290, 188], [392, 176]], "#D64937", 5.8)}
    `,
    afterBadges: `
      ${badge(454, 258, 118, "пологие 75–85°", "#21573A")}
      ${badge(102, 212, 116, "колонна-конус", "#21573A")}
      ${badge(362, 54, 108, "опора-кол обязат.", "#2F6B49")}
    `,
  },

  // === 2. ВИШНЯ ===
  "cherry-bush": {
    key: "cherry-bush",
    title: "Кустовидная вишня (НЕ укорачивать однолетние!)",
    sceneType: "outdoor",
    legendRemove: "Только сухие, больные и перекрещивающиеся ветки",
    legendKeep: "ВСЕ однолетние приросты — на них будущий урожай",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M332 360 Q320 278 268 202 Q232 152 192 126" fill="none" stroke="#5A3730" stroke-width="10" stroke-linecap="round"/>
      <path d="M342 360 Q338 272 308 188 Q292 138 274 96" fill="none" stroke="#5A3730" stroke-width="9" stroke-linecap="round"/>
      <path d="M346 360 Q368 276 410 198 Q442 146 486 118" fill="none" stroke="#5A3730" stroke-width="10" stroke-linecap="round"/>
      <path d="M340 360 Q352 288 378 222 Q396 174 406 130" fill="none" stroke="#5A3730" stroke-width="8" stroke-linecap="round"/>
      <path d="M262 194 Q212 194 176 218" fill="none" stroke="#7A443A" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M414 192 Q466 196 504 222" fill="none" stroke="#7A443A" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M306 178 Q258 148 232 114" fill="none" stroke="#7A443A" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M386 186 Q430 152 456 116" fill="none" stroke="#7A443A" stroke-width="3.6" stroke-linecap="round"/>
      ${leafCluster(192, 126, 15, "#5A8044")}${leafCluster(274, 96, 14, "#5A8044")}${leafCluster(486, 118, 15, "#5A8044")}${leafCluster(406, 130, 14, "#5A8044")}
    `,
    beforeOnly: `
      <path d="M332 282 Q368 236 426 226" fill="none" stroke="#6E443B" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M380 248 Q318 226 254 242" fill="none" stroke="#6E443B" stroke-width="5" stroke-linecap="round"/>
      <path d="M222 214 Q192 264 186 320" fill="none" stroke="#4D3530" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M342 356 L300 326" fill="none" stroke="#6B4A3C" stroke-width="4" stroke-linecap="round"/>
      <path d="M348 356 L396 328" fill="none" stroke="#6B4A3C" stroke-width="4" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(344, 248, 368, 266)}
      ${cutLine(312, 224, 326, 246)}
      ${cutLine(196, 232, 220, 242)}
      ${badge(256, 250, 132, "перекрест и внутрь", "#C73E2F")}
      ${badge(98, 252, 94, "пониклая сухая", "#C73E2F")}
      ${badge(446, 304, 128, "поросль у штамба", "#C73E2F")}
    `,
    afterOnly: `
      ${fruitDots([[186, 212], [202, 204], [496, 214], [478, 204], [244, 126], [446, 128]], "#B42A3B", 5.2)}
      <circle cx="192" cy="126" r="19" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="486" cy="118" r="19" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(92, 74, 174, "концы НЕ стричь (ягоды!)", "#21573A")}
      ${badge(438, 74, 168, "только прореживание", "#21573A")}
      ${badge(276, 300, 128, "срезы сразу замазать", "#2F6B49")}
    `,
  },

  "cherry-tree": {
    key: "cherry-tree",
    title: "Древовидная вишня (защита букетных веточек)",
    sceneType: "outdoor",
    legendRemove: "Волчки, сухие и загущающие ветки до 20% кроны",
    legendKeep: "Короткие букетные веточки на многолетних сучьях",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 L333 212 L347 212 L354 360 Z" fill="#5A3730"/>
      <path d="M335 232 Q256 208 176 168" fill="none" stroke="#5A3730" stroke-width="11" stroke-linecap="round"/>
      <path d="M346 226 Q424 202 504 162" fill="none" stroke="#5A3730" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 214 L340 94" fill="none" stroke="#5A3730" stroke-width="9" stroke-linecap="round"/>
      <path d="M340 162 Q284 142 246 112" fill="none" stroke="#684038" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 156 Q398 138 436 108" fill="none" stroke="#684038" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(178, 162, 18, "#5A8044")}${leafCluster(502, 158, 18, "#5A8044")}${leafCluster(248, 108, 15, "#5A8044")}${leafCluster(434, 104, 15, "#5A8044")}${leafCluster(340, 92, 16, "#5A8044")}
    `,
    beforeOnly: `
      <path d="M262 206 L256 96" fill="none" stroke="#754940" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M418 200 L422 92" fill="none" stroke="#754940" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M340 120 L340 34" fill="none" stroke="#754940" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M388 188 Q340 198 294 190" fill="none" stroke="#754940" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(340, 44, 18, "#4E6D3B")}${leafCluster(258, 114, 15, "#4E6D3B")}${leafCluster(422, 108, 15, "#4E6D3B")}
    `,
    cutMarkers: `
      ${cutLine(248, 182, 272, 182)}
      ${cutLine(408, 178, 434, 178)}
      ${cutLine(328, 92, 352, 92)}
      ${badge(146, 80, 98, "волчки вверх", "#C73E2F")}
      ${badge(358, 40, 128, "сдержать высоту", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(340, 26, 340, 224, 90)}
      ${cutCap(260, 198, 0)}${cutCap(420, 194, 0)}${cutCap(340, 92, 0)}
      ${fruitDots([[218, 192], [228, 186], [282, 210], [292, 204], [462, 186], [452, 180], [398, 204], [388, 198]], "#B42A3B", 4.8)}
    `,
    afterBadges: `
      ${badge(146, 232, 134, "букетные веточки", "#21573A")}
      ${badge(410, 232, 134, "высота ≤ 3–3,5 м", "#21573A")}
      ${badge(276, 268, 130, "не >20% за сезон", "#2F6B49")}
    `,
  },

  // === 3. ГРУША ===
  "pear-tiered": {
    key: "pear-tiered",
    title: "Разреженно-ярусная крона (груша, отгибание)",
    sceneType: "outdoor",
    legendRemove: "Острые развилки (<35°) и вертикальные побеги",
    legendKeep: "Широкие углы 50–60° (отгибание верёвками)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M327 360 L334 102 L346 102 L353 360 Z" fill="#594635"/>
      <path d="M334 268 Q268 250 184 214" fill="none" stroke="#594635" stroke-width="12" stroke-linecap="round"/>
      <path d="M346 264 Q414 246 496 210" fill="none" stroke="#594635" stroke-width="12" stroke-linecap="round"/>
      <path d="M336 188 Q284 172 228 140" fill="none" stroke="#594635" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M345 184 Q398 168 452 136" fill="none" stroke="#594635" stroke-width="8.5" stroke-linecap="round"/>
      ${leafCluster(186, 208, 18, "#587D42")}${leafCluster(494, 204, 18, "#587D42")}${leafCluster(232, 134, 15, "#587D42")}${leafCluster(450, 132, 15, "#587D42")}${leafCluster(340, 98, 16, "#587D42")}
    `,
    beforeOnly: `
      <path d="M334 244 Q314 146 296 42" fill="none" stroke="#6D5642" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M346 238 Q368 142 388 46" fill="none" stroke="#6D5642" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M254 240 L248 112" fill="none" stroke="#785E47" stroke-width="5" stroke-linecap="round"/>
      <path d="M424 236 L430 112" fill="none" stroke="#785E47" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(298, 52, 18, "#4E6E3B")}${leafCluster(388, 56, 18, "#4E6E3B")}
    `,
    cutMarkers: `
      ${cutLine(312, 206, 336, 214)}
      ${cutLine(344, 212, 368, 202)}
      ${cutLine(242, 218, 266, 222)}
      ${cutLine(414, 216, 438, 212)}
      ${badge(200, 50, 110, "острые развилки", "#C73E2F")}
      ${badge(396, 56, 108, "конкуренты вверх", "#C73E2F")}
    `,
    afterOnly: `
      <line x1="210" y1="226" x2="188" y2="348" stroke="#A67D4B" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="470" y1="222" x2="492" y2="348" stroke="#A67D4B" stroke-width="2" stroke-dasharray="4 3"/>
      <polygon points="184,352 192,352 188,340" fill="#7D5A36"/>
      <polygon points="488,352 496,352 492,340" fill="#7D5A36"/>
      ${cutCap(328, 226, -20)}${cutCap(352, 222, 20)}
      ${fruitDots([[200, 226], [238, 248], [484, 224], [442, 244], [244, 158], [440, 154]], "#D6B13F", 6.2)}
    `,
    afterBadges: `
      ${badge(78, 286, 106, "оттяжка 50–60°", "#21573A")}
      ${badge(496, 286, 106, "оттяжка 50–60°", "#21573A")}
      ${badge(276, 44, 130, "не уходят в небо", "#2F6B49")}
    `,
  },

  "pear-spindle": {
    key: "pear-spindle",
    title: "Русское веретено (груша)",
    sceneType: "outdoor",
    legendRemove: "Жёсткие вертикальные побеги и длинные ветви",
    legendKeep: "Короткие пологие обрастающие ветки по спирали",
    bg: OUTDOOR_BG,
    skeleton: `
      <line x1="322" y1="74" x2="322" y2="360" stroke="#7D6249" stroke-width="5"/>
      <path d="M335 360 L338 64 L345 64 L348 360 Z" fill="#594635"/>
      <path d="M336 292 L242 292" fill="none" stroke="#594635" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M346 276 L442 276" fill="none" stroke="#594635" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M337 234 L258 232" fill="none" stroke="#66503D" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M346 218 L426 216" fill="none" stroke="#66503D" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M338 176 L278 172" fill="none" stroke="#66503D" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M345 162 L404 158" fill="none" stroke="#66503D" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M339 118 L302 114" fill="none" stroke="#66503D" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(246, 286, 13, "#587D42")}${leafCluster(438, 270, 13, "#587D42")}${leafCluster(264, 226, 12, "#587D42")}${leafCluster(422, 210, 12, "#587D42")}${leafCluster(282, 168, 11, "#587D42")}${leafCluster(398, 152, 11, "#587D42")}
    `,
    beforeOnly: `
      <path d="M276 292 L276 172" fill="none" stroke="#785E47" stroke-width="5" stroke-linecap="round"/>
      <path d="M402 276 L406 146" fill="none" stroke="#785E47" stroke-width="5" stroke-linecap="round"/>
      <path d="M342 116 L372 34" fill="none" stroke="#785E47" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(276, 168, 15, "#4E6E3B")}${leafCluster(406, 142, 16, "#4E6E3B")}${leafCluster(372, 42, 15, "#4E6E3B")}
    `,
    cutMarkers: `
      ${cutLine(264, 272, 288, 272)}
      ${cutLine(390, 256, 416, 256)}
      ${cutLine(334, 80, 360, 74)}
      ${badge(148, 136, 108, "вертикальный побег", "#C73E2F")}
      ${badge(420, 108, 108, "пик в небо", "#C73E2F")}
    `,
    afterOnly: `
      <polygon points="341,50 222,304 460,304" fill="none" stroke="#2D6A46" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.65"/>
      ${fruitDots([[260, 302], [420, 286], [276, 242], [408, 226], [296, 184], [386, 168]], "#D6B13F", 5.8)}
    `,
    afterBadges: `
      ${badge(454, 236, 128, "плодушки ближе к стволу", "#21573A")}
      ${badge(98, 252, 114, "лёгкая обрезка", "#21573A")}
    `,
  },

  // === 4. МАЛИНА ===
  "raspberry-summer": {
    key: "raspberry-summer",
    title: "Летняя малина (2-летний цикл на шпалере)",
    sceneType: "outdoor",
    legendRemove: "Тёмные отплодоносившие 2-летние стебли под ноль",
    legendKeep: "6–8 сильных зелёных побегов замещения",
    bg: OUTDOOR_BG + TRELLIS_4,
    skeleton: `
      <path d="M180 356 Q172 238 190 132" fill="none" stroke="#4D8446" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M262 356 Q268 238 258 122" fill="none" stroke="#4D8446" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M350 356 Q344 236 356 128" fill="none" stroke="#4D8446" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M438 356 Q442 234 432 132" fill="none" stroke="#4D8446" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M512 356 Q522 242 502 140" fill="none" stroke="#4D8446" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(188, 134, 15, "#5A944E")}${leafCluster(258, 122, 15, "#5A944E")}${leafCluster(356, 128, 15, "#5A944E")}${leafCluster(432, 132, 15, "#5A944E")}${leafCluster(502, 140, 14, "#5A944E")}
    `,
    beforeOnly: `
      <path d="M148 356 Q142 232 162 118" fill="none" stroke="#6E4735" stroke-width="8" stroke-linecap="round"/>
      <path d="M222 356 Q216 244 226 108" fill="none" stroke="#6E4735" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M308 356 Q314 232 296 106" fill="none" stroke="#6E4735" stroke-width="8" stroke-linecap="round"/>
      <path d="M396 356 Q402 248 386 112" fill="none" stroke="#6E4735" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M474 356 Q482 240 468 120" fill="none" stroke="#6E4735" stroke-width="8" stroke-linecap="round"/>
      <path d="M326 356 L328 242" fill="none" stroke="#85A46A" stroke-width="4" stroke-linecap="round"/>
      <path d="M412 356 L418 250" fill="none" stroke="#85A46A" stroke-width="4" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(136, 344, 162, 344)}
      ${cutLine(210, 344, 236, 344)}
      ${cutLine(294, 344, 320, 344)}
      ${cutLine(382, 344, 410, 344)}
      ${cutLine(460, 344, 488, 344)}
      ${badge(240, 62, 200, "коричневые 2-летние → под 0", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(340, 32, 340, 320, 140)}
      ${cutCap(148, 353, 0)}${cutCap(222, 353, 0)}${cutCap(308, 353, 0)}${cutCap(396, 353, 0)}${cutCap(474, 353, 0)}
    `,
    afterBadges: `
      ${badge(170, 66, 152, "молодые зелёные (след. год)", "#21573A")}
      ${badge(358, 66, 144, "без пеньков у земли", "#2F6B49")}
    `,
  },

  "raspberry-rem1": {
    key: "raspberry-rem1",
    title: "Ремонтантная малина (1 осенний урожай)",
    sceneType: "outdoor",
    legendRemove: "ВСЕ побеги под ноль поздней осенью (0–3 см)",
    legendKeep: "Здоровое корневище под мульчей (новые дадут ягоды!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="358" rx="185" ry="11" fill="#8C623D" opacity="0.72"/>
      <path d="M180 358 Q210 382 260 392 M340 358 Q340 392 340 400 M500 358 Q470 382 420 392" fill="none" stroke="#6E4E34" stroke-width="4" stroke-dasharray="5 4"/>
    `,
    beforeOnly: `
      <path d="M210 356 L202 150" fill="none" stroke="#7A4C3C" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M268 356 L272 122" fill="none" stroke="#7A4C3C" stroke-width="8" stroke-linecap="round"/>
      <path d="M328 356 L324 110" fill="none" stroke="#7A4C3C" stroke-width="8" stroke-linecap="round"/>
      <path d="M388 356 L396 118" fill="none" stroke="#7A4C3C" stroke-width="8" stroke-linecap="round"/>
      <path d="M448 356 L442 138" fill="none" stroke="#7A4C3C" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M498 356 L508 164" fill="none" stroke="#7A4C3C" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(202, 152, 14, "#B58E49")}${leafCluster(272, 126, 15, "#A87E40")}${leafCluster(324, 114, 15, "#B58E49")}${leafCluster(396, 122, 15, "#A87E40")}${leafCluster(442, 142, 14, "#B58E49")}
      ${fruitDots([[274, 124], [326, 112], [398, 120]], "#B52C44", 5)}
    `,
    cutMarkers: `
      <line x1="170" y1="340" x2="532" y2="340" stroke="#E04132" stroke-width="3.5" stroke-dasharray="8 4"/>
      ${badge(202, 294, 276, "срезать всё на 0–3 см перед морозами", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(210, 349, 0)}${cutCap(268, 349, 0)}${cutCap(328, 349, 0)}${cutCap(388, 349, 0)}${cutCap(448, 349, 0)}${cutCap(498, 349, 0)}
      <path d="M168 352 Q340 330 512 352" fill="#C49A64" opacity="0.58"/>
      <path d="M210 332 Q208 292 214 270" fill="none" stroke="#4F9650" stroke-width="3" stroke-dasharray="4 3" opacity="0.72"/>
      <path d="M340 330 L340 248" fill="none" stroke="#4F9650" stroke-width="3" stroke-dasharray="4 3" opacity="0.72"/>
      <path d="M470 332 Q472 292 466 270" fill="none" stroke="#4F9650" stroke-width="3" stroke-dasharray="4 3" opacity="0.72"/>
    `,
    afterBadges: `
      ${badge(170, 214, 166, "весной пойдут новые", "#21573A")}
      ${badge(352, 214, 152, "зимует без пригибания", "#21573A")}
      ${badge(256, 372, 168, "мульча 5–8 см над корнем", "#5E4326")}
    `,
  },

  "raspberry-sobolev": {
    key: "raspberry-sobolev",
    title: "Двойная обрезка малины по Соболеву (летняя)",
    sceneType: "outdoor",
    legendRemove: "1) В июне верхушку (8–10 см); 2) Весной концы боковых",
    legendKeep: "Ветвистое «деревце» на шпалере с шагом 4–6 побегов/м",
    bg: OUTDOOR_BG + TRELLIS_4,
    skeleton: `
      <path d="M240 356 L240 162" fill="none" stroke="#4D8446" stroke-width="9" stroke-linecap="round"/>
      <path d="M440 356 L440 162" fill="none" stroke="#4D8446" stroke-width="9" stroke-linecap="round"/>
      <path d="M240 250 L176 218 M240 226 L300 198 M240 192 L182 158 M240 176 L296 142" fill="none" stroke="#538D4B" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M440 250 L380 218 M440 226 L504 198 M440 192 L384 158 M440 176 L500 142" fill="none" stroke="#538D4B" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(176, 218, 12, "#5D9952")}${leafCluster(300, 198, 12, "#5D9952")}${leafCluster(182, 158, 12, "#5D9952")}${leafCluster(296, 142, 12, "#5D9952")}
      ${leafCluster(380, 218, 12, "#5D9952")}${leafCluster(504, 198, 12, "#5D9952")}${leafCluster(384, 158, 12, "#5D9952")}${leafCluster(500, 142, 12, "#5D9952")}
    `,
    beforeOnly: `
      <path d="M240 162 L240 88" fill="none" stroke="#6B9E5C" stroke-width="7" stroke-linecap="round"/>
      <path d="M440 162 L440 88" fill="none" stroke="#6B9E5C" stroke-width="7" stroke-linecap="round"/>
      <path d="M176 218 L138 200 M300 198 L334 182 M182 158 L142 138 M296 142 L328 122" fill="none" stroke="#6B9E5C" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M380 218 L346 200 M504 198 L542 180 M384 158 L348 136 M500 142 L538 120" fill="none" stroke="#6B9E5C" stroke-width="4.5" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(224, 162, 256, 162)}
      ${cutLine(424, 162, 456, 162)}
      ${cutLine(164, 210, 186, 224)}
      ${cutLine(288, 190, 310, 206)}
      ${cutLine(490, 190, 514, 206)}
      ${badge(170, 58, 148, "этап 1: июнь (-10 см)", "#C73E2F")}
      ${badge(362, 58, 160, "этап 2: весна (-10–15 см)", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(240, 162, 0)}${cutCap(440, 162, 0)}
      ${fruitDots([[172, 210], [298, 190], [180, 148], [294, 132], [382, 208], [504, 188], [384, 148], [498, 132]], "#C72C48", 5.8)}
    `,
    afterBadges: `
      ${badge(160, 62, 162, "куст-деревце, 2-й год", "#21573A")}
      ${badge(358, 62, 152, "обязательна шпалера", "#2F6B49")}
    `,
  },

  // === 5. СМОРОДИНА ===
  "currant-black": {
    key: "currant-black",
    title: "Чёрная смородина (омоложение 4–5+ лет)",
    sceneType: "outdoor",
    legendRemove: "Тёмные старые ветки 5+ лет и лежащие на земле",
    legendKeep: "Разновозрастный куст: по 3–4 ветви 1, 2, 3, 4 лет",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 356 Q278 278 232 184" fill="none" stroke="#6E8C54" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M336 356 Q312 268 296 154" fill="none" stroke="#637949" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M348 356 Q372 266 388 156" fill="none" stroke="#637949" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M358 356 Q408 276 450 184" fill="none" stroke="#6E8C54" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M342 356 Q342 260 340 168" fill="none" stroke="#75945A" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(232, 184, 15, "#5A8A45")}${leafCluster(296, 154, 15, "#5A8A45")}${leafCluster(388, 156, 15, "#5A8A45")}${leafCluster(450, 184, 15, "#5A8A45")}${leafCluster(340, 168, 14, "#67984E")}
    `,
    beforeOnly: `
      <path d="M318 356 Q246 274 176 176" fill="none" stroke="#362A25" stroke-width="11.5" stroke-linecap="round"/>
      <path d="M362 356 Q442 276 508 182" fill="none" stroke="#362A25" stroke-width="11.5" stroke-linecap="round"/>
      <path d="M306 356 Q204 342 132 346" fill="none" stroke="#473730" stroke-width="8" stroke-linecap="round"/>
      <path d="M374 356 Q476 344 548 348" fill="none" stroke="#473730" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(176, 176, 13, "#6F7854")}${leafCluster(508, 182, 13, "#6F7854")}
    `,
    cutMarkers: `
      ${cutLine(298, 336, 326, 344)}
      ${cutLine(356, 344, 386, 334)}
      ${cutLine(246, 342, 260, 360)}
      ${badge(98, 134, 114, "старая 5+ лет", "#C73E2F")}
      ${badge(468, 138, 114, "старая 5+ лет", "#C73E2F")}
      ${badge(76, 304, 116, "лежит на земле", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(342, 32, 342, 310, 120)}
      ${cutCap(312, 346, -20)}${cutCap(370, 346, 20)}
      ${fruitDots([[238, 200], [296, 174], [388, 176], [444, 200], [340, 188]], "#25212E", 5.5)}
    `,
    afterBadges: `
      ${badge(256, 86, 170, "оставлено 12–16 веток", "#21573A")}
      ${badge(454, 268, 122, "ветки 1–4 года", "#2F6B49")}
    `,
  },

  "currant-red": {
    key: "currant-red",
    title: "Красная / белая смородина (НЕ стричь верхушки!)",
    sceneType: "outdoor",
    legendRemove: "Только старые ветки старше 6–7 лет и слабые нулевые",
    legendKeep: "Верхушки молодых ветвей — максимум урожая там!",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 356 Q278 260 226 144" fill="none" stroke="#6E5A46" stroke-width="8" stroke-linecap="round"/>
      <path d="M338 356 Q312 252 292 122" fill="none" stroke="#6E5A46" stroke-width="8" stroke-linecap="round"/>
      <path d="M348 356 Q372 252 392 122" fill="none" stroke="#6E5A46" stroke-width="8" stroke-linecap="round"/>
      <path d="M358 356 Q408 260 456 146" fill="none" stroke="#6E5A46" stroke-width="8" stroke-linecap="round"/>
      <circle cx="226" cy="144" r="7" fill="#5D9249"/><circle cx="292" cy="122" r="7" fill="#5D9249"/><circle cx="392" cy="122" r="7" fill="#5D9249"/><circle cx="456" cy="146" r="7" fill="#5D9249"/>
      ${leafCluster(226, 144, 15, "#5D9249")}${leafCluster(292, 122, 15, "#5D9249")}${leafCluster(392, 122, 15, "#5D9249")}${leafCluster(456, 146, 15, "#5D9249")}
    `,
    beforeOnly: `
      <path d="M320 356 Q246 270 176 178" fill="none" stroke="#3B2E29" stroke-width="11" stroke-linecap="round"/>
      <path d="M364 356 Q442 272 508 180" fill="none" stroke="#3B2E29" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 356 L342 258" fill="none" stroke="#859668" stroke-width="4" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(298, 336, 326, 344)}
      ${cutLine(356, 344, 386, 334)}
      ${badge(98, 134, 114, "старая 7+ лет", "#C73E2F")}
      ${badge(468, 136, 114, "старая 7+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${fruitDots([[230, 154], [240, 166], [292, 132], [302, 144], [392, 132], [402, 144], [452, 156], [442, 168]], "#D93832", 4.6)}
      <circle cx="292" cy="122" r="20" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="392" cy="122" r="20" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(234, 58, 212, "верхушки НЕ укорачивать!", "#21573A")}
      ${badge(454, 268, 132, "плодоносит 6–7 лет", "#2F6B49")}
    `,
  },

  // === 6. КЛУБНИКА ===
  "strawberry-sanitary": {
    key: "strawberry-sanitary",
    title: "Санитарная чистка клубники (обычные КСД)",
    sceneType: "outdoor",
    legendRemove: "Лишние усы и старые пятнистые нижние листья",
    legendKeep: "Зелёное сердечко (точку роста!) и молодые листья",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="340" rx="22" ry="18" fill="#6D4B34"/>
      <path d="M340 326 Q334 294 340 278 Q348 294 340 326 Z" fill="#66AD50"/>
      <path d="M332 332 Q294 276 266 232" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M348 332 Q388 276 416 232" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M336 330 Q314 256 306 206" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M344 330 Q368 256 376 206" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      ${leafCluster(264, 224, 20, "#4F8A41")}${leafCluster(418, 224, 20, "#4F8A41")}${leafCluster(306, 202, 19, "#5E9B4C")}${leafCluster(376, 202, 19, "#5E9B4C")}
    `,
    beforeOnly: `
      <path d="M324 338 Q242 332 178 308" fill="none" stroke="#8C6E3B" stroke-width="5"/>
      <path d="M356 338 Q440 332 504 308" fill="none" stroke="#8C6E3B" stroke-width="5"/>
      <path d="M320 342 Q220 356 122 350" fill="none" stroke="#6E9954" stroke-width="4" stroke-dasharray="1 0"/>
      <path d="M360 342 Q462 358 558 348" fill="none" stroke="#6E9954" stroke-width="4"/>
      ${leafCluster(176, 304, 18, "#8C7644")}${leafCluster(506, 304, 18, "#8C7644")}
      ${leafCluster(122, 344, 12, "#5E8E49")}${leafCluster(558, 344, 12, "#5E8E49")}
      <circle cx="170" cy="306" r="4" fill="#5D3D24"/><circle cx="182" cy="298" r="3.5" fill="#5D3D24"/><circle cx="500" cy="302" r="4" fill="#5D3D24"/>
    `,
    cutMarkers: `
      ${cutLine(246, 330, 256, 352)}
      ${cutLine(426, 330, 436, 352)}
      ${cutLine(280, 326, 294, 344)}
      ${cutLine(390, 326, 404, 344)}
      ${badge(82, 256, 128, "пятнистые листья", "#C73E2F")}
      ${badge(470, 256, 128, "лишние усы", "#C73E2F")}
    `,
    afterOnly: `
      <circle cx="340" cy="312" r="30" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="5 3"/>
      ${fruitDots([[296, 298], [386, 296]], "#DC3A3A", 7)}
    `,
    afterBadges: `
      ${badge(256, 122, 170, "сердечко НЕ срезать!", "#21573A")}
      ${badge(254, 372, 172, "здоровые листья кормят куст", "#2F6B49")}
    `,
  },

  "strawberry-rem": {
    key: "strawberry-rem",
    title: "Ремонтантная клубника НСД (нормировка)",
    sceneType: "outdoor",
    legendRemove: "1-я волна цветоносов у молодняка + лишние усы",
    legendKeep: "Здоровая листва весь сезон (под корень НЕ косить!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="340" rx="22" ry="18" fill="#6D4B34"/>
      <path d="M332 332 Q284 268 248 228" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M348 332 Q396 268 432 228" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M338 330 Q320 250 314 198" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      <path d="M342 330 Q360 250 366 198" fill="none" stroke="#4F8A41" stroke-width="5.5"/>
      ${leafCluster(248, 224, 21, "#4F8A41")}${leafCluster(432, 224, 21, "#4F8A41")}${leafCluster(314, 194, 20, "#5E9B4C")}${leafCluster(366, 194, 20, "#5E9B4C")}
    `,
    beforeOnly: `
      <path d="M324 328 Q290 256 276 176" fill="none" stroke="#5A8D45" stroke-width="4"/>
      <circle cx="276" cy="172" r="8" fill="#FFF" stroke="#E0B63A" stroke-width="2"/>
      <path d="M356 328 Q392 256 406 176" fill="none" stroke="#5A8D45" stroke-width="4"/>
      <circle cx="406" cy="172" r="8" fill="#FFF" stroke="#E0B63A" stroke-width="2"/>
      <path d="M360 342 Q462 356 544 348" fill="none" stroke="#6E9954" stroke-width="4"/>
      ${leafCluster(544, 344, 12, "#5E8E49")}
    `,
    cutMarkers: `
      ${cutLine(272, 220, 294, 232)}
      ${cutLine(388, 232, 410, 220)}
      ${cutLine(420, 336, 434, 356)}
      ${badge(146, 126, 146, "1-й цвет молодняка", "#C73E2F")}
      ${badge(396, 126, 148, "поздние осенние бутоны", "#C73E2F")}
    `,
    afterOnly: `
      ${fruitDots([[262, 286], [282, 296], [404, 288], [422, 278]], "#DC3A3A", 7.2)}
    `,
    afterBadges: `
      ${badge(224, 118, 234, "НЕ скашивать листву под корень!", "#21573A")}
      ${badge(246, 372, 188, "сильный куст на 2-ю и 3-ю волну", "#2F6B49")}
    `,
  },

  // === 7. ВИНОГРАД ===
  "grape-fan": {
    key: "grape-fan",
    title: "4-рукавный бесштамбовый веер (виноград, осень)",
    sceneType: "outdoor",
    legendRemove: "Отплодоносившие лозы и невызревшие зелёные концы",
    legendKeep: "На каждом рукаве: сучок замещения (2–3 гл.) + стрелка (6–8 гл.)",
    bg: OUTDOOR_BG + TRELLIS_4,
    skeleton: `
      <path d="M332 356 Q272 332 198 296" fill="none" stroke="#6B4C35" stroke-width="11" stroke-linecap="round"/>
      <path d="M348 356 Q408 332 482 296" fill="none" stroke="#6B4C35" stroke-width="11" stroke-linecap="round"/>
      <path d="M336 356 Q296 300 246 236" fill="none" stroke="#75553C" stroke-width="9" stroke-linecap="round"/>
      <path d="M344 356 Q384 300 434 236" fill="none" stroke="#75553C" stroke-width="9" stroke-linecap="round"/>
      <path d="M198 296 L118 294" fill="none" stroke="#9B673D" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M482 296 L562 294" fill="none" stroke="#9B673D" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M246 236 L146 234" fill="none" stroke="#9B673D" stroke-width="6" stroke-linecap="round"/>
      <path d="M434 236 L534 234" fill="none" stroke="#9B673D" stroke-width="6" stroke-linecap="round"/>
      <path d="M210 296 L206 266" fill="none" stroke="#9B673D" stroke-width="6" stroke-linecap="round"/>
      <path d="M470 296 L474 266" fill="none" stroke="#9B673D" stroke-width="6" stroke-linecap="round"/>
      <path d="M254 236 L252 208" fill="none" stroke="#9B673D" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M426 236 L428 208" fill="none" stroke="#9B673D" stroke-width="5.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M198 294 Q182 172 198 86" fill="none" stroke="#6E9956" stroke-width="5" stroke-linecap="round"/>
      <path d="M246 236 Q248 148 228 74" fill="none" stroke="#6E9956" stroke-width="5" stroke-linecap="round"/>
      <path d="M434 236 Q430 146 452 72" fill="none" stroke="#6E9956" stroke-width="5" stroke-linecap="round"/>
      <path d="M482 294 Q500 172 482 86" fill="none" stroke="#6E9956" stroke-width="5" stroke-linecap="round"/>
      <path d="M118 294 L94 270 M562 294 L586 268" fill="none" stroke="#7EA366" stroke-width="4.5"/>
      <path d="M332 340 L294 252 M348 340 L388 250" fill="none" stroke="#6E9956" stroke-width="4.5"/>
      ${leafCluster(196, 114, 17, "#91A34F")}${leafCluster(234, 96, 16, "#A69E45")}${leafCluster(446, 94, 16, "#A69E45")}${leafCluster(484, 116, 17, "#91A34F")}
    `,
    cutMarkers: `
      ${cutLine(196, 258, 222, 268)}
      ${cutLine(460, 268, 484, 258)}
      ${cutLine(242, 200, 266, 208)}
      ${cutLine(414, 208, 438, 200)}
      ${cutLine(112, 282, 124, 306)}
      ${cutLine(556, 306, 568, 282)}
      ${badge(250, 62, 180, "зелёные невызревшие + старые", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(206, 266, 0)}${cutCap(474, 266, 0)}${cutCap(252, 208, 0)}${cutCap(428, 208, 0)}
      <circle cx="138" cy="294" r="3" fill="#FFF"/><circle cx="158" cy="294" r="3" fill="#FFF"/><circle cx="178" cy="294" r="3" fill="#FFF"/>
      <circle cx="502" cy="294" r="3" fill="#FFF"/><circle cx="522" cy="294" r="3" fill="#FFF"/><circle cx="542" cy="294" r="3" fill="#FFF"/>
    `,
    afterBadges: `
      ${badge(100, 310, 120, "стрелка 6–8 гл.", "#21573A")}
      ${badge(460, 310, 120, "стрелка 6–8 гл.", "#21573A")}
      ${badge(164, 176, 122, "сучок 2–3 гл.", "#2F6B49")}
      ${badge(396, 176, 122, "сучок 2–3 гл.", "#2F6B49")}
    `,
  },

  "grape-cordon": {
    key: "grape-cordon",
    title: "Наклонный укрывной кордон (виноград)",
    sceneType: "outdoor",
    legendRemove: "Лишние жирующие побеги и поросль ниже проволоки",
    legendKeep: "Постоянное плечо с рожками через 25–30 см",
    bg: OUTDOOR_BG + TRELLIS_4,
    skeleton: `
      <path d="M138 356 Q168 312 214 295 L548 295" fill="none" stroke="#6B4C35" stroke-width="12" stroke-linecap="round"/>
      <path d="M250 295 L250 258 M340 295 L340 258 M430 295 L430 258 M520 295 L520 258" fill="none" stroke="#7E5B3E" stroke-width="8" stroke-linecap="round"/>
      <path d="M250 260 L206 238 M340 260 L296 238 M430 260 L386 238 M520 260 L476 238" fill="none" stroke="#9B673D" stroke-width="5.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M250 258 Q242 162 256 84 M340 258 Q336 154 348 76 M430 258 Q422 158 438 82 M520 258 Q514 166 530 92" fill="none" stroke="#6E9956" stroke-width="5"/>
      <path d="M180 326 L166 250 M152 356 L130 296" fill="none" stroke="#6E9956" stroke-width="4.5"/>
      ${leafCluster(254, 110, 15, "#8FA14E")}${leafCluster(346, 102, 16, "#A39B43")}${leafCluster(436, 108, 15, "#8FA14E")}${leafCluster(528, 118, 14, "#A39B43")}
    `,
    cutMarkers: `
      ${cutLine(238, 256, 262, 256)}
      ${cutLine(328, 256, 352, 256)}
      ${cutLine(418, 256, 442, 256)}
      ${cutLine(508, 256, 532, 256)}
      ${cutLine(158, 304, 184, 304)}
      ${badge(256, 58, 178, "срез после листопада", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(250, 258, 0)}${cutCap(340, 258, 0)}${cutCap(430, 258, 0)}${cutCap(520, 258, 0)}
    `,
    afterBadges: `
      ${badge(216, 198, 248, "рожки через 25–30 см на 1 проволоке", "#21573A")}
      ${badge(146, 316, 152, "легко укладывать в траншею", "#2F6B49")}
    `,
  },

  "grape-old-rejuv": {
    key: "grape-old-rejuv",
    title: "Омоложение и укрытие старого куста (жёсткий штамб)",
    sceneType: "outdoor",
    legendRemove: "Толстые негибкие рукава (>5–7 лет) — поэтапный спил после замены",
    legendKeep: "1–2 новых гибких побега от головы куста под углом 30–40° (легко укладываются)",
    bg: OUTDOOR_BG + TRELLIS_4,
    skeleton: `
      <path d="M334 356 Q268 338 188 304 L118 298" fill="none" stroke="#8E5F38" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M346 356 Q412 338 492 304 L562 298" fill="none" stroke="#8E5F38" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M210 308 L206 278 M470 308 L474 278" fill="none" stroke="#9B673D" stroke-width="5" stroke-linecap="round"/>
      <path d="M188 304 L142 299 M492 304 L538 299" fill="none" stroke="#9B673D" stroke-width="5.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M340 356 L340 250" fill="none" stroke="#4E3424" stroke-width="17" stroke-linecap="round"/>
      <path d="M340 252 Q290 218 220 180" fill="none" stroke="#4E3424" stroke-width="12" stroke-linecap="round"/>
      <path d="M340 252 Q390 218 460 180" fill="none" stroke="#4E3424" stroke-width="12" stroke-linecap="round"/>
      <path d="M220 180 Q196 136 184 96 M270 208 Q254 146 248 92 M410 208 Q426 146 432 92 M460 180 Q484 136 496 96" fill="none" stroke="#6E9956" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(192, 118, 15, "#92A24E")}${leafCluster(250, 108, 15, "#A59B43")}${leafCluster(430, 108, 15, "#A59B43")}${leafCluster(488, 118, 15, "#92A24E")}
    `,
    cutMarkers: `
      ${cutLine(322, 312, 358, 312)}
      ${cutLine(280, 224, 304, 248)}
      ${cutLine(376, 248, 400, 224)}
      ${badge(234, 58, 212, "старый жёсткий штамб (не гнуть!)", "#C73E2F")}
      ${badge(256, 268, 168, "спил после замены (год 3)", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 316, 0)}
      <path d="M98 352 Q112 318 190 318 L490 318 Q568 318 582 352" fill="none" stroke="#2F6B49" stroke-width="2" stroke-dasharray="6 4" opacity="0.7"/>
      <circle cx="136" cy="300" r="3" fill="#FFF"/><circle cx="158" cy="302" r="3" fill="#FFF"/><circle cx="178" cy="304" r="3" fill="#FFF"/>
      <circle cx="502" cy="304" r="3" fill="#FFF"/><circle cx="522" cy="302" r="3" fill="#FFF"/><circle cx="544" cy="300" r="3" fill="#FFF"/>
    `,
    afterBadges: `
      ${badge(62, 238, 198, "гибкий рукав 30–40° от головы", "#21573A")}
      ${badge(410, 238, 208, "легко ложится в сухой тоннель", "#21573A")}
      ${badge(238, 148, 204, "в год 1–2: штамб в сухой короб", "#2F6B49")}
    `,
  },

  // === 8. ТОМАТ ===
  "tomato-indet-1": {
    key: "tomato-indet-1",
    title: "Индетерминантный томат в 1 стебель (теплица)",
    sceneType: "greenhouse",
    legendRemove: "Пасынки (пенёк 1–1,5 см) и нижние листья под налитой кистью",
    legendKeep: "Главный стебель на шпагате, кисти и листья выше",
    bg: GREENHOUSE_BG,
    skeleton: `
      <line x1="336" y1="86" x2="336" y2="352" stroke="#D5C8A8" stroke-width="3" stroke-dasharray="5 3"/>
      <path d="M336 352 Q328 292 338 228 Q344 166 336 106" fill="none" stroke="#4D8542" stroke-width="10" stroke-linecap="round"/>
      <path d="M338 232 L262 218 M340 198 L416 184 M338 158 L272 142 M338 130 L402 118" fill="none" stroke="#538D46" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(258, 214, 15, "#508944")}${leafCluster(420, 180, 15, "#508944")}${leafCluster(268, 138, 14, "#5C964E")}${leafCluster(406, 114, 14, "#5C964E")}${leafCluster(336, 102, 14, "#67A157")}
      ${fruitDots([[316, 250], [306, 258], [322, 266], [356, 214], [368, 222], [358, 232]], "#D94432", 7.2)}
    `,
    beforeOnly: `
      <path d="M334 316 L246 318 M336 286 L422 292" fill="none" stroke="#6E9A4E" stroke-width="5" stroke-linecap="round"/>
      <path d="M338 230 Q304 198 286 164" fill="none" stroke="#6EA152" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M342 196 Q382 162 406 128" fill="none" stroke="#6EA152" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M336 284 Q282 260 250 232" fill="none" stroke="#6EA152" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(244, 316, 16, "#889146")}${leafCluster(426, 292, 16, "#889146")}${leafCluster(284, 166, 12, "#6DA150")}${leafCluster(406, 132, 12, "#6DA150")}
    `,
    cutMarkers: `
      ${cutLine(312, 274, 326, 286)}
      ${cutLine(316, 212, 330, 224)}
      ${cutLine(352, 180, 366, 194)}
      ${cutLine(316, 306, 326, 324)}
      ${cutLine(350, 282, 358, 302)}
      ${badge(148, 286, 118, "нижние листья", "#C73E2F")}
      ${badge(164, 174, 108, "пасынки 3–5 см", "#C73E2F")}
    `,
    afterOnly: `
      <line x1="330" y1="276" x2="322" y2="270" stroke="#A7D48C" stroke-width="4" stroke-linecap="round"/>
      <line x1="330" y1="220" x2="322" y2="214" stroke="#A7D48C" stroke-width="4" stroke-linecap="round"/>
      <line x1="348" y1="186" x2="356" y2="180" stroke="#A7D48C" stroke-width="4" stroke-linecap="round"/>
      ${sunBeam(336, 46, 336, 344, 96)}
    `,
    afterBadges: `
      ${badge(126, 294, 152, "проветриваемый низ", "#21573A")}
      ${badge(396, 224, 146, "пеньки 1–1,5 см", "#21573A")}
      ${badge(396, 86, 148, "прищипка в августе", "#2F6B49")}
    `,
  },

  "tomato-det": {
    key: "tomato-det",
    title: "Детерминантный томат в 2–3 стебля (ОГ / парник)",
    sceneType: "outdoor",
    legendRemove: "Лишние пасынки ниже 1-й кисти (кроме 1 резервного!)",
    legendKeep: "Главный стебель + сильный пасынок под 1-й кистью",
    bg: OUTDOOR_BG,
    skeleton: `
      <line x1="322" y1="146" x2="322" y2="356" stroke="#7A5F46" stroke-width="6" stroke-linecap="round"/>
      <path d="M336 356 L336 168" fill="none" stroke="#4D8542" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M336 258 Q384 236 408 176" fill="none" stroke="#4D8542" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M336 226 Q284 206 266 178" fill="none" stroke="#538D46" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(336, 168, 17, "#508944")}${leafCluster(408, 176, 16, "#5C964E")}${leafCluster(266, 178, 15, "#508944")}
      ${fruitDots([[316, 244], [326, 252], [386, 222], [398, 228]], "#D94432", 7)}
    `,
    beforeOnly: `
      <path d="M336 322 Q268 308 228 286 M336 312 Q402 308 450 282" fill="none" stroke="#6E9A4E" stroke-width="5"/>
      <path d="M336 286 Q280 264 252 240" fill="none" stroke="#6EA152" stroke-width="5"/>
      ${leafCluster(224, 286, 15, "#8A8F44")}${leafCluster(452, 282, 15, "#8A8F44")}${leafCluster(252, 242, 14, "#6EA152")}
    `,
    cutMarkers: `
      ${cutLine(306, 304, 322, 324)}
      ${cutLine(352, 300, 366, 322)}
      ${badge(132, 246, 126, "слабые нижние", "#C73E2F")}
      ${badge(420, 246, 126, "мешают воздуху", "#C73E2F")}
    `,
    afterOnly: `
      <circle cx="378" cy="242" r="24" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(410, 244, 154, "пасынок под 1-й кистью", "#21573A")}
      ${badge(146, 166, 122, "рост до 0,8–1 м", "#2F6B49")}
    `,
  },

  "tomato-stamp": {
    key: "tomato-stamp",
    title: "Штамбовый супердет в ОГ (без пасынкования!)",
    sceneType: "outdoor",
    legendRemove: "Только больные и касающиеся земли нижние листья",
    legendKeep: "ВСЕ продуктивные побеги и верхушечные кисти",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 356 L340 242" fill="none" stroke="#477E3C" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 296 L282 260 M340 292 L398 256 M340 264 L298 220 M340 262 L382 218" fill="none" stroke="#4F8942" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(280, 256, 18, "#4F8942")}${leafCluster(400, 252, 18, "#4F8942")}${leafCluster(298, 218, 17, "#5C964E")}${leafCluster(382, 214, 17, "#5C964E")}${leafCluster(340, 206, 19, "#5C964E")}
      ${fruitDots([[302, 272], [322, 260], [362, 262], [380, 270], [338, 240]], "#D94432", 6.5)}
    `,
    beforeOnly: `
      <path d="M336 338 L254 348 M344 338 L426 348" fill="none" stroke="#8C783C" stroke-width="5"/>
      ${leafCluster(250, 344, 14, "#8E8442")}${leafCluster(430, 344, 14, "#8E8442")}
    `,
    cutMarkers: `
      ${cutLine(294, 330, 304, 352)}
      ${cutLine(376, 330, 386, 352)}
      ${badge(132, 314, 126, "касается земли", "#C73E2F")}
      ${badge(426, 314, 126, "касается земли", "#C73E2F")}
    `,
    afterOnly: `
      <circle cx="340" cy="242" r="78" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="6 4"/>
    `,
    afterBadges: `
      ${badge(224, 126, 232, "пасынки НЕ удалять — это урожай!", "#21573A")}
    `,
  },

  // === 9. ОГУРЕЦ ===
  "cucumber-partheno": {
    key: "cucumber-partheno",
    title: "Партенокарпический огурец на шпагате (теплица)",
    sceneType: "greenhouse",
    legendRemove: "Узлы 1–4: пасынки и завязи (ЛИСТЬЯ оставить!)",
    legendKeep: "Листья в узлах 1–4; узлы 5–9 на 1 лист; выше — на 2–3",
    bg: GREENHOUSE_BG,
    skeleton: `
      <line x1="340" y1="88" x2="340" y2="352" stroke="#D5C8A8" stroke-width="3" stroke-dasharray="5 3"/>
      <path d="M340 352 Q332 296 346 244 Q354 188 338 112" fill="none" stroke="#3F7E3F" stroke-width="8" stroke-linecap="round"/>
      <!-- Нижние 4 листа ОСТАВЛЯЕМ! -->
      <path d="M338 322 L286 308 M340 294 L394 282 M344 266 L290 254" fill="none" stroke="#4D904B" stroke-width="4.5"/>
      ${leafCluster(280, 306, 15, "#539A50")}${leafCluster(398, 280, 15, "#539A50")}${leafCluster(284, 252, 15, "#539A50")}
      <!-- Средний ярус (узлы 5–9) -->
      <path d="M344 226 L268 214 M346 196 L422 184" fill="none" stroke="#4D904B" stroke-width="5"/>
      ${leafCluster(264, 210, 16, "#4D904B")}${leafCluster(426, 180, 16, "#4D904B")}
      <!-- Верхний ярус -->
      <path d="M340 158 L272 142 M338 134 L412 120" fill="none" stroke="#4D904B" stroke-width="5"/>
      ${leafCluster(268, 138, 15, "#58A055")}${leafCluster(416, 116, 15, "#58A055")}${leafCluster(338, 108, 14, "#58A055")}
      <rect x="292" y="216" width="8" height="26" rx="4" fill="#3B873B"/><rect x="378" y="188" width="8" height="26" rx="4" fill="#3B873B"/><rect x="282" y="148" width="8" height="28" rx="4" fill="#3B873B"/>
    `,
    beforeOnly: `
      <path d="M338 320 L314 294 M342 292 L368 264 M344 264 L318 238" fill="none" stroke="#76A84C" stroke-width="4"/>
      <path d="M268 214 L212 198 M422 184 L484 166" fill="none" stroke="#76A84C" stroke-width="4.5"/>
      <rect x="314" y="302" width="7" height="16" rx="3" fill="#67A14B"/><rect x="360" y="274" width="7" height="16" rx="3" fill="#67A14B"/>
      ${leafCluster(206, 196, 12, "#76A84C")}${leafCluster(488, 164, 12, "#76A84C")}
    `,
    cutMarkers: `
      <rect x="236" y="246" width="212" height="96" rx="10" fill="rgba(224,65,50,0.08)" stroke="#E04132" stroke-width="1.8" stroke-dasharray="6 4"/>
      ${cutLine(318, 294, 330, 308)}
      ${cutLine(354, 268, 366, 282)}
      ${cutLine(242, 200, 252, 222)}
      ${cutLine(444, 170, 454, 192)}
      ${badge(456, 282, 134, "ослепить узлы 1–4", "#C73E2F")}
      ${badge(98, 172, 118, "прищипка на 1 лист", "#C73E2F")}
    `,
    afterOnly: `
      <rect x="236" y="246" width="212" height="96" rx="10" fill="none" stroke="#2D7A4C" stroke-width="1.8" stroke-dasharray="5 4"/>
    `,
    afterBadges: `
      ${badge(454, 278, 148, "ЛИСТЬЯ в 1–4 оставить!", "#21573A")}
      ${badge(98, 202, 128, "узлы 5–9: 1 лист", "#2F6B49")}
      ${badge(454, 124, 128, "выше: 2–3 листа", "#2F6B49")}
    `,
  },

  "cucumber-bee": {
    key: "cucumber-bee",
    title: "Пчёлоопыляемый огурец (ОГ / открытый парник)",
    sceneType: "outdoor",
    legendRemove: "Только верхушку главного стебля над 5–6-м листом",
    legendKeep: "Боковые плети (именно там женские цветки и урожай!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 356 L340 218" fill="none" stroke="#3F7E3F" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M340 282 Q264 268 186 226" fill="none" stroke="#4D904B" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M340 278 Q416 264 494 222" fill="none" stroke="#4D904B" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M340 242 Q278 214 234 166" fill="none" stroke="#4D904B" stroke-width="6" stroke-linecap="round"/>
      <path d="M340 238 Q402 210 446 162" fill="none" stroke="#4D904B" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(186, 222, 16, "#4F914C")}${leafCluster(494, 218, 16, "#4F914C")}${leafCluster(234, 164, 15, "#589D54")}${leafCluster(446, 160, 15, "#589D54")}
    `,
    beforeOnly: `
      <path d="M340 218 Q336 142 344 76" fill="none" stroke="#76A84C" stroke-width="7" stroke-linecap="round"/>
      <circle cx="332" cy="144" r="5" fill="#F2CB3E"/><circle cx="352" cy="116" r="5" fill="#F2CB3E"/><circle cx="336" cy="92" r="5" fill="#F2CB3E"/>
      ${leafCluster(344, 78, 15, "#76A84C")}
    `,
    cutMarkers: `
      ${cutLine(322, 218, 358, 218)}
      ${badge(256, 44, 170, "один мужской пустоцвет", "#C73E2F")}
      ${badge(362, 198, 152, "прищипка над 5–6 листом", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 218, 0)}
      <rect x="196" y="238" width="9" height="28" rx="4" fill="#3B873B"/><rect x="476" y="234" width="9" height="28" rx="4" fill="#3B873B"/>
      <rect x="244" y="178" width="9" height="26" rx="4" fill="#3B873B"/><rect x="428" y="174" width="9" height="26" rx="4" fill="#3B873B"/>
    `,
    afterBadges: `
      ${badge(216, 118, 248, "боковые плети НЕ ослеплять — урожай!", "#21573A")}
    `,
  },

  // === 10. РОЗА ===
  "rose-hybrid-tea": {
    key: "rose-hybrid-tea",
    title: "Чайно-гибридная и флорибунда (весна)",
    sceneType: "outdoor",
    legendRemove: "Чёрные подмёрзшие, тонкие слепые и дичку ниже прививки",
    legendKeep: "3–5 крепких зелёных побегов, срез 45° на наружную почку",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="340" rx="22" ry="14" fill="#634532"/>
      <path d="M332 336 Q304 282 280 226" fill="none" stroke="#4D8040" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M340 336 Q336 278 332 218" fill="none" stroke="#4D8040" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M348 336 Q378 282 402 224" fill="none" stroke="#4D8040" stroke-width="8.5" stroke-linecap="round"/>
      <circle cx="274" cy="238" r="4" fill="#C94B40"/><circle cx="408" cy="236" r="4" fill="#C94B40"/><circle cx="326" cy="228" r="4" fill="#C94B40"/>
    `,
    beforeOnly: `
      <path d="M280 226 Q256 146 238 96" fill="none" stroke="#362F2B" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M332 218 Q326 144 330 88" fill="none" stroke="#537A42" stroke-width="7" stroke-linecap="round"/>
      <path d="M402 224 Q428 148 446 98" fill="none" stroke="#362F2B" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M344 328 Q370 250 386 184" fill="none" stroke="#7D8C5B" stroke-width="3.5"/>
      <path d="M324 352 Q246 316 196 248" fill="none" stroke="#8C6E42" stroke-width="5"/>
    `,
    cutMarkers: `
      ${cutLine(268, 222, 294, 232)}
      ${cutLine(320, 214, 346, 224)}
      ${cutLine(390, 230, 414, 218)}
      ${cutLine(298, 336, 322, 352)}
      ${badge(146, 84, 122, "чёрные подмёрзли", "#C73E2F")}
      ${badge(418, 84, 122, "вымерзшие концы", "#C73E2F")}
      ${badge(82, 266, 130, "дичка ниже прививки", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(280, 226, -28)}${cutCap(332, 218, -24)}${cutCap(402, 224, 28)}
      <circle cx="274" cy="238" r="7" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
      <circle cx="408" cy="236" r="7" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
    `,
    afterBadges: `
      ${badge(254, 152, 174, "3–5 почек, срез 45° наружу", "#21573A")}
      ${badge(244, 372, 194, "цветёт на побегах текущего года", "#2F6B49")}
    `,
  },

  "rose-climber": {
    key: "rose-climber",
    title: "Плетистая клаймбер (разводка веером)",
    sceneType: "outdoor",
    legendRemove: "Старые древеснеющие 4+ лет и загущающие боковые",
    legendKeep: "Основные плети наклонно/веером, боковые на 3–5 почек",
    bg: OUTDOOR_BG + `
      <rect x="116" y="76" width="448" height="278" fill="none" stroke="#856C54" stroke-width="5"/>
      <line x1="116" y1="150" x2="564" y2="150" stroke="#9B836B" stroke-width="2"/>
      <line x1="116" y1="226" x2="564" y2="226" stroke="#9B836B" stroke-width="2"/>
      <line x1="116" y1="300" x2="564" y2="300" stroke="#9B836B" stroke-width="2"/>
    `,
    skeleton: `
      <path d="M332 354 Q248 312 162 204 Q146 168 156 116" fill="none" stroke="#4D7E3F" stroke-width="9" stroke-linecap="round"/>
      <path d="M348 354 Q432 312 518 204 Q534 168 524 116" fill="none" stroke="#4D7E3F" stroke-width="9" stroke-linecap="round"/>
      <path d="M338 354 Q282 288 242 152 Q234 126 248 102" fill="none" stroke="#538644" stroke-width="8" stroke-linecap="round"/>
      <path d="M342 354 Q398 288 438 152 Q446 126 432 102" fill="none" stroke="#538644" stroke-width="8" stroke-linecap="round"/>
      <path d="M210 264 L210 232 M270 218 L270 186 M410 218 L410 186 M470 264 L470 232" fill="none" stroke="#538644" stroke-width="5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M210 232 L212 168 M270 186 L276 114 M410 186 L406 116 M470 232 L472 166" fill="none" stroke="#6E924F" stroke-width="4"/>
      <path d="M338 354 L344 106" fill="none" stroke="#4A3C31" stroke-width="10" stroke-linecap="round"/>
      ${leafCluster(344, 148, 18, "#6E7B4E")}
    `,
    cutMarkers: `
      ${cutLine(330, 336, 354, 344)}
      ${cutLine(198, 228, 222, 232)}
      ${cutLine(258, 184, 282, 188)}
      ${cutLine(398, 186, 422, 182)}
      ${cutLine(458, 232, 482, 228)}
      ${badge(284, 58, 122, "старая 4+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 340, 0)}${cutCap(210, 232, 0)}${cutCap(270, 186, 0)}${cutCap(410, 186, 0)}${cutCap(470, 232, 0)}
      ${fruitDots([[210, 226], [270, 180], [410, 180], [470, 226]], "#D44868", 8)}
    `,
    afterBadges: `
      ${badge(216, 62, 248, "скелет сохраняем, боковые на 3–5 почек", "#21573A")}
    `,
  },

  "rose-rambler": {
    key: "rose-rambler",
    title: "Плетистая рамблер (1 цветение — после цветения!)",
    sceneType: "outdoor",
    legendRemove: "Отцветшие старые плети (вырезаются летом после цветения)",
    legendKeep: "Гибкие молодые зелёные плети текущего года ЦЕЛИКОМ",
    bg: OUTDOOR_BG + `
      <rect x="116" y="76" width="448" height="278" fill="none" stroke="#856C54" stroke-width="5"/>
      <line x1="116" y1="150" x2="564" y2="150" stroke="#9B836B" stroke-width="2"/>
      <line x1="116" y1="226" x2="564" y2="226" stroke="#9B836B" stroke-width="2"/>
    `,
    skeleton: `
      <path d="M336 354 Q264 290 198 192 Q168 142 150 98" fill="none" stroke="#539448" stroke-width="8" stroke-linecap="round"/>
      <path d="M344 354 Q416 290 482 192 Q512 142 530 98" fill="none" stroke="#539448" stroke-width="8" stroke-linecap="round"/>
      <path d="M340 354 Q306 254 274 128" fill="none" stroke="#5FA252" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 354 Q374 254 406 128" fill="none" stroke="#5FA252" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(196, 186, 14, "#5FA252")}${leafCluster(484, 186, 14, "#5FA252")}${leafCluster(276, 134, 13, "#5FA252")}${leafCluster(404, 134, 13, "#5FA252")}
    `,
    beforeOnly: `
      <path d="M326 354 Q224 316 144 218" fill="none" stroke="#5A4236" stroke-width="10" stroke-linecap="round"/>
      <path d="M354 354 Q456 316 536 218" fill="none" stroke="#5A4236" stroke-width="10" stroke-linecap="round"/>
      ${fruitDots([[168, 240], [186, 256], [512, 240], [494, 256]], "#C5989E", 6)}
    `,
    cutMarkers: `
      ${cutLine(308, 338, 330, 352)}
      ${cutLine(350, 352, 372, 338)}
      ${badge(86, 272, 132, "отцветшие старые", "#C73E2F")}
      ${badge(464, 272, 132, "отцветшие старые", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(322, 344, -20)}${cutCap(358, 344, 20)}
    `,
    afterBadges: `
      ${badge(208, 60, 266, "молодые НЕ резать — цветут след. летом!", "#21573A")}
    `,
  },

  // === 11. ПЕРЕЦ СЛАДКИЙ ===
  "pepper-sweet-crown": {
    key: "pepper-sweet-crown",
    title: "Перец сладкий: коронный цветок и нижняя развилка (теплица)",
    sceneType: "greenhouse",
    legendRemove: "Коронный цветок в 1-й развилке, нижние листья и слабые побеги до развилки",
    legendKeep: "2–3 сильные скелетные ветви и осветлённый штамбик 20–25 см",
    bg: GREENHOUSE_BG,
    skeleton: `
      <line x1="340" y1="68" x2="340" y2="352" stroke="#8C9991" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M335 352 Q337 290 340 232" fill="none" stroke="#4D8040" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 232 Q298 186 248 112" fill="none" stroke="#538A45" stroke-width="8" stroke-linecap="round"/>
      <path d="M340 232 Q382 186 432 112" fill="none" stroke="#538A45" stroke-width="8" stroke-linecap="round"/>
      <path d="M294 176 Q254 152 214 142" fill="none" stroke="#5A934B" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M386 176 Q426 152 466 142" fill="none" stroke="#5A934B" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(250, 114, 18, "#4E8242")}${leafCluster(430, 114, 18, "#4E8242")}
      ${leafCluster(216, 144, 15, "#5A924C")}${leafCluster(464, 144, 15, "#5A924C")}
      ${leafCluster(292, 166, 14, "#4A7D3F")}${leafCluster(388, 166, 14, "#4A7D3F")}
    `,
    beforeOnly: `
      <path d="M338 308 Q296 298 258 312" fill="none" stroke="#5B8F4C" stroke-width="5" stroke-linecap="round"/>
      <path d="M342 300 Q384 288 422 304" fill="none" stroke="#5B8F4C" stroke-width="5" stroke-linecap="round"/>
      <path d="M338 274 Q306 254 272 246" fill="none" stroke="#629852" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M342 268 Q374 248 408 242" fill="none" stroke="#629852" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(264, 308, 16, "#6B9149")}${leafCluster(416, 302, 16, "#6B9149")}
      ${leafCluster(278, 248, 14, "#618B47")}${leafCluster(402, 244, 14, "#618B47")}
      <circle cx="340" cy="218" r="10" fill="#FFFDF2" stroke="#C73E2F" stroke-width="2.5"/>
      <circle cx="340" cy="218" r="4" fill="#E3B22F"/>
      <path d="M340 232 L340 162" fill="none" stroke="#659B54" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(340, 158, 14, "#5A8E4A")}
    `,
    cutMarkers: `
      ${cutLine(326, 218, 354, 218)}
      ${cutLine(318, 306, 336, 306)}
      ${cutLine(344, 298, 362, 298)}
      ${cutLine(320, 270, 336, 272)}
      ${cutLine(344, 266, 360, 266)}
      ${badge(254, 184, 172, "коронный цветок — убрать!", "#C73E2F")}
      ${badge(146, 294, 128, "пасынки до развилки", "#C73E2F")}
      ${badge(410, 286, 128, "нижние листья у земли", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(550, 48, 340, 285, 86)}
      ${cutCap(340, 224, 0)}${cutCap(332, 306, -15)}${cutCap(348, 298, 15)}${cutCap(332, 270, -10)}${cutCap(348, 266, 10)}
      <rect x="274" y="168" width="22" height="32" rx="8" fill="#D13B2E" stroke="#FFF" stroke-width="1.3"/>
      <rect x="384" y="168" width="22" height="32" rx="8" fill="#E8AE1C" stroke="#FFF" stroke-width="1.3"/>
      <rect x="240" y="128" width="20" height="28" rx="7" fill="#D13B2E" stroke="#FFF" stroke-width="1.2"/>
      <rect x="420" y="128" width="20" height="28" rx="7" fill="#D13B2E" stroke="#FFF" stroke-width="1.2"/>
    `,
    afterBadges: `
      ${badge(218, 52, 244, "чистый штамбик + крупные плоды ярусами", "#21573A")}
    `,
  },

  "pepper-sweet-og": {
    key: "pepper-sweet-og",
    title: "Перец сладкий: компактный куст в ОГ и парнике",
    sceneType: "outdoor",
    legendRemove: "Листья на земле, внутренние бесплодные побеги, коронный цветок",
    legendKeep: "Крепкий куст на колышке с 3–4 основными ветвями и мульчей",
    bg: OUTDOOR_BG,
    skeleton: `
      <line x1="330" y1="92" x2="330" y2="358" stroke="#7A5A3E" stroke-width="7" stroke-linecap="round"/>
      <path d="M338 352 L340 250" fill="none" stroke="#4D8040" stroke-width="10" stroke-linecap="round"/>
      <path d="M340 250 Q302 206 270 154" fill="none" stroke="#538A45" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 250 Q378 206 410 154" fill="none" stroke="#538A45" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 250 Q340 198 342 142" fill="none" stroke="#538A45" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(272, 152, 18, "#4E8242")}${leafCluster(408, 152, 18, "#4E8242")}${leafCluster(342, 140, 18, "#4E8242")}
    `,
    beforeOnly: `
      <path d="M338 326 Q296 322 254 342" fill="none" stroke="#628C49" stroke-width="5" stroke-linecap="round"/>
      <path d="M342 326 Q388 322 428 342" fill="none" stroke="#628C49" stroke-width="5" stroke-linecap="round"/>
      <path d="M300 202 Q340 190 380 202" fill="none" stroke="#61904C" stroke-width="4" stroke-linecap="round"/>
      ${leafCluster(260, 336, 17, "#648943")}${leafCluster(422, 336, 17, "#648943")}${leafCluster(340, 198, 15, "#5A8644")}
      <circle cx="340" cy="238" r="8" fill="#FFFDF2" stroke="#C73E2F" stroke-width="2.2"/>
    `,
    cutMarkers: `
      ${cutLine(318, 326, 336, 326)}
      ${cutLine(344, 326, 362, 326)}
      ${cutLine(328, 238, 352, 238)}
      ${badge(142, 304, 128, "листья в земле — гниль", "#C73E2F")}
      ${badge(256, 206, 168, "коронный цветок (для крупных)", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(332, 326, -15)}${cutCap(348, 326, 15)}${cutCap(340, 240, 0)}
      <rect x="276" y="198" width="20" height="28" rx="7" fill="#D13B2E" stroke="#FFF" stroke-width="1.2"/>
      <rect x="382" y="198" width="20" height="28" rx="7" fill="#E8AE1C" stroke="#FFF" stroke-width="1.2"/>
      <rect x="330" y="182" width="20" height="28" rx="7" fill="#D13B2E" stroke="#FFF" stroke-width="1.2"/>
    `,
    afterBadges: `
      ${badge(220, 56, 240, "куст проветривается и не падает от ветра", "#21573A")}
    `,
  },

  // === 12. ПЕРЕЦ ОСТРЫЙ (ЧИЛИ / ХАЛАПЕНЬО) ===
  "pepper-hot-pinch": {
    key: "pepper-hot-pinch",
    title: "Перец острый: прищипка для пышного куста (ОГ / парник)",
    sceneType: "outdoor",
    legendRemove: "Лишняя вытянувшаяся верхушка и слабая прикорневая поросль",
    legendKeep: "4–5 боковых продуктивных веток с десятками стручков",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M336 354 Q338 294 340 232" fill="none" stroke="#4D8040" stroke-width="10" stroke-linecap="round"/>
      <path d="M340 236 Q296 196 244 156" fill="none" stroke="#538A45" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 236 Q384 196 436 156" fill="none" stroke="#538A45" stroke-width="7" stroke-linecap="round"/>
      <path d="M340 226 Q312 178 298 118" fill="none" stroke="#5A934B" stroke-width="6" stroke-linecap="round"/>
      <path d="M340 226 Q368 178 382 118" fill="none" stroke="#5A934B" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(244, 152, 16, "#4E8242")}${leafCluster(436, 152, 16, "#4E8242")}
      ${leafCluster(298, 114, 16, "#4E8242")}${leafCluster(382, 114, 16, "#4E8242")}
    `,
    beforeOnly: `
      <path d="M340 224 Q338 148 340 54" fill="none" stroke="#639652" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M338 318 Q304 316 276 328" fill="none" stroke="#639652" stroke-width="4" stroke-linecap="round"/>
      <path d="M342 316 Q376 314 404 326" fill="none" stroke="#639652" stroke-width="4" stroke-linecap="round"/>
      ${leafCluster(340, 58, 15, "#608C4B")}${leafCluster(280, 324, 13, "#608C4B")}${leafCluster(400, 322, 13, "#608C4B")}
    `,
    cutMarkers: `
      ${cutLine(324, 168, 356, 168)}
      ${cutLine(318, 316, 336, 316)}
      ${cutLine(344, 314, 362, 314)}
      ${badge(256, 42, 174, "вытянувшийся хлыст — прищипнуть", "#C73E2F")}
      ${badge(146, 298, 128, "слабые нижние пасынки", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 214, 0)}${cutCap(332, 316, -15)}${cutCap(348, 314, 15)}
      <path d="M262 174 Q256 206 250 232" fill="none" stroke="#D12D23" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M294 156 Q290 186 286 212" fill="none" stroke="#C7261C" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M386 156 Q390 186 394 212" fill="none" stroke="#D12D23" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M418 174 Q424 206 430 232" fill="none" stroke="#C7261C" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M322 170 Q320 198 318 220" fill="none" stroke="#3D8A38" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M358 170 Q360 198 362 220" fill="none" stroke="#D12D23" stroke-width="5.5" stroke-linecap="round"/>
    `,
    afterBadges: `
      ${badge(206, 56, 268, "коренастый куст — в 2 раза больше стручков!", "#21573A")}
    `,
  },

  "pepper-hot-tall": {
    key: "pepper-hot-tall",
    title: "Перец острый: высокорослый чили в теплице (2–3 ветви)",
    sceneType: "greenhouse",
    legendRemove: "Внутренние загущающие побеги и нижние листья ниже 25 см",
    legendKeep: "3 подвязанные вертикальные ветви с открытым низом и августовской прищипкой",
    bg: GREENHOUSE_BG,
    skeleton: `
      <line x1="286" y1="68" x2="286" y2="350" stroke="#8C9991" stroke-width="1.8" stroke-dasharray="4 4"/>
      <line x1="340" y1="68" x2="340" y2="350" stroke="#8C9991" stroke-width="1.8" stroke-dasharray="4 4"/>
      <line x1="394" y1="68" x2="394" y2="350" stroke="#8C9991" stroke-width="1.8" stroke-dasharray="4 4"/>
      <path d="M336 352 L340 248" fill="none" stroke="#4D8040" stroke-width="10" stroke-linecap="round"/>
      <path d="M340 248 Q298 206 286 96" fill="none" stroke="#538A45" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M340 248 L340 92" fill="none" stroke="#538A45" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M340 248 Q382 206 394 96" fill="none" stroke="#538A45" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(286, 102, 14, "#4E8242")}${leafCluster(340, 96, 14, "#4E8242")}${leafCluster(394, 102, 14, "#4E8242")}
      ${leafCluster(282, 168, 13, "#5A924C")}${leafCluster(398, 168, 13, "#5A924C")}
    `,
    beforeOnly: `
      <path d="M292 212 Q326 190 388 186" fill="none" stroke="#629852" stroke-width="4" stroke-linecap="round"/>
      <path d="M388 214 Q354 192 292 188" fill="none" stroke="#629852" stroke-width="4" stroke-linecap="round"/>
      <path d="M338 308 Q292 300 248 312" fill="none" stroke="#5B8F4C" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M342 306 Q388 298 432 310" fill="none" stroke="#5B8F4C" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(340, 192, 18, "#568544")}${leafCluster(254, 308, 15, "#608B46")}${leafCluster(426, 308, 15, "#608B46")}
    `,
    cutMarkers: `
      ${cutLine(308, 198, 326, 186)}
      ${cutLine(354, 198, 372, 186)}
      ${cutLine(318, 306, 336, 306)}
      ${cutLine(344, 304, 362, 304)}
      ${badge(254, 154, 172, "перекрёстные внутрь куста", "#C73E2F")}
      ${badge(146, 286, 128, "листья ниже развилки", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 46, 340, 290, 82)}
      ${cutCap(332, 306, -15)}${cutCap(348, 304, 15)}
      <path d="M276 138 Q272 168 268 192" fill="none" stroke="#D12D23" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M328 134 Q326 164 324 188" fill="none" stroke="#D12D23" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M352 134 Q354 164 356 188" fill="none" stroke="#3D8A38" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M404 138 Q408 168 412 192" fill="none" stroke="#D12D23" stroke-width="5.5" stroke-linecap="round"/>
    `,
    afterBadges: `
      ${badge(206, 52, 268, "светопроницаемая шпалера (вдали от сладкого!)", "#21573A")}
    `,
  },

  // === 13. БАКЛАЖАН ===
  "eggplant-2stem": {
    key: "eggplant-2stem",
    title: "Баклажан: формировка в 2 стебля (теплица)",
    sceneType: "greenhouse",
    legendRemove: "Листья и пасынки ниже развилки, загущающие внутренние листья",
    legendKeep: "2 сильных стебля на шпагате и листья, прикрывающие плоды",
    bg: GREENHOUSE_BG,
    skeleton: `
      <line x1="292" y1="66" x2="292" y2="352" stroke="#8C9991" stroke-width="1.8" stroke-dasharray="4 4"/>
      <line x1="388" y1="66" x2="388" y2="352" stroke="#8C9991" stroke-width="1.8" stroke-dasharray="4 4"/>
      <path d="M336 352 Q338 292 340 238" fill="none" stroke="#5E4D6B" stroke-width="13" stroke-linecap="round"/>
      <path d="M340 238 Q304 188 292 98" fill="none" stroke="#645172" stroke-width="9" stroke-linecap="round"/>
      <path d="M340 238 Q376 188 388 98" fill="none" stroke="#645172" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(264, 152, 22, "#4F7D4A")}${leafCluster(416, 152, 22, "#4F7D4A")}
      ${leafCluster(292, 98, 20, "#4F7D4A")}${leafCluster(388, 98, 20, "#4F7D4A")}
      ${leafCluster(308, 198, 16, "#5A8A54")}${leafCluster(372, 198, 16, "#5A8A54")}
    `,
    beforeOnly: `
      <path d="M338 308 Q284 302 228 320" fill="none" stroke="#567C4E" stroke-width="6" stroke-linecap="round"/>
      <path d="M342 302 Q396 296 452 314" fill="none" stroke="#567C4E" stroke-width="6" stroke-linecap="round"/>
      <path d="M340 238 L340 144" fill="none" stroke="#6F597C" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(234, 316, 20, "#597A4D")}${leafCluster(446, 312, 20, "#597A4D")}${leafCluster(340, 146, 22, "#486E42")}
    `,
    cutMarkers: `
      ${cutLine(326, 224, 354, 224)}
      ${cutLine(318, 306, 336, 306)}
      ${cutLine(344, 300, 362, 300)}
      ${badge(256, 186, 168, "лишний 3-й стебель в центре", "#C73E2F")}
      ${badge(124, 294, 132, "нижние листья (риск гнили)", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(546, 48, 340, 290, 90)}
      ${cutCap(340, 232, 0)}${cutCap(332, 306, -15)}${cutCap(348, 300, 15)}
      <ellipse cx="272" cy="186" rx="14" ry="26" fill="#3B1954" stroke="#FFF" stroke-width="1.3"/>
      <ellipse cx="408" cy="186" rx="14" ry="26" fill="#3B1954" stroke="#FFF" stroke-width="1.3"/>
      <ellipse cx="298" cy="138" rx="12" ry="22" fill="#4A2166" stroke="#FFF" stroke-width="1.2"/>
      <ellipse cx="382" cy="138" rx="12" ry="22" fill="#4A2166" stroke="#FFF" stroke-width="1.2"/>
    `,
    afterBadges: `
      ${badge(216, 52, 248, "глянцевые плоды без перегрева и клеща", "#21573A")}
    `,
  },

  "eggplant-og": {
    key: "eggplant-og",
    title: "Баклажан: куст в ОГ (подвязка + осветление низа)",
    sceneType: "outdoor",
    legendRemove: "Жёлтые и касающиеся почвы нижние листья, слабая прикорневая поросль",
    legendKeep: "Крепкий куст в 2–3 ветви, подвязанный к колу, с нормировкой плодов",
    bg: OUTDOOR_BG,
    skeleton: `
      <line x1="330" y1="88" x2="330" y2="358" stroke="#7A5A3E" stroke-width="7" stroke-linecap="round"/>
      <path d="M338 352 L340 248" fill="none" stroke="#5E4D6B" stroke-width="12" stroke-linecap="round"/>
      <path d="M340 248 Q296 202 254 148" fill="none" stroke="#645172" stroke-width="8" stroke-linecap="round"/>
      <path d="M340 248 Q384 202 426 148" fill="none" stroke="#645172" stroke-width="8" stroke-linecap="round"/>
      <path d="M340 248 Q340 198 342 136" fill="none" stroke="#645172" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(254, 144, 21, "#4F7D4A")}${leafCluster(426, 144, 21, "#4F7D4A")}${leafCluster(342, 132, 20, "#4F7D4A")}
    `,
    beforeOnly: `
      <path d="M338 326 Q286 320 240 342" fill="none" stroke="#858845" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M342 326 Q394 320 440 342" fill="none" stroke="#858845" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(246, 336, 19, "#949048")}${leafCluster(434, 336, 19, "#949048")}
    `,
    cutMarkers: `
      ${cutLine(318, 326, 336, 326)}
      ${cutLine(344, 326, 362, 326)}
      ${badge(128, 300, 140, "жёлтые листья у земли", "#C73E2F")}
      ${badge(414, 300, 140, "очаг паутинного клеща", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(332, 326, -15)}${cutCap(348, 326, 15)}
      <ellipse cx="270" cy="196" rx="13" ry="24" fill="#3B1954" stroke="#FFF" stroke-width="1.3"/>
      <ellipse cx="410" cy="196" rx="13" ry="24" fill="#3B1954" stroke="#FFF" stroke-width="1.3"/>
      <ellipse cx="342" cy="186" rx="13" ry="24" fill="#4A2166" stroke="#FFF" stroke-width="1.2"/>
    `,
    afterBadges: `
      ${badge(208, 56, 264, "чистый низ + съём в технической спелости!", "#21573A")}
    `,
  },

  // === 14. ЛУК РЕПЧАТЫЙ ===
  "onion-seedling": {
    key: "onion-seedling",
    title: "Лук репчатый: прореживание и отгребание почвы от луковиц",
    sceneType: "outdoor",
    legendRemove: "Лишние загущённые растения и валик земли на плечиках луковицы",
    legendKeep: "Шаг 8–10 см, верхняя 1/2 луковицы открыта солнцу и воздуху",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="200" cy="340" rx="28" ry="24" fill="#C97E33" stroke="#8C5320" stroke-width="2"/>
      <ellipse cx="340" cy="340" rx="30" ry="26" fill="#C97E33" stroke="#8C5320" stroke-width="2"/>
      <ellipse cx="480" cy="340" rx="28" ry="24" fill="#C97E33" stroke="#8C5320" stroke-width="2"/>
      <path d="M196 318 Q182 246 168 174 M200 318 L200 154 M204 318 Q218 246 232 178" fill="none" stroke="#4D8E46" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M336 316 Q320 240 304 164 M340 316 L340 142 M344 316 Q360 240 376 168" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M476 318 Q462 246 448 174 M480 318 L480 154 M484 318 Q498 246 512 178" fill="none" stroke="#4D8E46" stroke-width="6.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <ellipse cx="270" cy="346" rx="18" ry="16" fill="#B57435"/>
      <path d="M270 330 Q262 268 258 214 M270 330 Q278 268 282 220" fill="none" stroke="#6E9E52" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="410" cy="346" rx="18" ry="16" fill="#B57435"/>
      <path d="M410 330 Q402 268 398 214 M410 330 Q418 268 422 220" fill="none" stroke="#6E9E52" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M148 352 Q200 318 252 352 Q340 312 428 352 Q480 318 532 352 Z" fill="#6D4F35" opacity="0.92"/>
    `,
    cutMarkers: `
      ${cutLine(252, 290, 288, 290)}
      ${cutLine(392, 290, 428, 290)}
      ${badge(216, 108, 248, "загущено и окучено — луковица не вырастет!", "#C73E2F")}
      ${badge(146, 368, 388, "отгрести почву на 1/2 высоты в июле (защита от гнили!)", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(560, 42, 340, 326, 130)}
    `,
    afterBadges: `
      ${badge(200, 62, 280, "солнце прогревает чешую — крупная сухая репка!", "#21573A")}
    `,
  },

  "onion-harvest": {
    key: "onion-harvest",
    title: "Лук репчатый: естественное полегание пера и уборка (не ломать!)",
    sceneType: "outdoor",
    legendRemove: "Насильное обламывание зелёного пера (открывает вход шейковой гнили)",
    legendKeep: "Естественное усыхание шейки и просушка под навесом 10–14 дней",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="220" cy="336" rx="34" ry="28" fill="#C97E33" stroke="#8C5320" stroke-width="2.2"/>
      <ellipse cx="460" cy="336" rx="34" ry="28" fill="#C97E33" stroke="#8C5320" stroke-width="2.2"/>
    `,
    beforeOnly: `
      <path d="M220 310 L220 220" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M220 220 Q254 226 286 278" fill="none" stroke="#C73E2F" stroke-width="7" stroke-linecap="round"/>
      <path d="M460 310 L460 218" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M460 218 Q426 226 394 278" fill="none" stroke="#C73E2F" stroke-width="7" stroke-linecap="round"/>
      ${badge(170, 148, 340, "НЕ ЗАЛАМЫВАТЬ зелёное перо — пойдёт шейковая гниль!", "#C73E2F")}
    `,
    cutMarkers: `
      ${cutLine(204, 224, 236, 214)}
      ${cutLine(444, 214, 476, 224)}
    `,
    afterOnly: `
      <path d="M220 310 Q242 292 318 336" fill="none" stroke="#C6B463" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M220 310 Q256 306 322 346" fill="none" stroke="#B6A354" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M460 310 Q438 292 362 336" fill="none" stroke="#C6B463" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M460 310 Q424 306 358 346" fill="none" stroke="#B6A354" stroke-width="4.5" stroke-linecap="round"/>
      ${sunBeam(552, 42, 340, 324, 140)}
    `,
    afterBadges: `
      ${badge(176, 62, 328, "стоп-полив за 2–3 нед. → шейка тонкая, перо легло само", "#21573A")}
    `,
  },

  // === 15. ЧЕСНОК ===
  "garlic-scape": {
    key: "garlic-scape",
    title: "Озимый чеснок: выломка стрелки в 1 виток (+ маячки)",
    sceneType: "outdoor",
    legendRemove: "Цветочная стрелка на основной грядке (забирает до 30% веса головки!)",
    legendKeep: "2–3 контрольных растения со стрелкой (выпрямилась и лопнула — пора копать!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="210" cy="350" rx="28" ry="20" fill="#E8E1E8" stroke="#8C6D8E" stroke-width="2"/>
      <ellipse cx="340" cy="350" rx="28" ry="20" fill="#E8E1E8" stroke="#8C6D8E" stroke-width="2"/>
      <ellipse cx="470" cy="350" rx="28" ry="20" fill="#E8E1E8" stroke="#8C6D8E" stroke-width="2"/>
      <path d="M210 330 L210 218 M210 290 L166 238 M210 284 L254 236 M210 250 L172 198 M210 246 L248 196" fill="none" stroke="#4D8A5A" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M340 330 L340 218 M340 290 L296 238 M340 284 L384 236 M340 250 L302 198 M340 246 L378 196" fill="none" stroke="#4D8A5A" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M470 330 L470 218 M470 290 L426 238 M470 284 L514 236 M470 250 L432 198 M470 246 L508 196" fill="none" stroke="#4D8A5A" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M470 218 Q470 154 470 118" fill="none" stroke="#5A9A68" stroke-width="5" stroke-linecap="round"/>
      <polygon points="470,92 460,122 480,122" fill="#DCE4D2" stroke="#4D7A56" stroke-width="1.6"/>
    `,
    beforeOnly: `
      <path d="M210 218 C210 152, 260 144, 250 182 C240 214, 182 190, 200 130" fill="none" stroke="#5D9E6A" stroke-width="5" stroke-linecap="round"/>
      <polygon points="200,110 192,134 209,134" fill="#DCE4D2" stroke="#4D7A56" stroke-width="1.4"/>
      <path d="M340 218 C340 152, 390 144, 380 182 C370 214, 312 190, 330 130" fill="none" stroke="#5D9E6A" stroke-width="5" stroke-linecap="round"/>
      <polygon points="330,110 322,134 339,134" fill="#DCE4D2" stroke="#4D7A56" stroke-width="1.4"/>
    `,
    cutMarkers: `
      ${cutLine(196, 208, 224, 208)}
      ${cutLine(326, 208, 354, 208)}
      ${badge(162, 72, 212, "убрать в фазе 1 витка (не тянуть!)", "#C73E2F")}
      ${badge(410, 52, 130, "маячок — оставить!", "#3B6B8A")}
    `,
    afterOnly: `
      ${cutCap(210, 212, 0)}${cutCap(340, 212, 0)}
      <ellipse cx="210" cy="350" rx="34" ry="23" fill="#EAE2EC" stroke="#8C6D8E" stroke-width="2.2"/>
      <ellipse cx="340" cy="350" rx="34" ry="23" fill="#EAE2EC" stroke="#8C6D8E" stroke-width="2.2"/>
    `,
    afterBadges: `
      ${badge(124, 64, 260, "+25–30% к весу головки!", "#21573A")}
      ${badge(404, 52, 148, "маячок выпрямился → копать", "#3B6B8A")}
    `,
  },

  "garlic-spring": {
    key: "garlic-spring",
    title: "Яровой чеснок (нестрелкующийся): питание пера и уборка",
    sceneType: "outdoor",
    legendRemove: "Раннее вырывание до пожелтения нижних листьев (плохо хранится)",
    legendKeep: "Целая розетка листьев без стрелки, стоп-полив за 2 нед. до уборки",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="260" cy="350" rx="26" ry="18" fill="#F4F1EA" stroke="#A69984" stroke-width="2"/>
      <ellipse cx="420" cy="350" rx="26" ry="18" fill="#F4F1EA" stroke="#A69984" stroke-width="2"/>
    `,
    beforeOnly: `
      <path d="M260 332 L260 220 M260 294 L222 246 M260 292 L298 246" fill="none" stroke="#53935E" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M420 332 L420 220 M420 294 L382 246 M420 292 L458 246" fill="none" stroke="#53935E" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M200 206 L320 206" stroke="#C73E2F" stroke-width="3" stroke-dasharray="5 3"/>
      <path d="M360 206 L480 206" stroke="#C73E2F" stroke-width="3" stroke-dasharray="5 3"/>
      ${badge(170, 128, 340, "НЕ обрезать зелёные листья и НЕ ждать стрелку!", "#C73E2F")}
    `,
    cutMarkers: `
      ${badge(190, 368, 300, "при активном росте — не прекращать полив рано!", "#C73E2F")}
    `,
    afterOnly: `
      <path d="M260 332 Q256 268 238 220 M260 300 Q216 286 184 316 M260 296 Q304 282 332 316" fill="none" stroke="#D2BA5B" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M420 332 Q424 268 442 220 M420 300 Q376 286 344 316 M420 296 Q464 282 492 316" fill="none" stroke="#D2BA5B" stroke-width="5.5" stroke-linecap="round"/>
      ${sunBeam(552, 42, 340, 330, 130)}
    `,
    afterBadges: `
      ${badge(184, 62, 312, "нижние листья пожелтели, шейка мягкая → копать!", "#21573A")}
    `,
  },

  // === 16. ПЕТРУШКА ===
  "parsley-cut": {
    key: "parsley-cut",
    title: "Петрушка: правильная срезка внешних черешков (сохраняем сердечко!)",
    sceneType: "outdoor",
    legendRemove: "Внешние взрослые черешки (по 1/3 розетки за один раз)",
    legendKeep: "Центральная точка роста (сердечко) и молодые внутренние листочки",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 350 L340 396" stroke="#EAE1C8" stroke-width="14" stroke-linecap="round"/>
      <path d="M340 348 Q332 308 324 276 M340 348 L340 264 M340 348 Q348 308 356 276" fill="none" stroke="#4F9B46" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(324, 272, 12, "#59AD4E")}${leafCluster(340, 260, 12, "#59AD4E")}${leafCluster(356, 272, 12, "#59AD4E")}
    `,
    beforeOnly: `
      <path d="M336 348 Q286 306 232 236 M336 348 Q266 320 198 286" fill="none" stroke="#397834" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M344 348 Q394 306 448 236 M344 348 Q414 320 482 286" fill="none" stroke="#397834" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(232, 232, 18, "#3B7E35")}${leafCluster(198, 282, 17, "#3B7E35")}${leafCluster(448, 232, 18, "#3B7E35")}${leafCluster(482, 282, 17, "#3B7E35")}
    `,
    cutMarkers: `
      ${cutLine(294, 318, 322, 342)}
      ${cutLine(358, 342, 386, 318)}
      ${badge(126, 200, 150, "срезать внешние у земли", "#C73E2F")}
      ${badge(404, 200, 150, "НЕ «брить» под корень!", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(312, 332, -25)}${cutCap(368, 332, 25)}
      ${sunBeam(552, 42, 340, 285, 90)}
    `,
    afterBadges: `
      ${badge(194, 62, 292, "сердечко цело — новая зелень через 2 недели!", "#21573A")}
    `,
  },

  "parsley-year2": {
    key: "parsley-year2",
    title: "Двулетняя петрушка 2-го года: цветонос vs весенняя зелень",
    sceneType: "outdoor",
    legendRemove: "Жёсткие цветоносы после майской срезки (если не нужны семена)",
    legendKeep: "Ультраранняя весенняя розетка до стрелкования (апрель–май)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 350 L340 398" stroke="#E5D9BB" stroke-width="18" stroke-linecap="round"/>
      <path d="M336 346 Q292 312 248 268 M344 346 Q388 312 432 268" fill="none" stroke="#42863C" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(248, 266, 17, "#458C3E")}${leafCluster(432, 266, 17, "#458C3E")}
    `,
    beforeOnly: `
      <path d="M340 344 L340 108 M340 198 L286 142 M340 198 L394 142" fill="none" stroke="#6B8E4E" stroke-width="7.5" stroke-linecap="round"/>
      <ellipse cx="340" cy="100" rx="28" ry="12" fill="#D4D268"/>
      <ellipse cx="282" cy="136" rx="22" ry="9" fill="#D4D268"/>
      <ellipse cx="398" cy="136" rx="22" ry="9" fill="#D4D268"/>
    `,
    cutMarkers: `
      ${cutLine(322, 314, 358, 314)}
      ${badge(226, 62, 228, "стрелка грубеет → горечь в листьях!", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 318, 0)}
      <path d="M340 346 Q328 308 320 278 M340 346 Q352 308 360 278" fill="none" stroke="#539D4A" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(320, 274, 13, "#59AD4E")}${leafCluster(360, 274, 13, "#59AD4E")}
    `,
    afterBadges: `
      ${badge(190, 62, 300, "срезайте цветоносы — или пересевайте каждый год!", "#21573A")}
    `,
  },

  // === 17. УКРОП ===
  "dill-bush": {
    key: "dill-bush",
    title: "Укроп кустовой: прореживание и срезка на зелень",
    sceneType: "outdoor",
    legendRemove: "Загущающие слабые ростки (при тесноте краснеет и уходит в зонтик!)",
    legendKeep: "Пышный куст с шагом 15–20 см и мягкой перистой зеленью",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 352 Q338 300 338 250 M340 320 Q296 270 258 228 M340 320 Q384 270 422 228 M340 296 Q304 242 288 188 M340 296 Q376 242 392 188" fill="none" stroke="#4D964B" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(258, 224, 18, "#62B356")}${leafCluster(422, 224, 18, "#62B356")}
      ${leafCluster(288, 184, 17, "#62B356")}${leafCluster(392, 184, 17, "#62B356")}
      ${leafCluster(338, 246, 20, "#55A64E")}
    `,
    beforeOnly: `
      <path d="M220 352 L220 264 M260 352 L260 256 M420 352 L420 256 M460 352 L460 264" fill="none" stroke="#9B6E44" stroke-width="4" stroke-linecap="round"/>
      ${leafCluster(220, 260, 12, "#B06D4D")}${leafCluster(260, 252, 12, "#B06D4D")}${leafCluster(420, 252, 12, "#B06D4D")}${leafCluster(460, 260, 12, "#B06D4D")}
    `,
    cutMarkers: `
      ${cutLine(206, 336, 274, 336)}
      ${cutLine(406, 336, 474, 336)}
      ${badge(172, 118, 336, "теснота + кислая почва → красный жёсткий укроп!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 270, 110)}
    `,
    afterBadges: `
      ${badge(194, 62, 292, "кустовой сорт + шаг 15–20 см = нежная зелень!", "#21573A")}
    `,
  },

  "dill-umbel": {
    key: "dill-umbel",
    title: "Укроп зонтичный (для засолки): формирование и сбор зонтиков",
    sceneType: "outdoor",
    legendRemove: "Ранние слабые нижние побеги или пересохшие бурые семена (если не на рассев)",
    legendKeep: "Крепкий стебель с крупным жёлто-зелёным зонтиком в молочной спелости",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M340 354 L340 128 M340 286 L284 226 M340 286 L396 226 M340 220 L292 162 M340 220 L388 162" fill="none" stroke="#4D8C48" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M340 128 L302 96 M340 128 L320 92 M340 128 L340 88 M340 128 L360 92 M340 128 L378 96" fill="none" stroke="#70A854" stroke-width="2.5"/>
      <ellipse cx="340" cy="90" rx="52" ry="12" fill="#D4CA4C" opacity="0.92"/>
      ${leafCluster(284, 224, 15, "#599E50")}${leafCluster(396, 224, 15, "#599E50")}
    `,
    beforeOnly: `
      <ellipse cx="288" cy="156" rx="22" ry="7" fill="#A07D42"/>
      <ellipse cx="392" cy="156" rx="22" ry="7" fill="#A07D42"/>
      <path d="M340 340 L234 328 M340 340 L446 328" fill="none" stroke="#78854C" stroke-width="4" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(280, 174, 306, 174)}
      ${cutLine(374, 174, 400, 174)}
      ${badge(148, 128, 134, "бурые = перезрели", "#C73E2F")}
      ${badge(400, 128, 134, "убрать сухие ветки", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(300, 172, -20)}${cutCap(380, 172, 20)}
      ${sunBeam(552, 42, 340, 190, 90)}
    `,
    afterBadges: `
      ${badge(186, 52, 308, "зонтик молочной спелости — максимум аромата!", "#21573A")}
    `,
  },

  // === 18. САЛАТ И РУКОЛА ===
  "lettuce-cut": {
    key: "lettuce-cut",
    title: "Листовой салат и рукола: срезка «на отрастание» (cut-and-come-again)",
    sceneType: "outdoor",
    legendRemove: "Внешние спелые листья на высоте 2–3 см от почвы (или цветонос)",
    legendKeep: "Точка роста в центре — даёт 3–4 волны урожая за сезон",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="348" rx="40" ry="12" fill="#8C6D4D" opacity="0.45"/>
      <path d="M340 344 Q326 306 312 276 M340 344 L340 260 M340 344 Q354 306 368 276" fill="none" stroke="#6FBF59" stroke-width="11" stroke-linecap="round"/>
      <circle cx="340" cy="272" r="14" fill="#82D16B"/>
    `,
    beforeOnly: `
      <path d="M332 342 Q264 304 202 224 Q248 228 292 272 Z" fill="#4E9644"/>
      <path d="M348 342 Q416 304 478 224 Q432 228 388 272 Z" fill="#4E9644"/>
      <path d="M326 348 Q242 328 182 288 Q232 282 286 312 Z" fill="#59A54E"/>
      <path d="M354 348 Q438 328 498 288 Q448 282 394 312 Z" fill="#59A54E"/>
    `,
    cutMarkers: `
      ${cutLine(276, 318, 316, 342)}
      ${cutLine(364, 342, 404, 318)}
      ${badge(146, 186, 160, "рвать/срезать внешние", "#C73E2F")}
      ${badge(376, 186, 160, "НЕ резать точку роста!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 290, 96)}
      ${cutCap(308, 336, -20)}${cutCap(372, 336, 20)}
    `,
    afterBadges: `
      ${badge(194, 62, 292, "2–3 см от земли — и снова отрастают нежные листья!", "#21573A")}
    `,
  },

  "lettuce-head": {
    key: "lettuce-head",
    title: "Кочанный салат: прореживание до 25–30 см (защита от гнили)",
    sceneType: "outdoor",
    legendRemove: "Лишние соседние розетки в ряду (загущение даёт стрелку и гниль)",
    legendKeep: "1 просторный кочан в 25–30 см от соседа, срезка утром у самой земли",
    bg: OUTDOOR_BG,
    skeleton: `
      <circle cx="340" cy="296" r="56" fill="#6BB554"/>
      <circle cx="340" cy="290" r="40" fill="#82CC68"/>
      <circle cx="340" cy="286" r="24" fill="#9DE082"/>
      <path d="M294 334 Q340 356 386 334" fill="none" stroke="#4D8E3E" stroke-width="5"/>
    `,
    beforeOnly: `
      <circle cx="242" cy="306" r="42" fill="#599E44" opacity="0.92"/>
      <circle cx="438" cy="306" r="42" fill="#599E44" opacity="0.92"/>
    `,
    cutMarkers: `
      ${cutLine(218, 286, 266, 326)}
      ${cutLine(414, 326, 462, 286)}
      ${badge(160, 212, 130, "выщипнуть в салат", "#C73E2F")}
      ${badge(390, 212, 130, "выщипнуть в салат", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 290, 120)}
    `,
    afterBadges: `
      ${badge(194, 62, 292, "свободный кочан — хрустит и не горчит!", "#21573A")}
    `,
  },

  // === 19. ПРЯНАЯ ЗЕЛЕНЬ: БАЗИЛИК, КИНЗА, ШПИНАТ, ЩАВЕЛЬ ===
  "herbs-basil": {
    key: "herbs-basil",
    title: "Базилик: прищипка над 5–6 листом для пышного куста (теплица/ОГ)",
    sceneType: "greenhouse",
    legendRemove: "Верхушка с соцветием (цветущий базилик теряет аромат и грубеет!)",
    legendKeep: "Пары боковых пазушных побегов — куст становится шарообразным",
    bg: GREENHOUSE_BG,
    skeleton: `
      <path d="M340 352 L340 218" fill="none" stroke="#4D8040" stroke-width="9" stroke-linecap="round"/>
      <path d="M340 302 Q296 286 254 276 M340 302 Q384 286 426 276" fill="none" stroke="#538A45" stroke-width="6" stroke-linecap="round"/>
      <path d="M340 258 Q294 238 250 222 M340 258 Q386 238 430 222" fill="none" stroke="#538A45" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(254, 272, 15, "#4E8D43")}${leafCluster(426, 272, 15, "#4E8D43")}
      ${leafCluster(250, 218, 16, "#4E8D43")}${leafCluster(430, 218, 16, "#4E8D43")}
    `,
    beforeOnly: `
      <path d="M340 218 L340 104" fill="none" stroke="#5E8E4A" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(340, 158, 15, "#5A8E4A")}
      <circle cx="340" cy="108" r="7" fill="#E8D8EE" stroke="#9B6FB0" stroke-width="1.5"/>
      <circle cx="340" cy="94" r="6" fill="#E8D8EE" stroke="#9B6FB0" stroke-width="1.5"/>
      <circle cx="340" cy="122" r="6" fill="#E8D8EE" stroke="#9B6FB0" stroke-width="1.5"/>
    `,
    cutMarkers: `
      ${cutLine(320, 216, 360, 216)}
      ${badge(242, 56, 196, "бутоны + макушка → прищипнуть!", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(340, 218, 0)}
      <path d="M336 228 Q298 186 268 144 M344 228 Q382 186 412 144" fill="none" stroke="#5CA650" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(268, 140, 17, "#5DB050")}${leafCluster(412, 140, 17, "#5DB050")}
      ${sunBeam(552, 48, 340, 250, 92)}
    `,
    afterBadges: `
      ${badge(194, 52, 292, "в 3 раза больше ароматных листьев до сентября!", "#21573A")}
    `,
  },

  "herbs-sorrel": {
    key: "herbs-sorrel",
    title: "Щавель многолетний: вырезка цветоносов и омоложение куста",
    sceneType: "outdoor",
    legendRemove: "Жёсткие цветоносы (вытягивают силы и портят вкус нежной листвы)",
    legendKeep: "Широкие светло-зелёные листья у основания (обновлять куст раз в 3–4 года)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M336 350 Q282 310 228 262 M336 350 Q262 326 196 312" fill="none" stroke="#589E44" stroke-width="7" stroke-linecap="round"/>
      <path d="M344 350 Q398 310 452 262 M344 350 Q418 326 484 312" fill="none" stroke="#589E44" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="228" cy="252" rx="22" ry="34" transform="rotate(-35 228 252)" fill="#63B04E"/>
      <ellipse cx="452" cy="252" rx="22" ry="34" transform="rotate(35 452 252)" fill="#63B04E"/>
      <ellipse cx="196" cy="306" rx="18" ry="28" transform="rotate(-62 196 306)" fill="#5AA846"/>
      <ellipse cx="484" cy="306" rx="18" ry="28" transform="rotate(62 484 306)" fill="#5AA846"/>
    `,
    beforeOnly: `
      <path d="M336 346 L312 104 M344 346 L368 104" fill="none" stroke="#859252" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="310" cy="112" rx="14" ry="28" fill="#B67956"/>
      <ellipse cx="370" cy="112" rx="14" ry="28" fill="#B67956"/>
    `,
    cutMarkers: `
      ${cutLine(308, 294, 340, 294)}
      ${cutLine(340, 294, 372, 294)}
      ${badge(240, 56, 200, "цветоносы — вырезать у земли!", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(332, 304, 0)}${cutCap(348, 304, 0)}
      <ellipse cx="322" cy="264" rx="16" ry="26" transform="rotate(-12 322 264)" fill="#73C45B"/>
      <ellipse cx="358" cy="264" rx="16" ry="26" transform="rotate(12 358 264)" fill="#73C45B"/>
      ${sunBeam(552, 42, 340, 285, 100)}
    `,
    afterBadges: `
      ${badge(194, 62, 292, "новая нежная волна кисленьких листьев!", "#21573A")}
    `,
  },

  // === 20. ГОРТЕНЗИЯ (МЕТЕЛЬЧАТАЯ, ДРЕВОВИДНАЯ, КРУПНОЛИСТНАЯ) ===
  "hydrangea-paniculata": {
    key: "hydrangea-paniculata",
    title: "Метельчатая гортензия (весна на 2–3 пары почек)",
    sceneType: "outdoor",
    legendRemove: "Прошлогодние соцветия, тонкие кривые и растущие внутрь побеги",
    legendKeep: "3–5 крепких веток, укороченных на 2–3 пары почек ДО сокодвижения",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="350" rx="34" ry="12" fill="#5E4532"/>
      <!-- 4 крепких скелетных побега (2–3 пары почек) -->
      <path d="M322 346 Q284 294 252 240" fill="none" stroke="#6E4E37" stroke-width="10" stroke-linecap="round"/>
      <path d="M332 344 Q316 288 308 232" fill="none" stroke="#6E4E37" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M348 344 Q366 288 374 232" fill="none" stroke="#6E4E37" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M358 346 Q396 294 428 240" fill="none" stroke="#6E4E37" stroke-width="10" stroke-linecap="round"/>
      <!-- Супротивные почки (2–3 пары) -->
      <circle cx="288" cy="306" r="3.6" fill="#C98A55"/><circle cx="299" cy="301" r="3.6" fill="#C98A55"/>
      <circle cx="268" cy="276" r="3.6" fill="#C98A55"/><circle cx="279" cy="271" r="3.6" fill="#C98A55"/>
      <circle cx="251" cy="252" r="3.8" fill="#B67642"/><circle cx="263" cy="247" r="3.8" fill="#B67642"/>
      <circle cx="313" cy="296" r="3.6" fill="#C98A55"/><circle cx="326" cy="294" r="3.6" fill="#C98A55"/>
      <circle cx="306" cy="264" r="3.6" fill="#C98A55"/><circle cx="319" cy="262" r="3.6" fill="#C98A55"/>
      <circle cx="302" cy="240" r="3.8" fill="#B67642"/><circle cx="315" cy="238" r="3.8" fill="#B67642"/>
      <circle cx="356" cy="294" r="3.6" fill="#C98A55"/><circle cx="369" cy="296" r="3.6" fill="#C98A55"/>
      <circle cx="362" cy="262" r="3.6" fill="#C98A55"/><circle cx="375" cy="264" r="3.6" fill="#C98A55"/>
      <circle cx="365" cy="238" r="3.8" fill="#B67642"/><circle cx="378" cy="240" r="3.8" fill="#B67642"/>
      <circle cx="381" cy="301" r="3.6" fill="#C98A55"/><circle cx="392" cy="306" r="3.6" fill="#C98A55"/>
      <circle cx="401" cy="271" r="3.6" fill="#C98A55"/><circle cx="412" cy="276" r="3.6" fill="#C98A55"/>
      <circle cx="417" cy="247" r="3.8" fill="#B67642"/><circle cx="429" cy="252" r="3.8" fill="#B67642"/>
    `,
    beforeOnly: `
      <!-- Высокие прошлогодние продолжения и сухие конические метёлки -->
      <path d="M252 240 Q222 184 198 134" fill="none" stroke="#856952" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M308 232 Q298 176 292 122" fill="none" stroke="#856952" stroke-width="6" stroke-linecap="round"/>
      <path d="M374 232 Q384 176 390 122" fill="none" stroke="#856952" stroke-width="6" stroke-linecap="round"/>
      <path d="M428 240 Q458 184 482 134" fill="none" stroke="#856952" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Сухие бурые соцветия -->
      <path d="M198 140 Q176 112 186 84 Q198 70 212 88 Q224 114 198 140 Z" fill="#9E8267" opacity="0.9"/>
      <path d="M292 128 Q272 100 282 74 Q292 58 304 76 Q314 102 292 128 Z" fill="#94785E" opacity="0.9"/>
      <path d="M390 128 Q370 100 380 74 Q390 58 402 76 Q412 102 390 128 Z" fill="#94785E" opacity="0.9"/>
      <path d="M482 140 Q458 114 470 86 Q482 70 496 88 Q506 112 482 140 Z" fill="#9E8267" opacity="0.9"/>
      <!-- Тонкие кривые побеги внутрь куста -->
      <path d="M336 346 Q356 270 318 202" fill="none" stroke="#8C755F" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M344 346 Q324 276 362 206" fill="none" stroke="#8C755F" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M312 346 Q256 312 220 264" fill="none" stroke="#8C755F" stroke-width="3.2" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(238, 232, 266, 246)}
      ${cutLine(294, 226, 322, 236)}
      ${cutLine(360, 236, 388, 226)}
      ${cutLine(414, 246, 442, 232)}
      ${cutLine(328, 326, 352, 336)}
      ${cutLine(280, 322, 300, 338)}
      ${badge(62, 168, 166, "убрать до сокодвижения", "#C73E2F")}
      ${badge(462, 184, 146, "прошлогодние метёлки", "#C73E2F")}
      ${badge(70, 294, 134, "тонкие внутрь — вон", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 268, 130)}
      <!-- Контур будущих пышных конических шапок текущего года -->
      <path d="M252 238 Q228 190 218 148 Q232 110 248 134 Q264 180 252 238 Z" fill="#F2E2E8" stroke="#D188A0" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.65"/>
      <path d="M308 230 Q288 176 298 120 Q312 94 324 124 Q332 174 308 230 Z" fill="#F5EAEF" stroke="#D188A0" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.65"/>
      <path d="M374 230 Q352 174 360 124 Q372 94 386 120 Q396 176 374 230 Z" fill="#F5EAEF" stroke="#D188A0" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.65"/>
      <path d="M428 238 Q418 180 434 134 Q450 110 464 148 Q454 190 428 238 Z" fill="#F2E2E8" stroke="#D188A0" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.65"/>
      ${cutCap(252, 240, -28)}${cutCap(308, 232, -10)}${cutCap(374, 232, 10)}${cutCap(428, 240, 28)}
      <circle cx="257" cy="249" r="9" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
      <circle cx="309" cy="239" r="9" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
      <circle cx="371" cy="239" r="9" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
      <circle cx="423" cy="249" r="9" fill="none" stroke="#2D7A4C" stroke-width="1.8"/>
    `,
    afterBadges: `
      ${badge(226, 48, 228, "2–3 пары почек (март–апрель!)", "#21573A")}
      ${badge(194, 374, 292, "крупные шапки на побегах этого года", "#2F6B49")}
    `,
  },

  "hydrangea-arborescens": {
    key: "hydrangea-arborescens",
    title: "Древовидная гортензия (низкая обрезка и омоложение)",
    sceneType: "outdoor",
    legendRemove: "Старые серые ветви 4+ лет у земли и слабые тонкие побеги",
    legendKeep: "Сильные молодые стебли, срезанные на 2–3 почки (15–25 см)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="352" rx="46" ry="12" fill="#5D4432"/>
      <!-- 4 сильных молодых стебля, срезанных низко (15–25 см) -->
      <path d="M306 348 L296 278" fill="none" stroke="#7A5A3E" stroke-width="10" stroke-linecap="round"/>
      <path d="M328 348 L324 272" fill="none" stroke="#7A5A3E" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M352 348 L356 272" fill="none" stroke="#7A5A3E" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M374 348 L384 278" fill="none" stroke="#7A5A3E" stroke-width="10" stroke-linecap="round"/>
      <!-- Нижние крупные почки -->
      <circle cx="294" cy="316" r="3.8" fill="#57A154"/><circle cx="307" cy="314" r="3.8" fill="#57A154"/>
      <circle cx="290" cy="292" r="3.8" fill="#57A154"/><circle cx="303" cy="290" r="3.8" fill="#57A154"/>
      <circle cx="319" cy="308" r="3.8" fill="#57A154"/><circle cx="333" cy="308" r="3.8" fill="#57A154"/>
      <circle cx="318" cy="284" r="3.8" fill="#57A154"/><circle cx="331" cy="284" r="3.8" fill="#57A154"/>
      <circle cx="347" cy="308" r="3.8" fill="#57A154"/><circle cx="361" cy="308" r="3.8" fill="#57A154"/>
      <circle cx="349" cy="284" r="3.8" fill="#57A154"/><circle cx="362" cy="284" r="3.8" fill="#57A154"/>
      <circle cx="373" cy="314" r="3.8" fill="#57A154"/><circle cx="386" cy="316" r="3.8" fill="#57A154"/>
      <circle cx="377" cy="290" r="3.8" fill="#57A154"/><circle cx="390" cy="292" r="3.8" fill="#57A154"/>
    `,
    beforeOnly: `
      <!-- Высокие разваливающиеся плети с сухими шарами -->
      <path d="M296 278 Q242 212 184 166" fill="none" stroke="#8C735B" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M324 272 Q296 192 276 132" fill="none" stroke="#8C735B" stroke-width="6" stroke-linecap="round"/>
      <path d="M356 272 Q384 192 404 132" fill="none" stroke="#8C735B" stroke-width="6" stroke-linecap="round"/>
      <path d="M384 278 Q438 212 496 166" fill="none" stroke="#8C735B" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="176" cy="158" r="24" fill="#A08B72" opacity="0.88"/>
      <circle cx="272" cy="124" r="26" fill="#9A856C" opacity="0.88"/>
      <circle cx="408" cy="124" r="26" fill="#9A856C" opacity="0.88"/>
      <circle cx="504" cy="158" r="24" fill="#A08B72" opacity="0.88"/>
      <!-- Старые серые ветви 4+ лет по краям -->
      <path d="M286 352 Q216 320 148 258" fill="none" stroke="#4F4944" stroke-width="11" stroke-linecap="round"/>
      <path d="M394 352 Q464 320 532 258" fill="none" stroke="#4F4944" stroke-width="11" stroke-linecap="round"/>
      <!-- Тонкая поросль -->
      <path d="M340 350 L340 228" fill="none" stroke="#9B8D76" stroke-width="3.2"/>
    `,
    cutMarkers: `
      ${cutLine(272, 336, 294, 354)}
      ${cutLine(386, 354, 408, 336)}
      ${cutLine(284, 274, 396, 274)}
      ${badge(50, 296, 174, "старые 4+ лет — у земли", "#C73E2F")}
      ${badge(456, 296, 174, "старые 4+ лет — у земли", "#C73E2F")}
      ${badge(254, 200, 174, "высокие — на 2–3 почки", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(556, 40, 340, 290, 140)}
      ${cutCap(296, 278, -6)}${cutCap(324, 272, -3)}${cutCap(356, 272, 3)}${cutCap(384, 278, 6)}
      <!-- Упругие будущие побеги -->
      <line x1="296" y1="268" x2="296" y2="196" stroke="#2D7A4C" stroke-width="2.2" stroke-dasharray="5 4"/>
      <line x1="324" y1="262" x2="324" y2="180" stroke="#2D7A4C" stroke-width="2.2" stroke-dasharray="5 4"/>
      <line x1="356" y1="262" x2="356" y2="180" stroke="#2D7A4C" stroke-width="2.2" stroke-dasharray="5 4"/>
      <line x1="384" y1="268" x2="384" y2="196" stroke="#2D7A4C" stroke-width="2.2" stroke-dasharray="5 4"/>
      <circle cx="296" cy="186" r="18" fill="#F6FAF2" stroke="#57A154" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72"/>
      <circle cx="324" cy="166" r="20" fill="#F6FAF2" stroke="#57A154" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72"/>
      <circle cx="356" cy="166" r="20" fill="#F6FAF2" stroke="#57A154" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72"/>
      <circle cx="384" cy="186" r="18" fill="#F6FAF2" stroke="#57A154" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.72"/>
      <line x1="264" y1="278" x2="264" y2="350" stroke="#21573A" stroke-width="1.8"/>
      <text x="234" y="318" font-family="Manrope,system-ui,sans-serif" font-size="11" font-weight="800" fill="#21573A">15–25</text>
      <text x="238" y="331" font-family="Manrope,system-ui,sans-serif" font-size="10.5" font-weight="700" fill="#21573A">см</text>
    `,
    afterBadges: `
      ${badge(174, 48, 332, "15–25 см = прочные не разваливающиеся стебли", "#21573A")}
      ${badge(208, 374, 264, "цветёт на побегах текущего года", "#2F6B49")}
    `,
  },

  "hydrangea-macrophylla": {
    key: "hydrangea-macrophylla",
    title: "Крупнолистная гортензия (щадящая — беречь верхушки!)",
    sceneType: "outdoor",
    legendRemove: "Только сухие вымерзшие ветви и старые соцветия строго над 1-й живой парой",
    legendKeep: "Прошлогодние живые побеги с верхними цветочными почками!",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="352" rx="44" ry="12" fill="#5E4532"/>
      <!-- 4 живых перезимовавших побега целиком до верхушечных почек -->
      <path d="M312 348 Q272 262 238 178" fill="none" stroke="#5A7A44" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M330 348 Q314 252 302 158" fill="none" stroke="#5A7A44" stroke-width="9" stroke-linecap="round"/>
      <path d="M350 348 Q366 252 378 158" fill="none" stroke="#5A7A44" stroke-width="9" stroke-linecap="round"/>
      <path d="M368 348 Q408 262 442 178" fill="none" stroke="#5A7A44" stroke-width="8.5" stroke-linecap="round"/>
      <!-- Листья вдоль живых побегов -->
      ${leafCluster(264, 248, 13, "#4A8644")}${leafCluster(314, 224, 14, "#4A8644")}${leafCluster(366, 224, 14, "#4A8644")}${leafCluster(416, 248, 13, "#4A8644")}
      <!-- Цветочные верхушечные и верхние парные почки -->
      <circle cx="238" cy="176" r="7.5" fill="#D86B92" stroke="#FFF" stroke-width="1.3"/>
      <circle cx="302" cy="156" r="8" fill="#5B8FD9" stroke="#FFF" stroke-width="1.3"/>
      <circle cx="378" cy="156" r="8" fill="#5B8FD9" stroke="#FFF" stroke-width="1.3"/>
      <circle cx="442" cy="176" r="7.5" fill="#D86B92" stroke="#FFF" stroke-width="1.3"/>
    `,
    beforeOnly: `
      <!-- 2 сухие вымерзшие ветви -->
      <path d="M298 348 Q226 296 176 226" fill="none" stroke="#3D342E" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M382 348 Q454 296 504 226" fill="none" stroke="#3D342E" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Старые сухие соцветия прямо над верхней живой парой -->
      <path d="M238 176 L228 140" fill="none" stroke="#8C745D" stroke-width="4.5"/>
      <circle cx="226" cy="126" r="19" fill="#9D8369" opacity="0.9"/>
      <path d="M302 156 L298 118" fill="none" stroke="#8C745D" stroke-width="4.5"/>
      <circle cx="296" cy="104" r="20" fill="#9A8066" opacity="0.9"/>
      <path d="M378 156 L382 118" fill="none" stroke="#8C745D" stroke-width="4.5"/>
      <circle cx="384" cy="104" r="20" fill="#9A8066" opacity="0.9"/>
      <path d="M442 176 L452 140" fill="none" stroke="#8C745D" stroke-width="4.5"/>
      <circle cx="454" cy="126" r="19" fill="#9D8369" opacity="0.9"/>
    `,
    cutMarkers: `
      ${cutLine(280, 326, 298, 344)}
      ${cutLine(382, 344, 400, 326)}
      ${cutLine(220, 158, 244, 152)}
      ${cutLine(288, 136, 312, 132)}
      ${cutLine(368, 132, 392, 136)}
      ${cutLine(436, 152, 460, 158)}
      ${badge(48, 250, 156, "сухая ветвь — убрать", "#C73E2F")}
      ${badge(476, 250, 156, "сухая ветвь — убрать", "#C73E2F")}
      ${badge(210, 56, 260, "срез строго над 1-й живой парой", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 210, 135)}
      <!-- Защитные кольца вокруг сохранённых верхних почек -->
      <circle cx="238" cy="176" r="16" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="302" cy="156" r="17" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="378" cy="156" r="17" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="442" cy="176" r="16" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <!-- Пышные голубые и розовые шапки на прошлогодних побегах -->
      <circle cx="232" cy="144" r="24" fill="#E688AB" opacity="0.62" stroke="#C95682" stroke-width="1.4" stroke-dasharray="4 3"/>
      <circle cx="300" cy="118" r="26" fill="#77AAE8" opacity="0.62" stroke="#4D80C4" stroke-width="1.4" stroke-dasharray="4 3"/>
      <circle cx="380" cy="118" r="26" fill="#77AAE8" opacity="0.62" stroke="#4D80C4" stroke-width="1.4" stroke-dasharray="4 3"/>
      <circle cx="448" cy="144" r="24" fill="#E688AB" opacity="0.62" stroke="#C95682" stroke-width="1.4" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(224, 42, 232, "живые верхушки НЕ резать!", "#21573A")}
      ${badge(194, 374, 292, "цветёт на побегах ПРОШЛОГО года!", "#2F6B49")}
    `,
  },

  // === 21. ЧЕРЕВИШНЯ (ДЮК) ===
  "duke-tiered": {
    key: "duke-tiered",
    title: "Черевишня (дюк): разреженно-ярусная без острых развилок",
    sceneType: "outdoor",
    legendRemove: "Конкурент с острым углом (<40°) и перекрещивающиеся ветви",
    legendKeep: "Широкие ярусы 45–60° и прочный центральный проводник",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 Q332 285 336 205 L344 100 L348 100 Q348 205 352 285 Q355 322 356 360 Z" fill="#5D3F2E"/>
      <path d="M333 272 Q264 252 184 202" fill="none" stroke="#5D3F2E" stroke-width="12" stroke-linecap="round"/>
      <path d="M349 266 Q418 246 498 198" fill="none" stroke="#5D3F2E" stroke-width="12" stroke-linecap="round"/>
      <path d="M337 194 Q280 176 226 138" fill="none" stroke="#5D3F2E" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M346 190 Q402 172 456 134" fill="none" stroke="#5D3F2E" stroke-width="8.5" stroke-linecap="round"/>
      ${leafCluster(186, 198, 19)}${leafCluster(494, 194, 19)}${leafCluster(228, 134, 16)}${leafCluster(454, 130, 16)}${leafCluster(345, 98, 16)}
    `,
    beforeOnly: `
      <path d="M336 224 Q306 146 292 78" fill="none" stroke="#7A523B" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M270 242 Q328 196 392 178" fill="none" stroke="#7A523B" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(292, 76, 14, "#7B9358")}
    `,
    cutMarkers: `
      ${cutLine(322, 212, 344, 224)}
      ${cutLine(276, 228, 294, 242)}
      ${badge(132, 66, 152, "острый конкурент <40°", "#C73E2F")}
      ${badge(386, 186, 144, "перекрест в центре", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 220, 120)}
      ${cutCap(336, 224, -20)}${cutCap(278, 236, -32)}
      ${fruitDots([[200, 210], [218, 224], [472, 206], [486, 218], [244, 146], [438, 142]], "#8E1E2B", 5.5)}
    `,
    afterBadges: `
      ${badge(208, 42, 264, "широкие развилки 45–60° держат урожай!", "#21573A")}
    `,
  },

  "duke-rejuv": {
    key: "duke-rejuv",
    title: "Черевишня (дюк): осветление центра и разгрузка кроны",
    sceneType: "outdoor",
    legendRemove: "Ветви внутрь кроны и вертикальные волчки",
    legendKeep: "Освещённые боковые обрастающие веточки",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 L335 230 L348 230 L355 360 Z" fill="#5D3F2E"/>
      <path d="M335 248 Q248 228 166 184" fill="none" stroke="#5D3F2E" stroke-width="11" stroke-linecap="round"/>
      <path d="M348 248 Q434 228 514 184" fill="none" stroke="#5D3F2E" stroke-width="11" stroke-linecap="round"/>
      <path d="M341 232 Q314 166 286 118" fill="none" stroke="#644432" stroke-width="8" stroke-linecap="round"/>
      <path d="M343 232 Q370 166 398 118" fill="none" stroke="#644432" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(170, 180, 18)}${leafCluster(510, 180, 18)}${leafCluster(286, 114, 16)}${leafCluster(398, 114, 16)}
    `,
    beforeOnly: `
      <path d="M236 218 L244 106" fill="none" stroke="#855D43" stroke-width="5.5"/>
      <path d="M446 218 L438 106" fill="none" stroke="#855D43" stroke-width="5.5"/>
      <path d="M342 230 L342 124" fill="none" stroke="#855D43" stroke-width="5.5"/>
      ${leafCluster(244, 104, 12, "#819A5C")}${leafCluster(342, 120, 14, "#819A5C")}${leafCluster(438, 104, 12, "#819A5C")}
    `,
    cutMarkers: `
      ${cutLine(228, 206, 248, 212)}
      ${cutLine(332, 218, 352, 218)}
      ${cutLine(434, 212, 454, 206)}
      ${badge(256, 54, 170, "волчки и густой центр", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 215, 130)}
      ${cutCap(236, 218, 0)}${cutCap(342, 230, 0)}${cutCap(446, 218, 0)}
      ${fruitDots([[186, 198], [202, 210], [480, 198], [496, 210], [302, 140], [380, 140]], "#9D2235", 5.5)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "свет в центре = меньше монилиоза!", "#21573A")}
    `,
  },

  // === 22. ЧЕРЕШНЯ ===
  "sweetcherry-tiered": {
    key: "sweetcherry-tiered",
    title: "Черешня: ярусная с ограничением высоты 3–3,5 м",
    sceneType: "outdoor",
    legendRemove: "Верхний «шпиль» выше 3,5 м и острые конкуренты",
    legendKeep: "Широкие ярусы на удобной для сбора и сетки высоте",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 Q332 288 336 184 L346 184 Q350 288 356 360 Z" fill="#5A3C2B"/>
      <path d="M333 282 Q248 266 154 226" fill="none" stroke="#5A3C2B" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M349 278 Q434 262 526 222" fill="none" stroke="#5A3C2B" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M337 210 Q274 190 214 156" fill="none" stroke="#5A3C2B" stroke-width="9" stroke-linecap="round"/>
      <path d="M345 206 Q408 186 468 152" fill="none" stroke="#5A3C2B" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(156, 222, 19)}${leafCluster(524, 218, 19)}${leafCluster(216, 152, 17)}${leafCluster(466, 148, 17)}
    `,
    beforeOnly: `
      <path d="M341 184 Q341 114 342 46" fill="none" stroke="#78523B" stroke-width="8" stroke-linecap="round"/>
      <path d="M341 142 L294 82 M341 136 L390 78" fill="none" stroke="#78523B" stroke-width="5.5"/>
      ${leafCluster(342, 48, 16, "#7A9559")}${leafCluster(292, 80, 12, "#7A9559")}${leafCluster(392, 76, 12, "#7A9559")}
    `,
    cutMarkers: `
      <line x1="120" y1="184" x2="560" y2="184" stroke="#E04132" stroke-width="1.6" stroke-dasharray="6 5"/>
      ${cutLine(326, 184, 356, 184)}
      ${badge(410, 62, 168, "высота > 3,5 м — убрать!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 228, 130)}
      ${cutCap(341, 184, 0)}
      ${fruitDots([[176, 238], [192, 246], [492, 234], [508, 242], [240, 172], [442, 168]], "#E4B24A", 5.5)}
      ${fruitDots([[184, 242], [500, 238], [248, 170], [434, 166]], "#D64E52", 4.5)}
    `,
    afterBadges: `
      ${badge(198, 42, 284, "удобно собирать и накрывать сеткой от птиц", "#21573A")}
    `,
  },

  "sweetcherry-bowl": {
    key: "sweetcherry-bowl",
    title: "Черешня: чаша / «испанский куст» (низкая крона)",
    sceneType: "outdoor",
    legendRemove: "Центральный лидер и вертикальные побеги внутрь чаши",
    legendKeep: "4–5 широко разведённых ветвей на низком штамбе",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 L332 292 L350 292 L356 360 Z" fill="#5A3C2B"/>
      <path d="M332 296 Q246 254 176 176" fill="none" stroke="#5A3C2B" stroke-width="11" stroke-linecap="round"/>
      <path d="M336 294 Q288 228 248 156" fill="none" stroke="#644432" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M346 294 Q394 228 434 156" fill="none" stroke="#644432" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M350 296 Q436 254 506 176" fill="none" stroke="#5A3C2B" stroke-width="11" stroke-linecap="round"/>
      ${leafCluster(178, 172, 18)}${leafCluster(250, 152, 16)}${leafCluster(432, 152, 16)}${leafCluster(504, 172, 18)}
    `,
    beforeOnly: `
      <path d="M341 292 Q342 200 342 96" fill="none" stroke="#7A523B" stroke-width="9" stroke-linecap="round"/>
      <path d="M341 214 L296 146 M341 210 L388 144" fill="none" stroke="#7A523B" stroke-width="5"/>
      ${leafCluster(342, 94, 16, "#7B9558")}
    `,
    cutMarkers: `
      ${cutLine(328, 286, 354, 294)}
      ${badge(252, 54, 178, "убрать центр (чаша!)", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(548, 38, 340, 250, 128)}
      ${cutCap(341, 292, 0)}
      ${fruitDots([[192, 206], [262, 186], [420, 186], [490, 206]], "#D64E52", 5.8)}
    `,
    afterBadges: `
      ${badge(202, 42, 276, "максимум солнца в каждой ветке чаши!", "#21573A")}
    `,
  },

  // === 23. СЛИВА ===
  "plum-thinning": {
    key: "plum-thinning",
    title: "Слива: прореживание центра и удаление поросли",
    sceneType: "outdoor",
    legendRemove: "Корневая поросль у земли и загущающие ветки в центре",
    legendKeep: "Открытая чашевидная / разреженная крона",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 Q332 288 336 226 L346 226 Q350 288 354 360 Z" fill="#523B2D"/>
      <path d="M334 258 Q250 232 174 184" fill="none" stroke="#523B2D" stroke-width="11.5" stroke-linecap="round"/>
      <path d="M348 256 Q430 230 506 182" fill="none" stroke="#523B2D" stroke-width="11.5" stroke-linecap="round"/>
      <path d="M338 228 Q294 166 254 126" fill="none" stroke="#5B4232" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M345 228 Q388 166 428 126" fill="none" stroke="#5B4232" stroke-width="8.5" stroke-linecap="round"/>
      ${leafCluster(176, 180, 18)}${leafCluster(504, 178, 18)}${leafCluster(256, 122, 16)}${leafCluster(426, 122, 16)}
    `,
    beforeOnly: `
      <!-- Корневая поросль -->
      <path d="M276 356 Q262 312 246 266" fill="none" stroke="#7A5B40" stroke-width="5"/>
      <path d="M402 356 Q418 310 432 268" fill="none" stroke="#7A5B40" stroke-width="5"/>
      <!-- Густые ветви в центре -->
      <path d="M341 226 L326 112 M342 226 L360 118" fill="none" stroke="#75553E" stroke-width="5.5"/>
      ${leafCluster(342, 110, 16, "#7A9456")}
    `,
    cutMarkers: `
      ${cutLine(258, 344, 286, 354)}
      ${cutLine(394, 354, 420, 344)}
      ${cutLine(322, 214, 362, 218)}
      ${badge(66, 286, 162, "корневая поросль — вон", "#C73E2F")}
      ${badge(454, 286, 152, "поросль у корня", "#C73E2F")}
      ${badge(256, 56, 170, "загущающий центр", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 218, 128)}
      ${cutCap(341, 226, 0)}
      ${fruitDots([[192, 200], [208, 212], [472, 198], [488, 210], [274, 142], [408, 142]], "#5F417A", 6.2)}
    `,
    afterBadges: `
      ${badge(202, 42, 276, "проветривание = защита от монилиоза!", "#21573A")}
    `,
  },

  "plum-height": {
    key: "plum-height",
    title: "Слива: снижение кроны переводом на боковую ветвь",
    sceneType: "outdoor",
    legendRemove: "Переросшую верхушку без оставления голого пенька",
    legendKeep: "Внешнюю боковую ветвь (перевод роста вширь)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 L334 218 L348 218 L354 360 Z" fill="#523B2D"/>
      <path d="M335 270 Q254 246 180 198" fill="none" stroke="#523B2D" stroke-width="11" stroke-linecap="round"/>
      <path d="M347 266 Q428 242 500 194" fill="none" stroke="#523B2D" stroke-width="11" stroke-linecap="round"/>
      <path d="M341 218 Q402 184 468 152" fill="none" stroke="#5B4232" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M338 220 Q282 188 222 158" fill="none" stroke="#5B4232" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(182, 194, 18)}${leafCluster(498, 190, 18)}${leafCluster(466, 148, 16)}${leafCluster(224, 154, 16)}
    `,
    beforeOnly: `
      <path d="M341 218 Q336 136 340 52" fill="none" stroke="#7A5A42" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M340 132 L292 84 M340 124 L390 80" fill="none" stroke="#7A5A42" stroke-width="5"/>
      ${leafCluster(340, 50, 15, "#7E985A")}
    `,
    cutMarkers: `
      ${cutLine(328, 224, 356, 206)}
      ${badge(250, 44, 182, "снять верх на перевод!", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(341, 214, -26)}
      ${sunBeam(548, 40, 340, 210, 130)}
      ${fruitDots([[430, 166], [446, 174], [244, 168], [260, 176]], "#5F417A", 6.2)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "срез строго на боковую ветвь (без пенька)", "#21573A")}
    `,
  },

  // === 24. АЛЫЧА ===
  "cherryplum-bowl": {
    key: "cherryplum-bowl",
    title: "Алыча: чашевидная крона и сдерживание роста",
    sceneType: "outdoor",
    legendRemove: "Длинные вертикальные хлысты и загущающие побеги",
    legendKeep: "Широкую освещённую чашу 2,5–3 м",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 L334 278 L348 278 L354 360 Z" fill="#5D4230"/>
      <path d="M334 282 Q246 250 176 184" fill="none" stroke="#5D4230" stroke-width="11" stroke-linecap="round"/>
      <path d="M338 280 Q296 218 258 158" fill="none" stroke="#664935" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M344 280 Q386 218 424 158" fill="none" stroke="#664935" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M348 282 Q436 250 506 184" fill="none" stroke="#5D4230" stroke-width="11" stroke-linecap="round"/>
      ${leafCluster(178, 180, 18)}${leafCluster(260, 154, 16)}${leafCluster(422, 154, 16)}${leafCluster(504, 180, 18)}
    `,
    beforeOnly: `
      <path d="M258 158 L236 62 M424 158 L446 62 M341 278 L342 96" fill="none" stroke="#856348" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(236, 62, 12, "#80995B")}${leafCluster(342, 92, 14, "#80995B")}${leafCluster(446, 62, 12, "#80995B")}
    `,
    cutMarkers: `
      ${cutLine(246, 154, 270, 162)}
      ${cutLine(412, 162, 436, 154)}
      ${cutLine(328, 272, 354, 272)}
      ${badge(256, 44, 170, "длинные хлысты вверх", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 224, 126)}
      ${cutCap(258, 158, 0)}${cutCap(424, 158, 0)}${cutCap(341, 278, 0)}
      ${fruitDots([[192, 204], [206, 214], [474, 204], [488, 214], [274, 176], [408, 176]], "#E6A52E", 5.8)}
      ${fruitDots([[198, 210], [482, 210]], "#DC4B3F", 4.6)}
    `,
    afterBadges: `
      ${badge(206, 42, 268, "яркие крупные плоды по всей чаше!", "#21573A")}
    `,
  },

  "cherryplum-rejuv": {
    key: "cherryplum-rejuv",
    title: "Алыча: осветление и омоложение 3–4-летней древесины",
    sceneType: "outdoor",
    legendRemove: "Старые оголённые тонкие веточки и перекресты",
    legendKeep: "Молодые сильные обрастающие ветви",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 L335 236 L347 236 L354 360 Z" fill="#5D4230"/>
      <path d="M335 256 Q248 228 172 178" fill="none" stroke="#5D4230" stroke-width="11" stroke-linecap="round"/>
      <path d="M347 256 Q434 228 508 178" fill="none" stroke="#5D4230" stroke-width="11" stroke-linecap="round"/>
      <path d="M236 218 Q242 162 252 126" fill="none" stroke="#684A36" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M446 218 Q440 162 430 126" fill="none" stroke="#684A36" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(174, 174, 17)}${leafCluster(506, 174, 17)}${leafCluster(252, 122, 15)}${leafCluster(430, 122, 15)}
    `,
    beforeOnly: `
      <path d="M286 236 Q334 190 398 206" fill="none" stroke="#4D423A" stroke-width="5"/>
      <path d="M394 236 Q344 176 286 196" fill="none" stroke="#4D423A" stroke-width="5"/>
      <path d="M341 236 L341 118" fill="none" stroke="#7A624D" stroke-width="4.5"/>
    `,
    cutMarkers: `
      ${cutLine(278, 224, 294, 240)}
      ${cutLine(386, 240, 402, 224)}
      ${cutLine(330, 226, 352, 226)}
      ${badge(244, 54, 194, "старые перекресты в тени", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 212, 130)}
      ${fruitDots([[244, 148], [260, 156], [420, 148], [436, 156]], "#E6A52E", 5.8)}
    `,
    afterBadges: `
      ${badge(208, 42, 264, "обновление прироста без перегруза!", "#21573A")}
    `,
  },

  // === 25. АБРИКОС ===
  "apricot-summer": {
    key: "apricot-summer",
    title: "Абрикос: летняя прищипка приростов (вторая волна почек)",
    sceneType: "outdoor",
    legendRemove: "Кончики длинных летних побегов (на 1/3 в июне)",
    legendKeep: "Крепкий разветвлённый прирост с цветочными почками",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 360 L335 248 L347 248 L354 360 Z" fill="#63422E"/>
      <path d="M335 262 Q262 232 198 188" fill="none" stroke="#63422E" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M347 262 Q420 232 482 188" fill="none" stroke="#63422E" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M341 248 Q318 190 296 146" fill="none" stroke="#6B4833" stroke-width="8" stroke-linecap="round"/>
      <path d="M343 248 Q366 190 388 146" fill="none" stroke="#6B4833" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(200, 186, 16)}${leafCluster(480, 186, 16)}${leafCluster(298, 144, 15)}${leafCluster(386, 144, 15)}
    `,
    beforeOnly: `
      <path d="M198 188 L138 112 M482 188 L542 112 M296 146 L262 68 M388 146 L422 68" fill="none" stroke="#8F6E4C" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(138, 110, 11, "#8CA266")}${leafCluster(262, 68, 11, "#8CA266")}${leafCluster(422, 68, 11, "#8CA266")}${leafCluster(542, 110, 11, "#8CA266")}
    `,
    cutMarkers: `
      ${cutLine(186, 186, 208, 174)}
      ${cutLine(472, 174, 494, 186)}
      ${cutLine(284, 142, 306, 134)}
      ${cutLine(376, 134, 398, 142)}
      ${badge(216, 42, 248, "прищипка в июне (на 1/3 прироста)", "#C73E2F")}
    `,
    afterOnly: `
      ${cutCap(198, 188, -32)}${cutCap(482, 188, 32)}${cutCap(296, 146, -20)}${cutCap(388, 146, 20)}
      ${sunBeam(552, 42, 340, 218, 128)}
      ${fruitDots([[214, 196], [464, 196], [308, 158], [372, 158]], "#EC9440", 6)}
    `,
    afterBadges: `
      ${badge(176, 42, 328, "вторая волна ветвей уходит от заморозков!", "#21573A")}
    `,
  },

  "apricot-gentle": {
    key: "apricot-gentle",
    title: "Абрикос: щадящая весенняя санитарная (без тяжёлых ран)",
    sceneType: "outdoor",
    legendRemove: "Только сухие, подмёрзшие и больные ветки",
    legendKeep: "Живые скелетные ветви и холмик 25–30 см от выпревания!",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Посадочный холмик против выпревания шейки -->
      <ellipse cx="340" cy="354" rx="110" ry="18" fill="#8C6B49"/>
      <path d="M328 346 L335 232 L347 232 L354 346 Z" fill="#63422E"/>
      <path d="M335 256 Q254 226 184 176" fill="none" stroke="#63422E" stroke-width="11" stroke-linecap="round"/>
      <path d="M347 256 Q428 226 498 176" fill="none" stroke="#63422E" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 232 Q314 166 286 122" fill="none" stroke="#6B4833" stroke-width="8" stroke-linecap="round"/>
      <path d="M342 232 Q368 166 396 122" fill="none" stroke="#6B4833" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(186, 172, 18)}${leafCluster(496, 172, 18)}${leafCluster(286, 118, 16)}${leafCluster(396, 118, 16)}
    `,
    beforeOnly: `
      <path d="M262 218 Q232 162 216 112" fill="none" stroke="#3D342E" stroke-width="6"/>
      <path d="M420 218 Q450 162 466 112" fill="none" stroke="#3D342E" stroke-width="6"/>
    `,
    cutMarkers: `
      ${cutLine(248, 206, 272, 220)}
      ${cutLine(410, 220, 434, 206)}
      ${badge(86, 98, 152, "сухая подмёрзшая", "#C73E2F")}
      ${badge(442, 98, 152, "сухая подмёрзшая", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 220, 128)}
      ${cutCap(262, 218, -20)}${cutCap(420, 218, 20)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "минимум ран = нет камедетечения!", "#21573A")}
      ${badge(210, 374, 260, "холмик 25–30 см от выпревания шейки", "#2F6B49")}
    `,
  },

  // === 26. ПЕРСИК ===
  "peach-bowl": {
    key: "peach-bowl",
    title: "Персик: чаша и обрезка на замещение («рожок + плодовая»)",
    sceneType: "outdoor",
    legendRemove: "Отплодоносившие ветви прошлого года и густой центр",
    legendKeep: "Короткий сучок замещения (2–3 почки) + плодовую ветку",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 L333 280 L349 280 L356 360 Z" fill="#5D3E2D"/>
      <path d="M333 284 Q248 250 182 184" fill="none" stroke="#5D3E2D" stroke-width="11" stroke-linecap="round"/>
      <path d="M349 284 Q434 250 500 184" fill="none" stroke="#5D3E2D" stroke-width="11" stroke-linecap="round"/>
      <!-- Сучки замещения (рожки 2–3 почки) + плодовые ветви -->
      <path d="M224 222 L208 192" fill="none" stroke="#4D8040" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M238 232 Q256 176 266 130" fill="none" stroke="#7A563C" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M456 222 L472 192" fill="none" stroke="#4D8040" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M442 232 Q424 176 414 130" fill="none" stroke="#7A563C" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(182, 180, 16)}${leafCluster(500, 180, 16)}${leafCluster(266, 126, 14)}${leafCluster(414, 126, 14)}
    `,
    beforeOnly: `
      <path d="M250 238 L296 146 M430 238 L384 146" fill="none" stroke="#4E4239" stroke-width="5.5"/>
      <path d="M341 280 L341 118" fill="none" stroke="#78523B" stroke-width="7"/>
      ${leafCluster(341, 114, 14, "#7B9358")}
    `,
    cutMarkers: `
      ${cutLine(244, 224, 266, 236)}
      ${cutLine(414, 236, 436, 224)}
      ${cutLine(326, 272, 356, 272)}
      ${badge(246, 54, 190, "старые ветви + центр", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 226, 132)}
      ${fruitDots([[260, 152], [272, 168], [410, 152], [422, 168]], "#F29D52", 7)}
      ${fruitDots([[263, 150], [413, 150]], "#DC564E", 4.5)}
    `,
    afterBadges: `
      ${badge(176, 42, 328, "рожок (замена) + плодовая ветвь каждый год!", "#21573A")}
    `,
  },

  "peach-bush": {
    key: "peach-bush",
    title: "Персик: низкая кустовая/сланцевая форма под укрытие",
    sceneType: "outdoor",
    legendRemove: "Высокие жёсткие вертикальные побеги",
    legendKeep: "Гибкие низкие ветви (легко пригнуть под спанбонд!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="350" rx="28" ry="11" fill="#5D3E2D"/>
      <path d="M326 346 Q256 322 184 284" fill="none" stroke="#644432" stroke-width="9" stroke-linecap="round"/>
      <path d="M334 344 Q290 296 250 250" fill="none" stroke="#644432" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M346 344 Q390 296 430 250" fill="none" stroke="#644432" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M354 346 Q424 322 496 284" fill="none" stroke="#644432" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(184, 280, 15)}${leafCluster(250, 246, 15)}${leafCluster(430, 246, 15)}${leafCluster(496, 280, 15)}
    `,
    beforeOnly: `
      <path d="M340 344 L340 120 M250 250 L226 112 M430 250 L454 112" fill="none" stroke="#855E44" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(340, 116, 14, "#7B9358")}${leafCluster(226, 110, 12, "#7B9358")}${leafCluster(454, 110, 12, "#7B9358")}
    `,
    cutMarkers: `
      ${cutLine(238, 242, 260, 254)}
      ${cutLine(420, 254, 442, 242)}
      ${cutLine(326, 332, 354, 332)}
      ${badge(234, 56, 212, "высокие — не укроешь в МО!", "#C73E2F")}
    `,
    afterOnly: `
      <!-- Контур зимнего дугового укрытия -->
      <path d="M128 352 Q340 156 552 352" fill="none" stroke="#2D7A4C" stroke-width="2.2" stroke-dasharray="7 5"/>
      ${fruitDots([[214, 294], [274, 266], [406, 266], [466, 294]], "#F29D52", 6.5)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "легко пригнуть под тоннель 2× спанбонд-60!", "#21573A")}
    `,
  },

  // === 27. ШЕЛКОВИЦА ===
  "mulberry-compact": {
    key: "mulberry-compact",
    title: "Шелковица: компактная крона 2,5–3 м для удобного сбора",
    sceneType: "outdoor",
    legendRemove: "Высокие вертикальные приросты («убегающую» макушку)",
    legendKeep: "Широкие доступные ярусы на высоте вытянутой руки",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M324 360 Q332 288 336 226 L348 226 Q352 288 360 360 Z" fill="#523C2C"/>
      <path d="M334 268 Q248 248 164 206" fill="none" stroke="#523C2C" stroke-width="12" stroke-linecap="round"/>
      <path d="M350 264 Q436 244 518 202" fill="none" stroke="#523C2C" stroke-width="12" stroke-linecap="round"/>
      <path d="M338 226 Q284 190 232 158" fill="none" stroke="#5B4433" stroke-width="9" stroke-linecap="round"/>
      <path d="M346 226 Q400 190 452 158" fill="none" stroke="#5B4433" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(166, 202, 20)}${leafCluster(516, 198, 20)}${leafCluster(234, 154, 18)}${leafCluster(450, 154, 18)}
    `,
    beforeOnly: `
      <path d="M342 226 L342 54 M232 158 L194 68 M452 158 L490 68" fill="none" stroke="#785B45" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(342, 52, 16, "#7B9558")}${leafCluster(192, 66, 13, "#7B9558")}${leafCluster(492, 66, 13, "#7B9558")}
    `,
    cutMarkers: `
      <line x1="110" y1="154" x2="570" y2="154" stroke="#E04132" stroke-width="1.6" stroke-dasharray="6 5"/>
      ${cutLine(328, 218, 356, 218)}
      ${cutLine(220, 152, 244, 162)}
      ${cutLine(440, 162, 464, 152)}
      ${badge(250, 44, 180, "уходит в 8–10 м дерево!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 218, 134)}
      ${cutCap(342, 226, 0)}
      ${fruitDots([[186, 220], [202, 230], [480, 218], [496, 228], [254, 174], [428, 174]], "#2B1B2E", 5.5)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "удобный сбор без лестницы и простыней!", "#21573A")}
    `,
  },

  "mulberry-sanitary": {
    key: "mulberry-sanitary",
    title: "Шелковица: санитарная расчистка подмёрзших концов",
    sceneType: "outdoor",
    legendRemove: "Сухие подмёрзшие кончики и ветки внутрь кроны",
    legendKeep: "Здоровую светлую древесину",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M326 360 L335 232 L348 232 L356 360 Z" fill="#523C2C"/>
      <path d="M335 258 Q258 234 188 188" fill="none" stroke="#523C2C" stroke-width="11" stroke-linecap="round"/>
      <path d="M348 258 Q424 234 494 188" fill="none" stroke="#523C2C" stroke-width="11" stroke-linecap="round"/>
      <path d="M340 232 Q314 176 286 132" fill="none" stroke="#5B4433" stroke-width="8" stroke-linecap="round"/>
      <path d="M343 232 Q368 176 396 132" fill="none" stroke="#5B4433" stroke-width="8" stroke-linecap="round"/>
      ${leafCluster(190, 184, 17)}${leafCluster(492, 184, 17)}${leafCluster(288, 128, 16)}${leafCluster(394, 128, 16)}
    `,
    beforeOnly: `
      <path d="M188 188 L138 148 M494 188 L544 148" fill="none" stroke="#3B332E" stroke-width="5.5"/>
      <path d="M341 232 L341 124" fill="none" stroke="#7A604A" stroke-width="5"/>
    `,
    cutMarkers: `
      ${cutLine(176, 192, 196, 176)}
      ${cutLine(484, 176, 504, 192)}
      ${cutLine(330, 224, 352, 224)}
      ${badge(234, 54, 212, "сухие концы после зимы", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 218, 128)}
      ${cutCap(188, 188, -32)}${cutCap(494, 188, 32)}${cutCap(341, 232, 0)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "минимум ухода: режем лишь по нужде", "#21573A")}
    `,
  },

  // === 28. СМОРОДИНА КРАСНАЯ И БЕЛАЯ ===
  "redcurrant-keep-tips": {
    key: "redcurrant-keep-tips",
    title: "Красная смородина: вырезка старых 7–8+ лет, верхушки НЕ резать!",
    sceneType: "outdoor",
    legendRemove: "Старые тёмные ветви 7–8+ лет у самой земли",
    legendKeep: "Верхушки плодоносящих ветвей 3–6 лет (там максимум ягод!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="11" fill="#5D4432"/>
      <path d="M322 350 Q284 262 248 164" fill="none" stroke="#6E4E37" stroke-width="9" stroke-linecap="round"/>
      <path d="M334 350 Q314 252 304 138" fill="none" stroke="#6E4E37" stroke-width="9" stroke-linecap="round"/>
      <path d="M348 350 Q368 252 378 138" fill="none" stroke="#6E4E37" stroke-width="9" stroke-linecap="round"/>
      <path d="M360 350 Q398 262 434 164" fill="none" stroke="#6E4E37" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(248, 162, 16)}${leafCluster(304, 136, 17)}${leafCluster(378, 136, 17)}${leafCluster(434, 162, 16)}
    `,
    beforeOnly: `
      <path d="M308 352 Q232 300 166 226" fill="none" stroke="#362C27" stroke-width="11" stroke-linecap="round"/>
      <path d="M372 352 Q448 300 514 226" fill="none" stroke="#362C27" stroke-width="11" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(294, 336, 320, 348)}
      ${cutLine(360, 348, 386, 336)}
      ${badge(66, 206, 146, "старая 7–8+ лет", "#C73E2F")}
      ${badge(468, 206, 146, "старая 7–8+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 212, 128)}
      ${fruitDots([[240, 176], [248, 188], [298, 148], [308, 160], [374, 148], [384, 160], [428, 176], [436, 188]], "#D92E2B", 4.8)}
      <circle cx="304" cy="136" r="22" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="378" cy="136" r="22" fill="none" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(208, 42, 264, "верхушки НЕ укорачивать — там кисти!", "#21573A")}
    `,
  },

  "redcurrant-center": {
    key: "redcurrant-center",
    title: "Красная смородина: осветление центра (мягче чёрной!)",
    sceneType: "outdoor",
    legendRemove: "Лишние нулевые побеги в густой середине",
    legendKeep: "12–15 разновековых ветвей без жёсткой стрижки",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="11" fill="#5D4432"/>
      <path d="M318 350 Q254 276 202 184" fill="none" stroke="#6E4E37" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M332 350 Q306 266 286 154" fill="none" stroke="#7A5B40" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M350 350 Q376 266 396 154" fill="none" stroke="#7A5B40" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M364 350 Q428 276 480 184" fill="none" stroke="#6E4E37" stroke-width="8.5" stroke-linecap="round"/>
      ${leafCluster(202, 180, 16)}${leafCluster(286, 150, 16)}${leafCluster(396, 150, 16)}${leafCluster(480, 180, 16)}
    `,
    beforeOnly: `
      <path d="M338 350 L330 166 M344 350 L352 162 M341 350 L341 196" fill="none" stroke="#947D5F" stroke-width="4.5"/>
    `,
    cutMarkers: `
      ${cutLine(326, 332, 356, 332)}
      ${badge(248, 84, 184, "лишние тонкие в центре", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 224, 128)}
      ${fruitDots([[214, 196], [298, 168], [384, 168], [468, 196]], "#E24B36", 5)}
    `,
    afterBadges: `
      ${badge(200, 42, 280, "ровный свет = сладкие крупные кисти!", "#21573A")}
    `,
  },

  // === 29. КРЫЖОВНИК ===
  "gooseberry-open": {
    key: "gooseberry-open",
    title: "Крыжовник: прореживание колючего центра от мучнистой росы",
    sceneType: "outdoor",
    legendRemove: "Перекрещивающиеся побеги и густую середину",
    legendKeep: "Широко расставленные ветви (удобно собирать!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="11" fill="#5D4432"/>
      <path d="M318 350 Q246 284 188 202" fill="none" stroke="#6B4D36" stroke-width="9" stroke-linecap="round"/>
      <path d="M332 350 Q302 268 278 164" fill="none" stroke="#6B4D36" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M350 350 Q380 268 404 164" fill="none" stroke="#6B4D36" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M364 350 Q436 284 494 202" fill="none" stroke="#6B4D36" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(188, 198, 16)}${leafCluster(278, 160, 16)}${leafCluster(404, 160, 16)}${leafCluster(494, 198, 16)}
    `,
    beforeOnly: `
      <path d="M341 350 L328 186 M341 350 L354 188 M294 276 L390 220 M388 276 L292 220" fill="none" stroke="#856F56" stroke-width="4.5"/>
    `,
    cutMarkers: `
      ${cutLine(326, 326, 356, 326)}
      ${cutLine(308, 250, 326, 266)}
      ${cutLine(356, 266, 374, 250)}
      ${badge(234, 62, 212, "колючий ком = мучнистая роса", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 232, 130)}
      ${fruitDots([[202, 218], [290, 184], [392, 184], [480, 218]], "#A7C45A", 6.2)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "продувается и легко собирается без царапин!", "#21573A")}
    `,
  },

  "gooseberry-rejuv": {
    key: "gooseberry-rejuv",
    title: "Крыжовник: вырезка старых 6–7-летних и лежащих веток",
    sceneType: "outdoor",
    legendRemove: "Старые чёрные ветки 6–7+ лет и лежащие на земле",
    legendKeep: "Крепкие вертикальные ветви 2–5 лет",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="11" fill="#5D4432"/>
      <path d="M324 350 Q282 272 250 174" fill="none" stroke="#75563E" stroke-width="9" stroke-linecap="round"/>
      <path d="M338 350 L338 150" fill="none" stroke="#75563E" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M354 350 Q396 272 428 174" fill="none" stroke="#75563E" stroke-width="9" stroke-linecap="round"/>
      ${leafCluster(250, 170, 16)}${leafCluster(338, 146, 17)}${leafCluster(428, 170, 16)}
    `,
    beforeOnly: `
      <path d="M312 352 Q212 346 130 330" fill="none" stroke="#3A302B" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M368 352 Q468 346 550 330" fill="none" stroke="#3A302B" stroke-width="9.5" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(294, 336, 316, 354)}
      ${cutLine(364, 354, 386, 336)}
      ${badge(64, 286, 176, "лежит на земле (гниёт!)", "#C73E2F")}
      ${badge(440, 286, 176, "старая 6–7+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 224, 128)}
      ${fruitDots([[266, 198], [338, 172], [412, 198]], "#9DC14F", 6.2)}
    `,
    afterBadges: `
      ${badge(208, 42, 264, "чистый низ и крупная ягода на 2–5 год", "#21573A")}
    `,
  },

  // === 30. ЖИМОЛОСТЬ СЪЕДОБНАЯ ===
  "honeysuckle-young": {
    key: "honeysuckle-young",
    title: "Жимолость (1–5 лет): только сухое, НЕ стричь «под шарик»!",
    sceneType: "outdoor",
    legendRemove: "Лишь явно сухие и сломанные веточки",
    legendKeep: "Всю естественную крону с цветочными почками на приростах!",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="40" ry="11" fill="#5D4432"/>
      <path d="M320 350 Q264 268 214 190" fill="none" stroke="#7A6652" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M332 350 Q306 254 288 152" fill="none" stroke="#7A6652" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M348 350 Q374 254 392 152" fill="none" stroke="#7A6652" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M360 350 Q416 268 466 190" fill="none" stroke="#7A6652" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(214, 186, 16, "#5C8E59")}${leafCluster(288, 148, 16, "#5C8E59")}${leafCluster(392, 148, 16, "#5C8E59")}${leafCluster(466, 186, 16, "#5C8E59")}
    `,
    beforeOnly: `
      <path d="M306 346 L262 290" fill="none" stroke="#3B312B" stroke-width="5"/>
      <path d="M374 346 L418 290" fill="none" stroke="#3B312B" stroke-width="5"/>
      <path d="M180 180 Q340 120 500 180" fill="none" stroke="#C73E2F" stroke-width="2" stroke-dasharray="6 5"/>
    `,
    cutMarkers: `
      ${cutLine(294, 326, 314, 344)}
      ${cutLine(366, 344, 386, 326)}
      ${badge(204, 86, 272, "«стрижка шариком» — ЗАПРЕЩЕНА!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 212, 130)}
      ${fruitDots([[230, 206], [298, 174], [382, 174], [450, 206]], "#3E5485", 5.5)}
    `,
    afterBadges: `
      ${badge(176, 42, 328, "первые 4–5 лет НЕ резать — ягода на кончиках!", "#21573A")}
    `,
  },

  "honeysuckle-rejuv": {
    key: "honeysuckle-rejuv",
    title: "Жимолость (7+ лет): омоложение старого куста у земли",
    sceneType: "outdoor",
    legendRemove: "Старые толстые сухие стволы 8+ лет у основания",
    legendKeep: "Сильные молодые ветви и светлый центр",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="11" fill="#5D4432"/>
      <path d="M324 350 Q278 262 240 166" fill="none" stroke="#7A6652" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M340 350 L340 144" fill="none" stroke="#7A6652" stroke-width="8" stroke-linecap="round"/>
      <path d="M356 350 Q402 262 440 166" fill="none" stroke="#7A6652" stroke-width="8.5" stroke-linecap="round"/>
      ${leafCluster(240, 162, 16, "#5C8E59")}${leafCluster(340, 140, 16, "#5C8E59")}${leafCluster(440, 162, 16, "#5C8E59")}
    `,
    beforeOnly: `
      <path d="M308 352 Q218 296 156 218" fill="none" stroke="#423A33" stroke-width="11" stroke-linecap="round"/>
      <path d="M372 352 Q462 296 524 218" fill="none" stroke="#423A33" stroke-width="11" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(294, 336, 318, 352)}
      ${cutLine(362, 352, 386, 336)}
      ${badge(62, 198, 148, "старая 8+ лет", "#C73E2F")}
      ${badge(470, 198, 148, "старая 8+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 212, 130)}
      ${fruitDots([[254, 186], [340, 168], [426, 186]], "#3E5485", 5.8)}
    `,
    afterBadges: `
      ${badge(202, 42, 276, "осветление запускает новые сильные побеги!", "#21573A")}
    `,
  },

  // === 31. ОБЛЕПИХА ===
  "seabuckthorn-sanitary": {
    key: "seabuckthorn-sanitary",
    title: "Облепиха: санитарная чистка + удаление поросли (НЕ копать!)",
    sceneType: "outdoor",
    legendRemove: "Сухие ветви и дальнюю поросль (секатором, без лопаты!)",
    legendKeep: "Поверхностные корни в мульче и светлую крону",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Поверхностные хрупкие корни под мульчей -->
      <path d="M332 356 Q244 358 148 366 M348 356 Q436 358 532 366" fill="none" stroke="#A88255" stroke-width="3.5" stroke-dasharray="6 4"/>
      <path d="M328 354 L335 224 L348 224 L354 354 Z" fill="#635345"/>
      <path d="M334 256 Q254 222 186 172" fill="none" stroke="#635345" stroke-width="10" stroke-linecap="round"/>
      <path d="M348 256 Q428 222 496 172" fill="none" stroke="#635345" stroke-width="10" stroke-linecap="round"/>
      <path d="M341 224 Q316 168 292 126" fill="none" stroke="#6F5E4F" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M343 224 Q368 168 392 126" fill="none" stroke="#6F5E4F" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(188, 168, 15, "#8EA388")}${leafCluster(494, 168, 15, "#8EA388")}${leafCluster(292, 122, 14, "#8EA388")}${leafCluster(392, 122, 14, "#8EA388")}
    `,
    beforeOnly: `
      <path d="M262 214 L224 128" fill="none" stroke="#3B332E" stroke-width="5.5"/>
      <path d="M206 354 L196 290" fill="none" stroke="#78624D" stroke-width="5"/>
      <path d="M472 354 L484 290" fill="none" stroke="#78624D" stroke-width="5"/>
    `,
    cutMarkers: `
      ${cutLine(246, 200, 270, 214)}
      ${cutLine(194, 344, 218, 350)}
      ${cutLine(460, 350, 484, 344)}
      ${badge(66, 266, 152, "поросль — секатором", "#C73E2F")}
      ${badge(462, 266, 152, "поросль — секатором", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 210, 128)}
      ${fruitDots([[198, 186], [212, 194], [468, 186], [482, 194], [304, 142], [378, 142]], "#F08C23", 5)}
    `,
    afterBadges: `
      ${badge(176, 42, 328, "НЕ перекапывать у ствола — только мульча!", "#21573A")}
    `,
  },

  "seabuckthorn-compact": {
    key: "seabuckthorn-compact",
    title: "Облепиха: ограничение высоты на боковую ветвь",
    sceneType: "outdoor",
    legendRemove: "Убегающую тонкую макушку выше 2,5–3 м",
    legendKeep: "Широкие боковые ветви (легче собирать ягоды!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M328 358 L334 226 L348 226 L354 358 Z" fill="#635345"/>
      <path d="M335 260 Q246 238 168 194" fill="none" stroke="#635345" stroke-width="10" stroke-linecap="round"/>
      <path d="M347 260 Q436 238 514 194" fill="none" stroke="#635345" stroke-width="10" stroke-linecap="round"/>
      <path d="M340 226 Q292 190 242 158" fill="none" stroke="#6F5E4F" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M343 226 Q390 190 440 158" fill="none" stroke="#6F5E4F" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(170, 190, 16, "#8EA388")}${leafCluster(512, 190, 16, "#8EA388")}${leafCluster(244, 154, 15, "#8EA388")}${leafCluster(438, 154, 15, "#8EA388")}
    `,
    beforeOnly: `
      <path d="M341 226 L341 56 M242 158 L216 74 M440 158 L466 74" fill="none" stroke="#85705D" stroke-width="6"/>
      ${leafCluster(341, 52, 13, "#9AB094")}
    `,
    cutMarkers: `
      ${cutLine(328, 220, 356, 220)}
      ${badge(252, 44, 178, "высокий верх — снизить!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 212, 132)}
      ${cutCap(341, 226, 0)}
      ${fruitDots([[186, 206], [202, 214], [480, 206], [496, 214], [258, 170], [422, 170]], "#F08C23", 5)}
    `,
    afterBadges: `
      ${badge(194, 42, 292, "удобный сбор (мужской опылитель сбоку!)", "#21573A")}
    `,
  },

  // === 32. ГОЛУБИКА ВЫСОКОРОСЛАЯ ===
  "blueberry-rejuv": {
    key: "blueberry-rejuv",
    title: "Голубика: вырезка старых 5–6+ лет веток у основания",
    sceneType: "outdoor",
    legendRemove: "Старые толстые ветви 5–6+ лет со слабым приростом и лишайником",
    legendKeep: "4–6 молодых и средневозрастных (2–4 года) побегов + кислая мульча",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="356" rx="138" ry="13" fill="#B58E5A" opacity="0.7"/>
      <ellipse cx="340" cy="352" rx="46" ry="10" fill="#5A4230"/>
      <path d="M326 350 Q294 268 264 182" fill="none" stroke="#6E824D" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M336 350 Q320 258 308 152" fill="none" stroke="#7A8E54" stroke-width="6" stroke-linecap="round"/>
      <path d="M348 350 Q366 258 380 154" fill="none" stroke="#7A8E54" stroke-width="6" stroke-linecap="round"/>
      <path d="M358 350 Q392 268 424 184" fill="none" stroke="#6E824D" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(264, 178, 17, "#4F7D4E")}${leafCluster(308, 148, 16, "#5A8E54")}${leafCluster(380, 150, 16, "#5A8E54")}${leafCluster(424, 180, 17, "#4F7D4E")}
    `,
    beforeOnly: `
      <path d="M312 350 Q232 288 164 206" fill="none" stroke="#473A32" stroke-width="11" stroke-linecap="round"/>
      <path d="M368 350 Q448 288 516 206" fill="none" stroke="#473A32" stroke-width="11" stroke-linecap="round"/>
      <path d="M226 270 L188 232 M454 270 L492 232" fill="none" stroke="#5A4C43" stroke-width="4.5" stroke-linecap="round"/>
      ${leafCluster(168, 204, 15, "#697B4E")}${leafCluster(512, 204, 15, "#697B4E")}
    `,
    cutMarkers: `
      ${cutLine(298, 336, 322, 350)}
      ${cutLine(358, 350, 382, 336)}
      ${badge(56, 170, 152, "старая 5–6+ лет", "#C73E2F")}
      ${badge(472, 170, 152, "старая 5–6+ лет", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(556, 40, 340, 224, 130)}
      ${cutCap(312, 346, -24)}${cutCap(368, 346, 24)}
      ${fruitDots([[258, 196], [272, 206], [302, 168], [316, 178], [374, 168], [388, 178], [416, 196], [430, 206]], "#4A64A6", 5.8)}
    `,
    afterBadges: `
      ${badge(176, 42, 328, "крупная ягода на ветвях 2–4 лет + кислая мульча!", "#21573A")}
      ${badge(206, 374, 268, "хвойный опад / кислый торф pH 3,5–4,5", "#2F6B49")}
    `,
  },

  "blueberry-thin": {
    key: "blueberry-thin",
    title: "Голубика: прореживание слабых и загущающих веточек",
    sceneType: "outdoor",
    legendRemove: "Низкую полегающую «мелочь», перекрест и густую середину",
    legendKeep: "Сильные вертикальные побеги с крупными цветочными почками",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="356" rx="134" ry="12" fill="#B58E5A" opacity="0.7"/>
      <ellipse cx="340" cy="352" rx="44" ry="10" fill="#5A4230"/>
      <path d="M322 350 Q268 272 218 186" fill="none" stroke="#6E824D" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M334 350 Q314 252 296 146" fill="none" stroke="#788E53" stroke-width="7" stroke-linecap="round"/>
      <path d="M348 350 Q368 252 386 146" fill="none" stroke="#788E53" stroke-width="7" stroke-linecap="round"/>
      <path d="M360 350 Q414 272 464 186" fill="none" stroke="#6E824D" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(218, 182, 16, "#4F7D4E")}${leafCluster(296, 142, 16, "#5A8E54")}${leafCluster(386, 142, 16, "#5A8E54")}${leafCluster(464, 182, 16, "#4F7D4E")}
    `,
    beforeOnly: `
      <path d="M316 350 Q242 338 176 324" fill="none" stroke="#6A5A4A" stroke-width="4" stroke-linecap="round"/>
      <path d="M364 350 Q438 338 504 324" fill="none" stroke="#6A5A4A" stroke-width="4" stroke-linecap="round"/>
      <path d="M338 350 Q332 272 342 192" fill="none" stroke="#7D6C58" stroke-width="4" stroke-linecap="round"/>
      <path d="M344 350 Q356 278 334 206" fill="none" stroke="#7D6C58" stroke-width="4" stroke-linecap="round"/>
      <path d="M276 262 Q334 234 404 246" fill="none" stroke="#746350" stroke-width="4" stroke-linecap="round"/>
      ${leafCluster(340, 200, 18, "#6D8354")}${leafCluster(184, 322, 11, "#6D8354")}${leafCluster(496, 322, 11, "#6D8354")}
    `,
    cutMarkers: `
      ${cutLine(326, 326, 356, 326)}
      ${cutLine(280, 246, 300, 266)}
      ${cutLine(196, 324, 212, 344)}
      ${cutLine(468, 344, 484, 324)}
      ${badge(252, 82, 176, "густой центр и перекрест", "#C73E2F")}
      ${badge(76, 286, 134, "лежит на мульче", "#C73E2F")}
      ${badge(470, 286, 134, "лежит на мульче", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(340, 32, 340, 260, 115)}
      ${fruitDots([[224, 200], [302, 162], [380, 162], [458, 200]], "#4A64A6", 6)}
    `,
    afterBadges: `
      ${badge(188, 42, 304, "светлый центр = сладкая ровная ягода!", "#21573A")}
    `,
  },

  // === 33. ЕЖЕВИКА ===
  "blackberry-fan": {
    key: "blackberry-fan",
    title: "Ежевика: веерное разделение (плодоносящие vs молодые)",
    sceneType: "outdoor",
    legendRemove: "Путаницу побегов в одном пучке + старые отплодоносившие",
    legendKeep: "Влево — плодоносящие прошлого года, вправо — молодые текущего",
    bg: OUTDOOR_BG,
    skeleton: `
      ${TRELLIS_4}
      <ellipse cx="340" cy="356" rx="46" ry="11" fill="#5D4432"/>
      <!-- Плодоносящие (левое крыло, тёмно-коричневые) -->
      <path d="M332 352 Q278 290 218 226 Q172 178 118 128" fill="none" stroke="#6E4432" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M336 352 Q262 298 186 248 Q144 218 106 184" fill="none" stroke="#6E4432" stroke-width="7" stroke-linecap="round"/>
      <!-- Молодые побеги замещения (правое крыло, ярко-зелёные) -->
      <path d="M346 352 Q404 288 462 224 Q514 172 566 128" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M350 352 Q420 296 494 246 Q538 214 576 182" fill="none" stroke="#4D8E46" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(156, 166, 14, "#4C7340")}${leafCluster(208, 224, 13, "#4C7340")}
      ${leafCluster(470, 220, 14, "#5E9D52")}${leafCluster(534, 158, 15, "#5E9D52")}
    `,
    beforeOnly: `
      <path d="M338 352 Q270 250 382 146" fill="none" stroke="#6B4A38" stroke-width="6" stroke-linecap="round"/>
      <path d="M342 352 Q404 252 292 140" fill="none" stroke="#538F49" stroke-width="6" stroke-linecap="round"/>
      <path d="M336 352 Q314 268 342 178" fill="none" stroke="#3D312B" stroke-width="7.5" stroke-linecap="round"/>
      ${leafCluster(340, 180, 19, "#526F3D")}${leafCluster(336, 240, 18, "#4A6638")}
    `,
    cutMarkers: `
      ${cutLine(326, 332, 354, 332)}
      ${cutLine(294, 182, 326, 200)}
      ${cutLine(354, 200, 386, 182)}
      ${badge(234, 48, 212, "переплетены в один ком!", "#C73E2F")}
      ${badge(246, 286, 188, "старый сухой — вырезать", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(340, 36, 340, 250, 96)}
      ${fruitDots([[144, 156], [176, 190], [218, 232], [128, 204], [166, 236]], "#2C2236", 6)}
      <line x1="340" y1="88" x2="340" y2="338" stroke="#2D7A4C" stroke-width="2" stroke-dasharray="6 5" opacity="0.7"/>
    `,
    afterBadges: `
      ${badge(98, 60, 178, "← урожай этого года", "#21573A")}
      ${badge(404, 60, 184, "молодые (на 2-й год) →", "#2F6B49")}
    `,
  },

  "blackberry-primocane": {
    key: "blackberry-primocane",
    title: "Ежевика: прищипка и пригибание молодых побегов под укрытие",
    sceneType: "outdoor",
    legendRemove: "Слишком длинную «убегающую» макушку и вертикальные негибкие плети",
    legendKeep: "Прищипка на 1,8–2,0 м (ветвление!) и плавное пригибание до заморозков",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="220" cy="356" rx="34" ry="10" fill="#5D4432"/>
      <!-- Основание куста и гибкая нижняя дуга -->
      <path d="M220 352 Q226 300 282 282" fill="none" stroke="#4D8E46" stroke-width="8" stroke-linecap="round"/>
      <path d="M224 352 Q256 322 308 314" fill="none" stroke="#53964C" stroke-width="7" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M282 282 Q336 226 350 92" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M308 314 Q394 252 440 82" fill="none" stroke="#53964C" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M350 92 L374 44 M440 82 L478 44" fill="none" stroke="#6EAD61" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(344, 152, 16, "#5C9852")}${leafCluster(416, 162, 16, "#5C9852")}${leafCluster(368, 56, 12, "#74B466")}${leafCluster(468, 56, 12, "#74B466")}
    `,
    cutMarkers: `
      ${cutLine(336, 98, 368, 86)}
      ${cutLine(426, 88, 456, 76)}
      ${badge(256, 38, 224, "прищипнуть верх на 1,8–2 м!", "#C73E2F")}
      ${badge(410, 212, 198, "непригнутый — вымерзнет!", "#C73E2F")}
    `,
    afterOnly: `
      <!-- Пригнутые побеги с боковыми латералами -->
      <path d="M282 282 Q390 278 518 292" fill="none" stroke="#4D8E46" stroke-width="7" stroke-linecap="round"/>
      <path d="M308 314 Q414 316 534 328" fill="none" stroke="#53964C" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M366 280 L388 250 M440 284 L462 254" fill="none" stroke="#5DA154" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Контур сухого дугового тоннеля -->
      <path d="M162 356 Q360 184 568 356" fill="#E8F0EB" fill-opacity="0.34" stroke="#2D7A4C" stroke-width="2.4" stroke-dasharray="7 5"/>
      <!-- Скобы фиксации -->
      <path d="M470 302 L470 356 M516 308 L516 356" stroke="#6B5340" stroke-width="3"/>
      ${cutCap(518, 292, 0)}
    `,
    afterBadges: `
      ${badge(156, 46, 368, "в МО/СЗ/Урале/Сибири — сухой тоннель 2× спанбонд-60!", "#21573A")}
      ${badge(202, 374, 276, "пригибать при +5…+8 °C (не на морозе!)", "#2F6B49")}
    `,
  },

  // === 34. КАБАЧОК И ТЫКВА ===
  "zucchini-leaf-thin": {
    key: "zucchini-leaf-thin",
    title: "Кабачок: осветление куста (убрать 1–3 старых нижних листа)",
    sceneType: "outdoor",
    legendRemove: "1–3 нижних старых/пятнистых листа, лежащих на земле и закрывающих завязи",
    legendKeep: "Здоровую верхнюю розетку листьев (не оголять куст за раз!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="354" rx="44" ry="12" fill="#5D4432"/>
      <!-- Толстый укороченный стебель -->
      <path d="M332 350 Q334 300 340 250 L348 250 Q354 300 356 350 Z" fill="#5B8F45"/>
      <!-- Здоровые верхние листья -->
      <path d="M338 268 Q284 206 232 162" fill="none" stroke="#538D44" stroke-width="7" stroke-linecap="round"/>
      <path d="M342 258 Q338 188 340 124" fill="none" stroke="#538D44" stroke-width="7" stroke-linecap="round"/>
      <path d="M348 268 Q404 208 456 164" fill="none" stroke="#538D44" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="218" cy="154" rx="44" ry="26" transform="rotate(-24 218 154)" fill="#569447"/>
      <ellipse cx="340" cy="112" rx="46" ry="25" fill="#5DA04B"/>
      <ellipse cx="468" cy="156" rx="44" ry="26" transform="rotate(24 468 156)" fill="#569447"/>
      <!-- Плоды-кабачки у основания -->
      <ellipse cx="292" cy="322" rx="34" ry="13" transform="rotate(14 292 322)" fill="#7EB553" stroke="#4D7833" stroke-width="1.8"/>
      <ellipse cx="392" cy="320" rx="36" ry="13.5" transform="rotate(-14 392 320)" fill="#7EB553" stroke="#4D7833" stroke-width="1.8"/>
    `,
    beforeOnly: `
      <path d="M334 316 Q256 320 176 342" fill="none" stroke="#8C9345" stroke-width="7" stroke-linecap="round"/>
      <path d="M352 314 Q432 320 508 340" fill="none" stroke="#8C9345" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="164" cy="340" rx="48" ry="24" fill="#9AA04C" opacity="0.95"/>
      <ellipse cx="520" cy="338" rx="48" ry="24" fill="#9AA04C" opacity="0.95"/>
      <circle cx="152" cy="336" r="5" fill="#E8E4DA" opacity="0.85"/><circle cx="176" cy="344" r="6" fill="#E8E4DA" opacity="0.85"/>
      <circle cx="512" cy="334" r="6" fill="#E8E4DA" opacity="0.85"/><circle cx="534" cy="342" r="5" fill="#E8E4DA" opacity="0.85"/>
      <!-- Теневой лист, прикрывающий завязи -->
      <ellipse cx="342" cy="296" rx="56" ry="20" fill="#7D8C46" opacity="0.86"/>
    `,
    cutMarkers: `
      ${cutLine(272, 304, 286, 330)}
      ${cutLine(400, 330, 414, 304)}
      ${badge(62, 272, 168, "старый в мучнистой росе", "#C73E2F")}
      ${badge(450, 272, 168, "лежит на сырой земле", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(556, 40, 340, 318, 124)}
      ${cutCap(328, 314, -75)}${cutCap(358, 314, 75)}
    `,
    afterBadges: `
      ${badge(170, 42, 340, "макс. 1–3 нижних листа за раз → проветривание!", "#21573A")}
      ${badge(216, 374, 248, "пеньки срезайте сухой погодой утром", "#2F6B49")}
    `,
  },

  "pumpkin-vine-pinch": {
    key: "pumpkin-vine-pinch",
    title: "Тыква: прищипка плети (4–5 листьев за 2-й завязью)",
    sceneType: "outdoor",
    legendRemove: "Лишний пустой хвост плети и мелкие поздние завязи после августа",
    legendKeep: "1–2 крупных плода + 4–5 здоровых листьев за последним плодом",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Корень и главная плеть тыквы по земле -->
      <ellipse cx="110" cy="354" rx="28" ry="10" fill="#5D4432"/>
      <path d="M110 348 Q200 330 296 336 Q378 340 468 332" fill="none" stroke="#538D44" stroke-width="8" stroke-linecap="round"/>
      <!-- Две тыквы-плода -->
      <ellipse cx="212" cy="322" rx="30" ry="24" fill="#E38A35" stroke="#A6581A" stroke-width="2"/>
      <ellipse cx="212" cy="322" rx="14" ry="24" fill="none" stroke="#C46E22" stroke-width="1.5"/>
      <ellipse cx="348" cy="324" rx="26" ry="21" fill="#E6983E" stroke="#A6581A" stroke-width="2"/>
      <ellipse cx="348" cy="324" rx="12" ry="21" fill="none" stroke="#C46E22" stroke-width="1.5"/>
      <!-- 4–5 питающих листьев после 2-й завязи -->
      <circle cx="152" cy="296" r="19" fill="#569447"/>
      <circle cx="272" cy="296" r="18" fill="#569447"/>
      <circle cx="394" cy="296" r="17" fill="#5AA04B"/>
      <circle cx="422" cy="288" r="16" fill="#5AA04B"/>
      <circle cx="448" cy="298" r="16" fill="#5AA04B"/>
      <circle cx="470" cy="290" r="15" fill="#5AA04B"/>
    `,
    beforeOnly: `
      <path d="M468 332 Q536 326 616 338" fill="none" stroke="#6FA355" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="526" cy="306" r="14" fill="#70A858"/>
      <circle cx="566" cy="312" r="13" fill="#70A858"/>
      <circle cx="598" cy="322" r="11" fill="#E6CE6B" stroke="#B59B38" stroke-width="1.4"/>
      <path d="M312 336 Q312 262 326 218" fill="none" stroke="#70A858" stroke-width="5" stroke-linecap="round"/>
      <circle cx="326" cy="214" r="14" fill="#70A858"/>
    `,
    cutMarkers: `
      ${cutLine(478, 314, 478, 350)}
      ${cutLine(298, 286, 330, 294)}
      ${badge(478, 250, 164, "лишний хвост и завязь", "#C73E2F")}
      ${badge(254, 174, 152, "боковой пустой побег", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 40, 310, 320, 140)}
      ${cutCap(472, 332, 90)}
      <!-- Подложки-дощечки под плоды -->
      <rect x="180" y="344" width="64" height="7" rx="2" fill="#B58E5A"/>
      <rect x="320" y="344" width="56" height="7" rx="2" fill="#B58E5A"/>
    `,
    afterBadges: `
      ${badge(164, 44, 352, "4–5 листьев за 2-м плодом → тыква успеет вызреть!", "#21573A")}
      ${badge(206, 374, 268, "под плоды подложите дощечку от гнили", "#2F6B49")}
    `,
  },

  // === 35. МОРКОВЬ ===
  "carrot-thinning": {
    key: "carrot-thinning",
    title: "Морковь: прореживание в 2 шага до 4–5 см",
    sceneType: "outdoor",
    legendRemove: "Загущённые слабые всходы (вечером, сразу присыпать и полить от мухи!)",
    legendKeep: "Ровные сильные растения с шагом 4–5 см в рядке",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- 3 оставленные сильные моркови в разрезе почвы -->
      <polygon points="184,352 216,352 200,408" fill="#E67A2E" stroke="#B2561B" stroke-width="1.8"/>
      <polygon points="324,352 356,352 340,410" fill="#E67A2E" stroke="#B2561B" stroke-width="1.8"/>
      <polygon points="464,352 496,352 480,408" fill="#E67A2E" stroke="#B2561B" stroke-width="1.8"/>
      <!-- Ажурная ботва -->
      <path d="M200 352 Q180 296 164 238 M200 352 L200 218 M200 352 Q220 296 236 240" fill="none" stroke="#4D9446" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M340 352 Q320 292 304 234 M340 352 L340 212 M340 352 Q360 292 376 236" fill="none" stroke="#4D9446" stroke-width="6" stroke-linecap="round"/>
      <path d="M480 352 Q460 296 444 238 M480 352 L480 218 M480 352 Q500 296 516 240" fill="none" stroke="#4D9446" stroke-width="5.5" stroke-linecap="round"/>
      ${leafCluster(200, 224, 15, "#5DA652")}${leafCluster(340, 218, 16, "#5DA652")}${leafCluster(480, 224, 15, "#5DA652")}
    `,
    beforeOnly: `
      <!-- Загущённые мелкие/кривые всходы между основными -->
      <polygon points="246,352 260,352 252,388" fill="#D47E44"/>
      <polygon points="274,352 288,352 284,386" fill="#D47E44"/>
      <polygon points="392,352 406,352 398,388" fill="#D47E44"/>
      <polygon points="420,352 434,352 430,386" fill="#D47E44"/>
      <path d="M252 352 Q246 300 242 264 M282 352 Q286 300 292 266" fill="none" stroke="#6DA85C" stroke-width="4" stroke-linecap="round"/>
      <path d="M398 352 Q394 300 390 264 M428 352 Q432 300 438 266" fill="none" stroke="#6DA85C" stroke-width="4" stroke-linecap="round"/>
    `,
    cutMarkers: `
      ${cutLine(240, 326, 294, 326)}
      ${cutLine(386, 326, 440, 326)}
      ${badge(206, 128, 268, "густо → кривые «хвостики»-мелочь!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 324, 130)}
      <!-- Линейки шага 4–5 см -->
      <line x1="218" y1="340" x2="322" y2="340" stroke="#FFF" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="358" y1="340" x2="462" y2="340" stroke="#FFF" stroke-width="2" stroke-dasharray="4 3"/>
      ${badge(234, 314, 72, "4–5 см", "#21573A")}
      ${badge(374, 314, 72, "4–5 см", "#21573A")}
    `,
    afterBadges: `
      ${badge(146, 42, 388, "шаг 1: 2 см (2–3 листа) → шаг 2: 4–5 см (вечером!)", "#21573A")}
      ${badge(158, 128, 364, "запах ботвы зовёт муху — прореживать поздно вечером", "#2F6B49")}
    `,
  },

  "carrot-hilling": {
    key: "carrot-hilling",
    title: "Морковь: лёгкое окучивание плечиков от позеленения",
    sceneType: "outdoor",
    legendRemove: "Оголённые на солнце плечики корнеплода (зеленеют и горчат!)",
    legendKeep: "Валик рыхлой земли 2–3 см вокруг головок до уборки",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Подземная часть моркови -->
      <polygon points="222,356 258,356 240,412" fill="#E67A2E" stroke="#B2561B" stroke-width="1.8"/>
      <polygon points="422,356 458,356 440,412" fill="#E67A2E" stroke="#B2561B" stroke-width="1.8"/>
      <!-- Ботва -->
      <path d="M240 340 Q216 278 194 218 M240 340 L240 198 M240 340 Q264 278 286 220" fill="none" stroke="#4D9446" stroke-width="6" stroke-linecap="round"/>
      <path d="M440 340 Q416 278 394 218 M440 340 L440 198 M440 340 Q464 278 486 220" fill="none" stroke="#4D9446" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(240, 206, 17, "#5DA652")}${leafCluster(440, 206, 17, "#5DA652")}
    `,
    beforeOnly: `
      <!-- Позеленевшие голые плечики выше уровня почвы -->
      <rect x="222" y="334" width="36" height="24" rx="8" fill="#6F8C38" stroke="#485E22" stroke-width="1.6"/>
      <rect x="422" y="334" width="36" height="24" rx="8" fill="#6F8C38" stroke="#485E22" stroke-width="1.6"/>
      <path d="M180 280 L226 330 M500 280 L454 330" stroke="#E0B638" stroke-width="2.5" stroke-dasharray="4 3"/>
    `,
    cutMarkers: `
      ${badge(146, 126, 188, "плечики зеленеют и горчат", "#C73E2F")}
      ${badge(354, 126, 184, "солнце светит на головку", "#C73E2F")}
    `,
    afterOnly: `
      <!-- Рыхлый валик почвы 2–3 см вокруг головок -->
      <path d="M156 356 Q240 314 324 356 Z" fill="#6E4E34" stroke="#4D3623" stroke-width="1.8"/>
      <path d="M356 356 Q440 314 524 356 Z" fill="#6E4E34" stroke="#4D3623" stroke-width="1.8"/>
      <!-- Оранжевые здоровые плечики (под грунтом, пунктир-подсказка) -->
      <rect x="222" y="338" width="36" height="20" rx="6" fill="#E67A2E" opacity="0.55" stroke="#B2561B" stroke-width="1.2" stroke-dasharray="3 2"/>
      <rect x="422" y="338" width="36" height="20" rx="6" fill="#E67A2E" opacity="0.55" stroke="#B2561B" stroke-width="1.2" stroke-dasharray="3 2"/>
    `,
    afterBadges: `
      ${badge(166, 42, 348, "лёгкое окучивание 2–3 см → сладкие ровные плечики!", "#21573A")}
      ${badge(212, 376, 256, "без свежего навоза и лишнего азота!", "#2F6B49")}
    `,
  },

  // === 36. СВЁКЛА ===
  "beet-thinning": {
    key: "beet-thinning",
    title: "Свёкла: прореживание многосемянного клубочка до 8–10 см",
    sceneType: "outdoor",
    legendRemove: "Лишние ростки-близнецы из одного клубочка (можно отсадить!)",
    legendKeep: "1 самый сильный сеянец с шагом 8–10 см",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- 2 крупные свёклы на правильной дистанции -->
      <ellipse cx="220" cy="360" rx="34" ry="26" fill="#7B2242" stroke="#52142B" stroke-width="2"/>
      <ellipse cx="460" cy="360" rx="34" ry="26" fill="#7B2242" stroke="#52142B" stroke-width="2"/>
      <!-- Черешки и листья -->
      <path d="M214 336 Q190 278 168 228 M220 336 L220 208 M226 336 Q250 278 272 228" fill="none" stroke="#8C2E4C" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M454 336 Q430 278 408 228 M460 336 L460 208 M466 336 Q490 278 512 228" fill="none" stroke="#8C2E4C" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="164" cy="212" rx="18" ry="26" transform="rotate(-18 164 212)" fill="#4D8A46"/>
      <ellipse cx="220" cy="192" rx="20" ry="28" fill="#56964E"/>
      <ellipse cx="276" cy="212" rx="18" ry="26" transform="rotate(18 276 212)" fill="#4D8A46"/>
      <ellipse cx="404" cy="212" rx="18" ry="26" transform="rotate(-18 404 212)" fill="#4D8A46"/>
      <ellipse cx="460" cy="192" rx="20" ry="28" fill="#56964E"/>
      <ellipse cx="516" cy="212" rx="18" ry="26" transform="rotate(18 516 212)" fill="#4D8A46"/>
    `,
    beforeOnly: `
      <!-- Ростки-близнецы прямо вплотную из многосемянного клубочка -->
      <ellipse cx="258" cy="360" rx="15" ry="13" fill="#8D3754"/>
      <ellipse cx="340" cy="360" rx="17" ry="14" fill="#8D3754"/>
      <ellipse cx="422" cy="360" rx="15" ry="13" fill="#8D3754"/>
      <path d="M258 348 Q266 294 274 260 M340 346 Q334 290 328 248 M340 346 Q348 292 356 254 M422 348 Q414 294 406 260" fill="none" stroke="#9D4761" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="274" cy="250" rx="12" ry="17" fill="#6AA056"/>
      <ellipse cx="340" cy="238" rx="14" ry="19" fill="#6AA056"/>
      <ellipse cx="406" cy="250" rx="12" ry="17" fill="#6AA056"/>
    `,
    cutMarkers: `
      ${cutLine(248, 326, 274, 326)}
      ${cutLine(322, 326, 358, 326)}
      ${cutLine(406, 326, 432, 326)}
      ${badge(206, 114, 268, "пучок 3–4 ростка → мелкая жёсткая!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 326, 130)}
      <line x1="262" y1="336" x2="418" y2="336" stroke="#FFF" stroke-width="2.2" stroke-dasharray="5 3"/>
      ${badge(294, 308, 92, "8–10 см", "#21573A")}
    `,
    afterBadges: `
      ${badge(154, 42, 372, "лишние сеянцы можно пересадить — отлично приживаются!", "#21573A")}
    `,
  },

  "beet-care": {
    key: "beet-care",
    title: "Свёкла: удаление крайних повреждённых листьев и рыхление",
    sceneType: "outdoor",
    legendRemove: "Жёлтые, сухие, поражённые церкоспорозом крайние листья и корку почвы",
    legendKeep: "Здоровый центр розетки (НЕ обдирать молодую ботву!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <ellipse cx="340" cy="358" rx="44" ry="34" fill="#7B2242" stroke="#52142B" stroke-width="2.2"/>
      <!-- Здоровая стоячая розетка -->
      <path d="M332 326 Q304 252 280 184 M340 326 L340 162 M348 326 Q376 252 400 184" fill="none" stroke="#8C2E4C" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="274" cy="170" rx="22" ry="32" transform="rotate(-18 274 170)" fill="#4D8A46"/>
      <ellipse cx="340" cy="148" rx="24" ry="34" fill="#589C50"/>
      <ellipse cx="406" cy="170" rx="22" ry="32" transform="rotate(18 406 170)" fill="#4D8A46"/>
    `,
    beforeOnly: `
      <!-- Пятнистые крайние листья, лежащие на почвенной корке -->
      <path d="M312 332 Q232 332 164 344" fill="none" stroke="#8F6A4A" stroke-width="6" stroke-linecap="round"/>
      <path d="M368 332 Q448 332 516 344" fill="none" stroke="#8F6A4A" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="148" cy="342" rx="34" ry="18" fill="#A09B4B" stroke="#786A30" stroke-width="1.4"/>
      <ellipse cx="532" cy="342" rx="34" ry="18" fill="#A09B4B" stroke="#786A30" stroke-width="1.4"/>
      <circle cx="138" cy="340" r="4" fill="#7D3C36"/><circle cx="156" cy="346" r="3.5" fill="#7D3C36"/>
      <circle cx="524" cy="338" r="4" fill="#7D3C36"/><circle cx="542" cy="346" r="3.5" fill="#7D3C36"/>
      <!-- Твёрдая корка -->
      <path d="M120 356 L560 356" stroke="#3D2C1F" stroke-width="5" stroke-dasharray="18 5"/>
    `,
    cutMarkers: `
      ${cutLine(254, 320, 266, 344)}
      ${cutLine(414, 344, 426, 320)}
      ${badge(60, 286, 174, "пятнистый лист (болезнь)", "#C73E2F")}
      ${badge(446, 286, 174, "убрать крайний больной", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 326, 128)}
      <!-- Рыхлая воздушная почва вокруг корнеплода -->
      <path d="M140 358 Q190 348 240 358 Q280 350 302 356" fill="none" stroke="#8C6B4A" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="M378 356 Q400 350 440 358 Q490 348 540 358" fill="none" stroke="#8C6B4A" stroke-width="3" stroke-dasharray="5 5"/>
    `,
    afterBadges: `
      ${badge(166, 42, 348, "здоровые листья НЕ обрывать — они качают сахар!", "#21573A")}
      ${badge(182, 376, 316, "лёгкое рыхление + вода (+ бор по надобности)", "#2F6B49")}
    `,
  },

  // === 37. КАРТОФЕЛЬ ===
  "potato-hilling": {
    key: "potato-hilling",
    title: "Картофель: двукратное окучивание куста",
    sceneType: "outdoor",
    legendRemove: "Плоскую грядку (мало столонов и позеленение верхних клубней!)",
    legendKeep: "Высокий рыхлый гребень в 2 шага (на 12–15 см и перед смыканием)",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Подземные клубни в зоне корней -->
      <ellipse cx="298" cy="378" rx="20" ry="13" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.6"/>
      <ellipse cx="384" cy="380" rx="22" ry="14" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.6"/>
      <ellipse cx="340" cy="390" rx="18" ry="12" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.6"/>
      <!-- Куст картофеля (стебли и листья) -->
      <path d="M332 368 Q314 290 278 214 M340 368 L340 176 M348 368 Q368 290 404 214" fill="none" stroke="#4D8A46" stroke-width="7" stroke-linecap="round"/>
      ${leafCluster(272, 208, 22, "#4F8E47")}${leafCluster(340, 172, 24, "#589A4E")}${leafCluster(408, 208, 22, "#4F8E47")}
      ${leafCluster(304, 248, 17, "#4F8E47")}${leafCluster(378, 248, 17, "#4F8E47")}
    `,
    beforeOnly: `
      <!-- Мелкий клубень, зеленеющий на поверхности -->
      <ellipse cx="312" cy="350" rx="17" ry="12" fill="#7D9646" stroke="#536629" stroke-width="1.6"/>
      <line x1="150" y1="354" x2="530" y2="354" stroke="#6B4F37" stroke-width="3" stroke-dasharray="7 5"/>
      <path d="M258 310 L294 342 M424 310 L368 338" stroke="#E0B638" stroke-width="2.2" stroke-dasharray="4 3"/>
    `,
    cutMarkers: `
      ${badge(88, 294, 178, "плоско → клубни зеленеют!", "#C73E2F")}
      ${badge(414, 294, 180, "мало места для столонов", "#C73E2F")}
    `,
    afterOnly: `
      <!-- Высокий рыхлый гребень (окучивание 1 и 2) -->
      <path d="M162 356 Q230 350 264 312 Q340 282 416 312 Q450 350 518 356 Z" fill="#6E4E34" stroke="#4D3623" stroke-width="2"/>
      <!-- Пунктир 1-го окучивания -->
      <path d="M220 356 Q340 306 460 356" fill="none" stroke="#B58E5A" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- Дополнительные клубни в окученном ярусе -->
      <ellipse cx="282" cy="336" rx="17" ry="11" fill="#D5B278" stroke="#8B6B40" stroke-width="1.5"/>
      <ellipse cx="398" cy="336" rx="17" ry="11" fill="#D5B278" stroke="#8B6B40" stroke-width="1.5"/>
      ${sunBeam(552, 42, 340, 224, 118)}
    `,
    afterBadges: `
      ${badge(146, 42, 388, "шаг 1: ботва 12–15 см → шаг 2: перед бутонизацией!", "#21573A")}
      ${badge(206, 376, 268, "+30–40% урожая и защита от соланина!", "#2F6B49")}
    `,
  },

  "potato-haulm-cut": {
    key: "potato-haulm-cut",
    title: "Картофель: скашивание ботвы за 10–14 дн. до копки",
    sceneType: "outdoor",
    legendRemove: "Увядающую/поражённую фитофторой ботву (убрать с участка!)",
    legendKeep: "Пеньки 10–15 см + выдержка 10–14 дн. для крепкой кожуры",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Высокий гребень и клубни в земле -->
      <path d="M174 356 Q238 348 272 322 Q340 298 408 322 Q442 348 506 356 Z" fill="#6E4E34" stroke="#4D3623" stroke-width="2"/>
      <ellipse cx="290" cy="364" rx="22" ry="15" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.8"/>
      <ellipse cx="344" cy="378" rx="24" ry="16" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.8"/>
      <ellipse cx="394" cy="362" rx="20" ry="14" fill="#C9A26B" stroke="#8B6B40" stroke-width="1.8"/>
      <!-- Оставляемые пеньки 10–15 см -->
      <path d="M326 322 L322 280 M340 318 L340 274 M354 322 L358 280" fill="none" stroke="#8C9956" stroke-width="6.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M322 280 Q288 214 252 152 M340 274 L340 128 M358 280 Q392 214 428 152" fill="none" stroke="#6B7844" stroke-width="6" stroke-linecap="round"/>
      ${leafCluster(254, 152, 22, "#747A46")}${leafCluster(340, 128, 24, "#747A46")}${leafCluster(426, 152, 22, "#747A46")}
      <!-- Пятна фитофторы -->
      <circle cx="250" cy="148" r="6" fill="#4A3222"/><circle cx="346" cy="126" r="7" fill="#4A3222"/><circle cx="430" cy="158" r="6" fill="#4A3222"/>
    `,
    cutMarkers: `
      ${cutLine(278, 274, 404, 274)}
      ${badge(206, 62, 268, "споры фитофторы летят на клубни!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 290, 128)}
      ${cutCap(322, 280, -8)}${cutCap(340, 274, 0)}${cutCap(358, 280, 8)}
      <!-- Подсказка толстой кожуры -->
      <ellipse cx="290" cy="364" rx="25" ry="18" fill="none" stroke="#FFF2C2" stroke-width="2" stroke-dasharray="4 3"/>
      <ellipse cx="344" cy="378" rx="27" ry="19" fill="none" stroke="#FFF2C2" stroke-width="2" stroke-dasharray="4 3"/>
      <ellipse cx="394" cy="362" rx="23" ry="17" fill="none" stroke="#FFF2C2" stroke-width="2" stroke-dasharray="4 3"/>
    `,
    afterBadges: `
      ${badge(164, 42, 352, "через 10–14 дн. кожура окрепла → лучшее хранение!", "#21573A")}
      ${badge(186, 198, 308, "оставить пеньки 10–15 см (ботву вывезти!)", "#2F6B49")}
    `,
  },

  // === 38. ПИОН ТРАВЯНИСТЫЙ ===
  "peony-disbud": {
    key: "peony-disbud",
    title: "Пион: выломка боковых бутонов для крупного цветка",
    sceneType: "outdoor",
    legendRemove: "Мелкие боковые бутоны-спутники (в фазе «горошина»)",
    legendKeep: "Главный центральный бутон и всю листву (куст не ломать!)",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Главный цветонос и листва -->
      <path d="M336 356 Q338 260 340 132" fill="none" stroke="#4D8248" stroke-width="8" stroke-linecap="round"/>
      <!-- Боковые рассечённые листья -->
      <path d="M338 292 Q284 268 232 280 M338 290 Q394 266 446 278" fill="none" stroke="#4D8248" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M339 240 Q294 214 252 224 M340 238 Q388 212 428 222" fill="none" stroke="#4D8248" stroke-width="5" stroke-linecap="round"/>
      ${leafCluster(232, 276, 18, "#4A7D46")}${leafCluster(446, 274, 18, "#4A7D46")}
      ${leafCluster(254, 220, 16, "#558C4F")}${leafCluster(426, 218, 16, "#558C4F")}
      <!-- Опорное кольцо -->
      <ellipse cx="340" cy="264" rx="88" ry="12" fill="none" stroke="#6B7872" stroke-width="2.5" stroke-dasharray="6 4"/>
    `,
    beforeOnly: `
      <!-- Мелкие боковые бутоны на стебле -->
      <path d="M340 202 Q306 184 286 154 M340 198 Q376 182 396 152" fill="none" stroke="#538A4C" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="284" cy="146" r="12" fill="#E397AB" stroke="#9C4E65" stroke-width="1.6"/>
      <circle cx="398" cy="144" r="12" fill="#E397AB" stroke="#9C4E65" stroke-width="1.6"/>
      <!-- Центральный цветок скромного размера -->
      <circle cx="340" cy="120" r="24" fill="#DC7B96" stroke="#9C4E65" stroke-width="1.8"/>
      <circle cx="340" cy="120" r="12" fill="#F0B6C6"/>
    `,
    cutMarkers: `
      ${cutLine(284, 166, 308, 178)}
      ${cutLine(372, 178, 396, 166)}
      ${badge(86, 128, 162, "выломать «горошину»", "#C73E2F")}
      ${badge(432, 128, 162, "выломать «горошину»", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 140, 120)}
      <!-- Крупный роскошный центральный бутон -->
      <circle cx="340" cy="116" r="40" fill="#D96285" stroke="#8C3450" stroke-width="2"/>
      <circle cx="326" cy="108" r="18" fill="#EB8FA9" opacity="0.88"/>
      <circle cx="354" cy="108" r="18" fill="#EB8FA9" opacity="0.88"/>
      <circle cx="340" cy="126" r="18" fill="#EB8FA9" opacity="0.88"/>
      <circle cx="340" cy="114" r="12" fill="#F8D2DC"/>
    `,
    afterBadges: `
      ${badge(170, 40, 340, "один гигантский цветок 18–22 см (+ опора!)", "#21573A")}
      ${badge(176, 374, 328, "для обильного букетного куста — оставьте все", "#2F6B49")}
    `,
  },

  "peony-autumn-cut": {
    key: "peony-autumn-cut",
    title: "Пион: осенняя срезка после заморозков до 2–3 см",
    sceneType: "outdoor",
    legendRemove: "Старую отмершую ботву в октябре (очаг серой гнили!)",
    legendKeep: "Короткие пеньки 2–3 см и здоровые почки возобновления на 3–5 см",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Подземное корневище и почки возобновления на глубине 3–5 см -->
      <path d="M262 396 Q300 378 340 382 Q382 378 422 396" fill="none" stroke="#8C6244" stroke-width="14" stroke-linecap="round"/>
      <circle cx="312" cy="370" r="6" fill="#C94B63" stroke="#FFF" stroke-width="1"/>
      <circle cx="340" cy="368" r="6.5" fill="#C94B63" stroke="#FFF" stroke-width="1"/>
      <circle cx="368" cy="370" r="6" fill="#C94B63" stroke="#FFF" stroke-width="1"/>
      <!-- Пеньки 2–3 см над почвой -->
      <path d="M312 356 L312 332 M340 356 L340 328 M368 356 L368 332" fill="none" stroke="#7A5E42" stroke-width="7.5" stroke-linecap="round"/>
    `,
    beforeOnly: `
      <path d="M312 332 Q278 248 242 184 M340 328 L340 162 M368 332 Q402 248 438 184" fill="none" stroke="#8C6842" stroke-width="6.5" stroke-linecap="round"/>
      ${leafCluster(240, 180, 20, "#9E7846")}${leafCluster(340, 158, 22, "#9E7846")}${leafCluster(440, 180, 20, "#9E7846")}
      <circle cx="246" cy="186" r="5" fill="#6E6B66"/><circle cx="348" cy="166" r="5.5" fill="#6E6B66"/>
    `,
    cutMarkers: `
      ${cutLine(280, 326, 400, 326)}
      ${badge(178, 86, 324, "сухая ботва под снегом → серая гниль (ботритис)!", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 318, 128)}
      ${cutCap(312, 332, 0)}${cutCap(340, 328, 0)}${cutCap(368, 332, 0)}
      <!-- Глубина посадки почек 3–5 см -->
      <line x1="210" y1="354" x2="292" y2="354" stroke="#FFF" stroke-width="1.6" stroke-dasharray="4 3"/>
      <line x1="210" y1="370" x2="292" y2="370" stroke="#FFF" stroke-width="1.6" stroke-dasharray="4 3"/>
      ${badge(110, 352, 96, "3–5 см", "#2F6B49")}
    `,
    afterBadges: `
      ${badge(160, 42, 360, "срезать после заморозков до 2–3 см (в костёр!)", "#21573A")}
      ${badge(286, 396, 260, "присыпка золой / Фитоспорин от гнилей", "#2F6B49")}
    `,
  },

  // === 39. ТУЯ И ХВОЙНЫЕ ===
  "thuja-shear": {
    key: "thuja-shear",
    title: "Туя: стрижка только по зелёной хвое (не до голой древесины!)",
    sceneType: "outdoor",
    legendRemove: "Жёсткую обрезку глубже зелёного слоя (появится вечная дыра!)",
    legendKeep: "Лёгкую формирующую стрижку до 1/3 зелёного молодого прироста",
    bg: OUTDOOR_BG,
    skeleton: `
      <!-- Ствол внутри -->
      <path d="M332 360 L336 120 L344 120 L348 360 Z" fill="#6E4E34"/>
      <!-- Коричневая старая внутренняя зона (не прорастает!) -->
      <polygon points="340,126 276,342 404,342" fill="#8C6B49" opacity="0.52"/>
      <!-- Внешняя зелёная пирамида хвои -->
      <polygon points="340,76 236,344 444,344" fill="#3C7540" stroke="#2D5A31" stroke-width="2"/>
      <polygon points="340,104 260,336 420,336" fill="#49874C" opacity="0.5"/>
    `,
    beforeOnly: `
      <!-- Лохматые переросшие зелёные концы -->
      <path d="M236 334 L198 320 M256 286 L218 272 M282 232 L248 214 M308 176 L278 158" fill="none" stroke="#5EA65B" stroke-width="10" stroke-linecap="round"/>
      <path d="M444 334 L482 320 M424 286 L462 272 M398 232 L432 214 M372 176 L402 158" fill="none" stroke="#5EA65B" stroke-width="10" stroke-linecap="round"/>
      <!-- Красная опасная линия «до голой древесины» -->
      <line x1="276" y1="348" x2="328" y2="148" stroke="#E04132" stroke-width="2.5" stroke-dasharray="6 4"/>
    `,
    cutMarkers: `
      ${badge(62, 198, 178, "НЕ резать до коричневой!", "#C73E2F")}
      ${badge(440, 198, 174, "стричь только по зелёной", "#C73E2F")}
    `,
    afterOnly: `
      ${sunBeam(552, 42, 340, 210, 128)}
      <!-- Ровный контур лёгкой стрижки (до 1/3 зелёного прироста) -->
      <polygon points="340,68 228,348 452,348" fill="none" stroke="#2D7A4C" stroke-width="2.4" stroke-dasharray="7 5"/>
    `,
    afterBadges: `
      ${badge(146, 42, 388, "снимайте лишь 1/3 зелёного прироста (в мае–июле)!", "#21573A")}
      ${badge(194, 374, 292, "голая древесина туи почти НЕ отрастает!", "#2F6B49")}
    `,
  },

  "thuja-clean": {
    key: "thuja-clean",
    title: "Туя: чистка сухой внутренней хвои и притенение в феврале",
    sceneType: "outdoor",
    legendRemove: "Старую рыжую сухую хвою внутри кроны (очаг грибка и вредителей!)",
    legendKeep: "Здоровую наружную хвою + экран-сетку/мешковину в фев.–марте",
    bg: OUTDOOR_BG,
    skeleton: `
      <path d="M332 360 L336 122 L344 122 L348 360 Z" fill="#6E4E34"/>
      <polygon points="340,78 238,346 442,346" fill="#3D7841" stroke="#2B592E" stroke-width="2"/>
      <!-- Светлые живые концы -->
      <polygon points="340,92 254,334 426,334" fill="#4D8E50" opacity="0.55"/>
    `,
    beforeOnly: `
      <!-- Скопление рыжей сухой хвои внутри кроны -->
      <ellipse cx="340" cy="272" rx="48" ry="44" fill="#9E6334" opacity="0.92"/>
      <ellipse cx="340" cy="212" rx="30" ry="30" fill="#A66A3A" opacity="0.9"/>
      <circle cx="316" cy="262" r="16" fill="#7D4C26" opacity="0.9"/>
      <circle cx="364" cy="278" r="18" fill="#7D4C26" opacity="0.9"/>
      <!-- Ожог яркого февральского солнца -->
      <path d="M554 96 L402 186 M560 120 L424 226" stroke="#F0A824" stroke-width="3" stroke-dasharray="5 3"/>
    `,
    cutMarkers: `
      ${badge(62, 232, 178, "сухая хвоя → грибок!", "#C73E2F")}
      ${badge(446, 134, 178, "февральский ожог коры!", "#C73E2F")}
    `,
    afterOnly: `
      <!-- Проветривание внутри и притеняющий экран с южной стороны -->
      ${sunBeam(552, 42, 340, 224, 118)}
      <path d="M474 352 L486 92 L512 96 L502 352 Z" fill="#D4C19A" fill-opacity="0.7" stroke="#8C744A" stroke-width="2" stroke-dasharray="5 4"/>
      <line x1="482" y1="352" x2="482" y2="86" stroke="#6B5340" stroke-width="4.5"/>
      <line x1="506" y1="352" x2="506" y2="90" stroke="#6B5340" stroke-width="4.5"/>
      <!-- Воздушная прослойка -->
      <path d="M446 210 L470 210 M446 260 L470 260" stroke="#3B8296" stroke-width="2.2"/>
    `,
    afterBadges: `
      ${badge(164, 42, 352, "вычесать сушняк руками (перчатки) + притенить!", "#21573A")}
      ${badge(186, 374, 308, "экран-сетка/мешковина (НЕ спанбонд вплотную!)", "#2F6B49")}
    `,
  },
};

export function getPruningDiagram(key: string): PruningDiagramData {
  return PRUNING_DIAGRAMS[key] || PRUNING_DIAGRAMS["apple-tiered"];
}

function makeDefs(prefix: string, sceneType: "outdoor" | "greenhouse"): string {
  if (sceneType === "greenhouse") {
    return `
      <defs>
        <linearGradient id="${prefix}ghsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D9EFE6"/>
          <stop offset="100%" stop-color="#F6FBF4"/>
        </linearGradient>
        <linearGradient id="${prefix}soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6F5137"/>
          <stop offset="100%" stop-color="#4A3423"/>
        </linearGradient>
      </defs>
    `;
  }
  return `
    <defs>
      <linearGradient id="${prefix}sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#DCECF2"/>
        <stop offset="68%" stop-color="#F3F4E7"/>
        <stop offset="100%" stop-color="#E7EBD6"/>
      </linearGradient>
      <linearGradient id="${prefix}soil" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#76563B"/>
        <stop offset="100%" stop-color="#4D3725"/>
      </linearGradient>
    </defs>
  `;
}

export function buildPruningStageSvg(
  diagram: PruningDiagramData,
  layer: "before" | "after",
  showCuts = true,
  uid = ""
): string {
  const safeKey = diagram.key.replace(/[^a-z0-9]/gi, "");
  const prefix = `pd_${safeKey}_${layer}_${uid}_`;
  const bg = diagram.bg.replace(/__P__/g, prefix);
  const content =
    layer === "before"
      ? `${bg}${diagram.skeleton}${diagram.beforeOnly}${showCuts ? diagram.cutMarkers : ""}`
      : `${bg}${diagram.afterOnly}${diagram.skeleton}${diagram.afterBadges}`;
  return `<svg viewBox="0 0 680 420" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${diagram.title} — ${layer === "before" ? "до обрезки" : "после обрезки"}">${makeDefs(prefix, diagram.sceneType)}${content}</svg>`;
}

export function buildPruningSplitCardSvg(diagram: PruningDiagramData, uid = "card"): string {
  const safeKey = diagram.key.replace(/[^a-z0-9]/gi, "");
  const prefix = `ps_${safeKey}_${uid}_`;
  const clipId = `${prefix}right`;
  const bg = diagram.bg.replace(/__P__/g, prefix);
  return `<svg viewBox="0 0 680 420" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${diagram.title}: слева до, справа после обрезки">
    ${makeDefs(prefix, diagram.sceneType)}
    <clipPath id="${clipId}"><rect x="340" y="0" width="340" height="420"/></clipPath>
    <g>${bg}${diagram.skeleton}${diagram.beforeOnly}${diagram.cutMarkers}</g>
    <g clip-path="url(#${clipId})">${bg}${diagram.afterOnly}${diagram.skeleton}${diagram.afterBadges}</g>
    <line x1="340" y1="0" x2="340" y2="420" stroke="#FFFFFF" stroke-width="3.5"/>
    <circle cx="340" cy="210" r="14" fill="#1F3D2E" stroke="#FFFFFF" stroke-width="2.5"/>
    <text x="340" y="214.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="800" fill="#FFF">⇆</text>
    <rect x="14" y="14" width="66" height="24" rx="12" fill="rgba(180,45,35,0.9)"/>
    <text x="47" y="30" text-anchor="middle" font-family="Manrope,system-ui,sans-serif" font-size="11" font-weight="800" fill="#FFF">ДО</text>
    <rect x="582" y="14" width="84" height="24" rx="12" fill="rgba(31,61,46,0.9)"/>
    <text x="624" y="30" text-anchor="middle" font-family="Manrope,system-ui,sans-serif" font-size="11" font-weight="800" fill="#FFF">ПОСЛЕ</text>
  </svg>`;
}
