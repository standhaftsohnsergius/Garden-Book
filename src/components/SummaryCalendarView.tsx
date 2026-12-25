"use client";

import React, { useState } from "react";
import { Download, ShieldAlert } from "lucide-react";
import {
  CATEGORY_LABELS,
  CropCategory,
  CropWithRegion,
  MONTH_FULL,
  MONTH_SHORT,
  Region,
} from "@/lib/types";

import { getRegionMonthTemp } from "@/lib/climate";
import { GARDEN_GROUPS_GUIDE, BEGINNER_ORCHARD_RULES } from "@/lib/garden-groups";

interface Props {
  crops: CropWithRegion[];
  region: Region;
  onSelectCrop: (crop: CropWithRegion) => void;
}

type ActivityFilter = "all" | "planting" | "pruning" | "treatment" | "care" | "harvest";

export default function SummaryCalendarView({ crops, region, onSelectCrop }: Props) {
  const currentMonth = new Date().getMonth() + 1;
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CropCategory | "all">("all");
  const selectedTemp = getRegionMonthTemp(region, selectedMonth);

  const filteredCrops =
    categoryFilter === "all" ? crops : crops.filter((c) => c.category === categoryFilter);

  // Build digest for selectedMonth
  const monthlyDigest = filteredCrops
    .map((crop) => {
      const s = crop.schedule;
      const tasks: { label: string; cls: string }[] = [];
      if (s.planting_months.includes(selectedMonth)) tasks.push({ label: "Посадка", cls: "tag-plant" });
      if (s.pruning_months.includes(selectedMonth)) tasks.push({ label: "Обрезка", cls: "tag-prune" });
      if (s.treatment_months.includes(selectedMonth)) tasks.push({ label: "Обработка", cls: "tag-treat" });
      if (s.care_months.includes(selectedMonth)) tasks.push({ label: "Уход", cls: "tag-care" });
      if (s.harvest_months.includes(selectedMonth)) tasks.push({ label: "Урожай / цветение", cls: "tag-harvest" });
      return { crop, tasks };
    })
    .filter((item) => item.tasks.length > 0);

  return (
    <div className="summary-section">
      {/* Monthly Work Digest */}
      <section className="this-month-strip">
        <div className="this-month-header">
          <div>
            <h2 style={{ fontSize: "1.45rem" }}>
              Сводка работ: {MONTH_FULL[selectedMonth - 1]}
              {selectedMonth === currentMonth ? " (сейчас)" : ""} · {region.short_name}
            </h2>
            <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", marginTop: 2 }}>
              Обычная температура: <strong>{selectedTemp.label}</strong> · Активных культур:{" "}
              <strong>{monthlyDigest.length}</strong> из {filteredCrops.length}.
            </p>
          </div>
          <a href="/api/export" className="btn btn-secondary btn-sm" download>
            <Download size={14} /> Экспорт базы (JSON)
          </a>
        </div>

        <div className="month-selector-pills" style={{ marginBottom: 16 }}>
          {MONTH_SHORT.map((m, idx) => (
            <button
              key={m}
              type="button"
              className={`month-chip ${selectedMonth === idx + 1 ? "active" : ""}`}
              onClick={() => setSelectedMonth(idx + 1)}
            >
              {m}
            </button>
          ))}
        </div>

        {monthlyDigest.length === 0 ? (
          <p style={{ color: "var(--ink-muted)", fontSize: "0.88rem" }}>
            В месяце {MONTH_FULL[selectedMonth - 1]} активных полевых работ нет — период зимнего покоя.
          </p>
        ) : (
          <div className="this-month-tasks">
            {monthlyDigest.map(({ crop, tasks }) => (
              <div
                key={crop.id}
                className="task-digest-card"
                onClick={() => onSelectCrop(crop)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSelectCrop(crop);
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <img
                    src={crop.cover_image}
                    alt={crop.name}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      objectFit: "cover",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{crop.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                      {CATEGORY_LABELS[crop.category]}
                    </div>
                  </div>
                </div>
                <div className="task-tags">
                  {tasks.map((t) => (
                    <span key={t.label} className={`activity-tag ${t.cls}`}>
                      {t.label}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Annual 12-Month Calendar Matrix */}
      <section className="matrix-card">
        <div className="matrix-header">
          <div>
            <h2 style={{ fontSize: "1.35rem" }}>Сводный годовой календарь сада</h2>
            <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
              Все культуры по месяцам с учётом климата региона «{region.short_name}».
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CropCategory | "all")}
              aria-label="Фильтр по категории"
            >
              <option value="all">Все категории</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <div className="category-pills">
              {(
                [
                  ["all", "Все работы"],
                  ["planting", "Посадка"],
                  ["pruning", "Обрезка"],
                  ["treatment", "Обработка"],
                  ["care", "Уход"],
                  ["harvest", "Урожай"],
                ] as [ActivityFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`pill-btn ${activityFilter === key ? "active" : ""}`}
                  onClick={() => setActivityFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            padding: "10px 20px",
            background: "var(--bg-canvas)",
            borderBottom: "1px solid var(--border)",
            fontSize: "0.78rem",
            color: "var(--ink-secondary)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mini-dot dot-plant" style={{ width: 16, height: 6 }} /> Посадка
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mini-dot dot-prune" style={{ width: 16, height: 6 }} /> Обрезка
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mini-dot dot-treat" style={{ width: 16, height: 6 }} /> Обработка
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mini-dot dot-care" style={{ width: 16, height: 6 }} /> Уход и подкормки
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="mini-dot dot-harvest" style={{ width: 16, height: 6 }} /> Урожай / цветение
          </span>
        </div>

        <div className="mobile-scroll-hint">← Свайпайте таблицу влево/вправо →</div>
        <div className="matrix-scroll">
          <table className="calendar-table">
            <thead>
              <tr>
                <th>Культура</th>
                {MONTH_SHORT.map((m, idx) => (
                  <th
                    key={m}
                    style={{
                      color: selectedMonth === idx + 1 ? "var(--forest)" : undefined,
                      background: selectedMonth === idx + 1 ? "var(--forest-soft)" : undefined,
                    }}
                  >
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredCrops.map((crop) => {
                const s = crop.schedule;
                return (
                  <tr key={crop.id} onClick={() => onSelectCrop(crop)}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img
                          src={crop.cover_image}
                          alt={crop.name}
                          style={{ width: 32, height: 32, borderRadius: 7, objectFit: "cover" }}
                        />
                        <div>
                          <div>{crop.name}</div>
                          <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", fontWeight: 500 }}>
                            {CATEGORY_LABELS[crop.category]}
                          </div>
                        </div>
                      </div>
                    </td>
                    {Array.from({ length: 12 }, (_, idx) => {
                      const m = idx + 1;
                      const showPlant =
                        (activityFilter === "all" || activityFilter === "planting") &&
                        s.planting_months.includes(m);
                      const showPrune =
                        (activityFilter === "all" || activityFilter === "pruning") &&
                        s.pruning_months.includes(m);
                      const showTreat =
                        (activityFilter === "all" || activityFilter === "treatment") &&
                        s.treatment_months.includes(m);
                      const showCare =
                        (activityFilter === "all" || activityFilter === "care") &&
                        s.care_months.includes(m);
                      const showHarvest =
                        (activityFilter === "all" || activityFilter === "harvest") &&
                        s.harvest_months.includes(m);

                      return (
                        <td
                          key={m}
                          style={{
                            background: selectedMonth === m ? "rgba(31, 61, 46, 0.04)" : undefined,
                          }}
                        >
                          <div className="cell-bars">
                            {showPlant && <span className="cell-bar dot-plant" title="Посадка" />}
                            {showPrune && <span className="cell-bar dot-prune" title="Обрезка" />}
                            {showTreat && <span className="cell-bar dot-treat" title="Обработка" />}
                            {showCare && <span className="cell-bar dot-care" title="Уход" />}
                            {showHarvest && (
                              <span className="cell-bar dot-harvest" title="Урожай / цветение" />
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Side-by-side Agronomic Summary Table */}
      <section className="matrix-card">
        <div className="matrix-header">
          <div>
            <h2 style={{ fontSize: "1.35rem" }}>Сводная таблица параметров культур</h2>
            <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
              Быстрое сравнение требований к почве, дистанции посадки, зимостойкости и сортов для региона «{region.short_name}».
            </p>
          </div>
        </div>
        <div className="matrix-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Культура</th>
                <th>pH почвы</th>
                <th>Шаг / Яма</th>
                <th>Зимостойкость</th>
                <th>Зимовка ({region.short_name})</th>
                <th>Рекомендуемые сорта</th>
              </tr>
            </thead>
            <tbody>
              {filteredCrops.map((crop) => (
                <tr
                  key={crop.id}
                  onClick={() => onSelectCrop(crop)}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <strong>{crop.name}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                      {crop.sun_requirement}
                    </div>
                  </td>
                  <td>{crop.soil_ph}</td>
                  <td>
                    {crop.spacing_cm} см · {crop.pit_width_cm}×{crop.pit_depth_cm} см
                  </td>
                  <td>до {crop.frost_hardiness_c} °C</td>
                  <td>
                    {crop.schedule.winter_shelter_required ? (
                      <span className="activity-tag tag-prune">
                        <ShieldAlert size={12} /> Укрытие
                      </span>
                    ) : (
                      <span className="activity-tag tag-plant">Без укрытия</span>
                    )}
                  </td>
                  <td style={{ maxWidth: 280, color: "var(--ink-secondary)", fontSize: "0.82rem" }}>
                    {crop.schedule.recommended_cultivars || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Garden-Group Logic & Beginner Orchard Plan (from user's note) */}
      <section className="matrix-card">
        <div className="matrix-header">
          <div>
            <h2 style={{ fontSize: "1.35rem" }}>Логика ухода по садовым группам и план новичка</h2>
            <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
              Почему семечковые, косточковые, ягодные кустарники, малина, клубника и шелковица обслуживаются по-разному.
            </p>
          </div>
        </div>

        <div className="group-guide-grid">
          {GARDEN_GROUPS_GUIDE.map((g) => {
            const groupCrops = g.cropSlugs
              .map((slug) => crops.find((c) => c.slug === slug))
              .filter((c): c is CropWithRegion => Boolean(c));
            return (
              <article key={g.id} className="group-guide-card">
                <h3>
                  <span>{g.icon}</span> {g.name}
                </h3>
                {groupCrops.length > 0 && (
                  <div className="group-crop-chips">
                    {groupCrops.map((crop) => (
                      <button
                        key={crop.id}
                        type="button"
                        className="group-crop-chip"
                        onClick={() => onSelectCrop(crop)}
                      >
                        {crop.name.split(" (")[0]}
                      </button>
                    ))}
                  </div>
                )}
                <div>
                  <strong style={{ color: "var(--ink-muted)", fontSize: "0.73rem", textTransform: "uppercase" }}>
                    Что объединяет
                  </strong>
                  <div>{g.commonTraits}</div>
                </div>
                <div>
                  <strong style={{ color: "var(--forest)", fontSize: "0.73rem", textTransform: "uppercase" }}>
                    Главный подход к обслуживанию
                  </strong>
                  <div>{g.mainApproach}</div>
                </div>
                <div>
                  <strong style={{ color: "var(--ink-muted)", fontSize: "0.73rem", textTransform: "uppercase" }}>
                    Общая логика ухода
                  </strong>
                  <div>{g.groupLogic}</div>
                </div>
                <div>
                  <strong style={{ color: "#8C5D34", fontSize: "0.73rem", textTransform: "uppercase" }}>
                    Что разделять внутри группы
                  </strong>
                  <div>{g.differentiateBy}</div>
                </div>
              </article>
            );
          })}
        </div>

        <div style={{ padding: "12px 20px 0", borderTop: "1px solid var(--border)" }}>
          <h3 style={{ fontSize: "1.05rem", color: "var(--forest)" }}>
            Минимальный безопасный план для новичка
          </h3>
        </div>
        <div className="beginner-rules-grid">
          {BEGINNER_ORCHARD_RULES.map((rule, idx) => (
            <div key={rule.title} className="beginner-rule-card">
              <strong>
                {idx + 1}. {rule.title}
              </strong>
              <div>{rule.detail}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
