import { z } from "zod";
import { coaches, faqs, features, membershipPlans, services, testimonials } from "@/db/schema";

const imageUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => v === "" || v.startsWith("/api/media/") || v.startsWith("/images/") || /^https:\/\//i.test(v),
    "مسار الصورة غير صالح",
  );

const httpsUrlOrEmpty = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === "" || /^https:\/\//i.test(v), "الرابط يجب أن يبدأ بـ https://");

const req = (max: number, msg = "هذا الحقل مطلوب") => z.string().trim().min(1, msg).max(max);

export const entityConfigs = {
  services: {
    table: services,
    label: "الخدمة",
    schema: z.object({
      title: req(160),
      description: req(1200),
      imageUrl,
      visible: z.boolean(),
    }),
  },
  plans: {
    table: membershipPlans,
    label: "الباقة",
    schema: z.object({
      name: req(80),
      duration: req(80),
      price: z.number().int().min(0).max(100_000_000),
      oldPrice: z.number().int().min(0).max(100_000_000).nullable().optional(),
      showDiscount: z.boolean().optional(),
      description: z.string().trim().max(400),
      features: z.array(z.string().trim().min(1).max(240)).max(15),
      whatsappUrl: httpsUrlOrEmpty,
      featured: z.boolean(),
      visible: z.boolean(),
    }),
  },
  coaches: {
    table: coaches,
    label: "المدرب",
    schema: z.object({
      name: req(120),
      imageUrl,
      specialty: z.string().trim().max(160),
      bio: z.string().trim().max(1200),
      experienceYears: z.number().int().min(0).max(70).nullable(),
      visible: z.boolean(),
    }),
  },
  testimonials: {
    table: testimonials,
    label: "الرأي",
    schema: z.object({
      name: req(120),
      text: req(1200),
      rating: z.number().int().min(1).max(5).nullable(),
      imageUrl,
      visible: z.boolean(),
    }),
  },
  features: {
    table: features,
    label: "الميزة",
    schema: z.object({
      title: req(160),
      description: req(800),
      visible: z.boolean(),
    }),
  },
  faqs: {
    table: faqs,
    label: "السؤال",
    schema: z.object({
      question: req(300),
      answer: req(1500),
      visible: z.boolean(),
    }),
  },
} as const;

export type EntityName = keyof typeof entityConfigs;

export function getEntity(name: string) {
  return Object.prototype.hasOwnProperty.call(entityConfigs, name) ? entityConfigs[name as EntityName] : null;
}

/** Best-effort short title of a row for the activity log. */
export function rowTitle(row: Record<string, unknown>): string {
  return String(row.title ?? row.name ?? row.question ?? row.id ?? "");
}
