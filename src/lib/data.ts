import { cache } from "react";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  coaches,
  faqs,
  features,
  membershipPlans,
  services,
  siteSettings,
  testimonials,
} from "@/db/schema";
import { DEFAULT_SETTINGS, SETTINGS_KEYS, type Settings, type SettingsKey } from "@/lib/settings";

export type Service = typeof services.$inferSelect;
export type Plan = typeof membershipPlans.$inferSelect;
export type Coach = typeof coaches.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Feature = typeof features.$inferSelect;
export type Faq = typeof faqs.$inferSelect;

const BASE_PLAN_FEATURES = [
  "الاستفادة من التجهيزات الرياضية المتاحة",
  "الدخول إلى النادي خلال ساعات العمل",
  "إمكانية الاستفسار من الإدارة عن تفاصيل الاشتراك",
];

const SEED = {
  features: [
    {
      title: "تجهيزات رياضية متنوعة",
      description:
        "خيارات متنوعة من الأجهزة والمعدات تساعدك على تنفيذ تمارين المقاومة والكارديو والعمل على تطوير مختلف مجموعاتك العضلية.",
    },
    {
      title: "بيئة تدريب رجالية",
      description: "مساحة رياضية مخصصة للرجال تمنحك خصوصية وراحة أكبر أثناء ممارسة التمارين.",
    },
    {
      title: "أجواء تحفزك على الاستمرار",
      description: "بيئة رياضية تساعدك على التركيز في أهدافك وتحويل التدريب إلى عادة منتظمة.",
    },
    {
      title: "أهداف تدريب متعددة",
      description:
        "سواء كان هدفك بناء العضلات أو خفض الدهون أو تحسين اللياقة، يمكنك العمل على تطوير مستواك بما يتناسب مع طموحك.",
    },
    {
      title: "ساعات عمل مرنة",
      description: "النادي يستقبلك يومياً من الساعة الثامنة صباحاً حتى منتصف الليل.",
    },
    {
      title: "موقع يسهل الوصول إليه",
      description: "نستقبلك في صنعاء، القيادة، جولة سبأ، تحت الجسر.",
    },
  ],
  services: [
    {
      title: "بناء الأجسام وكمال الأجسام",
      description:
        "تمارين المقاومة والعمل على تطوير القوة والكتلة العضلية من خلال التدريب المنتظم واستهداف المجموعات العضلية المختلفة.",
      imageUrl: "/images/service-1.jpg",
    },
    {
      title: "التضخيم وبناء الكتلة العضلية",
      description: "التركيز على تطوير الكتلة العضلية والقوة البدنية بما يتناسب مع هدفك ومستوى لياقتك.",
      imageUrl: "/images/service-2.jpg",
    },
    {
      title: "التخسيس وحرق الدهون",
      description:
        "تمارين المقاومة والكارديو للمساعدة على رفع مستوى النشاط والعمل على خفض الدهون وتحسين القوام.",
      imageUrl: "/images/service-3.jpg",
    },
    {
      title: "تحسين اللياقة البدنية",
      description: "تدريبات متنوعة تساعدك على تحسين القدرة البدنية والتحمل والمرونة ومستوى النشاط.",
      imageUrl: "/images/service-4.jpg",
    },
    {
      title: "التدريب الشخصي",
      description:
        "متابعة تدريبية فردية تساعد على تنظيم التمارين وتصحيح الأداء والعمل على الأهداف الرياضية بصورة أكثر تركيزاً.",
      imageUrl: "/images/service-5.jpg",
    },
  ],
  plans: [
    { name: "اليومي", duration: "يوم واحد", price: 500, description: "للتدريب ليوم واحد.", featured: false },
    { name: "الشهري", duration: "شهر واحد", price: 6500, description: "التزام شهري لبداية منتظمة.", featured: false },
    { name: "3 أشهر", duration: "3 أشهر", price: 18000, description: "ثلاثة أشهر من الاستمرارية.", featured: false },
    { name: "6 أشهر", duration: "6 أشهر", price: 36000, description: "نصف عام من التدريب المنتظم.", featured: false },
    { name: "السنوي", duration: "سنة كاملة", price: 70000, description: "عام كامل من الالتزام.", featured: true },
  ],
  faqs: [
    { question: "هل النادي مخصص للرجال فقط؟", answer: "نعم، باور هوم جيم نادٍ رياضي مخصص للرجال." },
    { question: "أين يقع النادي؟", answer: "صنعاء - القيادة - جولة سبأ، تحت الجسر، جوار مطعم الشلال سابقاً." },
    { question: "ما أوقات العمل؟", answer: "يعمل النادي يومياً من الساعة 8:00 صباحاً حتى 12:00 منتصف الليل." },
    {
      question: "ما أسعار الاشتراكات؟",
      answer:
        "تبدأ الاشتراكات من 500 ريال يمني لليوم الواحد، وتتوفر باقات شهرية و3 أشهر و6 أشهر وسنة كاملة.",
    },
    {
      question: "هل النادي مناسب للمبتدئين؟",
      answer: "يمكنك التواصل مع إدارة النادي للاستفسار عن خيارات التدريب المناسبة لمستواك وهدفك.",
    },
    {
      question: "ما الخدمات الرياضية المتاحة؟",
      answer: "تشمل بناء الأجسام والتضخيم والتخسيس وتحسين اللياقة البدنية والتدريب الشخصي.",
    },
    {
      question: "كيف يمكنني الاشتراك؟",
      answer: "يمكنك التواصل مباشرة عبر واتساب للاستفسار عن الباقات وتفاصيل الاشتراك.",
    },
  ],
};

