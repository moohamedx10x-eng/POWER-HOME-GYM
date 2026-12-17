import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  adminExists,
  clearRateLimit,
  createSession,
  destroySession,
  fail,
  getClientIp,
  getSessionUser,
  hashPassword,
  isSameOrigin,
  json,
  logActivity,
  passwordSchema,
  rateLimit,
  revokeUserSessions,
  usernameSchema,
  verifyPassword,
  verifySetupKey,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

const WINDOW = 15 * 60 * 1000;
// Pre-computed bcrypt hash used to keep login timing uniform for unknown users.
const dummyHash = hashPassword("timing-equalizer-not-a-password");

const setupSchema = z.object({
  setupKey: z.string().min(1, "مفتاح الإعداد مطلوب").max(200),
  username: usernameSchema,
  password: passwordSchema,
});
const loginSchema = z.object({ username: z.string().min(1).max(60), password: z.string().min(1).max(200) });
const changeSchema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordSchema });
const recoverSchema = z.object({
  setupKey: z.string().min(1, "مفتاح الإعداد مطلوب").max(200),
  username: z.string().min(1).max(60),
  newPassword: passwordSchema,
});

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "بيانات غير صالحة";
}

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (!isSameOrigin(req)) return fail("طلب غير مسموح (مصدر غير موثوق).", 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("صيغة الطلب غير صحيحة");
  }
  const ip = getClientIp(req);

  try {
    if (action === "setup") {
      if (await adminExists()) return fail("تم إنشاء المدير الأول مسبقاً. الإعداد الأول معطّل.", 403);
      const limit = await rateLimit(`setup:${ip}`, 5, WINDOW);
      if (!limit.ok) return fail(`محاولات كثيرة. حاول بعد ${Math.ceil(limit.retryAfter / 60)} دقيقة.`, 429);
      const parsed = setupSchema.safeParse(body);
      if (!parsed.success) return fail(firstError(parsed.error));
      const keyState = verifySetupKey(parsed.data.setupKey);
      if (keyState === "unconfigured") return fail("لم يتم ضبط ADMIN_SETUP_KEY في متغيرات البيئة على الخادم.", 503);
      if (keyState === "invalid") return fail("مفتاح الإعداد غير صحيح.", 403);
      const passwordHash = await hashPassword(parsed.data.password);
      const [user] = await db
        .insert(adminUsers)
        .values({ username: parsed.data.username, passwordHash })
        .onConflictDoNothing()
        .returning({ id: adminUsers.id, username: adminUsers.username });
      if (!user) return fail("تعذر إنشاء المدير.", 409);
      // Guard against a race: only the earliest admin may exist.
      await createSession(req, user.id);
      await clearRateLimit(`setup:${ip}`);
      await logActivity(user, req, "إنشاء المدير الأول", "admin_users", user.username);
      return json({ ok: true });
    }

    if (action === "login") {
      const parsed = loginSchema.safeParse(body);
      if (!parsed.success) return fail("بيانات الدخول غير صحيحة");
      const userKey = `login:user:${parsed.data.username.toLowerCase()}`;
      const ipKey = `login:ip:${ip}`;
      const [a, b] = [await rateLimit(ipKey, 10, WINDOW), await rateLimit(userKey, 8, WINDOW)];
      if (!a.ok || !b.ok) {
        const wait = Math.max(a.retryAfter, b.retryAfter);
        return fail(`محاولات كثيرة. حاول بعد ${Math.ceil(wait / 60)} دقيقة.`, 429);
      }
      const rows = await db.select().from(adminUsers).where(eq(adminUsers.username, parsed.data.username)).limit(1);
      const user = rows[0];
      const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await dummyHash));
      if (!user || !valid) {
        await logActivity(null, req, "محاولة دخول فاشلة", "admin_users", parsed.data.username.slice(0, 40));
        return fail("اسم المستخدم أو كلمة المرور غير صحيحة.", 401);
      }
      await createSession(req, user.id);
      await clearRateLimit(ipKey);
      await clearRateLimit(userKey);
      await logActivity(user, req, "تسجيل دخول", "admin_users", user.username);
      return json({ ok: true });
    }

    if (action === "logout") {
      const user = await getSessionUser();
      await destroySession();
      if (user) await logActivity(user, req, "تسجيل خروج", "admin_users", user.username);
      return json({ ok: true });
    }

    if (action === "change-password") {
      const user = await getSessionUser();
      if (!user) return fail("انتهت الجلسة، يرجى تسجيل الدخول.", 401);
      const limit = await rateLimit(`pw:${user.id}`, 8, WINDOW);
      if (!limit.ok) return fail("محاولات كثيرة. حاول لاحقاً.", 429);
      const parsed = changeSchema.safeParse(body);
      if (!parsed.success) return fail(firstError(parsed.error));
      const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, user.id)).limit(1);
      if (!rows[0] || !(await verifyPassword(parsed.data.currentPassword, rows[0].passwordHash))) {
        return fail("كلمة المرور الحالية غير صحيحة.", 403);
      }
      await db
        .update(adminUsers)
        .set({ passwordHash: await hashPassword(parsed.data.newPassword), updatedAt: new Date() })
        .where(eq(adminUsers.id, user.id));
      await revokeUserSessions(user.id);
      await createSession(req, user.id);
      await clearRateLimit(`pw:${user.id}`);
      await logActivity(user, req, "تغيير كلمة المرور", "admin_users", user.username);
      return json({ ok: true });
    }

    if (action === "recover") {
      const limit = await rateLimit(`recover:${ip}`, 5, WINDOW);
      if (!limit.ok) return fail(`محاولات كثيرة. حاول بعد ${Math.ceil(limit.retryAfter / 60)} دقيقة.`, 429);
      const parsed = recoverSchema.safeParse(body);
      if (!parsed.success) return fail(firstError(parsed.error));
      const keyState = verifySetupKey(parsed.data.setupKey);
      if (keyState === "unconfigured") return fail("لم يتم ضبط ADMIN_SETUP_KEY في متغيرات البيئة على الخادم.", 503);
      if (keyState === "invalid") return fail("مفتاح الإعداد غير صحيح.", 403);
      const rows = await db.select().from(adminUsers).where(eq(adminUsers.username, parsed.data.username)).limit(1);
      const user = rows[0];
      if (!user) return fail("اسم المستخدم غير موجود.", 404);
      await db
        .update(adminUsers)
        .set({ passwordHash: await hashPassword(parsed.data.newPassword), updatedAt: new Date() })
        .where(eq(adminUsers.id, user.id));
      await revokeUserSessions(user.id);
      await clearRateLimit(`login:user:${user.username.toLowerCase()}`);
      await clearRateLimit(`recover:${ip}`);
      await logActivity(user, req, "استعادة الوصول بمفتاح الإعداد", "admin_users", user.username);
      return json({ ok: true });
    }

    return fail("إجراء غير معروف", 404);
  } catch (error) {
    console.error("[auth]", error);
    return fail("حدث خطأ في الخادم", 500);
  }
}
