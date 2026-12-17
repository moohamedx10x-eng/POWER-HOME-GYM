import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { activityLogs, adminSessions, adminUsers, loginAttempts } from "@/db/schema";

const COOKIE_NAME = "phg_admin_session";
const SESSION_DAYS = 7;

export type SessionUser = { id: number; username: string };

export const usernameSchema = z
  .string()
  .trim()
  .min(3, "اسم المستخدم 3 أحرف على الأقل")
  .max(40)
  .regex(/^[A-Za-z0-9_.-]+$/, "اسم المستخدم: أحرف إنجليزية وأرقام و _ . - فقط");

export const passwordSchema = z
  .string()
  .min(8, "كلمة المرور 8 أحرف على الأقل")
  .max(128, "كلمة المرور طويلة جداً");

const sha256 = (value: string) => createHash("sha256").update(value).digest();

export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function verifySetupKey(input: string): "ok" | "invalid" | "unconfigured" {
  const expected = process.env.ADMIN_SETUP_KEY;
  if (!expected || expected.length < 8) return "unconfigured";
  return timingSafeEqual(sha256(input), sha256(expected)) ? "ok" : "invalid";
}

export async function adminExists(): Promise<boolean> {
  const rows = await db.select({ n: sql<number>`count(*)::int` }).from(adminUsers);
  return (rows[0]?.n ?? 0) > 0;
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  return (req.headers.get("x-real-ip") ?? "unknown").slice(0, 64);
}

function isHttps(req: Request) {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return new URL(req.url).protocol === "https:";
}

export async function createSession(req: Request, userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await db.insert(adminSessions).values({
    tokenHash: sha256(token).toString("hex"),
    userId,
    expiresAt,
  });
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps(req),
    sameSite: "strict",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, sha256(token).toString("hex")));
  }
  jar.delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token || token.length !== 64) return null;
  const rows = await db
    .select({ id: adminUsers.id, username: adminUsers.username })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(and(eq(adminSessions.tokenHash, sha256(token).toString("hex")), gt(adminSessions.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
}

/** DB-backed rate limiter (works on serverless). Returns seconds to wait when blocked. */
export async function rateLimit(key: string, max: number, windowMs: number): Promise<{ ok: boolean; retryAfter: number }> {
  const now = new Date();
  const rows = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key)).limit(1);
  const row = rows[0];
  if (!row || row.resetAt <= now) {
    await db
      .insert(loginAttempts)
      .values({ key, count: 1, resetAt: new Date(now.getTime() + windowMs) })
      .onConflictDoUpdate({
        target: loginAttempts.key,
        set: { count: 1, resetAt: new Date(now.getTime() + windowMs) },
      });
    return { ok: true, retryAfter: 0 };
  }
  if (row.count >= max) {
    return { ok: false, retryAfter: Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000) };
  }
  await db.update(loginAttempts).set({ count: row.count + 1 }).where(eq(loginAttempts.key, key));
  return { ok: true, retryAfter: 0 };
}

export async function clearRateLimit(key: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
}

/** CSRF defence for state-changing requests: same-origin check (on top of SameSite=Strict cookies). */
export function isSameOrigin(req: Request): boolean {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin") ?? req.headers.get("referer");
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function json(data: unknown, status = 200, headers?: Record<string, string>) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

/** Verifies origin (for mutations) and an authenticated admin session on the server. */
export async function guard(req: Request): Promise<{ user: SessionUser } | { response: Response }> {
  if (!["GET", "HEAD"].includes(req.method) && !isSameOrigin(req)) {
    return { response: fail("طلب غير مسموح (مصدر غير موثوق).", 403) };
  }
  const user = await getSessionUser();
  if (!user) return { response: fail("انتهت الجلسة، يرجى تسجيل الدخول.", 401) };
  return { user };
}

export async function logActivity(
  user: { id: number | null; username: string } | null,
  req: Request,
  action: string,
  entity = "",
  details = "",
) {
  try {
    await db.insert(activityLogs).values({
      adminId: user?.id ?? null,
      username: user?.username ?? "",
      action,
      entity,
      details: details.slice(0, 400),
      ip: getClientIp(req),
    });
  } catch {
    // logging must never break the request
  }
}

export async function revokeUserSessions(userId: number, exceptTokenOwner = false) {
  void exceptTokenOwner;
  await db.delete(adminSessions).where(eq(adminSessions.userId, userId));
}
