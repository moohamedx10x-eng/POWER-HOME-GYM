"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Copy, KeyRound, Loader2, Trash2, Upload } from "lucide-react";
import { Btn, Fields, Modal, api, cleanValues, inputCls, useAdmin, type FieldDef, type Values } from "@/components/admin/ui";
import type { Settings, SettingsKey } from "@/lib/settings";

/* ------------------------------ Settings forms ----------------------------- */
export const SETTINGS_FORMS: Record<SettingsKey, { title: string; hint: string; fields: FieldDef[] }> = {
  club: {
    title: "بيانات النادي والتواصل",
    hint: "الاسم، العنوان، الهاتف، ساعات العمل، وروابط التواصل الاجتماعي — تظهر في الهيدر والتواصل والفوتر.",
    fields: [
      { group: "الهوية", name: "nameEn", label: "اسم النادي (إنجليزي)", type: "text", ltr: true },
      { group: "الهوية", name: "nameAr", label: "اسم النادي (عربي)", type: "text" },
      { group: "الهوية", name: "description", label: "نبذة قصيرة (الفوتر)", type: "textarea", rows: 3 },
      { group: "الموقع", name: "locationShort", label: "الموقع المختصر (شريط المعلومات)", type: "text" },
      { group: "الموقع", name: "address", label: "العنوان الكامل", type: "textarea", rows: 2 },
      {
        group: "الموقع",
        name: "mapEmbedUrl",
        label: "رابط تضمين خريطة Google (اختياري)",
        type: "text",
        ltr: true,
        help: "من خرائط Google: مشاركة ← تضمين خريطة، ثم انسخ قيمة src فقط. اتركه فارغاً لإظهار مساحة الخريطة الافتراضية.",
      },
      { group: "الموقع", name: "mapLinkUrl", label: "رابط الموقع على الخريطة (اختياري)", type: "text", ltr: true, help: "يفتح عند الضغط على مساحة الخريطة." },
      { group: "ساعات العمل", name: "hoursText", label: "ساعات العمل (نص كامل)", type: "text" },
      { group: "ساعات العمل", name: "hoursShort", label: "ساعات العمل (مختصر)", type: "text" },
      { group: "التواصل", name: "phone", label: "رقم الهاتف", type: "text", ltr: true },
      { group: "التواصل", name: "whatsappUrl", label: "رابط واتساب", type: "text", ltr: true, help: "مثال: https://wa.me/967779662255" },
      { group: "التواصل", name: "instagramUrl", label: "رابط إنستغرام", type: "text", ltr: true },
      { group: "التواصل", name: "facebookUrl", label: "رابط فيسبوك", type: "text", ltr: true },
    ],
  },
  branding: {
    title: "الشعار والهوية",
    hint: "يظهر الشعار في الهيدر والفوتر وكأيقونة للمتصفح، ويُحفظ بدون قص وبجودة كاملة (WebP بدون فقد).",
    fields: [
      {
        name: "logoUrl",
        label: "الشعار",
        type: "image",
        purpose: "logo",
        help: "يُفضّل شعار PNG بخلفية شفافة وبألوان تناسب الخلفية الداكنة. اتركه فارغاً لاستخدام الشعار النصي الافتراضي.",
      },
      {
        name: "logoPlate",
        label: "عرض الشعار على لوحة بيضاء",
        type: "toggle",
        help: "فعّله إذا كان شعارك بخلفية بيضاء أو بألوان داكنة (نص أسود).",
      },
      { name: "faviconUrl", label: "أيقونة المتصفح (اختياري)", type: "image", purpose: "logo", help: "إن تُركت فارغة يُستخدم الشعار." },
    ],
  },
  hero: {
    title: "الواجهة الرئيسية (Hero)",
    hint: "العنوان والوصف والأزرار وصورة الواجهة. استخدم «...» في العنوان لفصله إلى سطرين.",
    fields: [
      { name: "title", label: "العنوان الرئيسي", type: "text" },
      { name: "description", label: "الوصف", type: "textarea", rows: 4 },
      { name: "primaryCta", label: "نص الزر الأساسي", type: "text" },
      { name: "secondaryCta", label: "نص الزر الثانوي", type: "text" },
      { name: "imageUrl", label: "صورة الواجهة", type: "image", help: "صورة أفقية عالية الجودة (يُفضّل 1920px فأكثر). اتركها فارغة لاستخدام الصورة التوضيحية." },
    ],
  },
  about: {
    title: "من نحن",
    hint: "افصل الفقرات بسطر فارغ.",
    fields: [
      { name: "title", label: "العنوان", type: "text" },
      { name: "text", label: "النص", type: "textarea", rows: 9 },
      { name: "imageUrl", label: "صورة النادي", type: "image", help: "ارفع صورة حقيقية للنادي (يُفضّل بالطول 4:5)." },
    ],
  },
  seo: {
    title: "إعدادات SEO",
    hint: "تظهر في نتائج البحث وعند مشاركة الرابط.",
    fields: [
      { name: "title", label: "عنوان الصفحة", type: "text" },
      { name: "description", label: "الوصف", type: "textarea", rows: 3, help: "حتى 160 حرفاً يُفضّل." },
      { name: "ogImageUrl", label: "صورة المشاركة (Open Graph)", type: "image", help: "يُفضّل 1200×630." },
    ],
  },
};

