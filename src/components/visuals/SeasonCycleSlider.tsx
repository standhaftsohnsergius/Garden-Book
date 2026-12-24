"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, ShieldAlert, Sparkles } from "lucide-react";
import { CropWithRegion, MONTH_FULL, MONTH_SHORT } from "@/lib/types";

interface Props {
  crop: CropWithRegion;
  regionName: string;
}

export default function SeasonCycleSlider({ crop, regionName }: Props) {
  const [month, setMonth] = useState<number>(5);
  const [playing, setPlaying] = useState(true); // Alive subtle animation on open!

  const vp = crop.visual_profile;
  const sched = crop.schedule;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setMonth((m) => (m % 12) + 1);
    }, 2400);
    return () => clearInterval(t);
  }, [playing]);

  const activeStage =
    vp.stages.find((s) => month >= s.monthRange[0] && month <= s.monthRange[1]) ||
    vp.stages[0];

  const visualState = activeStage?.visualState || "budding";
  const isWinter = month === 12 || month <= 2 || visualState === "dormant";
  const isBudding = visualState === "budding" || month === 3 || month === 4;
  const isBlooming = visualState === "blooming" || month === 5;
  const isHarvest = sched.harvest_months.includes(month) || visualState === "harvest";
  const isAutumn = (visualState === "autumn" || month === 10 || month === 11) && !isHarvest;

  // Map each phase to a REAL photorealistic garden photograph tailored to the crop habit & region
  const winterPhoto = sched.winter_shelter_required
    ? "/images/real/winter_shelter.jpg"
    : "/images/real/winter_orchard.jpg";

  const springBudPhoto =
    vp.habit === "vine"
      ? "/images/real/vine_shoots.jpg"
      : vp.habit === "rosette"
      ? "/images/real/berry_bloom.jpg"
      : "/images/real/pruning_after.jpg";

  const bloomPhoto =
    vp.habit === "vine"
      ? "/images/real/vine_shoots.jpg"
      : vp.habit === "rosette" || vp.habit === "bush"
      ? crop.slug === "rose"
        ? crop.cover_image
        : "/images/real/berry_bloom.jpg"
      : "/images/real/spring_blossom.jpg";

  const summerPhoto =
    vp.habit === "tree" ? "/images/real/summer_fruiting.jpg" : crop.cover_image;

  const harvestPhoto = crop.cover_image;
  const autumnPhoto = "/images/real/autumn_foliage.jpg";

  // Active photo key for seamless multi-layer cross-dissolve (all frames stay mounted & preloaded!)
  type PhotoKey = "winter" | "bud" | "bloom" | "summer" | "harvest" | "autumn";
  const activeKey: PhotoKey = isWinter
    ? "winter"
    : isHarvest
    ? "harvest"
    : isAutumn
    ? "autumn"
    : isBlooming
    ? "bloom"
    : isBudding
    ? "bud"
    : "summer";

  const photoLayers: { key: PhotoKey; src: string; alt: string }[] = [
    { key: "winter", src: winterPhoto, alt: `${crop.name} зимой` },
    { key: "bud", src: springBudPhoto, alt: `${crop.name} ранней весной` },
    { key: "bloom", src: bloomPhoto, alt: `Цветение: ${crop.name}` },
    { key: "summer", src: summerPhoto, alt: `Рост и завязь: ${crop.name}` },
    { key: "harvest", src: harvestPhoto, alt: `Урожай: ${crop.name}` },
    { key: "autumn", src: autumnPhoto, alt: `Осень и листопад: ${crop.name}` },
  ];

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
        {/* Photorealistic Animated Timelapse Stage */}
        <div className="photo-stage">
          {photoLayers.map((layer) => (
            <img
              key={layer.key}
              src={layer.src}
              alt={layer.alt}
              className="photo-layer ken-burns"
              style={{
                opacity: activeKey === layer.key ? 1 : 0,
                zIndex: activeKey === layer.key ? 2 : 1,
              }}
            />
          ))}

          {/* Warm Sunlight Shimmer in Spring/Summer/Harvest */}
          {!isWinter && <div className="sun-shimmer" />}

          {/* Atmospheric Real-Time Particle Overlays (Snow / Blossoms / Autumn Leaves) */}
          <svg viewBox="0 0 600 375" className="photo-overlay-svg" aria-hidden="true">
            {isWinter &&
              [48, 118, 192, 265, 342, 418, 488, 552, 92, 310, 456].map((x, idx) => (
                <circle
                  key={idx}
                  cx={x}
                  cy={-10 + (idx % 4) * 20}
                  r={idx % 2 === 0 ? 3.5 : 2.2}
                  fill="rgba(255,255,255,0.9)"
                  className="svg-snow"
                  style={{
                    animationDelay: `${idx * 0.38}s`,
                    animationDuration: `${3.2 + (idx % 3) * 0.8}s`,
                  }}
                />
              ))}

            {isBlooming &&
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

          {/* Subtle Bottom Vignette for Readability */}
          <div
            style={{
              position: "absolute",
              inset: "auto 0 0 0",
              height: "36%",
              background: "linear-gradient(180deg, transparent, rgba(16, 26, 20, 0.65))",
              zIndex: 4,
              pointerEvents: "none",
            }}
          />

          {/* Top Glass HUD */}
          <div className="photo-hud-top">
            <span className="photo-hud-pill">
              <Sparkles size={13} />
              {MONTH_FULL[month - 1]} · {activeStage?.name}
            </span>
            {isWinter && sched.winter_shelter_required && (
              <span
                className="photo-hud-pill"
                style={{ background: "rgba(185, 82, 52, 0.92)" }}
              >
                <ShieldAlert size={13} /> Укрытие ({regionName})
              </span>
            )}
          </div>

          {/* Bottom live caption */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 14,
              right: 14,
              zIndex: 6,
              color: "#faf7f0",
              fontSize: "0.82rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 10,
            }}
          >
            <span style={{ textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
              {activeStage?.description}
            </span>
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
            }}
          >
            <strong style={{ fontSize: "0.9rem" }}>
              Фото-таймлапс года: {MONTH_FULL[month - 1]}
            </strong>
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
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, 1fr)",
              marginTop: 8,
              textAlign: "center",
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "var(--ink-muted)",
            }}
          >
            {MONTH_SHORT.map((m, idx) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setMonth(idx + 1);
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: month === idx + 1 ? "var(--forest)" : "var(--ink-muted)",
                  fontWeight: month === idx + 1 ? 800 : 600,
                }}
              >
                {m}
              </button>
            ))}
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
            {activeStage?.description}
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
            Работы в регионе «{regionName}»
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
              Период покоя. Активных полевых работ в этом месяце нет — достаточно контроля
              снегового покрова и защиты от грызунов.
            </p>
          )}
        </div>

        {sched.winter_shelter_required && (
          <div className="regional-alert-box shelter">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              <ShieldAlert size={16} /> В этом регионе требуется зимнее укрытие
            </div>
            <span style={{ fontSize: "0.83rem" }}>
              Переключите ползунок на Декабрь–Февраль, чтобы увидеть фото воздушно-сухого
              туннельного укрытия под снегом.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
