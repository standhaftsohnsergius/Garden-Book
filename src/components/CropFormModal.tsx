"use client";

import React, { useState } from "react";
import { Save, Upload, X } from "lucide-react";
import {
  CATEGORY_LABELS,
  CropCategory,
  CropHabit,
  CropWithRegion,
  MONTH_SHORT,
  Region,
} from "@/lib/types";
import { DEFAULT_VISUAL_PROFILE } from "@/lib/visual-defaults";

interface Props {
  editingCrop: CropWithRegion | null;
  region: Region;
  onClose: () => void;
  onSaved: (crop: CropWithRegion) => void;
}

const COVER_PRESETS = [
  { label: "Яблоня", url: "/images/crops/apple.jpg" },
  { label: "Вишня", url: "/images/crops/cherry.jpg" },
  { label: "Груша", url: "/images/crops/pear.jpg" },
  { label: "Малина", url: "/images/crops/raspberry.jpg" },
  { label: "Смородина", url: "/images/crops/currant.jpg" },
  { label: "Клубника", url: "/images/crops/strawberry.jpg" },
  { label: "Виноград", url: "/images/crops/grape.jpg" },
  { label: "Томат", url: "/images/crops/tomato.jpg" },
  { label: "Огурец", url: "/images/crops/cucumber.jpg" },
  { label: "Роза", url: "/images/crops/rose.jpg" },
];

