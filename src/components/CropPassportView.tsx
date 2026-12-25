"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  Edit3,
  ListChecks,
  Recycle,
  Scissors,
  Search,
  ShieldAlert,
  ShieldCheck,
  Shovel,
  Snowflake,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
} from "lucide-react";
import {
  CROP_STANDARD_SECTIONS,
  evaluateCropCompleteness,
  getSectionTitle,
  PASSPORT_TAB_LABELS,
  type PassportTabKey,
} from "@/lib/crop-standard";
import { buildPruningSplitCardSvg, getPruningDiagram } from "@/lib/pruning-diagrams";
import {
  getCropMonthContext,
  getRegionalMonthlyCalendar,
} from "@/lib/regional-season";
import { CropWithRegion, MONTH_FULL, MONTH_SHORT, Region } from "@/lib/types";

interface Props {
  crop: CropWithRegion;
  region: Region;
  activeMonth: number;
  onEdit: () => void;
  onOpenPruningVariant?: (variantId: string) => void;
  onOpenCompost?: () => void;
}

export default function CropPassportView({
  crop,
  region,
  activeMonth,
  onEdit,
  onOpenPruningVariant,
  onOpenCompost,
}: Props) {
  const [activeTab, setActiveTab] = useState<PassportTabKey>("basics");
  const [showAll, setShowAll] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [diagQuery, setDiagQuery] = useState("");

  const p = crop.passport;
  const s = crop.schedule;
  const curMonth = new Date().getMonth() + 1;

  const monthCtx = useMemo(
    () => getCropMonthContext(crop, region, activeMonth),
    [crop, region, activeMonth]
  );

  const regionalCalendar = useMemo(
    () => getRegionalMonthlyCalendar(crop, region),
    [crop, region]
  );

  const [seasonIdx, setSeasonIdx] = useState(monthCtx.seasonalCareIdx);
  const [ghSeasonIdx, setGhSeasonIdx] = useState(monthCtx.ghSeasonIdx);

  useEffect(() => {
    setSeasonIdx(monthCtx.seasonalCareIdx);
    setGhSeasonIdx(monthCtx.ghSeasonIdx);
  }, [crop.id, region.slug, activeMonth, monthCtx.seasonalCareIdx, monthCtx.ghSeasonIdx]);

  const report = useMemo(
    () => evaluateCropCompleteness(crop.category, p),
    [crop.category, p]
  );

  const sectionTitle = (id: (typeof CROP_STANDARD_SECTIONS)[number]["id"]) => {
    const meta = CROP_STANDARD_SECTIONS.find((m) => m.id === id);
    return meta ? `${meta.number}. ${getSectionTitle(meta, report.group)}` : id;
  };

  const filteredDiagnostics = useMemo(() => {
    const q = diagQuery.trim().toLowerCase();
    if (!q) return p.diagnostics;
    return p.diagnostics.filter((d) =>
      `${d.symptom} ${d.cause} ${d.checkFirst} ${d.action}`.toLowerCase().includes(q)
    );
  }, [p.diagnostics, diagQuery]);

  function renderMonths(months: number[], cls: string) {
    if (!months.length) {
      return <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>по ситуации</span>;
    }
    return months.map((m) => (
      <span key={m} className={`guide-month-badge ${cls}`}>
        {MONTH_SHORT[m - 1]}
      </span>
    ));
  }

  const showSectionTab = (tab: PassportTabKey) => showAll || activeTab === tab;
  const safeSeasonIdx = Math.min(seasonIdx, Math.max(0, p.seasonalCare.length - 1));
  const activeSeason = p.seasonalCare[safeSeasonIdx];

  return (
    <section className="passport-shell" aria-label="Агрономический паспорт культуры">
      {/* Header & Standard Checklist Bar */}
      <div className="passport-head">
        <div>
          <div className="passport-eyebrow">
            <Sprout size={14} /> Стандарт карточки · {report.groupLabel}
          </div>
          <h2 className="passport-title">
            Агрономический паспорт культуры ({region.short_name})
          </h2>
          <p className="passport-sub">
            {region.name} ({region.climate_zone}) · безморозный период ~{region.frost_free_days} дн. ·
            заморозки: {region.avg_last_frost} — {region.avg_first_frost} · зимний мин.{" "}
            {region.winter_min_c} °C · месяц: <strong>{MONTH_FULL[activeMonth - 1]}</strong> (
            {monthCtx.tempLabel}).
          </p>
        </div>

        <div className="passport-head-actions">
          <button
            type="button"
            className={`checklist-badge ${report.percent === 100 ? "ok" : "warn"}`}
            onClick={() => setShowChecklist((v) => !v)}
            id="toggle-checklist-btn"
          >
            <ListChecks size={15} />
            Чеклист: {report.completed}/{report.total} ({report.percent}%)
            {showChecklist ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          <button
            type="button"
            className={`btn btn-sm ${showAll ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? "По вкладкам" : "Все разделы сразу"}
          </button>

          <button type="button" className="btn btn-secondary btn-sm" onClick={onEdit}>
            <Edit3 size={14} /> Редактировать паспорт
          </button>
        </div>
      </div>

      {/* Expandable Standard Checklist Drawer */}
      {showChecklist && (
        <div className="checklist-drawer" id="passport-checklist-drawer">
          <div className="checklist-drawer-head">
            <strong>Чеклист полноты карточки ({report.groupLabel})</strong>
            <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
              Кликните на пункт, чтобы перейти к его разделу
            </span>
          </div>
          <div className="checklist-grid">
            {report.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`checklist-item ${item.filled ? "done" : item.required ? "missing" : "opt"}`}
                onClick={() => {
                  setShowAll(false);
                  setActiveTab(item.tab);
                  setShowChecklist(false);
                }}
              >
                <span className="checklist-mark">
                  {item.filled ? "✓" : item.required ? "!" : "○"}
                </span>
                <span className="checklist-text">
                  <strong>
                    {item.number}. {item.title}
                  </strong>
                  <small>{item.detail}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 5 Section Tabs */}
      {!showAll && (
        <div className="passport-tabs" role="tablist" aria-label="Разделы паспорта">
          {(Object.entries(PASSPORT_TAB_LABELS) as [PassportTabKey, string][]).map(
            ([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                className={`passport-tab ${activeTab === key ? "active" : ""}`}
                onClick={() => setActiveTab(key)}
                id={`passport-tab-${key}`}
              >
                {label}
              </button>
            )
          )}
        </div>
      )}

      <div className="passport-body">
        {/* ==================== TAB 1: BASICS (1-4) ==================== */}
        {showSectionTab("basics") && (
          <div className="passport-tab-panel">
            <div className="passport-grid-2">
              {/* 1. Profile */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Compass size={16} /> {sectionTitle("profile")}
                  </h3>
                  <span className="passport-pill">Сложность: {crop.difficulty}</span>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Жизненный цикл</dt>
                    <dd>{p.profile.lifecycle}</dd>
                  </div>
                  <div className="passport-highlight">
                    <dt>Особенности в «{region.short_name}»</dt>
                    <dd>{monthCtx.nuance.fitSummary}</dd>
                  </div>
                  <div>
                    <dt>Когда ждать урожай / цветение</dt>
                    <dd>{p.profile.bearingAge}</dd>
                  </div>
                  <div>
                    <dt>Назначение</dt>
                    <dd>{p.profile.purpose}</dd>
                  </div>
                  <div>
                    <dt>Режимы выращивания</dt>
                    <dd>{p.profile.cultivationModes}</dd>
                  </div>
                </dl>
              </article>

              {/* 2. Varieties */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Sparkles size={16} /> {sectionTitle("varieties")}
                  </h3>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Группы и типы</dt>
                    <dd>{p.varieties.typesAndGroups}</dd>
                  </div>
                  <div>
                    <dt>Лучший выбор новичку</dt>
                    <dd>{p.varieties.forBeginner}</dd>
                  </div>
                  {s.recommended_cultivars && (
                    <div className="passport-highlight">
                      <dt>Рекомендуемые сорта ({region.short_name})</dt>
                      <dd>{s.recommended_cultivars}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Подвой / способ</dt>
                    <dd>{p.varieties.rootstockOrMethod}</dd>
                  </div>
                  <div>
                    <dt>На что смотреть при выборе</dt>
                    <dd>{p.varieties.selectionCriteria}</dd>
                  </div>
                  <div className="passport-warn-row">
                    <dt>Ошибки выбора</dt>
                    <dd>{p.varieties.selectionMistakes}</dd>
                  </div>
                </dl>
              </article>

              {/* 3. Site & Companions */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Sun size={16} /> {sectionTitle("siteAndConditions")}
                  </h3>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Свет, температура и ветер</dt>
                    <dd>{p.siteAndConditions.microclimateAndTemp}</dd>
                  </div>
                  <div>
                    <dt>Почва, pH и дренаж</dt>
                    <dd>{p.siteAndConditions.soilAndDrainage}</dd>
                  </div>
                  <div>
                    <dt>Грунтовые воды и рельеф</dt>
                    <dd>{p.siteAndConditions.groundwaterAndRelief}</dd>
                  </div>
                  <div>
                    <dt>Опылители / опора</dt>
                    <dd>{p.siteAndConditions.pollinatorsOrSupport}</dd>
                  </div>
                  <div>
                    <dt>Предшественники</dt>
                    <dd>{p.siteAndConditions.predecessors}</dd>
                  </div>
                  <div className="compare-pair">
                    <div className="compare-good">
                      <strong>Хорошие соседи</strong>
                      <span>{p.siteAndConditions.companionsGood}</span>
                    </div>
                    <div className="compare-bad">
                      <strong>Плохие соседи</strong>
                      <span>{p.siteAndConditions.companionsBad}</span>
                    </div>
                  </div>
                </dl>
              </article>

              {/* 4. Planting Details */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Shovel size={16} /> {sectionTitle("plantingDetails")}
                  </h3>
                  <div className="guide-months">{renderMonths(s.planting_months, "tag-plant")}</div>
                </div>
                <div className="passport-regional-guide">
                  <strong>Региональная памятка ({region.short_name}):</strong> {s.planting_guide}
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Лучшие сроки</dt>
                    <dd>{p.plantingDetails.bestTiming}</dd>
                  </div>
                  <div>
                    <dt>Подготовка семян / саженца</dt>
                    <dd>{p.plantingDetails.seedlingOrSeedPrep}</dd>
                  </div>
                  <div>
                    <dt>Подготовка места / ямы / грядки</dt>
                    <dd>{p.plantingDetails.sitePrep}</dd>
                  </div>
                  <div>
                    <dt>Схема и глубина (шейка / прививка)</dt>
                    <dd>{p.plantingDetails.spacingAndDepth}</dd>
                  </div>
                  <div>
                    <dt>Сразу после посадки</dt>
                    <dd>{p.plantingDetails.afterPlanting}</dd>
                  </div>
                  <div className="passport-good-row">
                    <dt>Признаки хорошего старта</dt>
                    <dd>{p.plantingDetails.goodStartSigns}</dd>
                  </div>
                </dl>
              </article>
            </div>

            {/* 18. Open Ground / Tunnel vs Greenhouse & Seasonal Greenhouse Care (Vegetables) */}
            {p.cultivationEnvironments && (() => {
              const ce = p.cultivationEnvironments;
              const safeGhIdx = Math.min(
                ghSeasonIdx,
                Math.max(0, ce.greenhouseSeasonalCare.length - 1)
              );
              const activeGh = ce.greenhouseSeasonalCare[safeGhIdx];
              const renderModeRows = (m: typeof ce.greenhouse) => (
                <dl className="passport-dl">
                  <div><dt>Сроки посева и высадки</dt><dd>{m.timing}</dd></div>
                  <div><dt>Подходящие сорта / гибриды</dt><dd>{m.varieties}</dd></div>
                  <div><dt>Микроклимат и укрытие / проветривание</dt><dd>{m.microclimate}</dd></div>
                  <div><dt>Полив и подкормки</dt><dd>{m.wateringAndFeeding}</dd></div>
                  <div><dt>Формировка</dt><dd>{m.training}</dd></div>
                  <div className="passport-warn-row"><dt>Главные риски</dt><dd>{m.risks}</dd></div>
                </dl>
              );
              return (
                <article className="passport-card" style={{ marginTop: 16 }}>
                  <div className="passport-card-head">
                    <h3>
                      <Sun size={16} /> {sectionTitle("cultivationEnvironments")}
                    </h3>
                    <span className="passport-pill">ОГ / парник + Теплица · {region.short_name}</span>
                  </div>

                  {monthCtx.nuance.greenhouseRegional && (
                    <div className="env-regional-strip">
                      <div>
                        <strong>🌤 ОГ в «{region.short_name}»</strong>
                        <span>{monthCtx.nuance.greenhouseRegional.ogTiming}</span>
                      </div>
                      <div>
                        <strong>🏡 Теплица в «{region.short_name}»</strong>
                        <span>{monthCtx.nuance.greenhouseRegional.ghTiming}</span>
                      </div>
                      <div>
                        <strong>⚡ Приоритет региона</strong>
                        <span>{monthCtx.nuance.greenhouseRegional.ghPriority}</span>
                      </div>
                    </div>
                  )}

                  <div className="env-compare-grid">
                    <div className="env-col og">
                      <h4>🌤 Открытый грунт и парник (дуги)</h4>
                      {renderModeRows(ce.openGroundAndTunnel)}
                    </div>
                    <div className="env-col gh">
                      <h4>🏡 Теплица (поликарбонат / стекло)</h4>
                      {renderModeRows(ce.greenhouse)}
                    </div>
                  </div>

                  <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                      <strong style={{ fontSize: "0.96rem" }}>
                        Сезонный уход за теплицей (мойка, обработка, грунт, конструкция)
                      </strong>
                      <span style={{ fontSize: "0.78rem", color: "#B03026", fontWeight: 700 }}>
                        ⚠ Серную шашку нельзя в оцинкованной теплице с поликарбонатом!
                      </span>
                    </div>

                    {!showAll ? (
                      <>
                        <div className="season-pills" role="tablist">
                          {ce.greenhouseSeasonalCare.map((b, idx) => (
                            <button
                              key={b.season}
                              type="button"
                              role="tab"
                              aria-selected={safeGhIdx === idx}
                              className={`season-pill-btn ${safeGhIdx === idx ? "active" : ""}`}
                              onClick={() => setGhSeasonIdx(idx)}
                            >
                              {b.season}
                              {idx === monthCtx.ghSeasonIdx && (
                                <span className="season-now-dot">• {MONTH_SHORT[activeMonth - 1]}</span>
                              )}
                            </button>
                          ))}
                        </div>
                        {activeGh && (
                          <div className="gh-season-grid">
                            <div className="gh-season-box"><strong>Мойка покрытия</strong>{activeGh.washing}</div>
                            <div className="gh-season-box warn"><strong>Обработка и дезинфекция</strong>{activeGh.disinfection}</div>
                            <div className="gh-season-box"><strong>Почва, ботва и сидераты</strong>{activeGh.soilWork}</div>
                            <div className="gh-season-box"><strong>Конструкция и микроклимат</strong>{activeGh.structureCheck}</div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {ce.greenhouseSeasonalCare.map((b) => (
                          <div key={b.season} style={{ background: "var(--bg-canvas)", border: "1px solid var(--border)", borderRadius: 12, padding: 12 }}>
                            <strong style={{ fontSize: "0.9rem" }}>{b.season}</strong>
                            <div className="gh-season-grid">
                              <div className="gh-season-box"><strong>Мойка покрытия</strong>{b.washing}</div>
                              <div className="gh-season-box warn"><strong>Обработка и дезинфекция</strong>{b.disinfection}</div>
                              <div className="gh-season-box"><strong>Почва, ботва и сидераты</strong>{b.soilWork}</div>
                              <div className="gh-season-box"><strong>Конструкция и микроклимат</strong>{b.structureCheck}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })()}
          </div>
        )}

        {/* ==================== TAB 2: SEASONS, WATERING, FEEDING (5-7) ==================== */}
        {showSectionTab("seasons") && (
          <div className="passport-tab-panel">
            {/* 5. Seasonal / Phase Care */}
            <article className="passport-card" style={{ marginBottom: 16 }}>
              <div className="passport-card-head">
                <h3>
                  <CalendarRange size={16} /> {sectionTitle("seasonalCare")}
                </h3>
                <div className="guide-months">{renderMonths(s.care_months, "tag-care")}</div>
              </div>
              <div className="passport-regional-guide" style={{ marginBottom: 12 }}>
                <strong>Базовый уход ({region.short_name}):</strong> {s.care_guide}
              </div>

              {!showAll ? (
                <>
                  <div className="season-pills" role="tablist">
                    {p.seasonalCare.map((b, idx) => (
                      <button
                        key={b.period}
                        type="button"
                        className={`season-pill-btn ${safeSeasonIdx === idx ? "active" : ""}`}
                        onClick={() => setSeasonIdx(idx)}
                      >
                        {b.period}
                        {idx === monthCtx.seasonalCareIdx && (
                          <span className="season-now-dot">• {MONTH_SHORT[activeMonth - 1]}</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {activeSeason && (
                    <div className="season-detail-grid">
                      <div className="season-box good">
                        <strong>✓ Обязательно делать</strong>
                        <p>{activeSeason.mustDo}</p>
                      </div>
                      <div className="season-box opt">
                        <strong>○ По ситуации</strong>
                        <p>{activeSeason.optionalDo}</p>
                      </div>
                      <div className="season-box bad">
                        <strong>✕ Нельзя делать</strong>
                        <p>{activeSeason.mustNotDo}</p>
                      </div>
                      <div className="season-box risk">
                        <strong>⚠ Типичные риски</strong>
                        <p>{activeSeason.risks}</p>
                      </div>
                      {(activeSeason.inspectYoung || activeSeason.inspectMature || activeSeason.inspect) && (
                        <div className="season-box inspect full">
                          <strong>🔍 На что смотреть при осмотре</strong>
                          {activeSeason.inspect && <p>{activeSeason.inspect}</p>}
                          {activeSeason.inspectYoung && (
                            <p>
                              <em>Молодое растение:</em> {activeSeason.inspectYoung}
                            </p>
                          )}
                          {activeSeason.inspectMature && (
                            <p>
                              <em>Взрослое растение:</em> {activeSeason.inspectMature}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="season-all-list">
                  {p.seasonalCare.map((b) => (
                    <div key={b.period} className="season-all-item">
                      <h4>{b.period}</h4>
                      <div className="season-detail-grid">
                        <div className="season-box good">
                          <strong>✓ Обязательно</strong>
                          <p>{b.mustDo}</p>
                        </div>
                        <div className="season-box bad">
                          <strong>✕ Нельзя</strong>
                          <p>{b.mustNotDo}</p>
                        </div>
                        <div className="season-box opt">
                          <strong>○ По ситуации</strong>
                          <p>{b.optionalDo}</p>
                        </div>
                        <div className="season-box risk">
                          <strong>⚠ Риски</strong>
                          <p>{b.risks}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <div className="passport-grid-2">
              {/* 6. Watering */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Droplets size={16} /> {sectionTitle("watering")}
                  </h3>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>После посадки / посева</dt>
                    <dd>{p.watering.afterPlanting}</dd>
                  </div>
                  <div>
                    <dt>Рост, цветение и налив</dt>
                    <dd>{p.watering.growthAndFruiting}</dd>
                  </div>
                  <div>
                    <dt>В жару и в холодную погоду</dt>
                    <dd>{p.watering.heatAndCold}</dd>
                  </div>
                  <div>
                    <dt>Сокращение полива / осень</dt>
                    <dd>{p.watering.reductionOrAutumn}</dd>
                  </div>
                  <div className="compare-pair">
                    <div className="compare-bad">
                      <strong>Признаки перелива</strong>
                      <span>{p.watering.overwateringSigns}</span>
                    </div>
                    <div className="compare-warn">
                      <strong>Признаки нехватки влаги</strong>
                      <span>{p.watering.underwateringSigns}</span>
                    </div>
                  </div>
                </dl>
              </article>

              {/* 7. Feeding */}
              <article className="passport-card" style={{ gridColumn: "1 / -1" }}>
                <div className="passport-card-head" style={{ flexWrap: "wrap", gap: 8 }}>
                  <h3>
                    <Sprout size={16} /> {sectionTitle("feeding")}
                  </h3>
                  {onOpenCompost && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={onOpenCompost}
                      id="passport-open-compost-btn"
                    >
                      <Recycle size={14} /> Открыть справочник «Компостные ямы и органика» →
                    </button>
                  )}
                </div>

                <div className="feeding-compare-grid">
                  <div className="feeding-col is-mineral">
                    <strong>Готовые препараты и дозировки</strong>
                    <p>{p.feeding.mineralPreparations}</p>
                  </div>
                  <div className="feeding-col is-organic">
                    <strong>Деревенские аналоги (навоз, трава, бродиловка, зола, компост)</strong>
                    <p>{p.feeding.organicAnalogs}</p>
                  </div>
                </div>

                <div className="feeding-compat-warn">
                  <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Несовместимость и запреты:</strong> {p.feeding.compatibilityWarnings}
                  </div>
                </div>

                <dl className="passport-dl" style={{ marginTop: 12 }}>
                  <div>
                    <dt>Старт / первый год</dt>
                    <dd>{p.feeding.youngOrStart}</dd>
                  </div>
                  <div>
                    <dt>Взрослое / плодоношение</dt>
                    <dd>{p.feeding.fruitingOrMature}</dd>
                  </div>
                  <div className="passport-warn-row">
                    <dt>Правило азота (когда полезен / вреден)</dt>
                    <dd>{p.feeding.nitrogenRule}</dd>
                  </div>
                  <div>
                    <dt>Роль P, K, Ca, Mg и микро</dt>
                    <dd>{p.feeding.keyElements}</dd>
                  </div>
                  <div className="passport-good-row">
                    <dt>Безопасная схема для новичка</dt>
                    <dd>{p.feeding.safeBeginnerPlan}</dd>
                  </div>
                  <div>
                    <dt>Дефициты и перекорм</dt>
                    <dd>{p.feeding.deficiencyAndExcess}</dd>
                  </div>
                </dl>
              </article>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: PRUNING, PROTECTION, HARVEST, WINTER (8-13) ==================== */}
        {showSectionTab("care") && (
          <div className="passport-tab-panel">
            <div className="passport-grid-2">
              {/* 8. Training & Pruning (Full-width with visual Before/After variant cards) */}
              <article className="passport-card" style={{ gridColumn: "1 / -1" }}>
                <div className="passport-card-head">
                  <h3>
                    <Scissors size={16} /> {sectionTitle("trainingAndPruning")}
                  </h3>
                  <div className="guide-months">{renderMonths(s.pruning_months, "tag-prune")}</div>
                </div>
                <div className="passport-regional-guide">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                    <strong>Региональная обрезка ({region.short_name}):</strong>
                    <span className={`pruning-verdict-chip status-${monthCtx.pruningVerdict.status}`}>
                      {monthCtx.pruningVerdict.badge} ({MONTH_SHORT[activeMonth - 1]})
                    </span>
                  </div>
                  <div>{monthCtx.nuance.pruningRegional}</div>
                  {s.pruning_guide && (
                    <div style={{ fontSize: "0.82rem", opacity: 0.9, marginTop: 4 }}>{s.pruning_guide}</div>
                  )}
                </div>

                <div className="compare-pair" style={{ marginTop: 10, marginBottom: 12 }}>
                  <div className="passport-highlight" style={{ margin: 0 }}>
                    <strong style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase", color: "var(--forest)", marginBottom: 4 }}>
                      Общие принципы обрезки
                    </strong>
                    <span style={{ fontSize: "0.86rem" }}>{p.trainingAndPruning.generalPrinciples}</span>
                  </div>
                  <div className="passport-warn-row" style={{ margin: 0, borderRadius: 10, padding: "10px 12px" }}>
                    <strong style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: 4 }}>
                      Тонкости сортов и групп
                    </strong>
                    <span style={{ fontSize: "0.86rem" }}>{p.trainingAndPruning.varietyNuances}</span>
                  </div>
                </div>

                <dl className="passport-dl">
                  <div>
                    <dt>Форма / опора</dt>
                    <dd>{p.trainingAndPruning.formOrMethod}</dd>
                  </div>
                  <div>
                    <dt>По годам / ежегодно</dt>
                    <dd>{p.trainingAndPruning.youngAndYearly}</dd>
                  </div>
                  <div>
                    <dt>На чём плодоносит</dt>
                    <dd>{p.trainingAndPruning.fruitingWoodOrRules}</dd>
                  </div>
                  <div className="compare-pair">
                    <div className="compare-good">
                      <strong>Удалять обязательно</strong>
                      <span>{p.trainingAndPruning.mustRemove}</span>
                    </div>
                    <div className="compare-bad">
                      <strong>Нельзя удалять без понимания</strong>
                      <span>{p.trainingAndPruning.mustNotRemove}</span>
                    </div>
                  </div>
                  <div>
                    <dt>Сроки и безопасность</dt>
                    <dd>{p.trainingAndPruning.timingAndSafety}</dd>
                  </div>
                </dl>

                {/* Visual Split Cards for Every Training Variant */}
                {p.trainingAndPruning.trainingVariants?.length > 0 && (
                  <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                      <strong style={{ fontSize: "0.96rem" }}>
                        Наглядные варианты формировки ({p.trainingAndPruning.trainingVariants.length})
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                        Нажмите кнопку на карточке, чтобы двигать ползунок «До / После» на этом же растении
                      </span>
                    </div>
                    <div className="training-variants-grid">
                      {p.trainingAndPruning.trainingVariants.map((v, idx) => {
                        const diag = getPruningDiagram(v.diagramKey);
                        const splitSvg = buildPruningSplitCardSvg(diag, `p${crop.id}_${idx}`);
                        return (
                          <div key={v.id} className="training-variant-card">
                            <div
                              className="training-card-preview"
                              dangerouslySetInnerHTML={{ __html: splitSvg }}
                            />
                            <div className="training-card-body">
                              <div className="training-card-head">
                                <strong style={{ fontSize: "0.98rem" }}>{v.name}</strong>
                                <span className="passport-pill">{v.heightOrScale}</span>
                              </div>
                              <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                                <strong>Кому подходит:</strong> {v.bestFor}
                              </div>
                              <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)", margin: 0 }}>
                                {v.summary}
                              </p>
                              <ol className="pruning-steps-ol" style={{ fontSize: "0.8rem" }}>
                                {v.steps.map((st, sIdx) => (
                                  <li key={sIdx}>{st}</li>
                                ))}
                              </ol>
                              <div className="compare-pair" style={{ fontSize: "0.78rem" }}>
                                <div className="compare-good">
                                  <strong>Плюсы</strong>
                                  <span>{v.pros}</span>
                                </div>
                                <div className="compare-bad">
                                  <strong>Ограничения</strong>
                                  <span>{v.cons}</span>
                                </div>
                              </div>
                              {onOpenPruningVariant && (
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  style={{ marginTop: "auto", width: "100%" }}
                                  onClick={() => onOpenPruningVariant(v.id)}
                                >
                                  ⇆ Двигать ползунок До / После ↑
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>

              {/* 9. Pollination (if present) */}
              {p.pollinationAndFruiting && (
                <article className="passport-card">
                  <div className="passport-card-head">
                    <h3>
                      <Sparkles size={16} /> {sectionTitle("pollinationAndFruiting")}
                    </h3>
                  </div>
                  <dl className="passport-dl">
                    <div>
                      <dt>Опылители</dt>
                      <dd>{p.pollinationAndFruiting.pollinators}</dd>
                    </div>
                    <div>
                      <dt>Проблемы опыления</dt>
                      <dd>{p.pollinationAndFruiting.pollinationIssues}</dd>
                    </div>
                    <div>
                      <dt>Нормировка и периодичность</dt>
                      <dd>{p.pollinationAndFruiting.thinningAndPeriodicity}</dd>
                    </div>
                    <div>
                      <dt>Факторы размера и вкуса</dt>
                      <dd>{p.pollinationAndFruiting.qualityFactors}</dd>
                    </div>
                  </dl>
                </article>
              )}

              {/* 10. Pests & Diseases */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <ShieldCheck size={16} /> {sectionTitle("pestsAndDiseases")}
                  </h3>
                  <div className="guide-months">{renderMonths(s.treatment_months, "tag-treat")}</div>
                </div>
                <div className="passport-regional-guide">
                  <strong>Схема обработок ({region.short_name}):</strong> {s.treatment_guide}
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Главные болезни</dt>
                    <dd>{p.pestsAndDiseases.mainDiseases}</dd>
                  </div>
                  <div>
                    <dt>Главные вредители</dt>
                    <dd>{p.pestsAndDiseases.mainPests}</dd>
                  </div>
                  <div className="passport-warn-row">
                    <dt>Главные риски в «{region.short_name}»</dt>
                    <dd>{monthCtx.nuance.hotspotsRegional}</dd>
                  </div>
                  <div>
                    <dt>Ранние симптомы</dt>
                    <dd>{p.pestsAndDiseases.earlySymptoms}</dd>
                  </div>
                  <div>
                    <dt>Профилактика</dt>
                    <dd>{p.pestsAndDiseases.prevention}</dd>
                  </div>
                  <div>
                    <dt>При первых признаках</dt>
                    <dd>{p.pestsAndDiseases.firstActions}</dd>
                  </div>
                  <div className="passport-highlight">
                    <dt>Как отличить болезнь от стресса / дефицита</dt>
                    <dd>{p.pestsAndDiseases.stressDifferential}</dd>
                  </div>
                </dl>
              </article>

              {/* 11. Harvest & Storage */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <CheckCircle2 size={16} /> {sectionTitle("harvestAndStorage")}
                  </h3>
                  <div className="guide-months">{renderMonths(s.harvest_months, "tag-harvest")}</div>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Окно сбора / цветения</dt>
                    <dd>{p.harvestAndStorage.firstAndWindow}</dd>
                  </div>
                  <div>
                    <dt>Признаки зрелости</dt>
                    <dd>{p.harvestAndStorage.ripenessSigns}</dd>
                  </div>
                  <div>
                    <dt>Правила сбора</dt>
                    <dd>{p.harvestAndStorage.pickingRules}</dd>
                  </div>
                  <div className="passport-good-row">
                    <dt>Нормальный результат для новичка</dt>
                    <dd>{p.harvestAndStorage.beginnerYieldNorm}</dd>
                  </div>
                  <div>
                    <dt>Хранение и переработка</dt>
                    <dd>{p.harvestAndStorage.storageAndProcessing}</dd>
                  </div>
                </dl>
              </article>

              {/* 12. Post-Harvest */}
              <article className="passport-card">
                <div className="passport-card-head">
                  <h3>
                    <Sprout size={16} /> {sectionTitle("postHarvest")}
                  </h3>
                </div>
                <dl className="passport-dl">
                  <div>
                    <dt>Санитария и остатки</dt>
                    <dd>{p.postHarvest.cleanupAndSanitation}</dd>
                  </div>
                  <div>
                    <dt>Почва, питание и сидераты</dt>
                    <dd>{p.postHarvest.soilOrNutrition}</dd>
                  </div>
                  <div>
                    <dt>Подготовка к следующему сезону</dt>
                    <dd>{p.postHarvest.nextSeasonPrep}</dd>
                  </div>
                </dl>
              </article>

              {/* 13. Wintering (if present) */}
              {p.wintering && (
                <article className="passport-card">
                  <div className="passport-card-head">
                    <h3>
                      <Snowflake size={16} /> {sectionTitle("wintering")}
                    </h3>
                    {s.winter_shelter_required && (
                      <span className="activity-tag tag-prune">
                        <ShieldAlert size={12} /> Укрытие ({region.short_name})
                      </span>
                    )}
                  </div>
                  <dl className="passport-dl">
                    <div className={s.winter_shelter_required ? "passport-warn-row" : "passport-good-row"}>
                      <dt>Режим зимовки в «{region.short_name}» (мин. {region.winter_min_c} °C)</dt>
                      <dd>{monthCtx.nuance.winteringRegional}</dd>
                    </div>
                    <div>
                      <dt>Базовое правило по укрытию</dt>
                      <dd>{p.wintering.shelterNeeded}</dd>
                    </div>
                    <div>
                      <dt>Главные угрозы</dt>
                      <dd>{p.wintering.threatList}</dd>
                    </div>
                    <div>
                      <dt>Как и когда укрывать</dt>
                      <dd>{p.wintering.prepAndCover}</dd>
                    </div>
                    <div>
                      <dt>Как и когда снимать весной</dt>
                      <dd>{p.wintering.springUncover}</dd>
                    </div>
                  </dl>
                </article>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: MISTAKES & DIAGNOSTICS (14-15) ==================== */}
        {showSectionTab("diagnosis") && (
          <div className="passport-tab-panel">
            {/* 14. Beginner Mistakes */}
            <article className="passport-card" style={{ marginBottom: 16 }}>
              <div className="passport-card-head">
                <h3>
                  <AlertTriangle size={16} /> {sectionTitle("beginnerMistakes")}
                </h3>
                <span className="passport-pill">{p.beginnerMistakes.length} шт.</span>
              </div>
              <div className="mistakes-grid">
                {p.beginnerMistakes.map((m, idx) => (
                  <div key={idx} className="mistake-card">
                    <div className="mistake-num">{idx + 1}</div>
                    <div>
                      <div className="mistake-title">{m.mistake}</div>
                      <div className="mistake-conseq">
                        <strong>Последствие:</strong> {m.consequence}
                      </div>
                      <div className="mistake-fix">
                        <strong>Как правильно:</strong> {m.fix}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* 15. Diagnostics Table */}
            <article className="passport-card">
              <div className="passport-card-head">
                <h3>
                  <Stethoscope size={16} /> {sectionTitle("diagnostics")}
                </h3>
                <div className="diag-search">
                  <Search size={14} />
                  <input
                    type="search"
                    placeholder="Найти симптом или причину..."
                    value={diagQuery}
                    onChange={(e) => setDiagQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="mobile-scroll-hint">← Свайпайте таблицу влево/вправо →</div>
              <div className="table-scroll">
                <table className="diag-table">
                  <thead>
                    <tr>
                      <th>Симптом</th>
                      <th>Возможная причина</th>
                      <th>Что проверить сначала</th>
                      <th>Что делать</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDiagnostics.length > 0 ? (
                      filteredDiagnostics.map((row, idx) => (
                        <tr key={idx}>
                          <td className="diag-symptom">{row.symptom}</td>
                          <td>{row.cause}</td>
                          <td>{row.checkFirst}</td>
                          <td className="diag-action">{row.action}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ textAlign: "center", color: "var(--ink-muted)" }}>
                          По запросу «{diagQuery}» симптомов не найдено.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        )}

        {/* ==================== TAB 5: 12-MONTH CALENDAR & BEGINNER PLAN (16-17) ==================== */}
        {showSectionTab("plan") && (
          <div className="passport-tab-panel">
            {/* 16. Detailed 12-Month Calendar */}
            <article className="passport-card" style={{ marginBottom: 16 }}>
              <div className="passport-card-head">
                <h3>
                  <CalendarRange size={16} /> {sectionTitle("monthlyCalendar")}
                </h3>
                {region.slug !== "central" && (
                  <span className="passport-pill">
                    Поправка «{region.short_name}»:{" "}
                    {region.shift_days >= 0 ? `+${region.shift_days}` : region.shift_days} дн.
                  </span>
                )}
              </div>
              <div className="table-scroll">
                <table className="cal-detail-table">
                  <thead>
                    <tr>
                      <th>Месяц и °C ({region.short_name})</th>
                      <th>Что делать</th>
                      <th>На что обратить внимание</th>
                      <th>Критичные риски</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regionalCalendar.map((row) => {
                      const isNow = row.month === curMonth;
                      const isSelected = row.month === activeMonth;
                      return (
                        <tr
                          key={row.month}
                          className={
                            isSelected ? "is-selected-month" : isNow ? "is-current-month" : undefined
                          }
                        >
                          <td className="cal-month-cell">
                            <strong>
                              {MONTH_FULL[row.month - 1]}
                              {isNow ? " •" : ""}
                            </strong>
                            <span>{row.tempLabel}</span>
                            {row.activities.length > 0 && (
                              <div className="cal-row-activities">
                                {row.activities.map((a) => (
                                  <span key={a.key} className={`guide-month-badge ${a.cls}`}>
                                    {a.label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td>{row.tasks}</td>
                          <td>{row.attention}</td>
                          <td className="cal-risk-cell">{row.criticalRisks}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>

            {/* 17. Minimal Safe Beginner Plan */}
            <article className="passport-card">
              <div className="passport-card-head">
                <h3>
                  <CheckCircle2 size={16} /> {sectionTitle("beginnerPlan")}
                </h3>
              </div>
              <div className="plan-grid">
                <div className="plan-col must">
                  <h4>✓ Обязательно делать</h4>
                  <ul>
                    {p.beginnerPlan.mustDo.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
                <div className="plan-col nice">
                  <h4>○ Желательно делать</h4>
                  <ul>
                    {p.beginnerPlan.niceToHave.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
                <div className="plan-col skip">
                  <h4>– Можно пропустить в 1-й год</h4>
                  <ul>
                    {p.beginnerPlan.skipFirstYear.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="plan-scenario">
                <strong>Самый простой рабочий сценарий:</strong> {p.beginnerPlan.simpleScenario}
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
