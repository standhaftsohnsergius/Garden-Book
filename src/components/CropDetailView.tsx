"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarRange,
  CheckCircle2,
  Droplets,
  Edit3,
  Image as ImageIcon,
  Layers,
  MapPin,
  Scissors,
  ShieldAlert,
  Star,
  Sun,
  ThermometerSnowflake,
  Trash2,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CropWithRegion,
  MONTH_FULL,
  MONTH_SHORT,
  Region,
} from "@/lib/types";
import { getCropMonthContext } from "@/lib/regional-season";
import PruningAnimator from "./visuals/PruningAnimator";
import PlantingCrossSection, { getPlantingArchetype } from "./visuals/PlantingCrossSection";
import SeasonCycleSlider from "./visuals/SeasonCycleSlider";
import MediaGallery from "./visuals/MediaGallery";
import CropPassportView from "./CropPassportView";

interface Props {
  crop: CropWithRegion;
  region: Region;
  initialMonth?: number;
  initialShelterMode?: "auto" | "on" | "off";
  backLabel?: string;
  inMyGarden?: boolean;
  onToggleMyGarden?: (slug: string) => void;
  onBack: () => void;
  onEdit: (crop: CropWithRegion) => void;
  onDelete: (cropId: number) => void;
  onRefreshCrop: () => void;
  onOpenCompost?: () => void;
}

type StudioTab = "season" | "pruning" | "planting" | "media";

