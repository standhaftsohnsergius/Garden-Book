"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Search,
  ShieldAlert,
  Sprout,
  Stethoscope,
} from "lucide-react";
import {
  checkCompatibilityPair,
  CROP_ROTATION_MATRIX,
  DIAGNOSTIC_QUICK_CHIPS,
  FERTILIZER_CALC_ITEMS,
  POLLINATION_MATRIX,
} from "@/lib/garden-tools";
import { CATEGORY_LABELS, CropCategory, CropWithRegion } from "@/lib/types";

interface Props {
  crops: CropWithRegion[];
  onSelectCrop: (crop: CropWithRegion) => void;
}

type ToolSubTab = "calc" | "rotation" | "diag";

const GROUP_LABELS: Record<string, string> = {
  mineral: "Готовый препарат / минерал",
  organic: "Деревенская органика",
  protection: "Защита от болезней/вредителей",
};

const POLL_BADGE: Record<string, { label: string; cls: string }> = {
  cross: { label: "Нужен опылитель", cls: "tag-prune" },
  partial: { label: "Частично самоплодна", cls: "tag-treat" },
  self_fertile: { label: "Самоплодна", cls: "tag-plant" },
  "self-fertile": { label: "Самоплодна", cls: "tag-plant" },
  dioecious: { label: "Двудомная (М+Ж)", cls: "tag-prune" },
};

function fmtMeasure(g: number, unitG: number | null, label: string): string | null {
  if (!unitG || unitG <= 0) return null;
  const val = g / unitG;
  if (val < 0.05) return null;
  const rounded = val >= 10 ? Math.round(val) : Math.round(val * 10) / 10;
  return `${rounded} ${label}`;
}

