/**
 * Библиотека точных ботанических SVG-диаграмм обрезки «До / После» (24 варианта для 10 культур).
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
    <style>.pd-badge{display:none}</style>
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
