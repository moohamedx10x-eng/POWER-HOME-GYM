import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { services } from "@/db/schema";
import { fail, guard, json, logActivity } from "@/lib/auth";
import { entityConfigs, getEntity, rowTitle } from "@/lib/entities";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ entity: string }> };
type Row = typeof services.$inferSelect;
type Insert = typeof services.$inferInsert;

export async function GET(req: Request, ctx: Ctx) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const cfg = getEntity((await ctx.params).entity);
  if (!cfg) return fail("قسم غير معروف", 404);
  const t = cfg.table as unknown as typeof services;
  const rows = await db.select().from(t).orderBy(asc(t.sortOrder), asc(t.id));
  return json({ items: rows });
}

export async function POST(req: Request, ctx: Ctx) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const name = (await ctx.params).entity;
  const cfg = getEntity(name);
  if (!cfg) return fail("قسم غير معروف", 404);
  const body = await req.json().catch(() => null);
  const parsed = (cfg.schema as z.ZodType).safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "بيانات غير صالحة");
  const t = cfg.table as unknown as typeof services;
  const max = await db.select({ m: sql<number>`coalesce(max(${t.sortOrder}), -1)::int` }).from(t);
  const [row] = await db
    .insert(t)
    .values({ ...(parsed.data as object), sortOrder: (max[0]?.m ?? -1) + 1 } as Insert)
    .returning();
  await logActivity(g.user, req, `إضافة ${cfg.label}`, name, rowTitle(row as Row));
  return json({ item: row }, 201);
}

const reorderSchema = z.object({ ids: z.array(z.number().int()).min(1).max(200) });

export async function PUT(req: Request, ctx: Ctx) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const name = (await ctx.params).entity;
  const cfg = getEntity(name);
  if (!cfg) return fail("قسم غير معروف", 404);
  const parsed = reorderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("بيانات الترتيب غير صالحة");
  const t = cfg.table as unknown as typeof services;
  const existing = await db.select({ id: t.id }).from(t).where(inArray(t.id, parsed.data.ids));
  if (existing.length !== parsed.data.ids.length) return fail("عناصر غير موجودة");
  await db.transaction(async (tx) => {
    for (let i = 0; i < parsed.data.ids.length; i++) {
      await tx.update(t).set({ sortOrder: i }).where(eq(t.id, parsed.data.ids[i]));
    }
  });
  await logActivity(g.user, req, `إعادة ترتيب ${cfg.label}`, name, `${parsed.data.ids.length} عنصر`);
  return json({ ok: true });
}

void entityConfigs;
void desc;