export function SettingsForm({ settingsKey }: { settingsKey: SettingsKey }) {
  const cfg = SETTINGS_FORMS[settingsKey];
  const { toast, saved } = useAdmin();
  const [values, setValues] = useState<Values | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ settings: Settings }>("/api/admin/settings")
      .then((d) => setValues({ ...(d.settings[settingsKey] as Values) }))
      .catch((e) => toast((e as Error).message, "err"));
  }, [settingsKey, toast]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!values) return;
    setBusy(true);
    try {
      await api("/api/admin/settings", { method: "PUT", body: { key: settingsKey, value: cleanValues(cfg.fields, values) } });
      toast("تم حفظ التعديلات");
      saved();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="font-heading text-2xl font-bold">{cfg.title}</h2>
      <p className="mt-1 text-sm text-soft">{cfg.hint}</p>
      {values === null ? (
        <p className="py-16 text-center text-soft">جارٍ التحميل…</p>
      ) : (
        <form onSubmit={submit} className="mt-7 rounded-2xl border border-white/10 bg-graphite p-6 sm:p-8">
          <Fields defs={cfg.fields} values={values} onChange={(n, v) => setValues((c) => ({ ...(c ?? {}), [n]: v }))} />
          <div className="mt-8 flex justify-end">
            <Btn type="submit" variant="primary" loading={busy}>
              حفظ التعديلات
            </Btn>
          </div>
        </form>
      )}
    </div>
  );
}

/* ------------------------------ Media library ------------------------------ */
type Media = { id: string; filename: string; size: number; width: number | null; height: number | null };

