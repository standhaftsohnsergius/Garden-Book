import { NextRequest, NextResponse } from "next/server";
import { deleteRegion } from "@/lib/db";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const regionId = Number(id);
    if (!Number.isInteger(regionId)) {
      return NextResponse.json({ error: "Некорректный ID региона" }, { status: 400 });
    }
    const ok = deleteRegion(regionId);
    if (!ok) {
      return NextResponse.json(
        { error: "Базовые регионы удалять нельзя (или регион не найден)" },
        { status: 400 }
      );
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/regions/[id] error:", err);
    return NextResponse.json({ error: "Не удалось удалить регион" }, { status: 500 });
  }
}
