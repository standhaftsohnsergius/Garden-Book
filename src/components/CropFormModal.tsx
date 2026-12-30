"use client";

import React, { useMemo, useState } from "react";
import { ListChecks, Plus, Save, Sparkles, Trash2, Upload, X } from "lucide-react";
import {
  buildDefaultPassport,
  evaluateCropCompleteness,
  PASSPORT_TAB_LABELS,
  type BeginnerMistake,
  type CropPassport,
  type DiagnosticRow,
  type PassportTabKey,
} from "@/lib/crop-standard";
import {
  CATEGORY_LABELS,
  CropCategory,
  CropHabit,
  CropWithRegion,
  MONTH_FULL,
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
  const [formTab, setFormTab] = useState<PassportTabKey>("basics");
  const [passportDirty, setPassportDirty] = useState(Boolean(editingCrop));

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

  // Visual profile fields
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

  // Full 15–17 section agronomic passport state
  const [passport, setPassport] = useState<CropPassport>(() =>
    editingCrop?.passport
      ? structuredClone(editingCrop.passport)
      : buildDefaultPassport(editingCrop?.category ?? "fruit_trees", {
          soil_ph: "6.0–7.0",
          frost_hardiness_c: -28,
          spacing_cm: 150,
          winter_shelter_required: false,
        })
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const checklist = useMemo(
    () => evaluateCropCompleteness(category, passport),
    [category, passport]
  );

  function handleCategoryChange(nextCat: CropCategory) {
    setCategory(nextCat);
    if (!editingCrop && !passportDirty) {
      setPassport(
        buildDefaultPassport(nextCat, {
          name,
          soil_ph: soilPh,
          frost_hardiness_c: frostC,
          spacing_cm: spacingCm,
          winter_shelter_required: shelterReq,
        })
      );
    }
  }

  function applyCategoryTemplate() {
    setPassport(
      buildDefaultPassport(category, {
        name,
        soil_ph: soilPh,
        frost_hardiness_c: frostC,
        spacing_cm: spacingCm,
        winter_shelter_required: shelterReq,
      })
    );
    setPassportDirty(false);
  }

  function patchGroup<K extends keyof CropPassport>(
    section: K,
    patch: Partial<NonNullable<CropPassport[K]>>
  ) {
    setPassportDirty(true);
    setPassport((prev) => ({
      ...prev,
      [section]: {
        ...((prev[section] as Record<string, unknown>) || {}),
        ...patch,
      },
    }));
  }

  function toggleMonth(list: number[], setList: (v: number[]) => void, m: number) {
    if (list.includes(m)) {
      setList(list.filter((x) => x !== m));
    } else {
      setList([...list, m].sort((a, b) => a - b));
    }
  }

  function updateMistake(idx: number, patch: Partial<BeginnerMistake>) {
    setPassportDirty(true);
    setPassport((prev) => ({
      ...prev,
      beginnerMistakes: prev.beginnerMistakes.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  }

  function updateDiagnostic(idx: number, patch: Partial<DiagnosticRow>) {
    setPassportDirty(true);
    setPassport((prev) => ({
      ...prev,
      diagnostics: prev.diagnostics.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  }

  function updateCalendarRow(month: number, patch: Partial<CropPassport["monthlyCalendar"][number]>) {
    setPassportDirty(true);
    setPassport((prev) => ({
      ...prev,
      monthlyCalendar: prev.monthlyCalendar.map((r) =>
        r.month === month ? { ...r, ...patch } : r
      ),
    }));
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
      setFormTab("basics");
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
      passport: {
        ...passport,
        beginnerPlan: {
          ...passport.beginnerPlan,
          mustDo: passport.beginnerPlan.mustDo.map((s) => s.trim()).filter(Boolean),
          niceToHave: passport.beginnerPlan.niceToHave.map((s) => s.trim()).filter(Boolean),
          skipFirstYear: passport.beginnerPlan.skipFirstYear.map((s) => s.trim()).filter(Boolean),
        },
        _userEdited: true,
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
        className="modal-panel modal-panel-wide"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: "1.28rem" }}>
              {editingCrop ? `Редактировать: ${editingCrop.name}` : "Новая садовая культура"}
            </h2>
            <div style={{ fontSize: "0.8rem", color: "var(--ink-secondary)", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 2 }}>
              <span>
                Регион: <strong>{region.short_name}</strong>
              </span>
              <span className={`checklist-pill-mini ${checklist.percent === 100 ? "ok" : "warn"}`}>
                <ListChecks size={12} /> Чеклист стандарта: {checklist.completed}/{checklist.total} ({checklist.percent}%)
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={applyCategoryTemplate}
              title="Заполнить поля паспорта практическим шаблоном выбранной категории"
            >
              <Sparkles size={13} /> Шаблон категории
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 5 Standard Tabs */}
        <div className="modal-tabs" role="tablist">
          {(Object.entries(PASSPORT_TAB_LABELS) as [PassportTabKey, string][]).map(
            ([key, label]) => (
              <button
                key={key}
                type="button"
                className={`modal-tab ${formTab === key ? "active" : ""}`}
                onClick={() => setFormTab(key)}
              >
                {label}
              </button>
            )
          )}
        </div>

        <div className="modal-body">
          {/* ============ TAB 1: BASICS, PROFILE, VARIETIES (1–2) ============ */}
          {formTab === "basics" && (
            <>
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
                  <label>Категория (определяет стандарт 15–17 разделов)</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as CropCategory)}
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
                    style={{ minHeight: 58 }}
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                    placeholder="Главные особенности культуры, сроки плодоношения и требования..."
                    required
                    id="crop-desc-input"
                  />
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">Фото обложки и параметры схем</strong>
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
                    <label>Или выбрать готовое фото</label>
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
                    <label>Тип силуэта</label>
                    <select
                      className="form-select"
                      value={habit}
                      onChange={(e) => setHabit(e.target.value as CropHabit)}
                    >
                      <option value="tree">Плодовое дерево</option>
                      <option value="bush">Кустарник</option>
                      <option value="vine">Лиана на шпалере</option>
                      <option value="herbaceous">Овощ на опоре</option>
                      <option value="rosette">Розетка на мульче</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Цвет плодов и название формировки</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        type="color"
                        value={fruitColor}
                        onChange={(e) => setFruitColor(e.target.value)}
                        style={{ width: 42, height: 38, padding: 2, borderRadius: 6, border: "1px solid var(--border-strong)" }}
                      />
                      <input
                        className="form-input"
                        style={{ flex: 1 }}
                        value={pruningStyle}
                        onChange={(e) => setPruningStyle(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">1. Краткий профиль культуры</strong>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Жизненный цикл</label>
                    <input className="form-input" value={passport.profile.lifecycle} onChange={(e) => patchGroup("profile", { lifecycle: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Пригодность для выбранного региона</label>
                    <input className="form-input" value={passport.profile.regionFit} onChange={(e) => patchGroup("profile", { regionFit: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Когда ждать урожай / цветение</label>
                    <input className="form-input" value={passport.profile.bearingAge} onChange={(e) => patchGroup("profile", { bearingAge: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Назначение урожая</label>
                    <input className="form-input" value={passport.profile.purpose} onChange={(e) => patchGroup("profile", { purpose: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Режимы выращивания (ОГ/теплица, формы, подвои)</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.profile.cultivationModes} onChange={(e) => patchGroup("profile", { cultivationModes: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">2. Выбор сорта, типа и подвоя</strong>
                <div className="form-grid">
                  <div className="form-field full">
                    <label>Группы и типы сортов</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.varieties.typesAndGroups} onChange={(e) => patchGroup("varieties", { typesAndGroups: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Лучшие сорта для новичка</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.varieties.forBeginner} onChange={(e) => patchGroup("varieties", { forBeginner: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Рекомендуемые сорта ({region.short_name})</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={cultivars} onChange={(e) => setCultivars(e.target.value)} placeholder="Сорт 1, Сорт 2, Сорт 3" />
                  </div>
                  <div className="form-field">
                    <label>Влияние подвоя / способа выращивания</label>
                    <input className="form-input" value={passport.varieties.rootstockOrMethod} onChange={(e) => patchGroup("varieties", { rootstockOrMethod: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Критерии выбора сорта</label>
                    <input className="form-input" value={passport.varieties.selectionCriteria} onChange={(e) => patchGroup("varieties", { selectionCriteria: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Типичные ошибки при выборе сорта</label>
                    <input className="form-input" value={passport.varieties.selectionMistakes} onChange={(e) => patchGroup("varieties", { selectionMistakes: e.target.value })} />
                  </div>
                </div>
              </div>

              {category === "vegetables" && passport.cultivationEnvironments && (
                <div className="form-section-box">
                  <strong className="form-section-title">
                    18. Открытый грунт / парник vs Теплица (обязательно для овощей)
                  </strong>
                  <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: 8 }}>
                    4-сезонный график мойки, обработки (без серной шашки в оцинкованных теплицах!), грунта и зимних подпорок заполняется автоматически по шаблону категории.
                  </p>
                  <div className="form-grid">
                    <div className="form-field">
                      <label>ОГ / парник: сроки</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.openGroundAndTunnel.timing}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              openGroundAndTunnel: {
                                ...prev.cultivationEnvironments!.openGroundAndTunnel,
                                timing: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label>Теплица: сроки</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.greenhouse.timing}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              greenhouse: {
                                ...prev.cultivationEnvironments!.greenhouse,
                                timing: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label>ОГ / парник: сорта и гибриды</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.openGroundAndTunnel.varieties}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              openGroundAndTunnel: {
                                ...prev.cultivationEnvironments!.openGroundAndTunnel,
                                varieties: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label>Теплица: сорта и гибриды</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.greenhouse.varieties}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              greenhouse: {
                                ...prev.cultivationEnvironments!.greenhouse,
                                varieties: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label>ОГ / парник: главные риски</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.openGroundAndTunnel.risks}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              openGroundAndTunnel: {
                                ...prev.cultivationEnvironments!.openGroundAndTunnel,
                                risks: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label>Теплица: главные риски</label>
                      <input
                        className="form-input"
                        value={passport.cultivationEnvironments.greenhouse.risks}
                        onChange={(e) => {
                          setPassportDirty(true);
                          setPassport((prev) => ({
                            ...prev,
                            cultivationEnvironments: {
                              ...prev.cultivationEnvironments!,
                              greenhouse: {
                                ...prev.cultivationEnvironments!.greenhouse,
                                risks: e.target.value,
                              },
                            },
                          }));
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ============ TAB 2: SITE & PLANTING (3–4) ============ */}
          {formTab === "seasons" && (
            <>
              <div className="form-section-box">
                <strong className="form-section-title">5. Уход по сезонам / фазам ({passport.seasonalCare.length} блоков)</strong>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {passport.seasonalCare.map((b, idx) => (
                    <div key={idx} className="form-sub-card">
                      <strong style={{ fontSize: "0.84rem", color: "var(--forest)" }}>{b.period}</strong>
                      <div className="form-grid" style={{ marginTop: 6 }}>
                        <div className="form-field">
                          <label>Обязательно делать</label>
                          <input className="form-input" value={b.mustDo} onChange={(e) => {
                            setPassportDirty(true);
                            const next = [...passport.seasonalCare];
                            next[idx] = { ...b, mustDo: e.target.value };
                            setPassport({ ...passport, seasonalCare: next });
                          }} />
                        </div>
                        <div className="form-field">
                          <label>Нельзя делать</label>
                          <input className="form-input" value={b.mustNotDo} onChange={(e) => {
                            setPassportDirty(true);
                            const next = [...passport.seasonalCare];
                            next[idx] = { ...b, mustNotDo: e.target.value };
                            setPassport({ ...passport, seasonalCare: next });
                          }} />
                        </div>
                        <div className="form-field">
                          <label>По ситуации</label>
                          <input className="form-input" value={b.optionalDo} onChange={(e) => {
                            setPassportDirty(true);
                            const next = [...passport.seasonalCare];
                            next[idx] = { ...b, optionalDo: e.target.value };
                            setPassport({ ...passport, seasonalCare: next });
                          }} />
                        </div>
                        <div className="form-field">
                          <label>Типичные риски</label>
                          <input className="form-input" value={b.risks} onChange={(e) => {
                            setPassportDirty(true);
                            const next = [...passport.seasonalCare];
                            next[idx] = { ...b, risks: e.target.value };
                            setPassport({ ...passport, seasonalCare: next });
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">6. Полив (в т.ч. перелив vs недолив)</strong>
                <div className="form-grid">
                  <div className="form-field">
                    <label>После посадки</label>
                    <input className="form-input" value={passport.watering.afterPlanting} onChange={(e) => patchGroup("watering", { afterPlanting: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Рост, цветение и налив</label>
                    <input className="form-input" value={passport.watering.growthAndFruiting} onChange={(e) => patchGroup("watering", { growthAndFruiting: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>В жару и в холод</label>
                    <input className="form-input" value={passport.watering.heatAndCold} onChange={(e) => patchGroup("watering", { heatAndCold: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Сокращение / влагозарядка</label>
                    <input className="form-input" value={passport.watering.reductionOrAutumn} onChange={(e) => patchGroup("watering", { reductionOrAutumn: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Признаки перелива</label>
                    <input className="form-input" value={passport.watering.overwateringSigns} onChange={(e) => patchGroup("watering", { overwateringSigns: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Признаки нехватки влаги</label>
                    <input className="form-input" value={passport.watering.underwateringSigns} onChange={(e) => patchGroup("watering", { underwateringSigns: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">7. Подкормки + месяцы ухода ({region.short_name})</strong>
                <div className="month-toggle-row" style={{ marginBottom: 8 }}>
                  {MONTH_SHORT.map((m, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`month-toggle ${careMonths.includes(num) ? "on" : ""}`}
                        onClick={() => toggleMonth(careMonths, setCareMonths, num)}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
                <div className="form-grid">
                  <div className="form-field full">
                    <label>Региональная заметка по уходу ({region.short_name})</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={careGuide} onChange={(e) => setCareGuide(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label>Первый год / старт</label>
                    <input className="form-input" value={passport.feeding.youngOrStart} onChange={(e) => patchGroup("feeding", { youngOrStart: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Взрослое / плодоношение</label>
                    <input className="form-input" value={passport.feeding.fruitingOrMature} onChange={(e) => patchGroup("feeding", { fruitingOrMature: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Правило азота (когда полезен/вреден)</label>
                    <input className="form-input" value={passport.feeding.nitrogenRule} onChange={(e) => patchGroup("feeding", { nitrogenRule: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Ключевые элементы (P/K/Ca/Mg)</label>
                    <input className="form-input" value={passport.feeding.keyElements} onChange={(e) => patchGroup("feeding", { keyElements: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Безопасная схема для новичка</label>
                    <input className="form-input" value={passport.feeding.safeBeginnerPlan} onChange={(e) => patchGroup("feeding", { safeBeginnerPlan: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Признаки дефицитов и перекорма</label>
                    <input className="form-input" value={passport.feeding.deficiencyAndExcess} onChange={(e) => patchGroup("feeding", { deficiencyAndExcess: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Готовые препараты и дозировки (минеральные / органо-минеральные)</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.feeding.mineralPreparations} onChange={(e) => patchGroup("feeding", { mineralPreparations: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Деревенские аналоги: навоз, трава, бродиловка, зола, компост</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.feeding.organicAnalogs} onChange={(e) => patchGroup("feeding", { organicAnalogs: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Несовместимость и запреты (что нельзя смешивать / вносить)</label>
                    <textarea className="form-textarea" style={{ minHeight: 48 }} value={passport.feeding.compatibilityWarnings} onChange={(e) => patchGroup("feeding", { compatibilityWarnings: e.target.value })} />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 3: PRUNING, PROTECTION, HARVEST, WINTER (8–13) ============ */}
          {formTab === "care" && (
            <>
              <div className="form-section-box">
                <strong className="form-section-title">8. Формировка, обрезка и опоры ({region.short_name})</strong>
                <div className="month-toggle-row" style={{ marginBottom: 8 }}>
                  {MONTH_SHORT.map((m, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`month-toggle ${pruningMonths.includes(num) ? "on" : ""}`}
                        onClick={() => toggleMonth(pruningMonths, setPruningMonths, num)}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
                <div className="form-grid">
                  <div className="form-field full">
                    <label>Региональная обрезка ({region.short_name})</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={pruningGuide} onChange={(e) => setPruningGuide(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label>Форма / опора</label>
                    <input className="form-input" value={passport.trainingAndPruning.formOrMethod} onChange={(e) => patchGroup("trainingAndPruning", { formOrMethod: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Формировка по годам</label>
                    <input className="form-input" value={passport.trainingAndPruning.youngAndYearly} onChange={(e) => patchGroup("trainingAndPruning", { youngAndYearly: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>На чём плодоносит</label>
                    <input className="form-input" value={passport.trainingAndPruning.fruitingWoodOrRules} onChange={(e) => patchGroup("trainingAndPruning", { fruitingWoodOrRules: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Сроки и безопасность</label>
                    <input className="form-input" value={passport.trainingAndPruning.timingAndSafety} onChange={(e) => patchGroup("trainingAndPruning", { timingAndSafety: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Удалять обязательно</label>
                    <input className="form-input" value={passport.trainingAndPruning.mustRemove} onChange={(e) => patchGroup("trainingAndPruning", { mustRemove: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Нельзя удалять без понимания</label>
                    <input className="form-input" value={passport.trainingAndPruning.mustNotRemove} onChange={(e) => patchGroup("trainingAndPruning", { mustNotRemove: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Общие принципы обрезки</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.trainingAndPruning.generalPrinciples} onChange={(e) => patchGroup("trainingAndPruning", { generalPrinciples: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Тонкости сортов и групп</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={passport.trainingAndPruning.varietyNuances} onChange={(e) => patchGroup("trainingAndPruning", { varietyNuances: e.target.value })} />
                  </div>
                </div>
                {passport.trainingAndPruning.trainingVariants?.length > 0 && (
                  <div className="form-inline-2" style={{ marginTop: 10 }}>
                    {passport.trainingAndPruning.trainingVariants.slice(0, 2).map((v, vIdx) => (
                      <div key={v.id} className="form-sub-card">
                        <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--forest)", marginBottom: 4 }}>
                          Вариант формировки #{vIdx + 1} (схема: {v.diagramKey})
                        </div>
                        <input
                          className="form-input"
                          style={{ marginBottom: 6 }}
                          value={v.name}
                          onChange={(e) => {
                            const next = passport.trainingAndPruning.trainingVariants.map((item, i) =>
                              i === vIdx ? { ...item, name: e.target.value } : item
                            );
                            patchGroup("trainingAndPruning", { trainingVariants: next });
                          }}
                        />
                        <textarea
                          className="form-textarea"
                          style={{ minHeight: 48 }}
                          value={v.summary}
                          onChange={(e) => {
                            const next = passport.trainingAndPruning.trainingVariants.map((item, i) =>
                              i === vIdx ? { ...item, summary: e.target.value } : item
                            );
                            patchGroup("trainingAndPruning", { trainingVariants: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">9. Цветение, опыление и завязь (обязателен для деревьев и винограда)</strong>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Опылители</label>
                    <input className="form-input" value={passport.pollinationAndFruiting?.pollinators || ""} onChange={(e) => patchGroup("pollinationAndFruiting", { pollinators: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Проблемы опыления</label>
                    <input className="form-input" value={passport.pollinationAndFruiting?.pollinationIssues || ""} onChange={(e) => patchGroup("pollinationAndFruiting", { pollinationIssues: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Нормировка и периодичность</label>
                    <input className="form-input" value={passport.pollinationAndFruiting?.thinningAndPeriodicity || ""} onChange={(e) => patchGroup("pollinationAndFruiting", { thinningAndPeriodicity: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Факторы качества</label>
                    <input className="form-input" value={passport.pollinationAndFruiting?.qualityFactors || ""} onChange={(e) => patchGroup("pollinationAndFruiting", { qualityFactors: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">10. Болезни, вредители и отличие от стрессов</strong>
                <div className="month-toggle-row" style={{ marginBottom: 8 }}>
                  {MONTH_SHORT.map((m, idx) => {
                    const num = idx + 1;
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`month-toggle ${treatmentMonths.includes(num) ? "on" : ""}`}
                        onClick={() => toggleMonth(treatmentMonths, setTreatmentMonths, num)}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
                <div className="form-grid">
                  <div className="form-field full">
                    <label>Схема обработок ({region.short_name})</label>
                    <textarea className="form-textarea" style={{ minHeight: 54 }} value={treatmentGuide} onChange={(e) => setTreatmentGuide(e.target.value)} />
                  </div>
                  <div className="form-field">
                    <label>Главные болезни</label>
                    <input className="form-input" value={passport.pestsAndDiseases.mainDiseases} onChange={(e) => patchGroup("pestsAndDiseases", { mainDiseases: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Главные вредители</label>
                    <input className="form-input" value={passport.pestsAndDiseases.mainPests} onChange={(e) => patchGroup("pestsAndDiseases", { mainPests: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Чаще всего в выбранном регионе</label>
                    <input className="form-input" value={passport.pestsAndDiseases.regionalHotspots} onChange={(e) => patchGroup("pestsAndDiseases", { regionalHotspots: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Ранние симптомы</label>
                    <input className="form-input" value={passport.pestsAndDiseases.earlySymptoms} onChange={(e) => patchGroup("pestsAndDiseases", { earlySymptoms: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Профилактика</label>
                    <input className="form-input" value={passport.pestsAndDiseases.prevention} onChange={(e) => patchGroup("pestsAndDiseases", { prevention: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Первые действия</label>
                    <input className="form-input" value={passport.pestsAndDiseases.firstActions} onChange={(e) => patchGroup("pestsAndDiseases", { firstActions: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Отличие болезни от дефицита/ожога/холода/перелива</label>
                    <input className="form-input" value={passport.pestsAndDiseases.stressDifferential} onChange={(e) => patchGroup("pestsAndDiseases", { stressDifferential: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">11–13. Урожай, после уборки и перезимовка</strong>
                <div className="month-toggle-row" style={{ marginBottom: 8 }}>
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
                <div className="form-grid">
                  <div className="form-field">
                    <label>Окно сбора / цветения</label>
                    <input className="form-input" value={passport.harvestAndStorage.firstAndWindow} onChange={(e) => patchGroup("harvestAndStorage", { firstAndWindow: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Признаки зрелости</label>
                    <input className="form-input" value={passport.harvestAndStorage.ripenessSigns} onChange={(e) => patchGroup("harvestAndStorage", { ripenessSigns: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Правила сбора</label>
                    <input className="form-input" value={passport.harvestAndStorage.pickingRules} onChange={(e) => patchGroup("harvestAndStorage", { pickingRules: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Нормальный урожай для новичка</label>
                    <input className="form-input" value={passport.harvestAndStorage.beginnerYieldNorm} onChange={(e) => patchGroup("harvestAndStorage", { beginnerYieldNorm: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Хранение и переработка</label>
                    <input className="form-input" value={passport.harvestAndStorage.storageAndProcessing} onChange={(e) => patchGroup("harvestAndStorage", { storageAndProcessing: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>После уборки: санитария</label>
                    <input className="form-input" value={passport.postHarvest.cleanupAndSanitation} onChange={(e) => patchGroup("postHarvest", { cleanupAndSanitation: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>После уборки: почва / питание</label>
                    <input className="form-input" value={passport.postHarvest.soilOrNutrition} onChange={(e) => patchGroup("postHarvest", { soilOrNutrition: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label>Подготовка к следующему сезону</label>
                    <input className="form-input" value={passport.postHarvest.nextSeasonPrep} onChange={(e) => patchGroup("postHarvest", { nextSeasonPrep: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Зимовка: нужно ли укрытие</label>
                    <input className="form-input" value={passport.wintering?.shelterNeeded || ""} onChange={(e) => patchGroup("wintering", { shelterNeeded: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Зимовка: главные угрозы</label>
                    <input className="form-input" value={passport.wintering?.threatList || ""} onChange={(e) => patchGroup("wintering", { threatList: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Как и когда укрывать</label>
                    <input className="form-input" value={passport.wintering?.prepAndCover || ""} onChange={(e) => patchGroup("wintering", { prepAndCover: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Когда и как снимать весной</label>
                    <input className="form-input" value={passport.wintering?.springUncover || ""} onChange={(e) => patchGroup("wintering", { springUncover: e.target.value })} />
                  </div>
                  <div className="form-field full">
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={shelterReq}
                        onChange={(e) => setShelterReq(e.target.checked)}
                        style={{ width: 17, height: 17 }}
                      />
                      Требуется зимнее укрытие в регионе «{region.short_name}»
                    </label>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 4: MISTAKES & DIAGNOSTICS (14–15) ============ */}
          {formTab === "diagnosis" && (
            <>
              <div className="form-section-box">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong className="form-section-title" style={{ margin: 0 }}>
                    14. Типичные ошибки новичков ({passport.beginnerMistakes.length}/10)
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setPassportDirty(true);
                      setPassport((prev) => ({
                        ...prev,
                        beginnerMistakes: [
                          ...prev.beginnerMistakes,
                          { mistake: "", consequence: "", fix: "" },
                        ],
                      }));
                    }}
                  >
                    <Plus size={13} /> Добавить
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {passport.beginnerMistakes.map((m, idx) => (
                    <div key={idx} className="form-sub-card">
                      <div className="form-inline-4">
                        <input className="form-input" placeholder="Ошибка" value={m.mistake} onChange={(e) => updateMistake(idx, { mistake: e.target.value })} />
                        <input className="form-input" placeholder="Последствие" value={m.consequence} onChange={(e) => updateMistake(idx, { consequence: e.target.value })} />
                        <input className="form-input" placeholder="Как правильно" value={m.fix} onChange={(e) => updateMistake(idx, { fix: e.target.value })} />
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setPassportDirty(true);
                            setPassport((prev) => ({
                              ...prev,
                              beginnerMistakes: prev.beginnerMistakes.filter((_, i) => i !== idx),
                            }));
                          }}
                          title="Удалить ошибку"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-section-box">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong className="form-section-title" style={{ margin: 0 }}>
                    15. Таблица быстрой диагностики ({passport.diagnostics.length} строк)
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setPassportDirty(true);
                      setPassport((prev) => ({
                        ...prev,
                        diagnostics: [
                          ...prev.diagnostics,
                          { symptom: "", cause: "", checkFirst: "", action: "" },
                        ],
                      }));
                    }}
                  >
                    <Plus size={13} /> Добавить
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {passport.diagnostics.map((d, idx) => (
                    <div key={idx} className="form-sub-card">
                      <div className="form-inline-5">
                        <input className="form-input" placeholder="Симптом" value={d.symptom} onChange={(e) => updateDiagnostic(idx, { symptom: e.target.value })} />
                        <input className="form-input" placeholder="Причина" value={d.cause} onChange={(e) => updateDiagnostic(idx, { cause: e.target.value })} />
                        <input className="form-input" placeholder="Что проверить" value={d.checkFirst} onChange={(e) => updateDiagnostic(idx, { checkFirst: e.target.value })} />
                        <input className="form-input" placeholder="Что делать" value={d.action} onChange={(e) => updateDiagnostic(idx, { action: e.target.value })} />
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setPassportDirty(true);
                            setPassport((prev) => ({
                              ...prev,
                              diagnostics: prev.diagnostics.filter((_, i) => i !== idx),
                            }));
                          }}
                          title="Удалить строку"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 5: CALENDAR & BEGINNER PLAN (16–17) ============ */}
          {formTab === "plan" && (
            <>
              <div className="form-section-box">
                <strong className="form-section-title">17. Минимальный безопасный план для новичка</strong>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Обязательно (по строке на пункт)</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 82 }}
                      value={passport.beginnerPlan.mustDo.join("\n")}
                      onChange={(e) => {
                        setPassportDirty(true);
                        setPassport({
                          ...passport,
                          beginnerPlan: {
                            ...passport.beginnerPlan,
                            mustDo: e.target.value.split("\n"),
                          },
                        });
                      }}
                    />
                  </div>
                  <div className="form-field">
                    <label>Желательно (по строке на пункт)</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 82 }}
                      value={passport.beginnerPlan.niceToHave.join("\n")}
                      onChange={(e) => {
                        setPassportDirty(true);
                        setPassport({
                          ...passport,
                          beginnerPlan: {
                            ...passport.beginnerPlan,
                            niceToHave: e.target.value.split("\n"),
                          },
                        });
                      }}
                    />
                  </div>
                  <div className="form-field">
                    <label>Можно пропустить в 1-й год</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 68 }}
                      value={passport.beginnerPlan.skipFirstYear.join("\n")}
                      onChange={(e) => {
                        setPassportDirty(true);
                        setPassport({
                          ...passport,
                          beginnerPlan: {
                            ...passport.beginnerPlan,
                            skipFirstYear: e.target.value.split("\n"),
                          },
                        });
                      }}
                    />
                  </div>
                  <div className="form-field">
                    <label>Самый простой рабочий сценарий</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: 68 }}
                      value={passport.beginnerPlan.simpleScenario}
                      onChange={(e) => {
                        setPassportDirty(true);
                        setPassport({
                          ...passport,
                          beginnerPlan: {
                            ...passport.beginnerPlan,
                            simpleScenario: e.target.value,
                          },
                        });
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section-box">
                <strong className="form-section-title">16. Помесячный календарь (12 месяцев)</strong>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {passport.monthlyCalendar.map((row) => (
                    <div key={row.month} className="form-sub-card">
                      <div className="form-inline-cal">
                        <strong style={{ fontSize: "0.8rem" }}>{MONTH_FULL[row.month - 1]}</strong>
                        <input className="form-input" placeholder="Что делать" value={row.tasks} onChange={(e) => updateCalendarRow(row.month, { tasks: e.target.value })} />
                        <input className="form-input" placeholder="На что смотреть" value={row.attention} onChange={(e) => updateCalendarRow(row.month, { attention: e.target.value })} />
                        <input className="form-input" placeholder="Критичные риски" value={row.criticalRisks} onChange={(e) => updateCalendarRow(row.month, { criticalRisks: e.target.value })} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Extra fields shown inside basics for site & planting specs */}
          {formTab === "basics" && (
            <div className="form-section-box">
              <strong className="form-section-title">3–4. Место, почва, посадка и параметры ямы</strong>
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
                  <label>Зимостойкость (°C) / Шаг (см)</label>
                  <div className="form-inline-2">
                    <input type="number" className="form-input" value={frostC} onChange={(e) => setFrostC(Number(e.target.value))} />
                    <input type="number" className="form-input" value={spacingCm} onChange={(e) => setSpacingCm(Number(e.target.value))} />
                  </div>
                </div>
                <div className="form-field">
                  <label>Яма Ш×Г (см) / Шейка (см)</label>
                  <div className="form-inline-3">
                    <input type="number" className="form-input" value={pitWidthCm} onChange={(e) => setPitWidthCm(Number(e.target.value))} />
                    <input type="number" className="form-input" value={pitDepthCm} onChange={(e) => setPitDepthCm(Number(e.target.value))} />
                    <input type="number" className="form-input" value={collarOffset} onChange={(e) => setCollarOffset(Number(e.target.value))} />
                  </div>
                </div>
                <div className="form-field">
                  <label>Микроклимат и температура</label>
                  <input className="form-input" value={passport.siteAndConditions.microclimateAndTemp} onChange={(e) => patchGroup("siteAndConditions", { microclimateAndTemp: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>УГВ и рельеф</label>
                  <input className="form-input" value={passport.siteAndConditions.groundwaterAndRelief} onChange={(e) => patchGroup("siteAndConditions", { groundwaterAndRelief: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Хорошие соседи</label>
                  <input className="form-input" value={passport.siteAndConditions.companionsGood} onChange={(e) => patchGroup("siteAndConditions", { companionsGood: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Плохие соседи</label>
                  <input className="form-input" value={passport.siteAndConditions.companionsBad} onChange={(e) => patchGroup("siteAndConditions", { companionsBad: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Месяцы и памятка посадки ({region.short_name})</label>
                  <div className="month-toggle-row" style={{ marginBottom: 6 }}>
                    {MONTH_SHORT.map((m, idx) => {
                      const num = idx + 1;
                      return (
                        <button
                          key={m}
                          type="button"
                          className={`month-toggle ${plantingMonths.includes(num) ? "on" : ""}`}
                          onClick={() => toggleMonth(plantingMonths, setPlantingMonths, num)}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                  <textarea className="form-textarea" style={{ minHeight: 54 }} value={plantingGuide} onChange={(e) => setPlantingGuide(e.target.value)} />
                </div>
                <div className="form-field full">
                  <label>Региональные особенности</label>
                  <input className="form-input" value={regionalNotes} onChange={(e) => setRegionalNotes(e.target.value)} />
                </div>
              </div>
            </div>
          )}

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