export default function CropFormModal({ editingCrop, region, onClose, onSaved }: Props) {
  const [name, setName] = useState(editingCrop?.name ?? "");
  const [latinName, setLatinName] = useState(editingCrop?.latin_name ?? "");
  const [category, setCategory] = useState<CropCategory>(editingCrop?.category ?? "fruit_trees");
  const [difficulty, setDifficulty] = useState<CropWithRegion["difficulty"]>(
    editingCrop?.difficulty ?? "Средний"
  );
  const [shortDesc, setShortDesc] = useState(editingCrop?.short_desc ?? "");
  const [sunReq, setSunReq] = useState(editingCrop?.sun_requirement ?? "Полное солнце");
  const [soilPh, setSoilPh] = useState(editingCrop?.soil_ph ?? "6.0–7.0");
  const [soilType, setSoilType] = useState(
    editingCrop?.soil_type ?? "Плодородный рыхлый суглинок"
  );
  const [wateringFreq, setWateringFreq] = useState(
    editingCrop?.watering_freq ?? "1 раз в неделю под корень"
  );
  const [frostC, setFrostC] = useState(editingCrop?.frost_hardiness_c ?? -28);
  const [spacingCm, setSpacingCm] = useState(editingCrop?.spacing_cm ?? 150);
  const [pitWidthCm, setPitWidthCm] = useState(editingCrop?.pit_width_cm ?? 60);
  const [pitDepthCm, setPitDepthCm] = useState(editingCrop?.pit_depth_cm ?? 55);
  const [collarOffset, setCollarOffset] = useState(editingCrop?.root_collar_offset_cm ?? 0);
  const [coverImage, setCoverImage] = useState(
    editingCrop?.cover_image ?? "/images/crops/apple.jpg"
  );

  // Visual profile fields so even new crops get custom interactive SVG animations
  const [habit, setHabit] = useState<CropHabit>(editingCrop?.visual_profile.habit ?? "bush");
  const [fruitColor, setFruitColor] = useState(
    editingCrop?.visual_profile.fruitColor ?? "#C83E3B"
  );
  const [pruningStyle, setPruningStyle] = useState(
    editingCrop?.visual_profile.pruningStyle ?? "Санитарная и формирующая обрезка"
  );

  // Regional schedule fields
  const [plantingMonths, setPlantingMonths] = useState<number[]>(
    editingCrop?.schedule.planting_months ?? [4, 9]
  );
  const [plantingGuide, setPlantingGuide] = useState(
    editingCrop?.schedule.planting_guide ??
      "Высаживайте в прогретую дренированную почву с внесением перегноя и золы."
  );
  const [careMonths, setCareMonths] = useState<number[]>(
    editingCrop?.schedule.care_months ?? [4, 5, 6, 7, 8, 9]
  );
  const [careGuide, setCareGuide] = useState(
    editingCrop?.schedule.care_guide ??
      "Регулярный полив под корень, мульчирование приствольного круга, весной азот, к осени — фосфор и калий."
  );
  const [pruningMonths, setPruningMonths] = useState<number[]>(
    editingCrop?.schedule.pruning_months ?? [3, 4]
  );
  const [pruningGuide, setPruningGuide] = useState(
    editingCrop?.schedule.pruning_guide ??
      "Весной удалите сухие, подмёрзшие и загущающие центр побеги."
  );
  const [treatmentMonths, setTreatmentMonths] = useState<number[]>(
    editingCrop?.schedule.treatment_months ?? [4, 5, 8]
  );
  const [treatmentGuide, setTreatmentGuide] = useState(
    editingCrop?.schedule.treatment_guide ??
      "По спящим почкам — медьсодержащие препараты; в вегетацию — биофунгициды и защита от вредителей."
  );
  const [harvestMonths, setHarvestMonths] = useState<number[]>(
    editingCrop?.schedule.harvest_months ?? [7, 8]
  );
  const [regionalNotes, setRegionalNotes] = useState(editingCrop?.schedule.regional_notes ?? "");
  const [cultivars, setCultivars] = useState(editingCrop?.schedule.recommended_cultivars ?? "");
  const [shelterReq, setShelterReq] = useState(
    editingCrop?.schedule.winter_shelter_required ?? false
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleMonth(list: number[], setList: (v: number[]) => void, m: number) {
    if (list.includes(m)) {
      setList(list.filter((x) => x !== m));
    } else {
      setList([...list, m].sort((a, b) => a - b));
    }
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка загрузки обложки");
      setCoverImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !shortDesc.trim()) {
      setError("Укажите название и краткое описание культуры");
      return;
    }
    setSaving(true);
    setError("");

    const baseVisual = editingCrop?.visual_profile ?? DEFAULT_VISUAL_PROFILE;
    const payload = {
      name,
      latin_name: latinName,
      category,
      short_desc: shortDesc,
      difficulty,
      sun_requirement: sunReq,
      soil_ph: soilPh,
      soil_type: soilType,
      watering_freq: wateringFreq,
      frost_hardiness_c: Number(frostC),
      spacing_cm: Number(spacingCm),
      planting_depth_cm: Number(pitDepthCm),
      pit_width_cm: Number(pitWidthCm),
      pit_depth_cm: Number(pitDepthCm),
      root_collar_offset_cm: Number(collarOffset),
      cover_image: coverImage,
      visual_profile: {
        ...baseVisual,
        habit,
        fruitColor,
        pruningStyle,
      },
      region_slug: region.slug,
      schedule: {
        planting_months: plantingMonths,
        planting_guide: plantingGuide,
        care_months: careMonths,
        care_guide: careGuide,
        pruning_months: pruningMonths,
        pruning_guide: pruningGuide,
        treatment_months: treatmentMonths,
        treatment_guide: treatmentGuide,
        harvest_months: harvestMonths,
        regional_notes: regionalNotes,
        recommended_cultivars: cultivars,
        winter_shelter_required: shelterReq,
      },
    };

    try {
      const url = editingCrop ? `/api/crops/${editingCrop.id}` : "/api/crops";
      const method = editingCrop ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка сохранения");
      onSaved(data.crop);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: "1.3rem" }}>
              {editingCrop ? `Редактировать: ${editingCrop.name}` : "Новая садовая культура"}
            </h2>
            <div style={{ fontSize: "0.8rem", color: "var(--ink-secondary)" }}>
              График работ сохранится для региона: <strong>{region.name}</strong>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Basic Identity */}
          <div className="form-grid">
            <div className="form-field">
              <label>Название культуры *</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Слива домашняя или Голубика садовая"
                required
                id="crop-name-input"
              />
            </div>

            <div className="form-field">
              <label>Латинское название</label>
              <input
                type="text"
                className="form-input"
                value={latinName}
                onChange={(e) => setLatinName(e.target.value)}
                placeholder="Prunus domestica"
              />
            </div>

            <div className="form-field">
              <label>Категория</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CropCategory)}
                id="crop-category-select"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Сложность ухода</label>
              <select
                className="form-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as CropWithRegion["difficulty"])}
              >
                <option value="Лёгкий">Лёгкий</option>
                <option value="Средний">Средний</option>
                <option value="Требует внимания">Требует внимания</option>
              </select>
            </div>

            <div className="form-field full">
              <label>Краткое описание *</label>
              <textarea
                className="form-textarea"
                style={{ minHeight: 64 }}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Главные особенности культуры, сроки плодоношения и требования..."
                required
                id="crop-desc-input"
              />
            </div>
          </div>

          {/* Cover & Dynamic SVG Visual Profile */}
          <div
            style={{
              background: "var(--bg-canvas)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)",
              padding: 14,
            }}
          >
            <strong style={{ fontSize: "0.88rem", display: "block", marginBottom: 10 }}>
              Фото обложки и параметры интерактивных SVG-схем
            </strong>
            <div className="form-grid">
              <div className="form-field">
                <label>
                  <Upload size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} />
                  Загрузить своё фото обложки
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif"
                  className="form-input"
                  onChange={handleCoverUpload}
                  disabled={uploadingCover}
                />
              </div>

              <div className="form-field">
                <label>Или выбрать готовую иллюстрацию</label>
                <select
                  className="form-select"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                >
                  {COVER_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                  {!COVER_PRESETS.some((p) => p.url === coverImage) && (
                    <option value={coverImage}>Загруженное фото ({coverImage})</option>
                  )}
                </select>
              </div>

              <div className="form-field">
                <label>Тип силуэта для анимаций обрезки и сезонов</label>
                <select
                  className="form-select"
                  value={habit}
                  onChange={(e) => setHabit(e.target.value as CropHabit)}
                >
                  <option value="tree">Плодовое дерево (крона + штамб)</option>
                  <option value="bush">Кустарник (многоствольный куст)</option>
                  <option value="vine">Лиана на шпалере (виноград / огурец)</option>
                  <option value="herbaceous">Овощ на опоре (томат / перец)</option>
                  <option value="rosette">Розетка на мульче (клубника)</option>
                </select>
              </div>

              <div className="form-field">
                <label>Цвет плодов/цветков и тип обрезки</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="color"
                    value={fruitColor}
                    onChange={(e) => setFruitColor(e.target.value)}
                    style={{ width: 44, height: 38, padding: 2, borderRadius: 6, border: "1px solid var(--border-strong)" }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={pruningStyle}
                    onChange={(e) => setPruningStyle(e.target.value)}
                    placeholder="Название формировки"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Agronomic Specs */}
          <div className="form-grid">
            <div className="form-field">
              <label>Освещение</label>
              <input className="form-input" value={sunReq} onChange={(e) => setSunReq(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Кислотность pH</label>
              <input className="form-input" value={soilPh} onChange={(e) => setSoilPh(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Тип почвы</label>
              <input className="form-input" value={soilType} onChange={(e) => setSoilType(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Режим полива</label>
              <input className="form-input" value={wateringFreq} onChange={(e) => setWateringFreq(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Зимостойкость (°C) / Шаг посадки (см)</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <input
                  type="number"
                  className="form-input"
                  value={frostC}
                  onChange={(e) => setFrostC(Number(e.target.value))}
                />
                <input
                  type="number"
                  className="form-input"
                  value={spacingCm}
                  onChange={(e) => setSpacingCm(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Яма Ш×Г (см) / Шейка (+выше, -глубже, см)</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <input
                  type="number"
                  className="form-input"
                  value={pitWidthCm}
                  onChange={(e) => setPitWidthCm(Number(e.target.value))}
                  title="Ширина ямы"
                />
                <input
                  type="number"
                  className="form-input"
                  value={pitDepthCm}
                  onChange={(e) => setPitDepthCm(Number(e.target.value))}
                  title="Глубина ямы"
                />
                <input
                  type="number"
                  className="form-input"
                  value={collarOffset}
                  onChange={(e) => setCollarOffset(Number(e.target.value))}
                  title="Смещение корневой шейки"
                />
              </div>
            </div>
          </div>

          {/* 4 Regional Guides + Month Toggles */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {(
              [
                ["Посадка", plantingMonths, setPlantingMonths, plantingGuide, setPlantingGuide],
                ["Уход и подкормки", careMonths, setCareMonths, careGuide, setCareGuide],
                ["Обрезка и формировка", pruningMonths, setPruningMonths, pruningGuide, setPruningGuide],
                ["Обработки от болезней и вредителей", treatmentMonths, setTreatmentMonths, treatmentGuide, setTreatmentGuide],
              ] as [
                string,
                number[],
                (v: number[]) => void,
                string,
                (v: string) => void
              ][]
            ).map(([label, mList, setMList, text, setText]) => (
              <div key={label} className="form-field">
                <label>{label} — месяцы и рекомендации ({region.short_name})</label>
                <div className="month-toggle-row" style={{ marginBottom: 6 }}>
                  {MONTH_SHORT.map((m, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`month-toggle ${mList.includes(num) ? "on" : ""}`}
                        onClick={() => toggleMonth(mList, setMList, num)}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  className="form-textarea"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>
            ))}

            <div className="form-field">
              <label>Месяцы сбора урожая / цветения</label>
              <div className="month-toggle-row">
                {MONTH_SHORT.map((m, idx) => {
                  const num = idx + 1;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={`month-toggle ${harvestMonths.includes(num) ? "on" : ""}`}
                      onClick={() => toggleMonth(harvestMonths, setHarvestMonths, num)}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label>Рекомендуемые сорта ({region.short_name})</label>
                <input
                  className="form-input"
                  value={cultivars}
                  onChange={(e) => setCultivars(e.target.value)}
                  placeholder="Сорт 1, Сорт 2, Сорт 3"
                />
              </div>
              <div className="form-field" style={{ justifyContent: "center" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginTop: 18 }}>
                  <input
                    type="checkbox"
                    checked={shelterReq}
                    onChange={(e) => setShelterReq(e.target.checked)}
                    style={{ width: 17, height: 17 }}
                  />
                  Требуется зимнее укрытие в регионе «{region.short_name}»
                </label>
              </div>
              <div className="form-field full">
                <label>Региональные особенности</label>
                <input
                  className="form-input"
                  value={regionalNotes}
                  onChange={(e) => setRegionalNotes(e.target.value)}
                  placeholder="Защита от возвратных заморозков, вымокания или жары..."
                />
              </div>
            </div>
          </div>

          {error && <p style={{ color: "var(--berry)", fontSize: "0.86rem" }}>{error}</p>}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || uploadingCover} id="save-crop-btn">
            <Save size={15} />
            {saving ? "Сохранение..." : editingCrop ? "Сохранить изменения" : "Добавить в каталог"}
          </button>
        </div>
      </form>
    </div>
  );
}
