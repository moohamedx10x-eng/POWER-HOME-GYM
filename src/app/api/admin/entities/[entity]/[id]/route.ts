import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { services } from "@/db/schema";
import { fail, guard, json, logActivity } from "@/lib/auth";
import { getEntity, rowTitle } from "@/lib/entities";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ entity: string; id: string }> };
type Row = typeof services.$inferSelect;

export async function PATCH(req: Request, ctx: Ctx) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const { entity, id } = await ctx.params;
  const cfg = getEntity(entity);
  const numId = Number(id);
  if (!cfg || !Number.isInteger(numId)) return fail("غير موجود", 404);
  const body = await req.json().catch(() => null);
  const parsed = (cfg.schema as unknown as z.ZodObject).partial().safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
  if (Object.keys(parsed.data).length === 0) return fail("لا توجد تغييرات");
  const t = cfg.table as unknown as typeof services;
  const [row] = await db
    .update(t)
    .set(parsed.data as Partial<typeof services.$inferInsert>)
    .where(eq(t.id, numId))
    .returning();
  if (!row) return fail("غير موجود", 404);
  const onlyVisibility = Object.keys(parsed.data).length === 1 && "visible" in parsed.data;
  await logActivity(
    g.user,
    req,
    onlyVisibility ? (row.visible ? `إظهار ${cfg.label}` : `إخفاء ${cfg.label}`) : `تعديل ${cfg.label}`,
    entity,
    rowTitle(row as Row),
  );
  return json({ item: row });
}

export async function DELETE(req: Request, ctx: Ctx) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const { entity, id } = await ctx.params;
  const cfg = getEntity(entity);
  const numId = Number(id);
  if (!cfg || !Number.isInteger(numId)) return fail("غير موجود", 404);
  const t = cfg.table as unknown as typeof services;
  const [row] = await db.delete(t).where(eq(t.id, numId)).returning();
  if (!row) return fail("غير موجود", 404);
  await logActivity(g.user, req, `حذف ${cfg.label}`, entity, rowTitle(row as Row));
  return json({ ok: true });
}
