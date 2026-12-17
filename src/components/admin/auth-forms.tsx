"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { AdminProvider, Btn, api, inputCls } from "@/components/admin/ui";

type Mode = "setup" | "login" | "recover";

function Shell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-charcoal px-5 py-12">
      <div className="bg-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(60%_60%_at_50%_40%,black,transparent)]" aria-hidden />
      <div className="absolute -top-40 right-0 size-[30rem] rounded-full bg-orange/10 blur-3xl" aria-hidden />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo name="Power Home Gym & Fitness" size="lg" />
        </div>
        <div className="beam rounded-3xl border border-white/10 bg-graphite p-7 shadow-[var(--shadow-lift)] sm:p-9">
          <h1 className="font-heading text-2xl font-bold">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-soft">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </main>
  );
}

function Input({ label, name, type = "text", autoComplete, hint }: { label: string; name: string; type?: string; autoComplete?: string; hint?: string }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      <input id={name} name={name} type={type} required autoComplete={autoComplete} dir="ltr" className={inputCls} />
      {hint && <p className="text-xs text-mute">{hint}</p>}
    </div>
  );
}

export function AuthScreen({ initial }: { initial: "setup" | "login" }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initial);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (action: string, after: () => void) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    if (action === "setup" && body.password !== body.confirm) {
      setError("كلمتا المرور غير متطابقتين");
      setBusy(false);
      return;
    }
    try {
      await api(`/api/admin/auth/${action}`, { method: "POST", body });
      after();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminProvider>
      {mode === "setup" && (
        <Shell title="الإعداد الأول للمدير" subtitle="هذه أول زيارة للوحة التحكم. أدخل مفتاح الإعداد السري (ADMIN_SETUP_KEY) ثم اختر اسم المستخدم وكلمة المرور الخاصة بك.">
          <form onSubmit={submit("setup", () => router.refresh())} className="grid gap-4">
            <Input label="مفتاح الإعداد (ADMIN_SETUP_KEY)" name="setupKey" type="password" autoComplete="off" />
            <Input label="اسم المستخدم" name="username" autoComplete="username" hint="أحرف إنجليزية وأرقام فقط، 3 أحرف على الأقل" />
            <Input label="كلمة المرور" name="password" type="password" autoComplete="new-password" hint="8 أحرف على الأقل" />
            <Input label="تأكيد كلمة المرور" name="confirm" type="password" autoComplete="new-password" />
            {error && <p role="alert" className="text-sm font-semibold text-red-400">{error}</p>}
            <Btn type="submit" variant="primary" loading={busy} className="mt-2">
              <ShieldCheck className="size-4" aria-hidden />
              إنشاء حساب المدير
            </Btn>
          </form>
        </Shell>
      )}

      {mode === "login" && (
        <Shell title="لوحة التحكم" subtitle="سجّل الدخول لإدارة محتوى موقع باور هوم جيم.">
          <form onSubmit={submit("login", () => router.refresh())} className="grid gap-4">
            <Input label="اسم المستخدم" name="username" autoComplete="username" />
            <Input label="كلمة المرور" name="password" type="password" autoComplete="current-password" />
            {notice && <p role="status" className="text-sm font-semibold text-emerald-400">{notice}</p>}
            {error && <p role="alert" className="text-sm font-semibold text-red-400">{error}</p>}
            <Btn type="submit" variant="primary" loading={busy} className="mt-2">
              <KeyRound className="size-4" aria-hidden />
              تسجيل الدخول
            </Btn>
            <button
              type="button"
              className="u-link mx-auto text-sm text-soft hover:text-white"
              onClick={() => {
                setMode("recover");
                setError("");
                setNotice("");
              }}
            >
              نسيت كلمة المرور؟ استعادة الوصول
            </button>
          </form>
        </Shell>
      )}

      {mode === "recover" && (
        <Shell title="استعادة الوصول" subtitle="لإعادة تعيين كلمة المرور أدخل مفتاح الإعداد السري المضبوط على الخادم (ADMIN_SETUP_KEY) واسم المستخدم وكلمة المرور الجديدة.">
          <form
            onSubmit={submit("recover", () => {
              setMode("login");
              setNotice("تم تغيير كلمة المرور. سجّل الدخول بالكلمة الجديدة.");
            })}
            className="grid gap-4"
          >
            <Input label="مفتاح الإعداد (ADMIN_SETUP_KEY)" name="setupKey" type="password" autoComplete="off" />
            <Input label="اسم المستخدم" name="username" autoComplete="username" />
            <Input label="كلمة المرور الجديدة" name="newPassword" type="password" autoComplete="new-password" hint="8 أحرف على الأقل" />
            {error && <p role="alert" className="text-sm font-semibold text-red-400">{error}</p>}
            <Btn type="submit" variant="primary" loading={busy} className="mt-2">
              إعادة تعيين كلمة المرور
            </Btn>
            <button type="button" className="u-link mx-auto text-sm text-soft hover:text-white" onClick={() => setMode("login")}>
              العودة لتسجيل الدخول
            </button>
          </form>
        </Shell>
      )}
    </AdminProvider>
  );
}
