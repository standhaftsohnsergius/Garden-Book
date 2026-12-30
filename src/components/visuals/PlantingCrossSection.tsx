"use client";

import React, { useState } from "react";
import { Droplets, Layers, Ruler } from "lucide-react";
import { CropCategory, CropWithRegion, MONTH_SHORT } from "@/lib/types";

export type PlantingArchetypeType = "tree" | "bush" | "bed";

export interface PlantingArchetype {
  type: PlantingArchetypeType;
  photoSrc: string;
  tabLabel: string;
  altLabel: string;
  hudLabel: string;
  heading: string;
  pitLabel: (w: number, d: number) => string;
  pinPitLabel: (w: number, d: number) => string;
}

const TREE_SLUGS = new Set([
  "apple",
  "pear",
  "cherry",
  "sweet-cherry",
  "duke-cherry",
  "plum",
  "cherry-plum",
  "apricot",
  "peach",
  "mulberry",
  "sea-buckthorn",
  "thuja-conifers",
]);

const BUSH_SLUGS = new Set([
  "raspberry",
  "blackberry",
  "currant",
  "red-currant",
  "gooseberry",
  "honeysuckle",
  "blueberry",
  "grape",
  "rose",
  "hydrangea",
]);

const BED_SLUGS = new Set([
  "strawberry",
  "tomato",
  "cucumber",
  "pepper-sweet",
  "pepper-hot",
  "eggplant",
  "onion",
  "garlic",
  "parsley",
  "dill",
  "lettuce-arugula",
  "herbs-greens",
  "zucchini-pumpkin",
  "carrot",
  "beet",
  "potato",
  "peony",
]);

export function getPlantingArchetype(crop: {
  slug: string;
  category: CropCategory | string;
}): PlantingArchetype {
  let type: PlantingArchetypeType;
  if (TREE_SLUGS.has(crop.slug)) {
    type = "tree";
  } else if (BUSH_SLUGS.has(crop.slug)) {
    type = "bush";
  } else if (BED_SLUGS.has(crop.slug)) {
    type = "bed";
  } else if (crop.category === "fruit_trees") {
    type = "tree";
  } else if (crop.category === "berry_bushes" || crop.category === "vines") {
    type = "bush";
  } else {
    type = "bed";
  }

  if (type === "bed") {
    return {
      type,
      photoSrc: "/images/real/planting_bed.jpg",
      tabLabel: "Разрез грядки / лунки",
      altLabel: "Разрез грядки / лунки",
      hudLabel: "Фото-разрез грядки / лунки",
      heading: "Слои грядки и посадочной лунки",
      pitLabel: (w, d) => `Плодородная заправка лунки/грядки (${w}×${d} см)`,
      pinPitLabel: (w, d) => `Лунка ${w}×${d} см`,
    };
  }
  if (type === "bush") {
    return {
      type,
      photoSrc: "/images/real/planting_bush.jpg",
      tabLabel: "Разрез посадочной ямы",
      altLabel: "Разрез посадочной ямы куста",
      hudLabel: "Фото-разрез посадочной ямы куста",
      heading: "Слои посадочной ямы",
      pitLabel: (w, d) => `Плодородная заправка ямы (${w}×${d} см)`,
      pinPitLabel: (w, d) => `Яма ${w}×${d} см`,
    };
  }
  return {
    type,
    photoSrc: "/images/real/planting_pit.jpg",
    tabLabel: "Разрез посадочной ямы",
    altLabel: "Разрез посадочной ямы",
    hudLabel: "Фото-разрез посадочной ямы",
    heading: "Слои посадочной ямы",
    pitLabel: (w, d) => `Плодородная заправка ямы (${w}×${d} см)`,
    pinPitLabel: (w, d) => `Яма ${w}×${d} см`,
  };
}

interface Props {
  crop: CropWithRegion;
  regionName: string;
}

type LayerKey = "collar" | "mulch" | "soil" | "drainage" | "all";