export default function CropDetailView({
  crop,
  region,
  initialMonth,
  initialShelterMode = "auto",
  backLabel,
  inMyGarden = false,
  onToggleMyGarden,
  onBack,
  onEdit,
  onDelete,
  onRefreshCrop,
  onOpenCompost,
}: Props) {
  const realCurrentMonth = new Date().getMonth() + 1;
  const [studioTab, setStudioTab] = useState<StudioTab>("season");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeMonth, setActiveMonth] = useState<number>(initialMonth ?? realCurrentMonth);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    crop.passport.trainingAndPruning.trainingVariants?.[0]?.id || ""
  );

  useEffect(() => {
    if (initialMonth) setActiveMonth(initialMonth);
  }, [initialMonth, crop.id]);

  useEffect(() => {
    setSelectedVariantId(crop.passport.trainingAndPruning.trainingVariants?.[0]?.id || "");
  }, [crop.id, crop.passport.trainingAndPruning.trainingVariants]);

  const monthCtx = useMemo(
    () => getCropMonthContext(crop, region, activeMonth),
    [crop, region, activeMonth]
  );

  const s = crop.schedule;

  return (
    <div>
      {/* Action Header */}
      <div className="detail-back-row">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} id="back-to-catalog-btn">
          <ArrowLeft size={15} /> {backLabel || "Вернуться в каталог"}
        </button>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {onToggleMyGarden && (
            <button
              type="button"
              className={`btn btn-sm ${inMyGarden ? "btn-primary" : "btn-secondary"}`}
              onClick={() => onToggleMyGarden(crop.slug)}
              id="detail-my-garden-btn"
              title={inMyGarden ? "Убрать из «Моего сада»" : "Добавить в «Мой сад»"}
            >
              <Star
                size={15}
                fill={inMyGarden ? "#f5c953" : "none"}
                color={inMyGarden ? "#f5c953" : "currentColor"}
              />
              {inMyGarden ? "В моём саду" : "В мой сад"}
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(crop)}
            id="edit-crop-btn"
          >
            <Edit3 size={15} /> Редактировать для «{region.short_name}»
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} /> Удалить
            </button>
          ) : (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: "0.82rem", color: "var(--berry)", fontWeight: 600 }}>
                Удалить культуру?
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(crop.id)}
              >
                Да, удалить
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Editorial Hero Card */}
      <section className="detail-hero">
        <div className="detail-cover">
          <img src={crop.cover_image} alt={crop.name} />
        </div>

        <div className="detail-meta-col">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span className="activity-tag tag-plant">{CATEGORY_LABELS[crop.category]}</span>
            <span className="activity-tag tag-care">Сложность: {crop.difficulty}</span>
            {s.winter_shelter_required && (
              <span className="activity-tag tag-prune">
                <ShieldAlert size={13} /> Требуется укрытие на зиму
              </span>
            )}
          </div>

          <div>
            <h1>{crop.name}</h1>
            {crop.latin_name && (
              <div style={{ fontStyle: "italic", color: "var(--ink-muted)", fontSize: "0.95rem", marginTop: 2 }}>
                {crop.latin_name}
              </div>
            )}
          </div>

          <p style={{ color: "var(--ink-secondary)", fontSize: "0.95rem" }}>{crop.short_desc}</p>

          {/* Key Agronomic Specs */}
          <div className="spec-grid">
            <div className="spec-box">
              <div className="spec-box-label">
                <Sun size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                Освещение
              </div>
              <div className="spec-box-value">{crop.sun_requirement}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">Кислотность pH</div>
              <div className="spec-box-value">{crop.soil_ph}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">
                <ThermometerSnowflake size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                Зимостойкость
              </div>
              <div className="spec-box-value">до {crop.frost_hardiness_c} °C</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">
                <Droplets size={12} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                Полив
              </div>
              <div className="spec-box-value">{crop.watering_freq}</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">Шаг посадки</div>
              <div className="spec-box-value">{crop.spacing_cm} см</div>
            </div>
            <div className="spec-box">
              <div className="spec-box-label">Яма / Почва</div>
              <div className="spec-box-value">
                {crop.pit_width_cm}×{crop.pit_depth_cm} см
              </div>
            </div>
          </div>

          {/* Regional Adaptation Box */}
          <div className={`regional-alert-box ${s.winter_shelter_required ? "shelter" : ""}`}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, marginBottom: 5 }}>
              <MapPin size={16} />
              Региональная справка: {region.name}
              {s.is_computed && (
                <span style={{ fontSize: "0.72rem", fontWeight: 600, opacity: 0.8 }}>
                  (автоадаптация по сдвигу {region.shift_days >= 0 ? `+${region.shift_days}` : region.shift_days} дн.)
                </span>
              )}
            </div>
            <p style={{ marginBottom: 6 }}>{monthCtx.nuance.fitSummary}</p>
            {s.regional_notes && <p style={{ marginBottom: 6, fontSize: "0.84rem", opacity: 0.9 }}>{s.regional_notes}</p>}
            {s.recommended_cultivars && (
              <div style={{ fontSize: "0.84rem" }}>
                <strong>Рекомендуемые сорта:</strong> {s.recommended_cultivars}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Region × Time-of-Year Context Card */}
      <section className="now-context-card" id="crop-now-context" aria-label="Сейчас по сезону и региону">
        <div className="now-context-head">
          <div>
            <div className="now-context-eyebrow">
              <CalendarRange size={14} />
              Сейчас по сезону и региону · {MONTH_FULL[activeMonth - 1]}
              {activeMonth === realCurrentMonth ? " (текущий)" : ""} · {region.short_name} ({monthCtx.tempLabel})
            </div>
            <div className="now-context-title-row">
              <strong>Фаза: {monthCtx.seasonLabel}</strong>
              <span className={`pruning-verdict-chip status-${monthCtx.pruningVerdict.status}`}>
                {monthCtx.pruningVerdict.badge}
              </span>
              {monthCtx.activeActivities.length > 0 ? (
                monthCtx.activeActivities.map((a) => (
                  <span key={a.key} className={`activity-tag ${a.cls}`}>
                    {a.label}
                  </span>
                ))
              ) : (
                <span className="activity-tag tag-care">Период покоя</span>
              )}
            </div>
          </div>

          <div className="now-month-controls">
            <div className="now-month-strip" role="group" aria-label="Выбор месяца для карточки">
              {MONTH_SHORT.map((lbl, idx) => {
                const mNum = idx + 1;
                return (
                  <button
                    key={lbl}
                    type="button"
                    className={`now-month-btn ${activeMonth === mNum ? "active" : ""} ${mNum === realCurrentMonth ? "is-now" : ""}`}
                    onClick={() => setActiveMonth(mNum)}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
            {activeMonth !== realCurrentMonth && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveMonth(realCurrentMonth)}
              >
                Сегодня
              </button>
            )}
          </div>
        </div>

        <div className="now-context-grid">
          <div className="now-context-box good">
            <strong>
              <CheckCircle2 size={13} /> Что делать сейчас ({MONTH_FULL[activeMonth - 1]})
            </strong>
            <p>{monthCtx.doNow}</p>
          </div>
          <div className="now-context-box bad">
            <strong>
              <ShieldAlert size={13} /> Чего избегать сейчас
            </strong>
            <p>{monthCtx.avoidNow}</p>
          </div>
          <div className="now-context-box info">
            <strong>
              {crop.category === "vegetables" ? <Sun size={13} /> : <ThermometerSnowflake size={13} />}{" "}
              {crop.category === "vegetables" ? "Режим теплицы" : "Зимовка / укрытие"}
            </strong>
            <p>{monthCtx.shelterNote}</p>
          </div>
        </div>
      </section>

      {/* Interactive Dynamic Visuals & Media Studio */}
      <section className="visual-studio" id="visual-studio" aria-label="Интерактивные схемы и медиа">
        <div className="studio-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "season"}
            className={`studio-tab ${studioTab === "season" ? "active" : ""}`}
            onClick={() => setStudioTab("season")}
            id="tab-season"
          >
            <CalendarRange size={16} /> Сезонный цикл и рост
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "pruning"}
            className={`studio-tab ${studioTab === "pruning" ? "active" : ""}`}
            onClick={() => setStudioTab("pruning")}
            id="tab-pruning"
          >
            <Scissors size={16} /> Обрезка До / После
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "planting"}
            className={`studio-tab ${studioTab === "planting" ? "active" : ""}`}
            onClick={() => setStudioTab("planting")}
            id="tab-planting"
          >
            <Layers size={16} /> {getPlantingArchetype(crop).tabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === "media"}
            className={`studio-tab ${studioTab === "media" ? "active" : ""}`}
            onClick={() => setStudioTab("media")}
            id="tab-media"
          >
            <ImageIcon size={16} /> Фото, GIF и видео ({crop.media?.length ?? crop.media_count})
          </button>
        </div>

        <div className="studio-body">
          {studioTab === "season" && (
            <SeasonCycleSlider
              crop={crop}
              region={region}
              initialMonth={activeMonth}
              month={activeMonth}
              onMonthChange={setActiveMonth}
              initialShelterMode={initialShelterMode}
            />
          )}
          {studioTab === "pruning" && (
            <PruningAnimator
              crop={crop}
              region={region}
              activeMonth={activeMonth}
              regionName={region.short_name}
              selectedVariantId={selectedVariantId}
              onSelectVariant={setSelectedVariantId}
            />
          )}
          {studioTab === "planting" && (
            <PlantingCrossSection crop={crop} regionName={region.short_name} />
          )}
          {studioTab === "media" && (
            <MediaGallery
              cropId={crop.id}
              media={crop.media || []}
              onMediaChanged={onRefreshCrop}
            />
          )}
        </div>
      </section>

      {/* Full 16–17 Section Agronomic Passport */}
      <CropPassportView
        crop={crop}
        region={region}
        activeMonth={activeMonth}
        onEdit={() => onEdit(crop)}
        onOpenCompost={onOpenCompost}
        onOpenPruningVariant={(variantId) => {
          setSelectedVariantId(variantId);
          setStudioTab("pruning");
          document.getElementById("visual-studio")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </div>
  );
}
