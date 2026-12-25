"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  Compass,
  Download,
  Flower2,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Plus,
  Recycle,
  Search,
  ShieldAlert,
  Snowflake,
  Star,
  Sun,
  Thermometer,
  Wrench,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CropCategory,
  CropWithRegion,
  MONTH_FULL,
  MONTH_SHORT,
  Region,
} from "@/lib/types";
import {
  getCropMonthPhoto,
  getRegionMonthTemp,
  getRussianDateInfo,
  getSeasonAlmanac,
  hasShelterPhotoForMonth,
  isShelterSeasonMonth,
  SeasonKey,
} from "@/lib/climate";
import {
  emptyMyGarden,
  loadMyGarden,
  saveMyGarden,
  toggleMyGardenCrop,
  toggleMyGardenTask,
  updateMyGardenPlant,
  type MyGardenPlant,
  type MyGardenState,
} from "@/lib/my-garden";
import CropDetailView from "./CropDetailView";
import SummaryCalendarView from "./SummaryCalendarView";
import RegionsManagerView from "./RegionsManagerView";
import CompostOrganicsView from "./CompostOrganicsView";
import GardenToolsView from "./GardenToolsView";
import CropFormModal from "./CropFormModal";
import pkg from "../../package.json";

interface Props {
  initialRegions: Region[];
  initialCrops: CropWithRegion[];
}

