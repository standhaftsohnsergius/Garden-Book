import { NextRequest, NextResponse } from "next/server";
import { createRegion, getAllRegions } from "@/lib/db";

export async function GET() {
  try {
    const regions = getAllRegions();
    return NextResponse.json({ regions });
  } catch (err) {
    console.error("GET /api/regions error:", err);
    return NextResponse.json({ error: "Не удалось загрузить регионы" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      short_name?: string;
      climate_zone?: string;
      frost_free_days?: number;
      avg_last_frost?: string;
      avg_first_frost?: string;
      shift_days?: number;
      winter_min_c?: number;
      notes?: string;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Укажите название региона" }, { status: 400 });
    }
    const region = createRegion({
      name: body.name,
      short_name: body.short_name || body.name,
      climate_zone: body.climate_zone || "USDA 4–5",
      frost_free_days: Number(body.frost_free_days ?? 125),
      avg_last_frost: body.avg_last_frost || "20 мая",
      avg_first_frost: body.avg_first_frost || "20 сентября",
      shift_days: Number(body.shift_days ?? 0),
      winter_min_c: Number(body.winter_min_c ?? -30),
      notes: body.notes || "",
    });
    return NextResponse.json({ region }, { status: 201 });
  } catch (err) {
    console.error("POST /api/regions error:", err);
    return NextResponse.json({ error: "Не удалось создать регион" }, { status: 500 });
  }
}
