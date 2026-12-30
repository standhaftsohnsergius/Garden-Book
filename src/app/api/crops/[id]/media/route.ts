import { NextRequest, NextResponse } from "next/server";
import { addCropMedia, deleteCropMedia, getCropDetail } from "@/lib/db";
import type { MediaStage, MediaType } from "@/lib/types";

function isSafeMediaUrl(url: string): boolean {
  const s = url.trim();
  return (
    s.startsWith("/") ||
    s.startsWith("./") ||
    s.startsWith("https://") ||
    s.startsWith("http://") ||
    s.startsWith("data:image/") ||
    s.startsWith("data:video/")
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cropId = Number(id);
    if (!Number.isInteger(cropId) || cropId <= 0) {
      return NextResponse.json({ error: "Некорректный ID культуры" }, { status: 400 });
    }
    const existing = getCropDetail(String(cropId), "central");
    if (!existing) {
      return NextResponse.json({ error: "Культура не найдена" }, { status: 404 });
    }
    const body = (await request.json()) as {
      title?: string;
      caption?: string;
      media_type?: MediaType;
      url?: string;
      stage?: MediaStage;
    };
    if (!body.title?.trim() || !body.url?.trim()) {
      return NextResponse.json({ error: "Укажите название и ссылку/файл медиа" }, { status: 400 });
    }
    if (!isSafeMediaUrl(body.url)) {
      return NextResponse.json({ error: "Недопустимый URL медиафайла" }, { status: 400 });
    }
    const media = addCropMedia(cropId, {
      title: body.title.trim(),
      caption: body.caption?.trim() || "",
      media_type: body.media_type === "gif" || body.media_type === "video" ? body.media_type : "image",
      url: body.url.trim(),
      stage: body.stage || "general",
    });
    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    console.error("POST /api/crops/[id]/media error:", err);
    return NextResponse.json({ error: "Не удалось добавить медиафайл" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cropId = Number(id);
    const { searchParams } = new URL(request.url);
    const rawMediaId = searchParams.get("mediaId");
    const mediaId = Number(rawMediaId);
    if (!Number.isInteger(cropId) || cropId <= 0 || !rawMediaId || !Number.isInteger(mediaId) || mediaId <= 0) {
      return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
    }
    const ok = deleteCropMedia(cropId, mediaId);
    if (!ok) {
      return NextResponse.json({ error: "Медиа не найдено" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/crops/[id]/media error:", err);
    return NextResponse.json({ error: "Не удалось удалить медиа" }, { status: 500 });
  }
}
