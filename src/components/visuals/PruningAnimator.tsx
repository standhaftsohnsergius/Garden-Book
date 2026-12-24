"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Pause, Play, RotateCcw, Scissors } from "lucide-react";
import { buildPruningStageSvg, getPruningDiagram } from "@/lib/pruning-diagrams";
import { getCropMonthContext } from "@/lib/regional-season";
import { CropWithRegion, MONTH_FULL, MONTH_SHORT, Region } from "@/lib/types";

interface Props {
  crop: CropWithRegion;
  region: Region;
  activeMonth: number;
  regionName?: string;
  selectedVariantId?: string;
  onSelectVariant?: (id: string) => void;
}

export default function PruningAnimator({
  crop,
  region,
  activeMonth,
  regionName,
  selectedVariantId,
  onSelectVariant,
}: Props) {
  const effectiveRegionName = regionName || region.short_name;
  const monthCtx = getCropMonthContext(crop, region, activeMonth);
  const verdict = monthCtx.pruningVerdict;
  const variants = crop.passport.trainingAndPruning.trainingVariants || [];
  const [localVariantId, setLocalVariantId] = useState<string>(variants[0]?.id || "");
  const activeVariantId = selectedVariantId ?? localVariantId;
  const activeVariant =
    variants.find((v) => v.id === activeVariantId) || variants[0] || null;

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wipePercent, setWipePercent] = useState(46);
  const [manualWipe, setManualWipe] = useState(true);
  const [showCuts, setShowCuts] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const steps = crop.visual_profile.pruningSteps;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setManualWipe(false);
      setStep((prev) => (prev + 1) % Math.max(1, steps.length));
    }, 2800);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  // Reset wipe when switching variant so user sees the clear side-by-side split
  useEffect(() => {
    setPlaying(false);
    setManualWipe(true);
    setWipePercent(48);
  }, [activeVariant?.id]);

  const effectiveWipe = manualWipe
    ? wipePercent
    : step === 0
    ? 0
    : step === 1
    ? 22
    : step === 2
    ? 64
    : 100;

  const pruningMonthsText = crop.schedule.pruning_months
    .map((m) => MONTH_SHORT[m - 1])
    .join(", ");

  const diagram = getPruningDiagram(activeVariant?.diagramKey || "apple-tiered");
  const beforeSvg = buildPruningStageSvg(diagram, "before", showCuts, `live_${crop.id}`);
  const afterSvg = buildPruningStageSvg(diagram, "after", false, `live_${crop.id}`);

  const updateWipeFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    setPlaying(false);
    setManualWipe(true);
    setWipePercent(pct);
  };

  const selectVariant = (id: string) => {
    setLocalVariantId(id);
    onSelectVariant?.(id);
  };

  return (
    <div>
      {/* Dynamic Regional + Seasonal Pruning Verdict Banner */}
      <div className={`pruning-verdict-banner status-${verdict.status}`} role="status">
        <div className="pruning-verdict-head">
          <span className={`pruning-verdict-chip status-${verdict.status}`}>{verdict.badge}</span>
          <strong>
            {MONTH_FULL[activeMonth - 1]} · {effectiveRegionName} ({monthCtx.tempLabel}) — {verdict.headline}
          </strong>
        </div>
        <p>{verdict.detail}</p>
        <div className="pruning-verdict-meta">
          <strong>Региональные тонкости ({effectiveRegionName}):</strong> {monthCtx.nuance.pruningRegional}
          {pruningMonthsText && (
            <span className="passport-pill">Окно региона: {pruningMonthsText}</span>
          )}
        </div>
      </div>

      {/* Variant Selector Pills */}
      {variants.length > 0 && (
        <div className="pruning-variant-bar">
          <div className="pruning-variant-pills" role="tablist" aria-label="Варианты формировки">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={activeVariant?.id === v.id}
                className={`pruning-variant-pill ${activeVariant?.id === v.id ? "active" : ""}`}
                onClick={() => selectVariant(v.id)}
              >
                {v.name}
              </button>
            ))}
          </div>
          {activeVariant && (
            <div className="pruning-variant-meta">
              <span><strong>Для кого:</strong> {activeVariant.bestFor}</span>
              <span className="passport-pill">{activeVariant.heightOrScale}</span>
            </div>
          )}
        </div>
      )}

      <div className="diagram-split">
        <div>
          {/* Interactive Same-Skeleton Before / After SVG Stage */}
          <div
            ref={stageRef}
            className="pruning-svg-stage"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateWipeFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateWipeFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            aria-label={`Сравнение до и после обрезки: ${diagram.title}`}
          >
            {/* Base layer: BEFORE pruning (overgrown with optional cut lines) */}
            <div
              className="pruning-svg-layer"
              dangerouslySetInnerHTML={{ __html: beforeSvg }}
            />

            {/* Clipped overlay layer: AFTER pruning (EXACT same skeleton!) */}
            <div
              className="pruning-svg-layer"
              style={{
                zIndex: 2,
                clipPath: `inset(0 ${100 - effectiveWipe}% 0 0)`,
                transition: manualWipe
                  ? "none"
                  : "clip-path 820ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              dangerouslySetInnerHTML={{ __html: afterSvg }}
            />

            {/* Interactive Wipe Divider Line */}
            {effectiveWipe > 1 && effectiveWipe < 99 && (
              <div
                className="wipe-divider"
                style={{
                  left: `${effectiveWipe}%`,
                  transition: manualWipe ? "none" : "left 820ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <div className="wipe-handle">⇆</div>
              </div>
            )}

            {/* Top Glass HUD Badges */}
            <div className="photo-hud-top" style={{ pointerEvents: "none" }}>
              <span className="photo-hud-pill" style={{ background: "rgba(31,61,46,0.88)" }}>
                ← После обрезки ({effectiveWipe}%)
              </span>
              <span className="photo-hud-pill" style={{ background: "rgba(176,48,38,0.88)" }}>
                До обрезки →
              </span>
            </div>
          </div>

          {/* Interactive Before/After Comparison Scrubber */}
          <div className="pruning-scrubber-box">
            <div className="pruning-scrubber-labels">
              <span style={{ color: "var(--forest)" }}>
                {activeVariant?.afterLabel || "После обрезки"}
              </span>
              <span style={{ color: "#B03026", textAlign: "right" }}>
                {activeVariant?.beforeLabel || "До обрезки (загущено)"}
              </span>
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
              aria-label="Сравнение схемы до и после обрезки"
            />
            <div className="pruning-legend-row">
              <span><i className="leg-dot red" /> <strong>Убрать:</strong> {diagram.legendRemove}</span>
              <span><i className="leg-dot green" /> <strong>Оставить:</strong> {diagram.legendKeep}</span>
            </div>
          </div>

          {/* Playback & Cut Toggle Controls */}
          <div className="pruning-controls-row">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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
                {playing ? "Пауза" : "Анимация"}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setPlaying(false);
                  setManualWipe(true);
                  setWipePercent(50);
                }}
              >
                <RotateCcw size={14} /> 50 / 50
              </button>
              <button
                type="button"
                className={`btn btn-sm ${showCuts ? "btn-secondary" : "btn-ghost"}`}
                onClick={() => setShowCuts((c) => !c)}
              >
                {showCuts ? <Eye size={14} /> : <EyeOff size={14} />}
                {showCuts ? "Линии срезов" : "Срезы скрыты"}
              </button>
            </div>
            <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
              <Scissors size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
              Окно ({regionName}):{" "}
              <strong style={{ color: "var(--terracotta)" }}>
                {pruningMonthsText || "по ситуации"}
              </strong>
            </span>
          </div>
        </div>

        {/* Right Panel: Selected Variant Instructions + Culture Pruning Steps */}
        <div>
          {activeVariant ? (
            <div className="pruning-side-card">
              <h3 style={{ fontSize: "1.14rem", marginBottom: 4 }}>{activeVariant.name}</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", marginBottom: 10 }}>
                {activeVariant.summary}
              </p>
              <ol className="pruning-steps-ol">
                {activeVariant.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>
              <div className="compare-pair" style={{ marginTop: 10 }}>
                <div className="compare-good">
                  <strong>Плюсы</strong>
                  <span>{activeVariant.pros}</span>
                </div>
                <div className="compare-bad">
                  <strong>Ограничения</strong>
                  <span>{activeVariant.cons}</span>
                </div>
              </div>
            </div>
          ) : (
            <h3 style={{ fontSize: "1.18rem", marginBottom: 6 }}>
              {crop.visual_profile.pruningStyle}
            </h3>
          )}

          <div style={{ marginTop: 12 }}>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                color: "var(--ink-muted)",
                marginBottom: 6,
              }}
            >
              Общие этапы обрезки культуры
            </div>
            {steps.map((st, idx) => (
              <button
                key={idx}
                type="button"
                className={`step-btn ${step === idx ? "active" : ""}`}
                onClick={() => {
                  setPlaying(false);
                  setManualWipe(false);
                  setStep(idx);
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "0.84rem" }}>
                  {idx + 1}. {st.title}
                </div>
                {step === idx && (
                  <div style={{ fontSize: "0.79rem", color: "var(--ink-secondary)", marginTop: 4 }}>
                    {st.description}
                    <div style={{ marginTop: 4, color: "var(--forest)", fontWeight: 600 }}>
                      Совет: {st.tip}
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
