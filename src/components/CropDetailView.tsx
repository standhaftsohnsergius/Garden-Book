"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CalendarRange,
  Droplets,
  Edit3,
  Image as ImageIcon,
  Layers,
  MapPin,
  Scissors,
  ShieldAlert,
  Sun,
  ThermometerSnowflake,
  Trash2,
} from "lucide-react";
import { CATEGORY_LABELS, CropWithRegion, Region } from "@/lib/types";
import PruningAnimator from "./visuals/PruningAnimator";
import PlantingCrossSection from "./visuals/PlantingCrossSection";
import SeasonCycleSlider from "./visuals/SeasonCycleSlider";
import MediaGallery from "./visuals/MediaGallery";
import CropPassportView from "./CropPassportView";

interface Props {
  crop: CropWithRegion;
  region: Region;
  initialMonth?: number;
  onBack: () => void;
  onEdit: (crop: CropWithRegion) => void;
  onDelete: (cropId: number) => void;
  onRefreshCrop: () => void;
}

type StudioTab = "season" | "pruning" | "planting" | "media";

export default function CropDetailView({
  crop,
  region,
  initialMonth,
  onBack,
  onEdit,
  onDelete,
  onRefreshCrop,
}: Props) {
  const [studioTab, setStudioTab] = useState<StudioTab>("season");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    crop.passport.trainingAndPruning.trainingVariants?.[0]?.id || ""
  );

  const s = crop.schedule;

  return (
    <div>
      {/* Action Header */}
      <div className="detail-back-row">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} id="back-to-catalog-btn">
          <ArrowLeft size={15} /> Вернуться в каталог
        </button>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
            {s.regional_notes && <p style={{ marginBottom: 6 }}>{s.regional_notes}</p>}
            {s.recommended_cultivars && (
              <div style={{ fontSize: "0.84rem" }}>
                <strong>Рекомендуемые сорта:</strong> {s.recommended_cultivars}
              </div>
            )}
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
            <Layers size={16} /> Разрез посадочной ямы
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
            <SeasonCycleSlider crop={crop} region={region} initialMonth={initialMonth} />
          )}
          {studioTab === "pruning" && (
            <PruningAnimator
              crop={crop}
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
        onEdit={() => onEdit(crop)}
        onOpenPruningVariant={(variantId) => {
          setSelectedVariantId(variantId);
          setStudioTab("pruning");
          document.getElementById("visual-studio")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
    </div>
  );
}