type MainTab = "catalog" | "calendar" | "tools" | "compost" | "regions";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function SadAtlasApp({ initialRegions, initialCrops }: Props) {
  const dateInfo = useMemo(() => getRussianDateInfo(), []);
  const [regions, setRegions] = useState<Region[]>(initialRegions);
  const [regionSlug, setRegionSlug] = useState<string>(initialRegions[0]?.slug ?? "central");
  const [crops, setCrops] = useState<CropWithRegion[]>(initialCrops);
  const [tab, setTab] = useState<MainTab>("catalog");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CropCategory | "all" | "my-garden">("all");
  const [catalogMonth, setCatalogMonth] = useState<number>(dateInfo.month);
  const [catalogShelterMode, setCatalogShelterMode] = useState<"auto" | "off" | "on">("auto");
  const [selectedCrop, setSelectedCrop] = useState<CropWithRegion | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<CropWithRegion | null>(null);
  const [loading, setLoading] = useState(false);
  const [myGarden, setMyGarden] = useState<MyGardenState>(() => emptyMyGarden());
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setMyGarden(loadMyGarden());
  }, []);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const updateMyGarden = useCallback((updater: (prev: MyGardenState) => MyGardenState) => {
    setMyGarden((prev) => {
      const next = updater(prev);
      saveMyGarden(next);
      return next;
    });
  }, []);

  const handleToggleMyGarden = useCallback(
    (slug: string) => updateMyGarden((prev) => toggleMyGardenCrop(prev, slug)),
    [updateMyGarden]
  );

  const handleUpdateMyGardenPlant = useCallback(
    (slug: string, patch: Partial<MyGardenPlant>) =>
      updateMyGarden((prev) => updateMyGardenPlant(prev, slug, patch)),
    [updateMyGarden]
  );

  const handleToggleTask = useCallback(
    (taskKey: string) => updateMyGarden((prev) => toggleMyGardenTask(prev, taskKey)),
    [updateMyGarden]
  );

  const handleImportMyGarden = useCallback(
    (next: MyGardenState) => {
      setMyGarden(next);
      saveMyGarden(next);
    },
    []
  );

  const handleResetMyGarden = useCallback(() => {
    const empty = emptyMyGarden();
    setMyGarden(empty);
    saveMyGarden(empty);
  }, []);

  const myGardenCount = useMemo(() => Object.keys(myGarden.plants).length, [myGarden.plants]);

  const activeRegion = useMemo(
    () => regions.find((r) => r.slug === regionSlug) || regions[0],
    [regions, regionSlug]
  );

  const currentTemp = useMemo(
    () => (activeRegion ? getRegionMonthTemp(activeRegion, dateInfo.month) : null),
    [activeRegion, dateInfo.month]
  );

  const almanacTemp = useMemo(
    () => (activeRegion ? getRegionMonthTemp(activeRegion, catalogMonth) : null),
    [activeRegion, catalogMonth]
  );

  const seasonAlmanac = useMemo(
    () => (activeRegion ? getSeasonAlmanac(catalogMonth, activeRegion) : null),
    [activeRegion, catalogMonth]
  );

  const activeMonthCropsCount = useMemo(() => {
    const m = catalogMonth;
    return crops.filter((c) => {
      const s = c.schedule;
      return (
        s.planting_months.includes(m) ||
        s.pruning_months.includes(m) ||
        s.treatment_months.includes(m) ||
        s.care_months.includes(m) ||
        s.harvest_months.includes(m)
      );
    }).length;
  }, [crops, catalogMonth]);

  const fetchCrops = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/crops?region=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.crops)) {
        setCrops(data.crops);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCropDetail = useCallback(async (cropId: number, slug: string) => {
    const res = await fetch(`/api/crops/${cropId}?region=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    const data = await res.json();
    if (res.ok && data.crop) {
      setSelectedCrop(data.crop);
    }
  }, []);

  const fetchRegions = useCallback(async () => {
    const res = await fetch("/api/regions", { cache: "no-store" });
    const data = await res.json();
    if (res.ok && Array.isArray(data.regions)) {
      setRegions(data.regions);
    }
  }, []);

  const handleRegionChange = useCallback(
    async (newSlug: string) => {
      setRegionSlug(newSlug);
      await fetchCrops(newSlug);
      if (selectedCrop) {
        await fetchCropDetail(selectedCrop.id, newSlug);
      }
    },
    [fetchCrops, fetchCropDetail, selectedCrop]
  );

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops.filter((c) => {
      if (category === "my-garden") {
        if (!myGarden.plants[c.slug]) return false;
      } else if (category !== "all" && c.category !== category) {
        return false;
      }
      if (!q) return true;
      const hay =
        `${c.name} ${c.latin_name} ${c.short_desc} ${c.schedule.recommended_cultivars}`.toLowerCase();
      return hay.includes(q);
    });
  }, [crops, category, search, myGarden.plants]);

  async function openCrop(crop: CropWithRegion) {
    setSelectedCrop(crop);
    window.scrollTo({ top: 0, behavior: "smooth" });
    await fetchCropDetail(crop.id, regionSlug);
  }

  async function handleDeleteCrop(cropId: number) {
    await fetch(`/api/crops/${cropId}`, { method: "DELETE" });
    setSelectedCrop(null);
    await fetchCrops(regionSlug);
  }

  async function handleSavedCrop(saved: CropWithRegion) {
    setModalOpen(false);
    setEditingCrop(null);
    await fetchCrops(regionSlug);
    if (selectedCrop || editingCrop) {
      await fetchCropDetail(saved.id, regionSlug);
    } else {
      await openCrop(saved);
    }
  }

  const isCatalogWinter = catalogMonth === 12 || catalogMonth <= 2;
  const isCatalogShelterSeason = isShelterSeasonMonth(catalogMonth);

  function getMonthCardVisual(crop: CropWithRegion): { src: string; sheltered: boolean } {
    const wantsShelter =
      isCatalogShelterSeason &&
      (catalogShelterMode === "on" ||
        (catalogShelterMode === "auto" && isCatalogWinter && crop.schedule.winter_shelter_required));
    const sheltered = wantsShelter && hasShelterPhotoForMonth(crop.slug, catalogMonth);
    const src = getCropMonthPhoto(crop.slug, crop.cover_image, catalogMonth, sheltered);
    return { src, sheltered };
  }

  function renderSeasonIcon(season: SeasonKey) {
    if (season === "winter") return <Snowflake size={15} />;
    if (season === "spring") return <Flower2 size={15} />;
    if (season === "summer") return <Sun size={15} />;
    return <Leaf size={15} />;
  }

  return (
    <div className="app-shell">
      {/* Persistent Top Navigation */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => {
              setSelectedCrop(null);
              setTab("catalog");
            }}
          >
            <span className="brand-mark">
              <Leaf size={20} />
            </span>
            <div>
              <div className="brand-name">Garden-Book</div>
              <div className="brand-sub">Агрономический справочник</div>
            </div>
          </button>

          <nav className="nav-tabs" aria-label="Основная навигация">
            <button
              type="button"
              className={`nav-tab ${!selectedCrop && tab === "catalog" ? "active" : ""}`}
              onClick={() => {
                setSelectedCrop(null);
                setTab("catalog");
              }}
              id="nav-catalog"
            >
              <BookOpen size={15} /> Каталог ({crops.length})
            </button>
            <button
              type="button"
              className={`nav-tab ${!selectedCrop && tab === "calendar" ? "active" : ""}`}
              onClick={() => {
                setSelectedCrop(null);
                setTab("calendar");
              }}
              id="nav-calendar"
            >
              <CalendarRange size={15} /> Сводный календарь
            </button>
            <button
              type="button"
              className={`nav-tab ${!selectedCrop && tab === "tools" ? "active" : ""}`}
              onClick={() => {
                setSelectedCrop(null);
                setTab("tools");
              }}
              id="nav-tools"
            >
              <Wrench size={15} /> Инструменты
            </button>
            <button
              type="button"
              className={`nav-tab ${!selectedCrop && tab === "compost" ? "active" : ""}`}
              onClick={() => {
                setSelectedCrop(null);
                setTab("compost");
              }}
              id="nav-compost"
            >
              <Recycle size={15} /> Компост и органика
            </button>
            <button
              type="button"
              className={`nav-tab ${!selectedCrop && tab === "regions" ? "active" : ""}`}
              onClick={() => {
                setSelectedCrop(null);
                setTab("regions");
              }}
              id="nav-regions"
            >
              <Compass size={15} /> Регионы ({regions.length})
            </button>
          </nav>

          <div className="topbar-controls">
            <label className="region-picker" title="Выбор климатического региона">
              <MapPin size={15} color="var(--forest)" />
              <select
                value={regionSlug}
                onChange={(e) => handleRegionChange(e.target.value)}
                aria-label="Климатический регион"
                id="global-region-select"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.slug}>
                    {r.short_name} ({r.climate_zone})
                  </option>
                ))}
              </select>
            </label>

            {currentTemp && (
              <span
                className="temp-chip"
                title={`Типичный диапазон температур в регионе «${activeRegion?.short_name}» в месяце ${dateInfo.monthName}`}
                id="header-region-temp"
              >
                <Thermometer size={14} />
                {MONTH_SHORT[dateInfo.month - 1]}: {currentTemp.label}
              </span>
            )}

            {installEvent && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  await installEvent.prompt();
                  setInstallEvent(null);
                }}
                id="pwa-install-btn"
              >
                <Download size={14} /> Установить
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingCrop(null);
                setModalOpen(true);
              }}
              id="open-add-crop-btn"
            >
              <Plus size={15} /> Добавить культуру
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {selectedCrop && activeRegion ? (
          <CropDetailView
            crop={selectedCrop}
            region={activeRegion}
            initialMonth={catalogMonth}
            inMyGarden={Boolean(myGarden.plants[selectedCrop.slug])}
            onToggleMyGarden={handleToggleMyGarden}
            onBack={() => setSelectedCrop(null)}
            onEdit={(c) => {
              setEditingCrop(c);
              setModalOpen(true);
            }}
            onDelete={handleDeleteCrop}
            onRefreshCrop={() => fetchCropDetail(selectedCrop.id, regionSlug)}
            onOpenCompost={() => {
              setSelectedCrop(null);
              setTab("compost");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : (
          <>
            {/* Stylish Current-Season Almanac Strip on Start Page */}
            {tab === "catalog" && seasonAlmanac && activeRegion && almanacTemp && (
              <section
                className={`season-almanac season-${seasonAlmanac.seasonKey}`}
                aria-label="Советы выбранного сезона"
                id="seasonal-almanac-banner"
              >
                <div>
                  <div className="almanac-eyebrow">
                    {renderSeasonIcon(seasonAlmanac.seasonKey)}
                    {seasonAlmanac.seasonLabel} ·{" "}
                    {catalogMonth === dateInfo.month
                      ? dateInfo.formattedDate
                      : MONTH_FULL[catalogMonth - 1]}{" "}
                    · {activeRegion.short_name} ({almanacTemp.label})
                  </div>
                  <h2 className="almanac-title">{seasonAlmanac.headline}</h2>
                  <p className="almanac-text">{seasonAlmanac.summary}</p>
                  <div className="almanac-actions">
                    {seasonAlmanac.actions.map((act) => (
                      <span key={act} className="almanac-chip">
                        {act}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="almanac-aside">
                  <div style={{ textAlign: "right", fontSize: "0.8rem", color: "var(--ink-secondary)" }}>
                    Активных работ ({MONTH_SHORT[catalogMonth - 1]}):{" "}
                    <strong style={{ color: "var(--forest)" }}>
                      {activeMonthCropsCount} из {crops.length}
                    </strong>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {catalogMonth !== dateInfo.month && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setCatalogMonth(dateInfo.month)}
                      >
                        Сегодня
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setTab("calendar")}
                    >
                      План на {MONTH_FULL[catalogMonth - 1].toLowerCase()} <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Active Region Context Banner */}
            {activeRegion && (
              <section className="region-context-bar" aria-label="Параметры выбранного региона">
                <div className="region-context-main">
                  <h1>
                    {tab === "catalog"
                      ? `Садовые культуры — ${activeRegion.short_name}`
                      : tab === "calendar"
                      ? `Сводный календарь работ — ${activeRegion.short_name}`
                      : tab === "tools"
                      ? `Инструменты садовода — ${activeRegion.short_name}`
                      : tab === "compost"
                      ? `Компост и органика — ${activeRegion.short_name}`
                      : "Управление климатическими регионами"}
                  </h1>
                  <p className="region-context-sub">{activeRegion.notes}</p>
                </div>

                <div className="region-metrics">
                  {currentTemp && (
                    <div className="region-metric">
                      <div className="region-metric-label">{dateInfo.monthName}</div>
                      <div className="region-metric-val">{currentTemp.label}</div>
                    </div>
                  )}
                  <div className="region-metric">
                    <div className="region-metric-label">Климат / Зона</div>
                    <div className="region-metric-val">{activeRegion.climate_zone}</div>
                  </div>
                  <div className="region-metric">
                    <div className="region-metric-label">Весной до</div>
                    <div className="region-metric-val">{activeRegion.avg_last_frost}</div>
                  </div>
                  <div className="region-metric">
                    <div className="region-metric-label">Зимний мин.</div>
                    <div className="region-metric-val">{activeRegion.winter_min_c} °C</div>
                  </div>
                </div>
              </section>
            )}

            {/* CATALOG TAB */}
            {tab === "catalog" && (
              <section>
                <div className="catalog-toolbar">
                  <div className="search-box">
                    <Search size={16} />
                    <input
                      type="search"
                      className="search-input"
                      placeholder="Поиск культуры, сорта или латинского названия..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      id="catalog-search-input"
                    />
                  </div>

                  {/* 12-Month Photo Switcher across the entire garden */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <div className="season-view-switch" role="group" aria-label="Месяц фото в каталоге">
                      {MONTH_SHORT.map((mLabel, idx) => {
                        const mNum = idx + 1;
                        const isNow = mNum === dateInfo.month;
                        return (
                          <button
                            key={mLabel}
                            type="button"
                            className={`season-view-btn ${catalogMonth === mNum ? "active" : ""} ${isNow ? "is-now" : ""}`}
                            onClick={() => setCatalogMonth(mNum)}
                            title={
                              isNow
                                ? `${MONTH_FULL[idx]} (текущий месяц)`
                                : `Показать сад в месяце ${MONTH_FULL[idx]}`
                            }
                          >
                            {mLabel}
                          </button>
                        );
                      })}
                    </div>

                    {isCatalogShelterSeason && (
                      <div className="season-view-switch" role="group" aria-label="Режим зимнего укрытия">
                        {(
                          [
                            ["off", "Без укрытия"],
                            ["auto", "По региону"],
                            ["on", "С укрытием"],
                          ] as ["off" | "auto" | "on", string][]
                        ).map(([mode, label]) => (
                          <button
                            key={mode}
                            type="button"
                            className={`season-view-btn ${catalogShelterMode === mode ? "active" : ""}`}
                            onClick={() => setCatalogShelterMode(mode)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="category-pills" style={{ marginBottom: 20 }}>
                  <button
                    type="button"
                    className={`pill-btn ${category === "all" ? "active" : ""}`}
                    onClick={() => setCategory("all")}
                  >
                    Все ({crops.length})
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${category === "my-garden" ? "active" : ""}`}
                    onClick={() => setCategory("my-garden")}
                    id="filter-my-garden-btn"
                  >
                    ⭐ Мой сад ({myGardenCount})
                  </button>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`pill-btn ${category === key ? "active" : ""}`}
                      onClick={() => setCategory(key as CropCategory)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {loading && (
                  <p style={{ fontSize: "0.85rem", color: "var(--ink-muted)", marginBottom: 12 }}>
                    Пересчёт сроков для региона «{activeRegion?.short_name}»...
                  </p>
                )}

                {filteredCrops.length === 0 ? (
                  <div
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-lg)",
                      padding: 40,
                      textAlign: "center",
                    }}
                  >
                    <h3 style={{ marginBottom: 8 }}>Ничего не найдено</h3>
                    <p style={{ color: "var(--ink-secondary)", marginBottom: 16 }}>
                      {category === "my-garden"
                        ? "В «Моём саду» пока пусто — нажмите ★ на карточках ваших культур."
                        : "Попробуйте изменить фильтр или добавьте новую культуру в каталог."}
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        if (category === "my-garden") {
                          setCategory("all");
                        } else {
                          setEditingCrop(null);
                          setModalOpen(true);
                        }
                      }}
                    >
                      {category === "my-garden" ? "Показать все культуры" : (<><Plus size={15} /> Добавить культуру</>)}
                    </button>
                  </div>
                ) : (
                  <div className="crops-grid">
                    {filteredCrops.map((crop) => {
                      const s = crop.schedule;
                      const cardVisual = getMonthCardVisual(crop);
                      const inGarden = Boolean(myGarden.plants[crop.slug]);
                      return (
                        <article
                          key={crop.id}
                          className="crop-card"
                          onClick={() => openCrop(crop)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") openCrop(crop);
                          }}
                          id={`crop-card-${crop.slug}`}
                        >
                          <div className="crop-card-media">
                            <img
                              src={cardVisual.src}
                              alt={`${crop.name} — ${MONTH_FULL[catalogMonth - 1]}${cardVisual.sheltered ? " (с укрытием)" : ""}`}
                              loading="lazy"
                            />
                            <button
                              type="button"
                              className={`star-btn ${inGarden ? "is-active" : ""}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleMyGarden(crop.slug);
                              }}
                              aria-label={inGarden ? `Убрать ${crop.name} из Моего сада` : `Добавить ${crop.name} в Мой сад`}
                              title={inGarden ? "В моём саду (убрать)" : "Добавить в Мой сад"}
                            >
                              <Star size={15} fill={inGarden ? "#d99a1e" : "none"} />
                            </button>
                            <div className="crop-card-badges">
                              <span className="badge-glass">
                                {CATEGORY_LABELS[crop.category]} · {MONTH_SHORT[catalogMonth - 1]}
                              </span>
                              {(cardVisual.sheltered || s.winter_shelter_required) && (
                                <span className="badge-shelter">
                                  <ShieldAlert size={12} />{" "}
                                  {cardVisual.sheltered ? "С укрытием" : "Укрытие"}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="crop-card-body">
                            <div>
                              <div className="crop-card-title-row">
                                <h2 className="crop-card-title">{crop.name}</h2>
                                <span
                                  style={{
                                    fontSize: "0.73rem",
                                    color: "var(--ink-muted)",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 3,
                                  }}
                                  title="Медиафайлов в галерее"
                                >
                                  <ImageIcon size={12} /> {crop.media_count}
                                </span>
                              </div>
                              {crop.latin_name && (
                                <div className="crop-card-latin">{crop.latin_name}</div>
                              )}
                            </div>

                            <p className="crop-card-desc">{crop.short_desc}</p>

                            <div className="crop-card-specs">
                              <div className="crop-card-spec-item">
                                <span>Посадка</span>
                                <strong>
                                  {s.planting_months.map((m) => MONTH_SHORT[m - 1]).join(", ") || "—"}
                                </strong>
                              </div>
                              <div className="crop-card-spec-item">
                                <span>Обрезка</span>
                                <strong>
                                  {s.pruning_months.map((m) => MONTH_SHORT[m - 1]).join(", ") || "—"}
                                </strong>
                              </div>
                              <div className="crop-card-spec-item">
                                <span>Морозост.</span>
                                <strong>до {crop.frost_hardiness_c} °C</strong>
                              </div>
                            </div>

                            {/* Compact 12-Month Regional Activity Sparkline */}
                            <div className="mini-timeline" aria-label="Годовой график работ">
                              {MONTH_SHORT.map((mLabel, idx) => {
                                const m = idx + 1;
                                const isSelected = m === catalogMonth;
                                const isNow = m === dateInfo.month;
                                return (
                                  <div key={mLabel} className="mini-month">
                                    <div className="mini-month-dots">
                                      {s.planting_months.includes(m) && (
                                        <span className="mini-dot dot-plant" title="Посадка" />
                                      )}
                                      {s.pruning_months.includes(m) && (
                                        <span className="mini-dot dot-prune" title="Обрезка" />
                                      )}
                                      {s.treatment_months.includes(m) && (
                                        <span className="mini-dot dot-treat" title="Обработка" />
                                      )}
                                      {s.harvest_months.includes(m) && (
                                        <span className="mini-dot dot-harvest" title="Урожай" />
                                      )}
                                    </div>
                                    <span
                                      className="mini-month-label"
                                      style={
                                        isSelected
                                          ? {
                                              color: "var(--forest)",
                                              fontWeight: 900,
                                              textDecoration: isNow ? "underline" : "none",
                                            }
                                          : isNow
                                          ? { textDecoration: "underline", fontWeight: 700 }
                                          : undefined
                                      }
                                    >
                                      {mLabel[0]}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* SUMMARY CALENDAR TAB */}
            {tab === "calendar" && activeRegion && (
              <SummaryCalendarView
                crops={crops}
                region={activeRegion}
                onSelectCrop={openCrop}
                myGarden={myGarden}
                onToggleMyGarden={handleToggleMyGarden}
                onUpdateMyGardenPlant={handleUpdateMyGardenPlant}
                onToggleTask={handleToggleTask}
                onImportMyGarden={handleImportMyGarden}
              />
            )}

            {/* GARDEN TOOLS TAB */}
            {tab === "tools" && (
              <GardenToolsView
                crops={crops}
                onSelectCrop={openCrop}
              />
            )}

            {/* COMPOST & ORGANICS TAB */}
            {tab === "compost" && activeRegion && (
              <CompostOrganicsView
                region={activeRegion}
                activeMonth={catalogMonth}
                onBackToCatalog={() => setTab("catalog")}
              />
            )}

            {/* REGIONS MANAGER TAB */}
            {tab === "regions" && (
              <RegionsManagerView
                regions={regions}
                activeRegionSlug={regionSlug}
                onSelectRegion={(slug) => {
                  handleRegionChange(slug);
                  setTab("catalog");
                }}
                onRegionsChanged={fetchRegions}
                myGarden={myGarden}
                onImportMyGarden={handleImportMyGarden}
                onResetMyGarden={handleResetMyGarden}
              />
            )}
          </>
        )}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <strong>Garden-Book</strong>
            <a
              href={`https://github.com/standhaftsohnsergius/Garden-Book/releases/tag/v${pkg.version}`}
              target="_blank"
              rel="noopener noreferrer"
              title="История версий и релизы на GitHub"
              style={{
                padding: "2px 8px",
                borderRadius: 999,
                background: "var(--forest-soft)",
                border: "1px solid rgba(31, 61, 46, 0.18)",
                color: "var(--forest)",
                fontSize: "0.74rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              v{pkg.version}
            </a>
            <span>— пополняемая база садовых культур (SQLite + Next.js API).</span>
          </span>
          <span>
            Калькулятор подкормок, совместимость, севооборот, мой сад, PWA и сезонные фото-таймлапсы.
          </span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (visible <= 768px) */}
      <nav className="mobile-bottom-nav" aria-label="Мобильная навигация">
        <button
          type="button"
          className={`mobile-nav-btn ${!selectedCrop && tab === "catalog" ? "active" : ""}`}
          onClick={() => {
            setSelectedCrop(null);
            setTab("catalog");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          id="mnav-catalog"
        >
          <BookOpen size={18} />
          <span>Каталог</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${!selectedCrop && tab === "calendar" ? "active" : ""}`}
          onClick={() => {
            setSelectedCrop(null);
            setTab("calendar");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          id="mnav-calendar"
        >
          <CalendarRange size={18} />
          <span>Календарь</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${!selectedCrop && tab === "tools" ? "active" : ""}`}
          onClick={() => {
            setSelectedCrop(null);
            setTab("tools");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          id="mnav-tools"
        >
          <Wrench size={18} />
          <span>Инструм.</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${!selectedCrop && tab === "compost" ? "active" : ""}`}
          onClick={() => {
            setSelectedCrop(null);
            setTab("compost");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          id="mnav-compost"
        >
          <Recycle size={18} />
          <span>Компост</span>
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${!selectedCrop && tab === "regions" ? "active" : ""}`}
          onClick={() => {
            setSelectedCrop(null);
            setTab("regions");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          id="mnav-regions"
        >
          <Compass size={18} />
          <span>Регионы</span>
        </button>
      </nav>

      {modalOpen && activeRegion && (
        <CropFormModal
          editingCrop={editingCrop}
          region={activeRegion}
          onClose={() => {
            setModalOpen(false);
            setEditingCrop(null);
          }}
          onSaved={handleSavedCrop}
        />
      )}
    </div>
  );
}
