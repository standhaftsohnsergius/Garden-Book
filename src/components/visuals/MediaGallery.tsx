"use client";

import React, { useState } from "react";
import { Film, Image as ImageIcon, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import { CropMedia, MediaStage, MediaType, STAGE_LABELS } from "@/lib/types";

interface Props {
  cropId: number;
  media: CropMedia[];
  onMediaChanged: () => void;
}

export default function MediaGallery({ cropId, media, onMediaChanged }: Props) {
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [stage, setStage] = useState<MediaStage>("general");
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState<CropMedia | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка загрузки");
      setUrl(data.url);
      setMediaType(data.media_type);
      if (!title) {
        setTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить файл");
    } finally {
      setUploading(false);
    }
  }

  async function handleAddMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      setError("Загрузите файл или укажите URL и введите название");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/crops/${cropId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          caption,
          stage,
          media_type: mediaType,
          url,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ошибка сохранения");
      setTitle("");
      setCaption("");
      setUrl("");
      onMediaChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(mediaId: number) {
    await fetch(`/api/crops/${cropId}/media?mediaId=${mediaId}`, {
      method: "DELETE",
    });
    onMediaChanged();
  }

  return (
    <div>
      {media.length === 0 ? (
        <p style={{ color: "var(--ink-muted)", marginBottom: 18 }}>
          Пока нет загруженных фото или анимаций. Добавьте первое изображение, GIF или видео ниже.
        </p>
      ) : (
        <div className="media-grid">
          {media.map((m) => (
            <div key={m.id} className="media-card">
              <div
                className="media-preview"
                style={{ cursor: "pointer" }}
                onClick={() => setLightbox(m)}
              >
                {m.media_type === "video" ? (
                  <video src={m.url} muted loop playsInline autoPlay controls />
                ) : (
                  <img src={m.url} alt={m.title} loading="lazy" />
                )}
                <span className="media-type-chip">
                  {m.media_type === "gif" ? (
                    <>
                      <Sparkles size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} />
                      GIF Анимация
                    </>
                  ) : m.media_type === "video" ? (
                    <>
                      <Film size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} />
                      Видео
                    </>
                  ) : (
                    <>
                      <ImageIcon size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} />
                      Фото
                    </>
                  )}
                </span>
              </div>
              <div className="media-info">
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{m.title}</div>
                  {m.caption && (
                    <div style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", marginTop: 2 }}>
                      {m.caption}
                    </div>
                  )}
                  <span
                    className="activity-tag tag-care"
                    style={{ marginTop: 6, fontSize: "0.68rem" }}
                  >
                    {STAGE_LABELS[m.stage] || m.stage}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  title="Удалить медиа"
                  onClick={() => handleDelete(m.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload / Link Form */}
      <form className="upload-box" onSubmit={handleAddMedia}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Upload size={17} color="var(--forest)" />
          <strong style={{ fontSize: "0.95rem" }}>
            Добавить статическое фото, GIF/WebP-анимацию или короткое видео
          </strong>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label>Загрузить файл с устройства (JPG, PNG, WebP, GIF, MP4, WebM)</label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov"
              onChange={handleFileUpload}
              className="form-input"
              disabled={uploading}
            />
          </div>

          <div className="form-field">
            <label>Или вставьте прямую ссылку (URL)</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="/uploads/... или https://..."
              className="form-input"
            />
          </div>

          <div className="form-field">
            <label>Название иллюстрации</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Весенняя обрезка на наружную почку"
              className="form-input"
            />
          </div>

          <div className="form-field">
            <label>Тип медиа и этап</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaType)}
                className="form-select"
              >
                <option value="image">Фото (JPG/PNG/WebP)</option>
                <option value="gif">GIF Анимация</option>
                <option value="video">Видео (MP4/WebM)</option>
              </select>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as MediaStage)}
                className="form-select"
              >
                {Object.entries(STAGE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field full">
            <label>Пояснение (необязательно)</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Краткий комментарий к фото или анимации..."
              className="form-input"
            />
          </div>
        </div>

        {error && (
          <p style={{ color: "var(--berry)", fontSize: "0.84rem", marginTop: 10 }}>{error}</p>
        )}

        <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary btn-sm" disabled={uploading || saving}>
            <Plus size={15} />
            {uploading ? "Загрузка файла..." : saving ? "Сохранение..." : "Добавить в галерею"}
          </button>
        </div>
      </form>

      {/* Lightbox Modal */}
      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div
            className="modal-panel"
            style={{ maxWidth: 860 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <strong>{lightbox.title}</strong>
                {lightbox.caption && (
                  <div style={{ fontSize: "0.8rem", color: "var(--ink-secondary)" }}>
                    {lightbox.caption}
                  </div>
                )}
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLightbox(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ background: "#141d17", display: "grid", placeItems: "center", maxHeight: "74vh" }}>
              {lightbox.media_type === "video" ? (
                <video
                  src={lightbox.url}
                  controls
                  autoPlay
                  style={{ maxWidth: "100%", maxHeight: "72vh" }}
                />
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.title}
                  style={{ maxWidth: "100%", maxHeight: "72vh", objectFit: "contain" }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
