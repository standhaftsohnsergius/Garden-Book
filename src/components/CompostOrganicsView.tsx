"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  Leaf,
  MapPin,
  Recycle,
  ShieldAlert,
  Snowflake,
  Sprout,
  Wrench,
} from "lucide-react";
import {
  ANIMAL_MANURES,
  buildCompostPitSvg,
  COMPOST_GUIDE,
  FERTILIZER_INCOMPATIBILITIES,
  getCompostRegionalAdvice,
  MANURE_BANS,
  PLANT_DIY_FERTILIZERS,
} from "@/lib/compost-organics";
import { MONTH_FULL, type Region } from "@/lib/types";

interface Props {
  region: Region;
  activeMonth: number;
  onBackToCatalog?: () => void;
}

type CompostSubTab = "compost" | "manures" | "plant" | "compat";

export default function CompostOrganicsView({
  region,
  activeMonth,
  onBackToCatalog,
}: Props) {
  const [subTab, setSubTab] = useState<CompostSubTab>("compost");
  const advice = useMemo(
    () => getCompostRegionalAdvice(region, activeMonth),
    [region, activeMonth]
  );
  const recommendedMode: "bin" | "pit" =
    advice.profile.recommendedMethod === "pit" ? "pit" : "bin";
  const [diagramMode, setDiagramMode] = useState<"bin" | "pit">(recommendedMode);

  useEffect(() => {
    setDiagramMode(recommendedMode);
  }, [recommendedMode]);

  const svgMarkup = useMemo(
    () => buildCompostPitSvg(diagramMode),
    [diagramMode]
  );

  return (
    <section className="compost-shell" id="compost-section">
      {/* Header Banner */}
      <div className="compost-hero">
        <div>
          <span className="compost-eyebrow">
            <Recycle size={14} /> Деревенская органика и питание почвы
          </span>
          <h1 className="compost-title">Компостные ямы, навоз и домашние аналоги удобрений</h1>
          <p className="compost-subtitle">
            Проверенная база по замене магазинных препаратов: как правильно заложить компостный короб или яму,
            как безопасно применять навоз разных животных, бродиловку из травы, «горячую» мульчу газонокосилки,
            древесную золу и какие смеси категорически запрещены.
          </p>
        </div>
        {onBackToCatalog && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackToCatalog}
          >
            ← В каталог культур
          </button>
        )}
      </div>

      {/* Live Regional + Seasonal Advice Banner */}
      <div className="compost-now-card" id="compost-regional-advice">
        <div className="compost-now-head">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <MapPin size={15} color="var(--forest)" />
            <strong>
              Уход за компостом сейчас — {region.short_name} · {MONTH_FULL[activeMonth - 1]} ({advice.seasonLabel})
            </strong>
          </div>
          <button
            type="button"
            className={`compost-rec-pill ${recommendedMode === "pit" ? "is-pit" : "is-bin"}`}
            onClick={() => {
              setSubTab("compost");
              setDiagramMode(recommendedMode);
            }}
          >
            Рекомендация для региона: {advice.profile.recommendedTitle}
          </button>
        </div>
        <div className="compost-now-grid">
          <div>
            <span className="compost-mini-lbl">Что делать в этом сезоне</span>
            <p>{advice.currentSeasonTask}</p>
          </div>
          <div>
            <span className="compost-mini-lbl">Почему именно эта конструкция</span>
            <p>
              {advice.profile.whyThisMethod}{" "}
              <span style={{ color: "var(--ink-secondary)" }}>{advice.profile.placementTip}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="compost-tabs" role="tablist" aria-label="Разделы органики и компоста">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "compost"}
          className={`compost-tab ${subTab === "compost" ? "active" : ""}`}
          onClick={() => setSubTab("compost")}
          id="compost-tab-compost"
        >
          <Recycle size={15} /> Компостные ямы и короба
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "manures"}
          className={`compost-tab ${subTab === "manures" ? "active" : ""}`}
          onClick={() => setSubTab("manures")}
          id="compost-tab-manures"
        >
          <Sprout size={15} /> Навоз и помёт животных ({ANIMAL_MANURES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "plant"}
          className={`compost-tab ${subTab === "plant" ? "active" : ""}`}
          onClick={() => setSubTab("plant")}
          id="compost-tab-plant"
        >
          <Leaf size={15} /> Трава, бродиловка и зола
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "compat"}
          className={`compost-tab ${subTab === "compat" ? "active" : ""}`}
          onClick={() => setSubTab("compat")}
          id="compost-tab-compat"
        >
          <ShieldAlert size={15} /> Таблица совместимости ({FERTILIZER_INCOMPATIBILITIES.length})
        </button>
      </div>

      {/* ==================== TAB 1: COMPOST PITS & BINS ==================== */}
      {subTab === "compost" && (
        <div className="compost-panel">
          {/* Interactive Cross-Section Diagram */}
          <article className="passport-card">
            <div className="passport-card-head" style={{ flexWrap: "wrap", gap: 10 }}>
              <h3>Схема разреза: правильные слои, дренаж и вентиляция</h3>
              <div className="compost-diagram-toggle">
                <button
                  type="button"
                  className={`compost-mode-btn ${diagramMode === "bin" ? "active" : ""}`}
                  onClick={() => setDiagramMode("bin")}
                  id="compost-svg-bin-btn"
                >
                  3-секционный короб
                </button>
                <button
                  type="button"
                  className={`compost-mode-btn ${diagramMode === "pit" ? "active" : ""}`}
                  onClick={() => setDiagramMode("pit")}
                  id="compost-svg-pit-btn"
                >
                  Компостная яма (Юг)
                </button>
              </div>
            </div>
            <div className="mobile-scroll-hint">← Свайпайте схему влево/вправо →</div>
            <div
              className="compost-svg-wrap"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
            <div className="compost-cn-banner">
              <strong>Золотое правило баланса C:N:</strong> {COMPOST_GUIDE.cnRatioNote}
            </div>
          </article>

          {/* Methods Comparison */}
          <div className="compost-grid-3">
            {COMPOST_GUIDE.methods.map((m) => {
              const isRec = advice.profile.recommendedMethod === m.id;
              return (
                <article
                  key={m.id}
                  className={`passport-card compost-method-card ${isRec ? "is-recommended" : ""}`}
                >
                  <div className="compost-method-top">
                    <h4>{m.name}</h4>
                    {isRec && (
                      <span className="compost-badge-rec">Для {region.short_name}</span>
                    )}
                  </div>
                  <div className="compost-meta-line">
                    <strong>Где лучше:</strong> {m.bestRegions}
                  </div>
                  <div className="compost-meta-line">
                    <strong>Габариты:</strong> {m.dimensions}
                  </div>
                  <div className="compost-meta-line is-good">
                    <strong>Плюсы:</strong> {m.pros}
                  </div>
                  <div className="compost-meta-line is-warn">
                    <strong>Минусы:</strong> {m.cons}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Layer Recipe + Placement Rules */}
          <div className="passport-grid-2">
            <article className="passport-card">
              <div className="passport-card-head">
                <h3>Пошаговая закладка слоями</h3>
              </div>
              <div className="compost-layer-list">
                {COMPOST_GUIDE.layerRecipe.map((step) => (
                  <div key={step.layer} className="compost-layer-row">
                    <span className="compost-layer-thick">{step.thickness}</span>
                    <div>
                      <strong>{step.layer}</strong>
                      <div className="compost-layer-role">{step.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="passport-card">
              <div className="passport-card-head">
                <h3>Где разместить компостную яму / короб</h3>
              </div>
              <ul className="compost-bullets">
                {COMPOST_GUIDE.placementRules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
              <div className="compost-hot-cold">
                <div className="compost-hc-box is-hot">
                  <strong>
                    <Flame size={14} /> {COMPOST_GUIDE.hotVsCold.hot.title}
                  </strong>
                  <div className="compost-hc-meta">
                    {COMPOST_GUIDE.hotVsCold.hot.temp} · {COMPOST_GUIDE.hotVsCold.hot.time}
                  </div>
                  <p>{COMPOST_GUIDE.hotVsCold.hot.rules}</p>
                  <p className="compost-hc-note">{COMPOST_GUIDE.hotVsCold.hot.weedSeeds}</p>
                </div>
                <div className="compost-hc-box is-cold">
                  <strong>
                    <Snowflake size={14} /> {COMPOST_GUIDE.hotVsCold.cold.title}
                  </strong>
                  <div className="compost-hc-meta">
                    {COMPOST_GUIDE.hotVsCold.cold.temp} · {COMPOST_GUIDE.hotVsCold.cold.time}
                  </div>
                  <p>{COMPOST_GUIDE.hotVsCold.cold.rules}</p>
                  <p className="compost-hc-note">{COMPOST_GUIDE.hotVsCold.cold.weedSeeds}</p>
                </div>
              </div>
            </article>
          </div>

          {/* 3 Columns: Green / Brown / Forbidden */}
          <div className="compost-grid-3">
            <article className="passport-card compost-col-green">
              <h4>
                <CheckCircle2 size={16} /> «Зелёные» (азот · 1 часть)
              </h4>
              <ul className="compost-bullets">
                {COMPOST_GUIDE.greenMaterials.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="passport-card compost-col-brown">
              <h4>
                <Leaf size={16} /> «Коричневые» (углерод · 2–3 части)
              </h4>
              <ul className="compost-bullets">
                {COMPOST_GUIDE.brownMaterials.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="passport-card compost-col-forbid">
              <h4>
                <AlertOctagon size={16} /> КАТЕГОРИЧЕСКИ НЕЛЬЗЯ
              </h4>
              <ul className="compost-bullets">
                {COMPOST_GUIDE.forbiddenMaterials.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </article>
          </div>

          {/* 4-Season Regional Care */}
          <article className="passport-card">
            <div className="passport-card-head">
              <h3>Сезонный уход за компостом в регионе «{region.short_name}»</h3>
            </div>
            <div className="compost-seasons-grid">
              {(
                [
                  ["winter", "Зима"],
                  ["spring", "Весна"],
                  ["summer", "Лето"],
                  ["autumn", "Осень"],
                ] as const
              ).map(([k, label]) => (
                <div
                  key={k}
                  className={`compost-season-card ${advice.seasonKey === k ? "is-now" : ""}`}
                >
                  <strong>
                    {label} {advice.seasonKey === k && <span className="compost-now-tag">сейчас</span>}
                  </strong>
                  <p>{advice.profile.seasons[k]}</p>
                </div>
              ))}
            </div>
          </article>

          {/* Readiness & Troubleshooting */}
          <div className="passport-grid-2">
            <article className="passport-card">
              <div className="passport-card-head">
                <h3>Признаки готового компоста</h3>
              </div>
              <ul className="compost-bullets is-good-list">
                {COMPOST_GUIDE.readinessSigns.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </article>
            <article className="passport-card">
              <div className="passport-card-head">
                <h3>
                  <Wrench size={16} /> Диагностика проблем компоста
                </h3>
              </div>
              <div className="compost-table-wrap">
                <table className="compost-table">
                  <thead>
                    <tr>
                      <th>Проблема</th>
                      <th>Причина</th>
                      <th>Что сделать</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPOST_GUIDE.troubleshooting.map((row, idx) => (
                      <tr key={idx}>
                        <td><strong>{row.problem}</strong></td>
                        <td>{row.cause}</td>
                        <td>{row.fix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ANIMAL MANURES ==================== */}
      {subTab === "manures" && (
        <div className="compost-panel">
          <div className="compost-danger-banner">
            <AlertOctagon size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{MANURE_BANS.title}</strong>
              <p>{MANURE_BANS.detail}</p>
            </div>
          </div>

          <div className="compost-manure-grid">
            {ANIMAL_MANURES.map((m) => (
              <article key={m.id} className="passport-card compost-manure-card">
                <div className="compost-manure-head">
                  <h3>{m.name}</h3>
                  <span className={`manure-badge tone-${m.badgeTone}`}>{m.badge}</span>
                </div>
                <div className="manure-stats">
                  <span>{m.npkApprox}</span>
                  <span>{m.ph}</span>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Тип нагрева</dt>
                    <dd>{m.thermalType}</dd>
                  </div>
                  <div>
                    <dt>Срок перепревания</dt>
                    <dd>{m.agingPeriod}</dd>
                  </div>
                  <div>
                    <dt>Настой и разведение</dt>
                    <dd>
                      {m.infusionRecipe} <strong>Разведение:</strong> {m.dilution}
                    </dd>
                  </div>
                  <div className="passport-good-row">
                    <dt>Кому лучше подходит</dt>
                    <dd>{m.bestFor}</dd>
                  </div>
                  <div className="passport-warn-row">
                    <dt>Риски и запреты</dt>
                    <dd>{m.avoidAndRisks}</dd>
                  </div>
                  <div>
                    <dt>Деревенский совет</dt>
                    <dd>{m.villageNote}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PLANT DIY FERTILIZERS ==================== */}
      {subTab === "plant" && (
        <div className="compost-panel">
          <div className="compost-plant-grid">
            {PLANT_DIY_FERTILIZERS.map((f) => (
              <article key={f.id} className="passport-card compost-plant-card">
                <div className="passport-card-head" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  <h3>
                    <Droplets size={16} /> {f.name}
                  </h3>
                  <span style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                    {f.subtitle}
                  </span>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Что даёт почве и растениям</dt>
                    <dd>{f.keyElements}</dd>
                  </div>
                  <div>
                    <dt>Как приготовить</dt>
                    <dd>{f.prepRecipe}</dd>
                  </div>
                  <div>
                    <dt>Нормы и сроки применения</dt>
                    <dd>{f.dosageAndTiming}</dd>
                  </div>
                  <div className="passport-good-row">
                    <dt>Лучше всего для культур</dt>
                    <dd>{f.bestFor}</dd>
                  </div>
                  <div className="passport-warn-row">
                    <dt>Строгие меры безопасности</dt>
                    <dd>{f.safetyRules}</dd>
                  </div>
                  <div>
                    <dt>Куда деть остатки</dt>
                    <dd>{f.leftoversTip}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: COMPATIBILITY TABLE ==================== */}
      {subTab === "compat" && (
        <div className="compost-panel">
          <article className="passport-card">
            <div className="passport-card-head">
              <h3>
                <AlertTriangle size={17} color="#b03026" /> Что КАТЕГОРИЧЕСКИ НЕЛЬЗЯ смешивать в одной смеси, бочке или лунке
              </h3>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginBottom: 12 }}>
              Частая ошибка новичков — насыпать золу прямо в навоз, мочевину или суперфосфат «чтобы было богаче».
              Из-за щёлочи азот улетучивается в воздух, а фосфор переходит в нерастворимый осадок. Пользуйтесь правилом <strong>интервала 2–3 недели</strong>.
            </p>
            <div className="mobile-scroll-hint">← Свайпайте таблицу влево/вправо →</div>
            <div className="compost-table-wrap">
              <table className="compost-table is-compat">
                <thead>
                  <tr>
                    <th>Компонент 1</th>
                    <th>+ Компонент 2</th>
                    <th>Что происходит (вред)</th>
                    <th>Безопасная замена / интервал</th>
                  </tr>
                </thead>
                <tbody>
                  {FERTILIZER_INCOMPATIBILITIES.map((row) => (
                    <tr key={row.id} className={`compat-row-${row.severity}`}>
                      <td><strong>{row.itemA}</strong></td>
                      <td><strong>{row.itemB}</strong></td>
                      <td>{row.effect}</td>
                      <td className="compat-safe-cell">{row.safeAlternative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
