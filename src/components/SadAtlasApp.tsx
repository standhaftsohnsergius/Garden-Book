"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarRange,
  Compass,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CropCategory,
  CropWithRegion,
  MONTH_SHORT,
  Region,
} from "@/lib/types";
import CropDetailView from "./CropDetailView";
import SummaryCalendarView from "./SummaryCalendarView";
import RegionsManagerView from "./RegionsManagerView";
import CropFormModal from "./CropFormModal";

interface Props {
  initialRegions: Region[];
  initialCrops: CropWithRegion[];
}

type MainTab = "catalog" | "calendar" | "regions";

export default function SadAtlasApp({ initialRegions, initialCrops }: Props) {
  const [regions, setRegions] = useState<Region[]>(initialRegions);
  const [regionSlug, setRegionSlug] = useState<string>(initialRegions[0]?.slug ?? "central");
  const [crops, setCrops] = useState<CropWithRegion[]>(initialCrops);
  const [tab, setTab] = useState<MainTab>("catalog");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CropCategory | "all">("all");
  const [selectedCrop, setSelectedCrop] = useState<CropWithRegion | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<CropWithRegion | null>(null);
  const [loading, setLoading] = useState(false);

  const activeRegion = useMemo(
    () => regions.find((r) => r.slug === regionSlug) || regions[0],
    [regions, regionSlug]
  );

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

  // Re-fetch crops & active detail whenever region changes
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

  useEffect(() => {
    // Allow deep-linking via URL hash if needed
  }, []);

  const filteredCrops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crops.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!q) return true;
      const hay =
        `${c.name} ${c.latin_name} ${c.short_desc} ${c.schedule.recommended_cultivars}`.toLowerCase();
      return hay.includes(q);
    });
  }, [crops, category, search]);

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
            onBack={() => setSelectedCrop(null)}
            onEdit={(c) => {
              setEditingCrop(c);
              setModalOpen(true);
            }}
            onDelete={handleDeleteCrop}
            onRefreshCrop={() => fetchCropDetail(selectedCrop.id, regionSlug)}
          />
        ) : (
          <>
            {/* Active Region Context Banner */}
            {activeRegion && (
              <section className="region-context-bar" aria-label="Параметры выбранного региона">
                <div className="region-context-main">
                  <h1>
                    {tab === "catalog"
                      ? `Садовые культуры — ${activeRegion.short_name}`
                      : tab === "calendar"
                      ? `Сводный календарь работ — ${activeRegion.short_name}`
                      : "Управление климатическими регионами"}
                  </h1>
                  <p className="region-context-sub">{activeRegion.notes}</p>
                </div>

                <div className="region-metrics">
                  <div className="region-metric">
                    <div className="region-metric-label">Климат / Зона</div>
                    <div className="region-metric-val">{activeRegion.climate_zone}</div>
                  </div>
                  <div className="region-metric">
                    <div className="region-metric-label">Безморозных дн.</div>
                    <div className="region-metric-val">{activeRegion.frost_free_days} дн.</div>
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

                  <div className="category-pills">
                    <button
                      type="button"
                      className={`pill-btn ${category === "all" ? "active" : ""}`}
                      onClick={() => setCategory("all")}
                    >
                      Все ({crops.length})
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
                      Попробуйте изменить фильтр или добавьте новую культуру в каталог.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingCrop(null);
                        setModalOpen(true);
                      }}
                    >
                      <Plus size={15} /> Добавить культуру
                    </button>
                  </div>
                ) : (
                  <div className="crops-grid">
                    {filteredCrops.map((crop) => {
                      const s = crop.schedule;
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
                            <img src={crop.cover_image} alt={crop.name} loading="lazy" />
                            <div className="crop-card-badges">
                              <span className="badge-glass">{CATEGORY_LABELS[crop.category]}</span>
                              {s.winter_shelter_required && (
                                <span className="badge-shelter">
                                  <ShieldAlert size={12} /> Укрытие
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
                                    <span className="mini-month-label">{mLabel[0]}</span>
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
              />
            )}
          </>
        )}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>
            <strong>Garden-Book</strong> — пополняемая база садовых культур (SQLite + Next.js API).
          </span>
          <span>
            Фото-таймлапсы сезонов, анимация обрезки, разрез посадочной ямы и медиагалерея с привязкой к климату.
          </span>
        </div>
      </footer>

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
