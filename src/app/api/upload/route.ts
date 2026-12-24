import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { MediaType } from "@/lib/types";

const ALLOWED_EXT: Record<string, MediaType> = {
  ".jpg": "image",
  ".jpeg": "image",
  ".png": "image",
  ".webp": "image",
  ".gif": "gif",
  ".mp4": "video",
  ".webm": "video",
  ".mov": "video",
};

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Файл слишком большой (максимум 25 МБ)" },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    const detectedType = ALLOWED_EXT[ext];
    if (!detectedType) {
      return NextResponse.json(
        { error: "Поддерживаются форматы: JPG, PNG, WebP, GIF, MP4, WebM" },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const fullPath = path.join(uploadDir, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(fullPath, buffer);

    return NextResponse.json(
      {
        url: `/uploads/${filename}`,
        media_type: detectedType,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ error: "Ошибка загрузки файла" }, { status: 500 });
  }
}
