"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  HelpCircle,
  History,
  Home,
  Image as ImageIcon,
  Info,
  LogOut,
  MessageSquareQuote,
  Monitor,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { AdminProvider, Btn, api, useAdmin } from "@/components/admin/ui";
import { CrudManager, type CrudConfig } from "@/components/admin/crud-manager";
import { LogsPanel, MediaLibrary, SecurityPanel, SettingsForm } from "@/components/admin/panels";
import { cn, priceLabel } from "@/lib/format";
import type { SettingsKey } from "@/lib/settings";

const str = (v: unknown) => String(v ?? "");

const CRUD: Record<string, CrudConfig> = {
  features: {
    entity: "features",
    title: "لماذا باور هوم؟",
    singular: "ميزة",
    hint: "تظهر بالترتيب المبيّن هنا (الأولى أولاً).",
    emptyText: "لم تُضف مميزات بعد.",
    defaults: { title: "", description: "", visible: true },
    fields: [
      { name: "title", label: "العنوان", type: "text" },
      { name: "description", label: "الوصف", type: "textarea", rows: 4 },
      { name: "visible", label: "ظاهرة في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.title), subtitle: str(i.description) }),
  },
  services: {
    entity: "services",
    title: "خدماتنا",
    singular: "خدمة",
    emptyText: "لم تُضف خدمات بعد.",
    defaults: { title: "", description: "", imageUrl: "", visible: true },
    fields: [
      { name: "title", label: "اسم الخدمة", type: "text" },
      { name: "description", label: "الوصف", type: "textarea", rows: 4 },
      { name: "imageUrl", label: "الصورة", type: "image", help: "يُفضّل صورة عالية الجودة بنسبة قريبة من 4:3." },
      { name: "visible", label: "ظاهرة في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.title), subtitle: str(i.description), image: str(i.imageUrl) }),
  },
   plans: {
    entity: "plans",
    title: "الاشتراكات والباقات",
    singular: "باقة",
    hint: "الباقة الأولى تظهر أقصى اليمين والأخيرة أقصى اليسار (اتجاه RTL).",
    emptyText: "لم تُضف باقات بعد.",
    defaults: { name: "", duration: "", price: 0, oldPrice: null, showDiscount: false, description: "", features: [], whatsappUrl: "", featured: false, visible: true },
    fields: [
      { name: "name", label: "اسم الباقة", type: "text" },
      { name: "duration", label: "المدة", type: "text", placeholder: "مثال: شهر واحد" },
      { name: "price", label: "السعر الحالي (ر.ي)", type: "number" },
      { name: "oldPrice", label: "السعر السابق قبل الخصم (اختياري)", type: "number", nullable: true },
      { name: "showDiscount", label: "تفعيل عرض السعر السابق ونسبة الخصم", type: "toggle" },
      { name: "description", label: "الوصف", type: "text" },
      { name: "features", label: "المميزات", type: "list", help: "ميزة في كل سطر." },
      {
        name: "whatsappUrl",
        label: "رابط واتساب خاص بالباقة (اختياري)",
        type: "text",
        ltr: true,
        help: "إن تُرك فارغاً يُستخدم رابط واتساب النادي. تُرسل رسالة الاشتراك تلقائياً.",
      },
      { name: "featured", label: "باقة مميّزة (العنصر الأبرز)", type: "toggle" },
      { name: "visible", label: "ظاهرة في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.name), subtitle: `${str(i.duration)} · ${priceLabel(Number(i.price))}` }),
  },
  coaches: {
    entity: "coaches",
    title: "المدربون",
    singular: "مدرب",
    hint: "أضف مدربيك الحقيقيين فقط. عند عدم وجود مدربين يظهر نص دعوة للتواصل.",
    emptyText: "لم يُضف مدربون بعد — سيظهر في الموقع نص دعوة للتواصل.",
    defaults: { name: "", imageUrl: "", specialty: "", bio: "", experienceYears: null, visible: true },
    fields: [
      { name: "name", label: "الاسم", type: "text" },
      { name: "imageUrl", label: "الصورة", type: "image", help: "صورة عمودية بنسبة 3:4 تعطي أفضل نتيجة." },
      { name: "specialty", label: "التخصص", type: "text" },
      { name: "bio", label: "النبذة", type: "textarea", rows: 4 },
      { name: "experienceYears", label: "سنوات الخبرة (اختياري)", type: "number", nullable: true },
      { name: "visible", label: "ظاهر في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.name), subtitle: str(i.specialty), image: str(i.imageUrl) }),
  },
  testimonials: {
    entity: "testimonials",
    title: "آراء العملاء",
    singular: "رأي",
    hint: "أضف آراء حقيقية فقط وبموافقة أصحابها. عند عدم وجود آراء تظهر رسالة «نسعد بمشاركة تجارب مشتركينا قريباً».",
    emptyText: "لا توجد آراء بعد.",
    defaults: { name: "", text: "", rating: null, imageUrl: "", visible: true },
    fields: [
      { name: "name", label: "اسم العميل", type: "text" },
      { name: "text", label: "نص الرأي", type: "textarea", rows: 5 },
      { name: "rating", label: "التقييم (اختياري)", type: "rating" },
      { name: "imageUrl", label: "الصورة (اختيارية — بموافقة العميل)", type: "image" },
      { name: "visible", label: "ظاهر في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.name), subtitle: str(i.text), image: str(i.imageUrl) }),
  },
  faqs: {
    entity: "faqs",
    title: "الأسئلة الشائعة",
    singular: "سؤال",
    emptyText: "لم تُضف أسئلة بعد.",
    defaults: { question: "", answer: "", visible: true },
    fields: [
      { name: "question", label: "السؤال", type: "text" },
      { name: "answer", label: "الإجابة", type: "textarea", rows: 4 },
      { name: "visible", label: "ظاهر في الموقع", type: "toggle" },
    ],
    summary: (i) => ({ title: str(i.question), subtitle: str(i.answer) }),
  },
};

type Tab = { id: string; label: string; icon: LucideIcon; group: string };
const TABS: Tab[] = [
  { id: "club", label: "بيانات النادي والتواصل", icon: Info, group: "الموقع" },
  { id: "branding", label: "الشعار والهوية", icon: Sparkles, group: "الموقع" },
  { id: "hero", label: "الواجهة الرئيسية", icon: Home, group: "الموقع" },
  { id: "about", label: "من نحن", icon: FileText, group: "الموقع" },
  { id: "features", label: "لماذا نحن", icon: Award, group: "المحتوى" },
  { id: "services", label: "الخدمات", icon: Briefcase, group: "المحتوى" },
  { id: "plans", label: "الاشتراكات", icon: Tag, group: "المحتوى" },
  { id: "coaches", label: "المدربون", icon: Users, group: "المحتوى" },
  { id: "testimonials", label: "آراء العملاء", icon: MessageSquareQuote, group: "المحتوى" },
  { id: "faqs", label: "الأسئلة الشائعة", icon: HelpCircle, group: "المحتوى" },
  { id: "media", label: "مكتبة الوسائط", icon: ImageIcon, group: "النظام" },
  { id: "seo", label: "إعدادات SEO", icon: Search, group: "النظام" },
  { id: "security", label: "الأمان وكلمة المرور", icon: ShieldCheck, group: "النظام" },
  { id: "logs", label: "سجل النشاطات", icon: History, group: "النظام" },
];

function Panel({ tab }: { tab: string }) {
  if (CRUD[tab]) return <CrudManager key={tab} cfg={CRUD[tab]} />;
  if (["club", "branding", "hero", "about", "seo"].includes(tab)) return <SettingsForm key={tab} settingsKey={tab as SettingsKey} />;
  if (tab === "media") return <MediaLibrary />;
  if (tab === "security") return <SecurityPanel />;
  return <LogsPanel />;
}

function PreviewDrawer({ onClose }: { onClose: () => void }) {
  const { previewKey } = useAdmin();
  return (
    <aside className="fixed inset-y-0 left-0 z-[70] flex w-full max-w-[540px] flex-col border-r border-white/15 bg-charcoal shadow-[var(--shadow-lift)]" aria-label="معاينة الموقع">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="flex items-center gap-2 font-heading font-bold">
          <Monitor className="size-4 text-orange" aria-hidden />
          معاينة مباشرة
        </span>
        <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-lg hover:bg-white/10" aria-label="إغلاق المعاينة">
          <X className="size-5" />
        </button>
      </div>
      <iframe key={previewKey} src="/" title="معاينة الموقع" className="w-full flex-1 bg-charcoal" />
    </aside>
  );
}
function Shell({ username }: { username: string }) {
  const router = useRouter();
  const [tab, setTab] = useState("club");
  const [preview, setPreview] = useState(false);
  const groups = Array.from(new Set(TABS.map((t) => t.group)));

  const logout = async () => {
    await api("/api/admin/auth/logout", { method: "POST", body: {} }).catch(() => {});
    router.refresh();
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-charcoal">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-charcoal/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Logo name="Power Home Gym & Fitness" />
            <span className="hidden rounded-full border border-orange/40 px-3 py-1 text-xs font-bold text-orange sm:inline">لوحة التحكم</span>
          </div>
          <div className="flex items-center gap-2">
            <Btn onClick={() => setPreview((p) => !p)} className="hidden md:inline-flex" aria-pressed={preview}>
              <Monitor className="size-4" aria-hidden />
              معاينة
            </Btn>
            <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-bold hover:border-orange hover:text-orange-300">
              <ExternalLink className="size-4" aria-hidden />
              <span className="hidden sm:inline">فتح الموقع</span>
            </a>
            <Btn onClick={logout} aria-label="تسجيل الخروج">
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">
                خروج <span dir="ltr" className="font-num text-mute">({username})</span>
              </span>
            </Btn>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[14.5rem_1fr] lg:gap-6 lg:py-8">
        <nav aria-label="أقسام لوحة التحكم" className="lg:sticky lg:top-24 lg:self-start">
          {/* mobile: scrollable pills */}
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
            {TABS.map((t) => (
              <li key={t.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id}
                  className={cn(
                    "min-h-11 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold",
                    tab === t.id ? "border-orange bg-orange text-charcoal" : "border-white/15 text-soft",
                  )}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
          {/* desktop: grouped sidebar */}
          <div className="hidden space-y-6 lg:block">
            {groups.map((g) => (
              <div key={g}>
                <p className="mb-2 px-3 text-xs font-bold tracking-wide text-mute">{g}</p>
                <ul className="space-y-1">
                  {TABS.filter((t) => t.group === g).map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setTab(t.id)}
                        aria-current={tab === t.id}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
                          tab === t.id ? "bg-orange text-charcoal" : "text-soft hover:bg-white/5 hover:text-white",
                        )}
                      >
                        <t.icon className="size-4" aria-hidden />
                        {t.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <main className="min-w-0 pb-16">
          <Panel tab={tab} />
        </main>
      </div>

      {preview && <PreviewDrawer onClose={() => setPreview(false)} />}
    </div>
  );
}

export function AdminApp({ username }: { username: string }) {
  return (
    <AdminProvider>
      <Shell username={username} />
    </AdminProvider>
  );
}
