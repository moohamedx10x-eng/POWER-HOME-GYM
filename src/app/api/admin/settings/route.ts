import { z } from "zod";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { fail, guard, json, logActivity } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { settingsSchemas, type SettingsKey } from "@/lib/settings";

export const dynamic = "force-dynamic";

const LABELS: Record<SettingsKey, string> = {
  club: "بيانات النادي",
  hero: "الواجهة الرئيسية",
  about: "من نحن",
  branding: "الشعار والهوية",
  seo: "إعدادات SEO",
};

export async function GET(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  return json({ settings: await getSettings() });
}

export async function PUT(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const body = (await req.json().catch(() => null)) as { key?: string; value?: unknown } | null;
  const key = body?.key;
  if (!key || !Object.prototype.hasOwnProperty.call(settingsSchemas, key)) return fail("مفتاح إعدادات غير معروف");
  const parsed = (settingsSchemas[key as SettingsKey] as z.ZodType).safeParse(body?.value);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
  await db
    .insert(siteSettings)
    .values({ key, value: parsed.data })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value: parsed.data, updatedAt: new Date() } });
  await logActivity(g.user, req, "تحديث الإعدادات", key, LABELS[key as SettingsKey]);
  return json({ ok: true });
}
