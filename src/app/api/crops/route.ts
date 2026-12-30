import { NextRequest, NextResponse } from "next/server";
import { createCrop, getCropsForRegion, UpsertCropPayload } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get("region");
    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const crops = getCropsForRegion(region, { category, q });
    return NextResponse.json({ crops });
  } catch (err) {
    console.error("GET /api/crops error:", err);
    return NextResponse.json({ error: "Не удалось загрузить каталог культур" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as UpsertCropPayload;
    if (!body.name?.trim() || !body.category || !body.short_desc?.trim()) {
      return NextResponse.json(
        { error: "Заполните название, категорию и краткое описание культуры" },
        { status: 400 }
      );
    }
    const created = createCrop(body);
    return NextResponse.json({ crop: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/crops error:", err);
    return NextResponse.json({ error: "Не удалось создать культуру" }, { status: 500 });
  }
}