export default function PlantingCrossSection({ crop, regionName }: Props) {
  const [activeLayer, setActiveLayer] = useState<LayerKey>("all");
  const [showWatering, setShowWatering] = useState(true);

  const archetype = getPlantingArchetype(crop);
  const vp = crop.visual_profile;
  const layers = vp.plantingLayers;
  const collarOffset = crop.root_collar_offset_cm;

  const plantingMonthsText = crop.schedule.planting_months
    .map((m) => MONTH_SHORT[m - 1])
    .join(", ");

  const layerItems: {
    key: LayerKey;
    label: string;
    shortPin: string;
    detail: string;
    pinPos: { left: string; top: string };
  }[] = [
    {
      key: "mulch",
      label: "Слой мульчи и поливной валик",
      shortPin: "Мульча",
      detail: layers.mulchMaterial,
      pinPos: { left: "21%", top: "42%" },
    },
    {
      key: "collar",
      label:
        collarOffset > 0
          ? `Корневая шейка (+${collarOffset} см выше грунта)`
          : collarOffset < 0
          ? `Заглубление (${Math.abs(collarOffset)} см ниже грунта)`
          : "Корневая шейка / сердечко вровень с почвой",
      shortPin:
        collarOffset > 0
          ? `Шейка +${collarOffset} см`
          : collarOffset < 0
          ? `Заглубить ${Math.abs(collarOffset)} см`
          : "Шейка: 0 см",
      detail: layers.collarRule,
      pinPos: { left: "73%", top: "49%" },
    },
    {
      key: "soil",
      label: archetype.pitLabel(crop.pit_width_cm, crop.pit_depth_cm),
      shortPin: archetype.pinPitLabel(crop.pit_width_cm, crop.pit_depth_cm),
      detail: layers.soilMix,
      pinPos: { left: "74%", top: "68%" },
    },
    {
      key: "drainage",
      label: `Дренажный слой (${layers.drainageCm} см)`,
      shortPin: `Дренаж ${layers.drainageCm} см`,
      detail: layers.drainageMaterial,
      pinPos: { left: "50%", top: "86%" },
    },
  ];

  return (
    <div className="diagram-split">
      <div>
        {/* Studio Photorealistic Soil Cross-Section with Interactive Pins & Animated Water */}
        <div className="photo-stage">
          <img
            src={archetype.photoSrc}
            alt={`${archetype.altLabel}: ${crop.name}`}
            className="photo-layer ken-burns"
            style={{ zIndex: 1 }}
          />

          {/* Subtle Animated Watering Droplets & Soil Horizon Reference Line */}
          <svg viewBox="0 0 600 375" className="photo-overlay-svg" aria-hidden="true">
            <line
              x1="0"
              y1="196"
              x2="600"
              y2="196"
              stroke="rgba(255, 255, 255, 0.55)"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            {showWatering &&
              [195, 232, 265, 336, 372, 405].map((x, idx) => (
                <path
                  key={x}
                  d={`M${x} 178 C${x - 5} 189, ${x + 5} 189, ${x} 178 Z`}
                  fill="rgba(102, 198, 255, 0.92)"
                  className="svg-water-drop"
                  style={{ animationDelay: `${idx * 0.28}s` }}
                />
              ))}
          </svg>

          {/* Interactive Layer Hotspot Pins directly on the real photo */}
          {layerItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`photo-pin ${activeLayer === item.key ? "active" : ""}`}
              style={{ left: item.pinPos.left, top: item.pinPos.top }}
              onClick={() => setActiveLayer((cur) => (cur === item.key ? "all" : item.key))}
            >
              <span className="photo-pin-dot" />
              {item.shortPin}
            </button>
          ))}

          {/* Top HUD */}
          <div className="photo-hud-top">
            <span className="photo-hud-pill">
              <Layers size={13} />
              {archetype.hudLabel} · {crop.pit_width_cm}×{crop.pit_depth_cm} см
            </span>
          </div>
        </div>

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
          <button
            type="button"
            className={`btn btn-sm ${showWatering ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setShowWatering((w) => !w)}
          >
            <Droplets size={15} />
            {showWatering ? "Полив активен" : "Показать полив"}
          </button>
          <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
            <Ruler size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
            Шаг посадки: <strong>{crop.spacing_cm} см</strong> · Окно ({regionName}):{" "}
            <strong style={{ color: "var(--forest)" }}>
              {plantingMonthsText || "весна/осень"}
            </strong>
          </span>
        </div>
      </div>

      {/* Interactive Layer Breakdown */}
      <div className="step-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3 style={{ fontSize: "1.12rem", marginBottom: 4 }}>{archetype.heading}</h3>
            <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
              Нажмите на любую метку на фото или пункт ниже, чтобы сфокусироваться на слое.
            </p>
          </div>
          {activeLayer !== "all" && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveLayer("all")}
            >
              Все слои
            </button>
          )}
        </div>

        <div className="step-list">
          {layerItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`step-item ${activeLayer === item.key ? "active" : ""}`}
              onClick={() => setActiveLayer((cur) => (cur === item.key ? "all" : item.key))}
            >
              <div className="step-item-head">
                <span className="step-num">
                  <Layers size={13} />
                </span>
                <span>{item.label}</span>
              </div>
              <p>{item.detail}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