export function MediaLibrary() {
  const { toast } = useAdmin();
  const [items, setItems] = useState<Media[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState<Media | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setItems((await api<{ items: Media[] }>("/api/admin/media")).items);
    } catch (e) {
      toast((e as Error).message, "err");
      setItems([]);
    }
  }, [toast]);
  useEffect(() => {
    let alive = true;
    api<{ items: Media[] }>("/api/admin/media")
      .then((d) => alive && setItems(d.items))
      .catch((e) => {
        toast((e as Error).message, "err");
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, [toast]);

  const upload = async (files: FileList) => {
    setBusy(true);
    for (const file of Array.from(files)) {
      try {
        const form = new FormData();
        form.set("file", file);
        await api("/api/admin/media", { method: "POST", body: form });
        toast(`تم رفع ${file.name}`);
      } catch (e) {
        toast(`${file.name}: ${(e as Error).message}`, "err");
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">مكتبة الوسائط</h2>
          <p className="mt-1 text-sm text-soft">الصور تُضغط تلقائياً إلى WebP وتُحفظ بشكل دائم في قاعدة البيانات.</p>
        </div>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="رفع صور" onChange={(e) => e.target.files && upload(e.target.files)} />
        <Btn variant="primary" loading={busy} onClick={() => input.current?.click()}>
          <Upload className="size-4" aria-hidden />
          رفع صور
        </Btn>
      </div>
      <div className="mt-7">
        {items === null ? (
          <p className="py-16 text-center text-soft">جارٍ التحميل…</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center text-soft">لا توجد صور بعد. ارفع أول صورة.</div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((m) => (
              <li key={m.id} className="overflow-hidden rounded-2xl border border-white/10 bg-graphite">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/media/${m.id}`} alt={m.filename} loading="lazy" className="aspect-square w-full bg-charcoal object-contain" />
                <div className="p-3">
                  <p className="truncate text-sm font-semibold">{m.filename}</p>
                  <p dir="ltr" className="font-num mt-0.5 text-start text-xs text-mute">
                    {m.width}×{m.height} · {(m.size / 1024).toFixed(0)} KB
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Btn
                      className="min-h-9 flex-1 px-2 text-xs"
                      onClick={() => {
                        navigator.clipboard?.writeText(`${window.location.origin}/api/media/${m.id}`);
                        toast("تم نسخ الرابط");
                      }}
                    >
                      <Copy className="size-3.5" aria-hidden />
                      نسخ الرابط
                    </Btn>
                    <Btn variant="danger" className="min-h-9 px-3" aria-label="حذف" onClick={() => setDel(m)}>
                      <Trash2 className="size-3.5" aria-hidden />
                    </Btn>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {del && (
        <Modal title="حذف الصورة" onClose={() => setDel(null)}>
          <p>سيتم حذف «{del.filename}» نهائياً. إن كانت مستخدمة في الموقع فستختفي منه.</p>
          <div className="mt-7 flex justify-end gap-3">
            <Btn onClick={() => setDel(null)}>إلغاء</Btn>
            <Btn
              variant="danger"
              onClick={async () => {
                try {
                  await api(`/api/admin/media?id=${del.id}`, { method: "DELETE" });
                  toast("تم الحذف");
                  setDel(null);
                  load();
                } catch (e) {
                  toast((e as Error).message, "err");
                }
              }}
            >
              حذف نهائي
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* --------------------------------- Security -------------------------------- */
export function SecurityPanel() {
  const { toast } = useAdmin();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.newPassword !== data.confirm) return toast("كلمتا المرور الجديدتان غير متطابقتين", "err");
    setBusy(true);
    try {
      await api("/api/admin/auth/change-password", { method: "POST", body: { currentPassword: data.currentPassword, newPassword: data.newPassword } });
      toast("تم تغيير كلمة المرور. أُنهيت الجلسات الأخرى.");
      form.reset();
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold">الأمان وتغيير كلمة المرور</h2>
      <p className="mt-1 text-sm text-soft">يتم التحقق من كلمة المرور الحالية على الخادم، وتُخزَّن كلمات المرور مشفّرة (bcrypt) فقط.</p>
      <form onSubmit={submit} className="mt-7 grid max-w-xl gap-5 rounded-2xl border border-white/10 bg-graphite p-6 sm:p-8">
        {[
          ["currentPassword", "كلمة المرور الحالية", "current-password"],
          ["newPassword", "كلمة المرور الجديدة (8 أحرف على الأقل)", "new-password"],
          ["confirm", "تأكيد كلمة المرور الجديدة", "new-password"],
        ].map(([name, label, ac]) => (
          <div key={name} className="grid gap-2">
            <label htmlFor={name} className="text-sm font-semibold">
              {label}
            </label>
            <input id={name} name={name} type="password" required autoComplete={ac} dir="ltr" className={inputCls} />
          </div>
        ))}
        <Btn type="submit" variant="primary" loading={busy} className="justify-self-start">
          <KeyRound className="size-4" aria-hidden />
          تغيير كلمة المرور
        </Btn>
      </form>

      <div className="mt-6 max-w-xl rounded-2xl border border-orange/30 bg-orange/[0.06] p-6 text-sm leading-relaxed">
        <h3 className="font-heading text-base font-bold text-orange">استعادة الوصول</h3>
        <p className="mt-2 text-soft">
          إذا نسيت كلمة المرور: افتح <span dir="ltr" className="font-num text-white">/admin</span> بعد تسجيل الخروج واختر «نسيت كلمة المرور؟». ستحتاج إلى مفتاح الإعداد السري
          <span dir="ltr" className="font-num mx-1 text-white">ADMIN_SETUP_KEY</span>
          المضبوط في متغيرات البيئة على الخادم، ولا يظهر هذا المفتاح في المتصفح أبداً. عدد المحاولات محدود لحمايتك.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------- Activity logs ------------------------------ */
type Log = { id: number; username: string; action: string; entity: string; details: string; ip: string; createdAt: string };

export function LogsPanel() {
  const { toast } = useAdmin();
  const [items, setItems] = useState<Log[] | null>(null);
  useEffect(() => {
    api<{ items: Log[] }>("/api/admin/logs")
      .then((d) => setItems(d.items))
      .catch((e) => {
        toast((e as Error).message, "err");
        setItems([]);
      });
  }, [toast]);
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold">سجل النشاطات</h2>
      <p className="mt-1 text-sm text-soft">آخر 150 عملية إدارية مهمة.</p>
      <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-graphite">
        {items === null ? (
          <p className="flex items-center justify-center gap-2 py-16 text-soft">
            <Loader2 className="size-4 animate-spin" /> جارٍ التحميل…
          </p>
        ) : items.length === 0 ? (
          <p className="py-16 text-center text-soft">لا توجد نشاطات مسجلة.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3.5 text-sm">
                <span className="font-semibold text-white">{l.action}</span>
                {l.details && <span className="text-soft">{l.details}</span>}
                <span className="ms-auto flex items-center gap-4 text-xs text-mute">
                  {l.username && <span dir="ltr" className="font-num">{l.username}</span>}
                  <span dir="ltr" className="font-num">{new Date(l.createdAt).toLocaleString("en-GB")}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
