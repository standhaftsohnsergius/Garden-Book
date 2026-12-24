import { NextRequest, NextResponse } from "next/server";
import { addCropMedia, deleteCropMedia } from "@/lib/db";
import type { MediaStage, MediaType } from "@/lib/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cropId = Number(id);
    if (!Number.isInteger(cropId)) {
      return NextResponse.json({ error: "Некорректный ID культуры" }, { status: 400 });
    }
    const body = (await request.json()) as {
      title?: string;
      caption?: string;
      media_type?: MediaType;
      url?: string;
      stage?: MediaStage;
    };
    if (!body.title || !body.url) {
      return NextResponse.json({ error: "Укажите название и ссылку/файл медиа" }, { status: 400 });
    }
    const media = addCropMedia(cropId, {
      title: body.title,
      caption: body.caption,
      media_type: body.media_type || "image",
      url: body.url,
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
    const mediaId = Number(searchParams.get("mediaId"));
    if (!Number.isInteger(cropId) || !Number.isInteger(mediaId)) {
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
