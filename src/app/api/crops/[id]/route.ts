import { NextRequest, NextResponse } from "next/server";
import { deleteCrop, getCropDetail, updateCrop, UpsertCropPayload } from "@/lib/db";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const region = searchParams.get("region");
    const crop = getCropDetail(id, region);
    if (!crop) {
      return NextResponse.json({ error: "Культура не найдена" }, { status: 404 });
    }
    return NextResponse.json({ crop });
  } catch (err) {
    console.error("GET /api/crops/[id] error:", err);
    return NextResponse.json({ error: "Ошибка загрузки карточки культуры" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cropId = Number(id);
    if (!Number.isInteger(cropId)) {
      return NextResponse.json({ error: "Некорректный ID культуры" }, { status: 400 });
    }
    const body = (await request.json()) as Partial<UpsertCropPayload>;
    const updated = updateCrop(cropId, body);
    if (!updated) {
      return NextResponse.json({ error: "Культура не найдена" }, { status: 404 });
    }
    return NextResponse.json({ crop: updated });
  } catch (err) {
    console.error("PUT /api/crops/[id] error:", err);
    return NextResponse.json({ error: "Не удалось обновить культуру" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cropId = Number(id);
    if (!Number.isInteger(cropId)) {
      return NextResponse.json({ error: "Некорректный ID" }, { status: 400 });
    }
    const ok = deleteCrop(cropId);
    if (!ok) {
      return NextResponse.json({ error: "Культура не найдена" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/crops/[id] error:", err);
    return NextResponse.json({ error: "Не удалось удалить культуру" }, { status: 500 });
  }
}
