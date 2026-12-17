import { desc } from "drizzle-orm";
import { db } from "@/db";
import { activityLogs } from "@/db/schema";
import { guard, json } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard(req);
  if ("response" in g) return g.response;
  const items = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(150);
  return json({ items });
}