async function doSeed() {
  const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, "seeded"));
  if (existing.length > 0) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(727001)`);
    const again = await tx.select().from(siteSettings).where(eq(siteSettings.key, "seeded"));
    if (again.length > 0) return;

    for (const key of SETTINGS_KEYS) {
      await tx
        .insert(siteSettings)
        .values({ key, value: DEFAULT_SETTINGS[key] })
        .onConflictDoNothing();
    }
    await tx.insert(features).values(SEED.features.map((f, i) => ({ ...f, sortOrder: i })));
    await tx.insert(services).values(SEED.services.map((s, i) => ({ ...s, sortOrder: i })));
    await tx
      .insert(membershipPlans)
      .values(SEED.plans.map((p, i) => ({ ...p, features: BASE_PLAN_FEATURES, sortOrder: i })));
    await tx.insert(faqs).values(SEED.faqs.map((f, i) => ({ ...f, sortOrder: i })));
    await tx.insert(siteSettings).values({ key: "seeded", value: true });
  });
}

let seedPromise: Promise<void> | null = null;

/** Idempotent: inserts the official initial data only once (first run). */
export function ensureSeed(): Promise<void> {
  if (!seedPromise) {
    seedPromise = doSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

function mergeSettings(rows: { key: string; value: unknown }[]): Settings {
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out = {} as Record<SettingsKey, unknown>;
  for (const key of SETTINGS_KEYS) {
    const stored = map.get(key);
    out[key] = {
      ...DEFAULT_SETTINGS[key],
      ...(stored && typeof stored === "object" ? (stored as object) : {}),
    };
  }
  return out as Settings;
}

export const getSettings = cache(async (): Promise<Settings> => {
  await ensureSeed();
  const rows = await db.select().from(siteSettings);
  return mergeSettings(rows);
});

export const getSiteData = cache(async () => {
  const settings = await getSettings();
  const [serviceRows, planRows, coachRows, testimonialRows, featureRows, faqRows] = await Promise.all([
    db.select().from(services).where(eq(services.visible, true)).orderBy(asc(services.sortOrder), asc(services.id)),
    db
      .select()
      .from(membershipPlans)
      .where(eq(membershipPlans.visible, true))
      .orderBy(asc(membershipPlans.sortOrder), asc(membershipPlans.id)),
    db.select().from(coaches).where(eq(coaches.visible, true)).orderBy(asc(coaches.sortOrder), asc(coaches.id)),
    db
      .select()
      .from(testimonials)
      .where(eq(testimonials.visible, true))
      .orderBy(asc(testimonials.sortOrder), asc(testimonials.id)),
    db.select().from(features).where(eq(features.visible, true)).orderBy(asc(features.sortOrder), asc(features.id)),
    db.select().from(faqs).where(eq(faqs.visible, true)).orderBy(asc(faqs.sortOrder), asc(faqs.id)),
  ]);
  return {
    settings,
    services: serviceRows,
    plans: planRows,
    coaches: coachRows,
    testimonials: testimonialRows,
    features: featureRows,
    faqs: faqRows,
  };
});
