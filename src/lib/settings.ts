import { z } from "zod";

const httpsUrl = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === "" || /^https:\/\//i.test(v), "الرابط يجب أن يبدأ بـ https://");

const imageUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (v) => v === "" || v.startsWith("/api/media/") || v.startsWith("/images/") || /^https:\/\//i.test(v),
    "مسار الصورة غير صالح",
  );

const mapEmbed = z
  .string()
  .trim()
  .max(1200)
  .refine(
    (v) =>
      v === "" ||
      /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/|www\.google\.com\/maps\?)/i.test(v),
    "استخدم رابط التضمين (embed) من خرائط Google",
  );

export const clubSchema = z.object({
  nameEn: z.string().trim().min(1).max(120),
  nameAr: z.string().trim().min(1).max(120),
  description: z.string().trim().max(700),
  locationShort: z.string().trim().max(120),
  address: z.string().trim().min(1).max(300),
  phone: z.string().trim().min(5).max(40),
  whatsappUrl: httpsUrl,
  instagramUrl: httpsUrl,
   facebookUrl: httpsUrl.optional().default(""),
  hoursText: z.string().trim().min(1).max(200),
  hoursShort: z.string().trim().min(1).max(120),
  mapEmbedUrl: mapEmbed,
  mapLinkUrl: httpsUrl,
});

export const heroSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(700),
  primaryCta: z.string().trim().min(1).max(60),
  secondaryCta: z.string().trim().min(1).max(60),
  imageUrl,
});

export const aboutSchema = z.object({
  title: z.string().trim().min(1).max(200),
  text: z.string().trim().max(4000),
  imageUrl,
});

export const brandingSchema = z.object({
  logoUrl: imageUrl,
  logoPlate: z.boolean(),
  faviconUrl: imageUrl,
});

export const seoSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(320),
  ogImageUrl: imageUrl,
});

export const settingsSchemas = {
  club: clubSchema,
  hero: heroSchema,
  about: aboutSchema,
  branding: brandingSchema,
  seo: seoSchema,
} as const;

export type SettingsKey = keyof typeof settingsSchemas;
export const SETTINGS_KEYS = Object.keys(settingsSchemas) as SettingsKey[];

export type Settings = {
  club: z.infer<typeof clubSchema>;
  hero: z.infer<typeof heroSchema>;
  about: z.infer<typeof aboutSchema>;
  branding: z.infer<typeof brandingSchema>;
  seo: z.infer<typeof seoSchema>;
};

export const DEFAULT_SETTINGS: Settings = {
  club: {
    nameEn: "Power Home Gym & Fitness",
    nameAr: "باور هوم جيم",
    description:
      "نادٍ رياضي مخصص للرجال في صنعاء، بتجهيزات رياضية متنوعة ومساحة تدريب تساعدك على التركيز والعمل على أهدافك.",
    locationShort: "صنعاء — جولة سبأ",
    address: "صنعاء - القيادة - جولة سبأ، تحت الجسر (جوار مطعم الشلال سابقاً).",
    phone: "+967 779 662 255",
    whatsappUrl: "https://wa.me/967779662255",
    instagramUrl: "https://www.instagram.com/power_home66/",
    facebookUrl: "",
    hoursText: "يومياً من 8:00 صباحاً حتى 12:00 منتصف الليل.",
    hoursShort: "يومياً 8 صباحاً حتى 12 منتصف الليل",
    mapEmbedUrl: "",
    mapLinkUrl: "",
  },
  hero: {
    title: "القوة لا تُمنح... القوة تُبنى.",
    description:
      "في باور هوم جيم، تبدأ رحلتك نحو جسم أقوى ولياقة أفضل. مساحة تدريب مخصصة للرجال، وتجهيزات رياضية متنوعة تساعدك على التركيز والعمل على أهدافك.",
    primaryCta: "ابدأ رحلتك الآن",
    secondaryCta: "اكتشف الاشتراكات",
    imageUrl: "",
  },
  about: {
    title: "مساحة مخصصة للعمل على أهدافك.",
    text: "باور هوم جيم نادٍ رياضي مخصص للرجال في صنعاء، صُمم ليكون مساحة مناسبة لكل من يرغب في بناء عضلاته، وتحسين لياقته، والعمل على تطوير قدراته البدنية.\n\nنؤمن أن النتائج تبدأ بالالتزام والاستمرارية، وأن البيئة المناسبة تمنحك دافعاً أكبر للاستمرار. لذلك نحرص على توفير تجربة تدريب تساعدك على التركيز في أهدافك الرياضية.",
    imageUrl: "",
  },
  branding: { logoUrl: "", logoPlate: false, faviconUrl: "" },
  seo: {
    title: "باور هوم جيم | نادٍ رياضي للرجال في صنعاء",
    description:
      "باور هوم جيم — نادٍ رياضي مخصص للرجال في صنعاء، جولة سبأ. اشتراكات تبدأ من 500 ر.ي، وتجهيزات رياضية متنوعة، ويعمل يومياً من 8 صباحاً حتى 12 منتصف الليل.",
    ogImageUrl: "",
  },
};

export const DEFAULT_IMAGES = {
  hero: "/images/hero.jpg",
  about: "/images/about.jpg",
  dumbbells: "/images/dumbbells.jpg",
} as const;