export default function GardenToolsView({ crops, onSelectCrop }: Props) {
  const [subTab, setSubTab] = useState<ToolSubTab>("calc");
  const [selectedIds, setSelectedIds] = useState<string[]>(["wood_ash", "urea"]);
  const [liters, setLiters] = useState<number>(10);
  const [litersStr, setLitersStr] = useState<string>("10");
  const [areaM2, setAreaM2] = useState<number>(5);
  const [areaStr, setAreaStr] = useState<string>("5");

  const [prevCropSlug, setPrevCropSlug] = useState<string>("tomato");
  const [diagQuery, setDiagQuery] = useState<string>("");
  const [diagCat, setDiagCat] = useState<CropCategory | "all">("all");

  const cropBySlug = useMemo(() => {
    const map = new Map<string, CropWithRegion>();
    for (const c of crops) map.set(c.slug, c);
    return map;
  }, [crops]);

  const toggleCalcItem = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => FERTILIZER_CALC_ITEMS.find((x) => x.id === id))
        .filter((x): x is (typeof FERTILIZER_CALC_ITEMS)[number] => Boolean(x)),
    [selectedIds]
  );

  const pairChecks = useMemo(() => {
    const out: { aName: string; bName: string; res: ReturnType<typeof checkCompatibilityPair> }[] = [];
    for (let i = 0; i < selectedItems.length; i++) {
      for (let j = i + 1; j < selectedItems.length; j++) {
        out.push({
          aName: selectedItems[i].name,
          bName: selectedItems[j].name,
          res: checkCompatibilityPair(selectedItems[i].id, selectedItems[j].id),
        });
      }
    }
    return out;
  }, [selectedItems]);

  const selectedRotation = useMemo(
    () => CROP_ROTATION_MATRIX.find((r) => r.slug === prevCropSlug) || CROP_ROTATION_MATRIX[0],
    [prevCropSlug]
  );

  const rotationNext = useMemo(() => {
    if (!selectedRotation) return { good: [], ok: [], bad: [] };
    const slug = selectedRotation.slug;
    const baseTerm = selectedRotation.name.toLowerCase().split(" (")[0];
    const terms = Array.from(
      new Set([
        baseTerm,
        slug.toLowerCase(),
        ...(selectedRotation.matchTerms || []).map((t) => t.toLowerCase()),
      ])
    ).filter(Boolean);
    const matchName = (arr: string[]) =>
      arr.some((s) => {
        const low = s.toLowerCase();
        return terms.some((t) => low.includes(t));
      });
    const good: typeof CROP_ROTATION_MATRIX = [];
    const ok: typeof CROP_ROTATION_MATRIX = [];
    const bad: typeof CROP_ROTATION_MATRIX = [];
    for (const row of CROP_ROTATION_MATRIX) {
      if (row.slug === slug) {
        bad.push(row);
        continue;
      }
      if (matchName(row.badAfter) || row.family === selectedRotation.family) {
        bad.push(row);
      } else if (matchName(row.goodAfter)) {
        good.push(row);
      } else {
        ok.push(row);
      }
    }
    return { good, ok, bad };
  }, [selectedRotation]);

  const globalDiagResults = useMemo(() => {
    const q = diagQuery.trim().toLowerCase();
    const rows: {
      crop: CropWithRegion;
      symptom: string;
      cause: string;
      checkFirst: string;
      action: string;
    }[] = [];
    for (const crop of crops) {
      if (diagCat !== "all" && crop.category !== diagCat) continue;
      const list = crop.passport?.diagnostics || [];
      for (const d of list) {
        if (!q) {
          rows.push({ crop, ...d });
          continue;
        }
        const hay = `${crop.name} ${crop.latin_name} ${d.symptom} ${d.cause} ${d.checkFirst} ${d.action}`.toLowerCase();
        if (hay.includes(q)) rows.push({ crop, ...d });
      }
    }
    return q ? rows : rows.slice(0, 60);
  }, [crops, diagQuery, diagCat]);

  return (
    <div className="tools-shell">
      <section className="region-banner" style={{ marginBottom: 16 }}>
        <div>
          <h1>Инструменты садовода</h1>
          <p>
            Калькулятор подкормок и баковых смесей с переводом в ложки и коробки, матрица опылителей, планировщик севооборота и единый диагност по всем {crops.length} культурам.
          </p>
        </div>
        <div className="tools-subtabs" role="tablist" aria-label="Разделы инструментов">
          <button
            type="button"
            className={`compost-tab ${subTab === "calc" ? "active" : ""}`}
            onClick={() => setSubTab("calc")}
          >
            <FlaskConical size={15} /> Калькулятор и смеси
          </button>
          <button
            type="button"
            className={`compost-tab ${subTab === "rotation" ? "active" : ""}`}
            onClick={() => setSubTab("rotation")}
          >
            <Sprout size={15} /> Опылители и севооборот
          </button>
          <button
            type="button"
            className={`compost-tab ${subTab === "diag" ? "active" : ""}`}
            onClick={() => setSubTab("diag")}
          >
            <Stethoscope size={15} /> Диагност по саду
          </button>
        </div>
      </section>

      {subTab === "calc" && (
        <div className="tools-stack">
          <section className="matrix-card" style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: "1.25rem", marginBottom: 4 }}>Выберите до 3 препаратов / удобрений</h2>
                <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)", margin: 0 }}>
                  Нажимайте на чипы — мгновенно посчитаем дозу в ложках/спичечных коробках и проверим совместимость.
                </p>
              </div>
              <div className="calc-controls">
                <label className="calc-num-field">
                  <span>Объём раствора (л)</span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={litersStr}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setLitersStr(raw);
                      const n = Number(raw);
                      if (raw.trim() !== "" && Number.isFinite(n)) {
                        setLiters(Math.max(1, Math.min(200, n)));
                      }
                    }}
                    onBlur={() => {
                      const n = Math.max(1, Math.min(200, Number(litersStr) || 10));
                      setLiters(n);
                      setLitersStr(String(n));
                    }}
                  />
                </label>
                <label className="calc-num-field">
                  <span>Площадь (м²)</span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={areaStr}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setAreaStr(raw);
                      const n = Number(raw);
                      if (raw.trim() !== "" && Number.isFinite(n)) {
                        setAreaM2(Math.max(1, Math.min(200, n)));
                      }
                    }}
                    onBlur={() => {
                      const n = Math.max(1, Math.min(200, Number(areaStr) || 1));
                      setAreaM2(n);
                      setAreaStr(String(n));
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="calc-chips-groups">
              {(["mineral", "organic", "protection"] as const).map((grp) => (
                <div key={grp} className="calc-chip-group">
                  <div className="calc-group-lbl">{GROUP_LABELS[grp]}</div>
                  <div className="calc-chip-row">
                    {FERTILIZER_CALC_ITEMS.filter((it) => it.group === grp).map((it) => {
                      const active = selectedIds.includes(it.id);
                      return (
                        <button
                          key={it.id}
                          type="button"
                          className={`pill-btn ${active ? "active" : ""}`}
                          onClick={() => toggleCalcItem(it.id)}
                        >
                          {active ? "✓ " : ""}
                          {it.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {pairChecks.length > 0 && (
            <section className="matrix-card" style={{ padding: "16px 20px" }}>
              <h2 style={{ fontSize: "1.18rem", marginBottom: 10 }}>Светофор совместимости</h2>
              <div className="compat-list">
                {pairChecks.map(({ aName, bName, res }) => (
                  <div key={`${aName}-${bName}`} className={`compat-banner is-${res.status}`}>
                    <div className="compat-ico">
                      {res.status === "ok" ? (
                        <CheckCircle2 size={18} />
                      ) : res.status === "warn" ? (
                        <AlertTriangle size={18} />
                      ) : (
                        <ShieldAlert size={18} />
                      )}
                    </div>
                    <div>
                      <strong>
                        {res.status === "forbid"
                          ? "ЗАПРЕЩЕНО"
                          : res.status === "warn"
                          ? "ОСТОРОЖНО"
                          : "МОЖНО"}
                        : {aName} + {bName} — {res.title}
                      </strong>
                      <div>{res.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="matrix-card">
            <div className="matrix-header">
              <div>
                <h2 style={{ fontSize: "1.18rem" }}>
                  Расчёт дозировок ({liters} л / {areaM2} м²)
                </h2>
                <p style={{ fontSize: "0.81rem", color: "var(--ink-secondary)" }}>
                  1 ст. ложка без горки ≈ 10–15 г · 1 ч. ложка ≈ 4–5 г · 1 спичечный коробок (20 см³) ≈ 15–22 г в зависимости от плотности.
                </p>
              </div>
            </div>
            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Средство</th>
                    <th>Норма</th>
                    <th>На ваш объём / площадь</th>
                    <th>В ложках и коробках</th>
                    <th>Сроки и ограничения</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedItems.map((it) => {
                    const factor = it.unitMode === "liquid" ? liters / it.baseRef : areaM2 / it.baseRef;
                    const dose = Math.round(it.baseDoseG * factor * 10) / 10;
                    const unitShort = it.baseUnitLabel.startsWith("мл") ? "мл" : "г";
                    const measures = [
                      fmtMeasure(dose, it.gPerTbsp, "ст. л."),
                      fmtMeasure(dose, it.gPerTsp, "ч. л."),
                      fmtMeasure(dose, it.gPerMatchbox, "кор."),
                    ].filter(Boolean);
                    return (
                      <tr key={it.id}>
                        <td>
                          <strong>{it.name}</strong>
                          <div style={{ fontSize: "0.73rem", color: "var(--ink-muted)" }}>
                            {GROUP_LABELS[it.group]}
                            {it.dilutionNote ? ` · разведение ${it.dilutionNote}` : ""}
                          </div>
                        </td>
                        <td>
                          {it.baseDoseG} {it.baseUnitLabel}
                        </td>
                        <td>
                          <strong>
                            {dose} {unitShort}
                          </strong>{" "}
                          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>
                            {it.unitMode === "liquid" ? `на ${liters} л` : `на ${areaM2} м²`}
                          </span>
                        </td>
                        <td>{measures.length ? measures.join(" · ") : "см. мерный колпачок / настой"}</td>
                        <td style={{ fontSize: "0.8rem", maxWidth: 320 }}>
                          <div>{it.usage}</div>
                          <div style={{ color: "var(--ink-muted)", marginTop: 2 }}>{it.caution}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {subTab === "rotation" && (
        <div className="tools-stack">
          <section className="matrix-card" style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: "1.22rem", marginBottom: 4 }}>Планировщик севооборота и соседей</h2>
                <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)", margin: 0 }}>
                  Выберите, что росло на грядке в прошлом году — покажем, что посадить следом и с кем совместить.
                </p>
              </div>
              <select
                className="form-select"
                value={prevCropSlug}
                onChange={(e) => setPrevCropSlug(e.target.value)}
                aria-label="Предшественник на грядке"
              >
                {CROP_ROTATION_MATRIX.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    Росло: {r.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedRotation && (
              <>
                <div style={{ fontSize: "0.83rem", background: "var(--bg-canvas)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
                  <strong>{selectedRotation.name}</strong> · семейство <strong>{selectedRotation.family}</strong> · возврат на ту же грядку через{" "}
                  <strong>{selectedRotation.returnYears}</strong> — {selectedRotation.note}
                </div>
                <div className="rotation-grid">
                  <div className="rot-box is-good">
                    <h4>✅ Отличные варианты после</h4>
                    <div className="group-crop-chips">
                      {rotationNext.good.map((r) => {
                        const c = cropBySlug.get(r.slug);
                        return (
                          <button
                            key={r.slug}
                            type="button"
                            className="group-crop-chip"
                            onClick={() => c && onSelectCrop(c)}
                          >
                            {r.name.split(" (")[0]}
                          </button>
                        );
                      })}
                      {rotationNext.good.length === 0 && <span style={{ fontSize: "0.8rem" }}>См. нейтральный список</span>}
                    </div>
                  </div>
                  <div className="rot-box is-ok">
                    <h4>⚠️ Допустимо (нейтрально)</h4>
                    <div className="group-crop-chips">
                      {rotationNext.ok.map((r) => {
                        const c = cropBySlug.get(r.slug);
                        return (
                          <button
                            key={r.slug}
                            type="button"
                            className="group-crop-chip"
                            onClick={() => c && onSelectCrop(c)}
                          >
                            {r.name.split(" (")[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="rot-box is-bad">
                    <h4>🚫 Нельзя сажать (общее семейство / болезни)</h4>
                    <div className="group-crop-chips">
                      {rotationNext.bad.map((r) => {
                        const c = cropBySlug.get(r.slug);
                        return (
                          <button
                            key={r.slug}
                            type="button"
                            className="group-crop-chip"
                            onClick={() => c && onSelectCrop(c)}
                          >
                            {r.name.split(" (")[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="compost-grid-2" style={{ marginTop: 12 }}>
                  <div className="rot-comp good">
                    <strong>Хорошие соседи для «{selectedRotation.name.split(" (")[0]}»:</strong>{" "}
                    {selectedRotation.goodCompanions.join(", ")}
                  </div>
                  <div className="rot-comp bad">
                    <strong>Нежелательные соседи:</strong> {selectedRotation.badCompanions.join(", ")}
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="matrix-card">
            <div className="matrix-header">
              <div>
                <h2 style={{ fontSize: "1.22rem" }}>Сводная таблица опылителей ({POLLINATION_MATRIX.length} культур)</h2>
                <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
                  Помните ключевые ловушки: алыча НЕ опыляется домашней сливой, облепиха ветроопыляема (нужен мужской куст), жимолости и голубике нужна пара сортов.
                </p>
              </div>
            </div>
            <div className="table-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Культура</th>
                    <th>Самоплодность</th>
                    <th>Опылители / пара</th>
                    <th>Дистанция · Примеры</th>
                    <th>Важное замечание</th>
                  </tr>
                </thead>
                <tbody>
                  {POLLINATION_MATRIX.map((row) => {
                    const c = cropBySlug.get(row.slug);
                    const b = POLL_BADGE[row.selfFertility] || { label: row.selfFertilityLabel, cls: "tag-care" };
                    return (
                      <tr
                        key={row.slug}
                        onClick={() => c && onSelectCrop(c)}
                        style={{ cursor: c ? "pointer" : "default" }}
                      >
                        <td>
                          <strong>{row.name}</strong>
                          <div style={{ fontSize: "0.72rem", color: "#5e6a61" }}>{row.agent}</div>
                        </td>
                        <td>
                          <span className={`activity-tag ${b.cls}`}>{row.selfFertilityLabel}</span>
                        </td>
                        <td style={{ fontSize: "0.82rem" }}>{row.pollinators}</td>
                        <td style={{ fontSize: "0.82rem" }}>
                          <div><strong>{row.distanceM}</strong></div>
                          <div style={{ color: "#4a5a4e" }}>{row.examples}</div>
                        </td>
                        <td style={{ fontSize: "0.8rem", color: "#8b2d22" }}>{row.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {subTab === "diag" && (
        <section className="matrix-card" style={{ padding: "18px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: "1.22rem", marginBottom: 4 }}>Единый диагност по всему саду</h2>
              <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", margin: 0 }}>
                Ищет симптом сразу по всем {crops.length} культурам справочника.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <div className="search-wrap" style={{ position: "relative" }}>
                <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: "var(--ink-muted)" }} />
                <input
                  type="search"
                  className="search-input"
                  style={{ paddingLeft: 32, minWidth: 230 }}
                  value={diagQuery}
                  onChange={(e) => setDiagQuery(e.target.value)}
                  placeholder="Напр. хлороз, скручиваются, гниль..."
                />
              </div>
              <select
                className="form-select"
                value={diagCat}
                onChange={(e) => setDiagCat(e.target.value as CropCategory | "all")}
                aria-label="Категория диагностики"
              >
                <option value="all">Все категории</option>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="calc-chip-row" style={{ marginBottom: 14 }}>
            {DIAGNOSTIC_QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`pill-btn ${diagQuery.toLowerCase() === chip.toLowerCase() ? "active" : ""}`}
                onClick={() => setDiagQuery(diagQuery === chip ? "" : chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginBottom: 8 }}>
            Найдено записей: <strong>{globalDiagResults.length}</strong>
            {!diagQuery.trim() ? " (показаны первые 60 — введите симптом для точного поиска)" : ""}
          </div>

          <div className="table-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Культура</th>
                  <th>Симптом</th>
                  <th>Причина</th>
                  <th>Что проверить</th>
                  <th>Что делать</th>
                </tr>
              </thead>
              <tbody>
                {globalDiagResults.map((row, idx) => (
                  <tr
                    key={`${row.crop.slug}-${idx}`}
                    onClick={() => onSelectCrop(row.crop)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <strong style={{ color: "var(--forest)" }}>{row.crop.name.split(" (")[0]}</strong>
                      <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                        Открыть <ArrowRight size={10} style={{ display: "inline" }} />
                      </div>
                    </td>
                    <td>
                      <strong>{row.symptom}</strong>
                    </td>
                    <td style={{ fontSize: "0.82rem" }}>{row.cause}</td>
                    <td style={{ fontSize: "0.8rem" }}>{row.checkFirst}</td>
                    <td style={{ fontSize: "0.82rem", color: "var(--forest)", fontWeight: 600 }}>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
