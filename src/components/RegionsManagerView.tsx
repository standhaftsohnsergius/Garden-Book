"use client";

import React, { useState } from "react";
import { Check, MapPin, Plus, Trash2 } from "lucide-react";
import { Region } from "@/lib/types";

interface Props {
  regions: Region[];
  activeRegionSlug: string;
  onSelectRegion: (slug: string) => void;
  onRegionsChanged: () => void;
}

export default function RegionsManagerView({
  regions,
  activeRegionSlug,
  onSelectRegion,
  onRegionsChanged,
}: Props) {
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [climateZone, setClimateZone] = useState("USDA 4b");
  const [frostFreeDays, setFrostFreeDays] = useState(125);
  const [avgLastFrost, setAvgLastFrost] = useState("20 мая");
  const [avgFirstFrost, setAvgFirstFrost] = useState("22 сентября");
  const [shiftDays, setShiftDays] = useState(7);
  const [winterMinC, setWinterMinC] = useState(-32);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateRegion(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Укажите название региона");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/regions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          short_name: shortName || name,
          climate_zone: climateZone,
          frost_free_days: Number(frostFreeDays),
          avg_last_frost: avgLastFrost,
          avg_first_frost: avgFirstFrost,
          shift_days: Number(shiftDays),
          winter_min_c: Number(winterMinC),
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка создания региона");
      setName("");
      setShortName("");
      setNotes("");
      onRegionsChanged();
      onSelectRegion(data.region.slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, slug: string) {
    await fetch(`/api/regions/${id}`, { method: "DELETE" });
    if (slug === activeRegionSlug) {
      onSelectRegion("central");
    }
    onRegionsChanged();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ fontSize: "1.55rem", marginBottom: 4 }}>Климатические регионы</h2>
        <p style={{ color: "var(--ink-secondary)", fontSize: "0.9rem" }}>
          При переключении региона все сроки посадки, обрезки, обработок и рекомендации по укрытию автоматически пересчитываются. Вы можете добавить свой регион — календарь сразу подстроится по климатическому сдвигу.
        </p>
      </div>

      <div className="regions-grid">
        {regions.map((r) => {
          const isActive = r.slug === activeRegionSlug;
          return (
            <div key={r.id} className={`region-card ${isActive ? "active-region" : ""}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MapPin size={16} color="var(--forest)" />
                    <strong style={{ fontSize: "1.02rem" }}>{r.name}</strong>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: 3 }}>
                    {r.climate_zone} · Безморозных дней: {r.frost_free_days} · Минимум: {r.winter_min_c} °C
                  </div>
                </div>
                {r.is_custom === 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDelete(r.id, r.slug)}
                    title="Удалить свой регион"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 8,
                  background: "var(--bg-canvas)",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.78rem",
                }}
              >
                <div>
                  <div style={{ color: "var(--ink-muted)" }}>Весной заморозки</div>
                  <strong>{r.avg_last_frost}</strong>
                </div>
                <div>
                  <div style={{ color: "var(--ink-muted)" }}>Осенью заморозки</div>
                  <strong>{r.avg_first_frost}</strong>
                </div>
                <div>
                  <div style={{ color: "var(--ink-muted)" }}>Сдвиг графика</div>
                  <strong>
                    {r.shift_days === 0
                      ? "Базовый"
                      : r.shift_days > 0
                      ? `+${r.shift_days} дн.`
                      : `${r.shift_days} дн.`}
                  </strong>
                </div>
              </div>

              {r.notes && (
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{r.notes}</p>
              )}

              <div style={{ marginTop: "auto" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${isActive ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => onSelectRegion(r.slug)}
                  style={{ width: "100%" }}
                >
                  {isActive ? (
                    <>
                      <Check size={15} /> Выбран сейчас
                    </>
                  ) : (
                    "Переключиться на этот регион"
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Region Form */}
      <form
        onSubmit={handleCreateRegion}
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 22,
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <h3 style={{ fontSize: "1.2rem", marginBottom: 4 }}>Добавить свой регион</h3>
        <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", marginBottom: 16 }}>
          Например: Поволжье (Самара), Дальний Восток (Приморье), Беларусь, Казахстан или Калининградская область.
        </p>

        <div className="form-grid">
          <div className="form-field">
            <label>Полное название региона *</label>
            <input
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Поволжье (Самарская, Саратовская обл.)"
              required
              id="region-name-input"
            />
          </div>
          <div className="form-field">
            <label>Короткое название (для шапки)</label>
            <input
              className="form-input"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="Поволжье"
            />
          </div>
          <div className="form-field">
            <label>Климатическая зона / Безморозных дней</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input
                className="form-input"
                value={climateZone}
                onChange={(e) => setClimateZone(e.target.value)}
              />
              <input
                type="number"
                className="form-input"
                value={frostFreeDays}
                onChange={(e) => setFrostFreeDays(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Сдвиг сроков от Средней полосы (дней) / Зимний мин. (°C)</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input
                type="number"
                className="form-input"
                value={shiftDays}
                onChange={(e) => setShiftDays(Number(e.target.value))}
                placeholder="-14 (теплее) или +14 (холоднее)"
              />
              <input
                type="number"
                className="form-input"
                value={winterMinC}
                onChange={(e) => setWinterMinC(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Последние весенние заморозки</label>
            <input
              className="form-input"
              value={avgLastFrost}
              onChange={(e) => setAvgLastFrost(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Первые осенние заморозки</label>
            <input
              className="form-input"
              value={avgFirstFrost}
              onChange={(e) => setAvgFirstFrost(e.target.value)}
            />
          </div>
          <div className="form-field full">
            <label>Климатические особенности и рекомендации</label>
            <textarea
              className="form-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ветра, сухость лета, глубина снежного покрова, грунтовые воды..."
            />
          </div>
        </div>

        {error && <p style={{ color: "var(--berry)", fontSize: "0.84rem", marginTop: 8 }}>{error}</p>}

        <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={saving} id="add-region-btn">
            <Plus size={16} />
            {saving ? "Сохранение..." : "Создать и активировать регион"}
          </button>
        </div>
      </form>
    </div>
  );
}
