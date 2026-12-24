"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Scissors } from "lucide-react";
import { CropWithRegion, MONTH_SHORT } from "@/lib/types";

interface Props {
  crop: CropWithRegion;
  regionName: string;
}

export default function PruningAnimator({ crop, regionName }: Props) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [wipePercent, setWipePercent] = useState(50);
  const [manualWipe, setManualWipe] = useState(false);

  const vp = crop.visual_profile;
  const steps = vp.pruningSteps;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setManualWipe(false);
      setStep((prev) => (prev + 1) % steps.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  // Smooth wipe position driven by current pruning step unless user drags slider manually
  const effectiveWipe = manualWipe
    ? wipePercent
    : step === 0
    ? 0
    : step === 1
    ? 18
    : step === 2
    ? 64
    : 100;

  const pruningMonthsText = crop.schedule.pruning_months
    .map((m) => MONTH_SHORT[m - 1])
    .join(", ");

  const beforeImg = "/images/real/pruning_before.jpg";
  const afterImg =
    vp.habit === "vine" ? "/images/real/vine_shoots.jpg" : "/images/real/pruning_after.jpg";

  return (
    <div className="diagram-split">
      <div>
        {/* Photorealistic Before / After Animated Pruning Stage */}
        <div className="photo-stage">
          {/* Base Photo: Before Pruning */}
          <img
            src={beforeImg}
            alt={`До обрезки: ${crop.name}`}
            className="photo-layer ken-burns"
            style={{ zIndex: 1 }}
          />

          {/* Clipped Overlay Photo: After Pruning (smooth wipe!) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              clipPath: `inset(0 ${100 - effectiveWipe}% 0 0)`,
              transition: manualWipe
                ? "none"
                : "clip-path 850ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <img
              src={afterImg}
              alt={`После обрезки: ${crop.name}`}
              className="photo-layer ken-burns"
            />
          </div>

          {/* Animated Cut-Line & Pruning Angle Guides over the Real Photo */}
          <svg viewBox="0 0 600 375" className="photo-overlay-svg" aria-hidden="true">
            {step === 0 && (
              <g className="svg-pulse">
                <circle
                  cx="235"
                  cy="125"
                  r="42"
                  fill="rgba(196, 69, 54, 0.22)"
                  stroke="#E85A4A"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <circle
                  cx="368"
                  cy="115"
                  r="46"
                  fill="rgba(196, 69, 54, 0.22)"
                  stroke="#E85A4A"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              </g>
            )}

            {step === 1 && (
              <g className="svg-pulse">
                {[
                  [220, 156],
                  [310, 148],
                  [392, 162],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <line
                      x1={cx - 22}
                      y1={cy + 12}
                      x2={cx + 22}
                      y2={cy - 12}
                      stroke="#FF4D3D"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <circle cx={cx} cy={cy} r="6" fill="#FF4D3D" stroke="#FFF" strokeWidth="2" />
                    <rect
                      x={cx + 12}
                      y={cy - 26}
                      width="52"
                      height="20"
                      rx="6"
                      fill="rgba(185, 45, 35, 0.92)"
                    />
                    <text x={cx + 38} y={cy - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFF">
                      45° срез
                    </text>
                  </g>
                ))}
              </g>
            )}

            {step === 3 && (
              <g>
                <circle cx="172" cy="138" r="10" fill="rgba(76, 175, 80, 0.3)" stroke="#A7F3B5" strokeWidth="2" />
                <circle cx="294" cy="184" r="10" fill="rgba(76, 175, 80, 0.3)" stroke="#A7F3B5" strokeWidth="2" />
              </g>
            )}
          </svg>

          {/* Interactive Wipe Divider Line */}
          {effectiveWipe > 2 && effectiveWipe < 98 && (
            <div
              className="wipe-divider"
              style={{
                left: `${effectiveWipe}%`,
                transition: manualWipe ? "none" : "left 850ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div className="wipe-handle">⇆</div>
            </div>
          )}

          {/* Top Glass Badges */}
          <div className="photo-hud-top">
            <span className="photo-hud-pill">
              <Scissors size={13} />
              Шаг {step + 1}/{steps.length}: {steps[step]?.title}
            </span>
            <span className="photo-hud-pill">
              {effectiveWipe >= 55 ? "После обрезки" : "До обрезки"}
            </span>
          </div>
        </div>

        {/* Interactive Before/After Comparison Scrubber */}
        <div
          style={{
            marginTop: 12,
            background: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "10px 14px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--ink-secondary)",
              marginBottom: 6,
            }}
          >
            <span>До обрезки (загущённая крона)</span>
            <span>После обрезки (срезы 45°)</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={effectiveWipe}
            onChange={(e) => {
              setPlaying(false);
              setManualWipe(true);
              setWipePercent(Number(e.target.value));
            }}
            style={{ width: "100%", accentColor: "var(--forest)" }}
            aria-label="Сравнение фото до и после обрезки"
          />
        </div>

        {/* Playback Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 12,
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setManualWipe(false);
                setPlaying((p) => !p);
              }}
              id="pruning-play-btn"
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              {playing ? "Пауза" : "Запустить анимацию"}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setPlaying(false);
                setManualWipe(false);
                setStep(0);
              }}
            >
              <RotateCcw size={14} /> Сначала
            </button>
          </div>
          <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
            <Scissors size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
            Окно ({regionName}):{" "}
            <strong style={{ color: "var(--terracotta)" }}>
              {pruningMonthsText || "по сезону"}
            </strong>
          </span>
        </div>
      </div>

      {/* Step selector & Tips */}
      <div className="step-panel">
        <div>
          <h3 style={{ fontSize: "1.12rem", marginBottom: 4 }}>{vp.pruningStyle}</h3>
          <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
            Реальные фото до и после обрезки с интерактивным сравнением и пошаговыми линиями среза.
          </p>
        </div>

        <div className="step-list">
          {steps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              className={`step-item ${step === idx ? "active" : ""}`}
              onClick={() => {
                setPlaying(false);
                setManualWipe(false);
                setStep(idx);
              }}
            >
              <div className="step-item-head">
                <span className="step-num">{idx + 1}</span>
                <span>{s.title}</span>
              </div>
              {step === idx && <p>{s.description}</p>}
            </button>
          ))}
        </div>

        {steps[step] && (
          <div className="tip-callout">
            <strong>Совет агронома:</strong> {steps[step].tip}
          </div>
        )}
      </div>
    </div>
  );
}
