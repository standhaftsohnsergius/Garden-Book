import { NextResponse } from "next/server";
import { getAllRegions, getCropsForRegion } from "@/lib/db";

export async function GET() {
  try {
    const regions = getAllRegions();
    const crops = getCropsForRegion("central");
    return new NextResponse(
      JSON.stringify({ exported_at: new Date().toISOString(), regions, crops }, null, 2),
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
