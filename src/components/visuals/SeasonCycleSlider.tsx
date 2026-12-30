"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, ShieldAlert, ShieldCheck, Sparkles, Thermometer } from "lucide-react";
import { CropWithRegion, MONTH_FULL, MONTH_SHORT, Region } from "@/lib/types";
import {
  getCropMonthPhoto,
  getRegionMonthTemp,
  hasShelterPhotoForMonth,
  isShelterSeasonMonth,
  MONTH_VISUAL_HINTS,
  SHELTER_MONTH_HINTS,
} from "@/lib/climate";
import { getEffectiveMonth } from "@/lib/regional-season";

interface Props {
  crop: CropWithRegion;
  region: Region;
  initialMonth?: number;
  month?: number;
  onMonthChange?: (m: number) => void;
  initialShelterMode?: "auto" | "on" | "off";
}

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function SeasonCycleSlider({
  crop,
  region,
  initialMonth,
  month: controlledMonth,
  onMonthChange,
  initialShelterMode = "auto",
}: Props) {
  const currentMonth = new Date().getMonth() + 1;
  const [localMonth, setLocalMonth] = useState<number>(initialMonth ?? currentMonth);
  const month = controlledMonth ?? localMonth;
  const setMonth = (next: number | ((prev: number) => number)) => {
    const resolved = typeof next === "function" ? next(month) : next;
    setLocalMonth(resolved);
    onMonthChange?.(resolved);
  };
  const modeToOverride = (mode?: "auto" | "on" | "off") =>
    mode === "on" ? true : mode === "off" ? false : null;
  const [playing, setPlaying] = useState(false);
  const [shelterOverride, setShelterOverride] = useState<boolean | null>(() =>
    modeToOverride(initialShelterMode)
  );

  const vp = crop.visual_profile;
  const sched = crop.schedule;

  // Reset manual shelter override when region or crop changes so it reflects the region default
  useEffect(() => {
    setShelterOverride(modeToOverride(initialShelterMode));
  }, [region.slug, crop.id, initialShelterMode]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      const nextM = (month % 12) + 1;
      setLocalMonth(nextM);
      onMonthChange?.(nextM);
    }, 2000);
    return () => clearInterval(t);
  }, [playing, month, onMonthChange]);

  const effectiveMonth = getEffectiveMonth(month, region.shift_days);
  const activeStage =
    vp.stages.find((s) => effectiveMonth >= s.monthRange[0] && effectiveMonth <= s.monthRange[1]) ||
    vp.stages[0];

  const isWinter = month === 12 || month <= 2;
  const hasShelterToggle = isShelterSeasonMonth(month) && hasShelterPhotoForMonth(crop.slug, month);
  const isSpring = effectiveMonth >= 4 && effectiveMonth <= 5;
  const isAutumn = effectiveMonth >= 9 && effectiveMonth <= 11;

  const isShelteredForMonth = (m: number) => {
    if (!isShelterSeasonMonth(m) || !hasShelterPhotoForMonth(crop.slug, m)) return false;
    if (shelterOverride !== null) return shelterOverride;
    return (m === 12 || m <= 2) && sched.winter_shelter_required;
  };
  const effectiveShelter = isShelteredForMonth(month);

  const monthTemp = getRegionMonthTemp(region, month);

  // Regional activities occurring in this exact month
  const monthTasks: { label: string; cls: string; hint: string }[] = [];
  if (sched.planting_months.includes(month)) {
    monthTasks.push({
      label: "Посадка",
      cls: "tag-plant",
      hint: "Подходящее окно для посадки или высадки рассады",
    });
  }
  if (sched.pruning_months.includes(month)) {
    monthTasks.push({
      label: "Обрезка / формировка",
      cls: "tag-prune",
      hint: "Плановая обрезка, пасынкование или прореживание",
    });
  }
  if (sched.treatment_months.includes(month)) {
    monthTasks.push({
      label: "Обработка",
      cls: "tag-treat",
      hint: "Профилактика от болезней и вредителей",
    });
  }
  if (sched.care_months.includes(month)) {
    monthTasks.push({
      label: "Уход и подкормка",
      cls: "tag-care",
      hint: "Полив, мульчирование, сезонное питание",
    });
  }
  if (sched.harvest_months.includes(month)) {
    monthTasks.push({
      label: "Сбор урожая / цветение",
      cls: "tag-harvest",
      hint: "Активный сбор плодов или пик цветения",
    });
  }

  return (
    <div className="diagram-split">
      <div>
        {/* Same-Spot Photorealistic 12-Month Timelapse Stage */}
        <div className="photo-stage">
          {ALL_MONTHS.map((m) => {
            const mSheltered = isShelteredForMonth(m);
            const src = getCropMonthPhoto(crop.slug, crop.cover_image, m, mSheltered);
            const isActive = month === m;
            const isNeighbor =
              Math.abs(m - month) <= 1 ||
              (month === 12 && m === 1) ||
              (month === 1 && m === 12);

            return (
              <img
                key={`${m}-${src}`}
                src={src}
                alt={`${crop.name} — ${MONTH_FULL[m - 1]}${isShelterSeasonMonth(m) ? (mSheltered ? " (с укрытием)" : " (без укрытия)") : ""}`}
                loading={isNeighbor ? "eager" : "lazy"}
                className="photo-layer ken-burns"
                style={{
                  opacity: isActive ? 1 : 0,
                  zIndex: isActive ? 2 : 1,
                }}
              />
            );
          })}

          {!isWinter && <div className="sun-shimmer" />}

          {/* Atmospheric Real-Time Particle Overlays */}
          <svg viewBox="0 0 600 375" className="photo-overlay-svg" aria-hidden="true">
            {isWinter &&
              [48, 118, 192, 265, 342, 418, 488, 552, 92, 310, 456].map((x, idx) => (
                <circle
                  key={idx}
                  cx={x}
                  cy={-10 + (idx % 4) * 20}
                  r={month === 1 ? (idx % 2 === 0 ? 3.8 : 2.5) : idx % 2 === 0 ? 2.8 : 1.8}
                  fill={month === 2 ? "rgba(255,252,240,0.75)" : "rgba(255,255,255,0.88)"}
                  className="svg-snow"
                  style={{
                    animationDelay: `${idx * 0.38}s`,
                    animationDuration: `${(month === 1 ? 2.8 : 3.6) + (idx % 3) * 0.8}s`,
                  }}
                />
              ))}

            {isSpring &&
              [70, 165, 255, 345, 435, 515].map((x, idx) => (
                <ellipse
                  key={idx}
                  cx={x}
                  cy={-8}
                  rx="6"
                  ry="3.5"
                  fill="rgba(255, 236, 242, 0.9)"
                  className="petal-particle"
                  style={{
                    animationDelay: `${idx * 0.75}s`,
                    animationDuration: `${4.5 + (idx % 3) * 0.9}s`,
                  }}
                />
              ))}

            {isAutumn &&
              [85, 195, 305, 420, 515].map((x, idx) => (
                <ellipse
                  key={idx}
                  cx={x}
                  cy={10}
                  rx="7.5"
                  ry="4"
                  fill="rgba(218, 134, 48, 0.88)"
                  className="petal-particle"
                  style={{
                    animationDelay: `${idx * 0.85}s`,
                    animationDuration: `${4.2 + (idx % 3) * 0.7}s`,
                  }}
                />
              ))}
          </svg>

          <div
            style={{
              position: "absolute",
              inset: "auto 0 0 0",
              height: "36%",
              background: "linear-gradient(180deg, transparent, rgba(16, 26, 20, 0.72))",
              zIndex: 4,
              pointerEvents: "none",
            }}
          />

          {/* Top Glass HUD: Month, Temperature & Winter Shelter Toggle */}
          <div className="photo-hud-top">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span className="photo-hud-pill">
                <Sparkles size={13} />
                {MONTH_FULL[month - 1]}
                {month === currentMonth ? " (сейчас)" : ""} · {activeStage?.name}
              </span>
              <span className="photo-hud-pill">
                <Thermometer size={13} />
                {region.short_name}: {monthTemp.label}
              </span>
            </div>

            {hasShelterToggle && (
              <div className="photo-mode-switch" role="group" aria-label="Режим укрытия">
                <button
                  type="button"
                  className={`photo-mode-btn ${!effectiveShelter ? "active" : ""}`}
                  onClick={() => setShelterOverride(false)}
                >
                  Без укрытия
                </button>
                <button
                  type="button"
                  className={`photo-mode-btn ${effectiveShelter ? "active" : ""}`}
                  onClick={() => setShelterOverride(true)}
                >
                  С укрытием
                </button>
              </div>
            )}
          </div>

          {/* Bottom Caption */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 14,
              right: 14,
              zIndex: 6,
              color: "#faf7f0",
              fontSize: "0.82rem",
              textShadow: "0 1px 4px rgba(0,0,0,0.55)",
            }}
          >
            {hasShelterToggle && effectiveShelter
              ? `${SHELTER_MONTH_HINTS[month]} (${region.short_name}, ${monthTemp.label})`
              : hasShelterToggle
              ? `${MONTH_VISUAL_HINTS[month]} · без укрытия (${region.short_name}, ${monthTemp.label})`
              : `${MONTH_VISUAL_HINTS[month]} — ${activeStage?.description}`}
          </div>
        </div>

        {/* Interactive 12-Month Slider */}
        <div
          style={{
            marginTop: 14,
            background: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <strong style={{ fontSize: "0.9rem" }}>
              Одно место — 12 месяцев: {MONTH_FULL[month - 1]} ({monthTemp.label})
            </strong>
            <div style={{ display: "flex", gap: 6 }}>
              {month !== currentMonth && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setPlaying(false);
                    setMonth(currentMonth);
                  }}
                >
                  Сегодня
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setPlaying((p) => !p)}
                id="season-play-btn"
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? "Пауза" : "Проиграть год"}
              </button>
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            value={month}
            onChange={(e) => {
              setPlaying(false);
              setMonth(Number(e.target.value));
            }}
            className="season-slider"
            aria-label="Выбор месяца сезонного цикла"
            id="season-month-slider"
          />
          <div className="month-axis-grid">
            {MONTH_SHORT.map((m, idx) => {
              const num = idx + 1;
              const isNow = num === currentMonth;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setMonth(num);
                  }}
                  style={{
                    border: "none",
                    background: "none",
                    color: month === num ? "var(--forest)" : "var(--ink-muted)",
                    fontWeight: month === num || isNow ? 800 : 600,
                    textDecoration: isNow ? "underline" : "none",
                  }}
                  title={isNow ? "Текущий месяц" : MONTH_FULL[idx]}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synchronized Regional Tasks for Selected Month */}
      <div className="step-panel">
        <div>
          <h3 style={{ fontSize: "1.15rem", marginBottom: 4 }}>
            {MONTH_FULL[month - 1]} — {activeStage?.name}
          </h3>
          <p style={{ fontSize: "0.87rem", color: "var(--ink-secondary)" }}>
            Типичные температуры для региона «{region.short_name}»:{" "}
            <strong>{monthTemp.label}</strong>. {activeStage?.description}
          </p>
        </div>

        <div
          style={{
            background: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: 16,
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              textTransform: "uppercase",
              color: "var(--ink-muted)",
              marginBottom: 10,
            }}
          >
            Работы в регионе «{region.short_name}»
          </div>
          {monthTasks.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {monthTasks.map((t) => (
                <div key={t.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div>
                    <span className={`activity-tag ${t.cls}`}>{t.label}</span>
                  </div>
                  <span style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
                    {t.hint}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>
              Период покоя. Активных полевых работ в этом месяце нет — контролируйте снежный
              покров, укрытия и защиту штамбов от грызунов.
            </p>
          )}
        </div>

        <div
          className={`regional-alert-box ${sched.winter_shelter_required ? "shelter" : ""}`}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            {sched.winter_shelter_required ? (
              <>
                <ShieldAlert size={16} /> В регионе «{region.short_name}» рекомендуется укрытие
              </>
            ) : (
              <>
                <ShieldCheck size={16} /> В регионе «{region.short_name}» зимует без укрытия
              </>
            )}
          </div>
          <span style={{ fontSize: "0.83rem" }}>
            С ноября по март (Ноя / Дек / Янв / Фев / Мар) прямо на фото доступны отдельные
            помесячные кадры для режимов «Без укрытия» и «С укрытием».
          </span>
        </div>
      </div>
    </div>
  );
}
