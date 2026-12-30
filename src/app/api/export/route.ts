import { NextResponse } from "next/server";
import { getAllRegions, getCropsForRegion } from "@/lib/db";

export async function GET() {
  try {
    const regions = getAllRegions();
    const crops = getCropsForRegion("central");
    const regional_schedules: Record<string, Record<string, unknown>> = {};
    for (const r of regions) {
      const list = getCropsForRegion(r.slug);
      regional_schedules[r.slug] = {};
      for (const c of list) {
        regional_schedules[r.slug][c.slug] = c.schedule;
      }
    }
    return new NextResponse(
      JSON.stringify({ exported_at: new Date().toISOString(), regions, crops, regional_schedules }, null, 2),
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": 'attachment; filename="garden-book-catalog.json"',
        },
      }
    );
  } catch (err) {
    console.error("GET /api/export error:", err);
    return NextResponse.json({ error: "Ошибка экспорта" }, { status: 500 });
  }
}
