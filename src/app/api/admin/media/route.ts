import { desc, eq } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/db";
import { media } from "@/db/schema";
import { fail, guard, json, logActivity } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "gif", "avif"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const items = await db
    .select({
      id: media.id,
      filename: media.filename,
      size: media.size,
      width: media.width,
      height: media.height,
      createdAt: media.createdAt,
    })
    .from(media)
    .orderBy(desc(media.createdAt))
    .limit(200);
  return json({ items });
}

export async function POST(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const purpose = form?.get("purpose") === "logo" ? "logo" : "image";
  if (!(file instanceof File)) return fail("لم يتم اختيار ملف");
  if (file.size === 0) return fail("الملف فارغ");
  if (file.size > MAX_BYTES) return fail("حجم الملف أكبر من 10 ميجابايت");

  const input = Buffer.from(await file.arrayBuffer());
  try {
    // Validate by decoding the real bytes (never trust the extension or declared MIME type).
    const meta = await sharp(input, { failOn: "error" }).metadata();
    if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) return fail("صيغة الصورة غير مدعومة (JPG, PNG, WebP)");
    const limit = purpose === "logo" ? 1600 : 2200;
    const pipeline = sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: limit, height: limit, fit: "inside", withoutEnlargement: true });
    const { data, info } = await (purpose === "logo"
      ? pipeline.webp({ lossless: true, effort: 4 })
      : pipeline.webp({ quality: 82, effort: 4 })
    ).toBuffer({ resolveWithObject: true });

    const safeName = file.name.replace(/[^\w.\-\u0600-\u06FF ]+/g, "_").slice(0, 120) || "image";
    const [row] = await db
      .insert(media)
      .values({
        filename: safeName,
        mimeType: "image/webp",
        data,
        size: data.length,
        width: info.width,
        height: info.height,
      })
      .returning({ id: media.id, filename: media.filename, size: media.size, width: media.width, height: media.height });
    await logActivity(g.user, req, "رفع صورة", "media", safeName);
    return json({ item: { ...row, url: `/api/media/${row.id}` } }, 201);
  } catch {
    return fail("الملف ليس صورة صالحة");
  }
}

export async function DELETE(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return fail("معرّف غير صالح");
  const [row] = await db.delete(media).where(eq(media.id, id)).returning({ filename: media.filename });
  if (!row) return fail("غير موجود", 404);
  await logActivity(g.user, req, "حذف صورة", "media", row.filename);
  return json({ ok: true });
}
