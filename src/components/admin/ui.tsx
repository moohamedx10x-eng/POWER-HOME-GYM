"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { ImageIcon, Library, Loader2, Star, Trash2, Upload, X } from "lucide-react";
import { cn } from "@/lib/format";

/* ---------------------------------- API ---------------------------------- */
export async function api<T = Record<string, unknown>>(
  url: string,
  opts: { method?: string; body?: unknown } = {},
): Promise<T> {
  const isForm = typeof FormData !== "undefined" && opts.body instanceof FormData;
  const res = await fetch(url, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: opts.body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? (isForm ? (opts.body as FormData) : JSON.stringify(opts.body)) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    if (res.status === 401 && !url.includes("/auth/")) {
      window.location.reload();
    }
    throw new Error(data.error ?? "حدث خطأ غير متوقع");
  }
  return data as T;
}

/* --------------------------------- Context -------------------------------- */
type Ctx = { toast: (msg: string, type?: "ok" | "err") => void; saved: () => void; previewKey: number };
const AdminContext = createContext<Ctx>({ toast: () => {}, saved: () => {}, previewKey: 0 });
export const useAdmin = () => useContext(AdminContext);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string; type: "ok" | "err" }[]>([]);
  const [previewKey, setPreviewKey] = useState(0);
  const toast = useCallback((msg: string, type: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const saved = useCallback(() => setPreviewKey((k) => k + 1), []);
  return (
    <AdminContext.Provider value={{ toast, saved, previewKey }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto rounded-xl border px-5 py-3 text-sm font-semibold shadow-[var(--shadow-lift)]",
              t.type === "ok" ? "border-emerald-500/40 bg-emerald-950 text-emerald-200" : "border-red-500/40 bg-red-950 text-red-200",
            )}
          >
            {t.msg}
          </div>
        ))}
      </div>
    </AdminContext.Provider>
  );
}

/* -------------------------------- Primitives ------------------------------ */
export const inputCls =
  "w-full rounded-xl border border-white/15 bg-charcoal px-4 py-3 text-[0.95rem] text-white placeholder:text-mute outline-none transition-colors focus:border-orange disabled:opacity-50";

export function Btn({
  variant = "ghost",
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger"; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "border-orange bg-orange text-charcoal hover:bg-orange-300",
        variant === "ghost" && "border-white/20 text-white hover:border-orange hover:text-orange-300",
        variant === "danger" && "border-red-500/40 text-red-300 hover:bg-red-500/15",
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-orange" : "bg-white/20")}
    >
      <span
        className={cn(
          "absolute top-1 size-5 rounded-full bg-white transition-all",
          checked ? "right-1" : "right-6",
        )}
      />
    </button>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="إغلاق" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <div
        className={cn(
          "relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-graphite shadow-[var(--shadow-lift)] sm:rounded-3xl",
          wide ? "sm:max-w-4xl" : "sm:max-w-2xl",
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-heading text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="grid size-10 place-items-center rounded-lg hover:bg-white/10">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------ Image field ------------------------------- */
type MediaItem = { id: string; filename: string; size: number; width: number | null; height: number | null };

export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  useEffect(() => {
    api<{ items: MediaItem[] }>("/api/admin/media")
      .then((d) => setItems(d.items))
      .catch(() => setItems([]));
  }, []);
  return (
    <Modal title="مكتبة الوسائط" onClose={onClose} wide>
      {items === null ? (
        <p className="py-10 text-center text-soft">جارٍ التحميل…</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-soft">لا توجد صور مرفوعة بعد.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onPick(`/api/media/${m.id}`)}
                className="group block w-full overflow-hidden rounded-xl border border-white/10 hover:border-orange"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/media/${m.id}`} alt={m.filename} loading="lazy" className="aspect-square w-full bg-charcoal object-contain" />
                <span className="block truncate px-2 py-1.5 text-xs text-soft">{m.filename}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function ImageField({
  value,
  onChange,
  purpose = "image",
  contain,
}: {
  value: string;
  onChange: (url: string) => void;
  purpose?: "logo" | "image";
  contain?: boolean;
}) {
  const { toast } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("purpose", purpose);
      const res = await api<{ item: { url: string } }>("/api/admin/media", { method: "POST", body: form });
      onChange(res.item.url);
      toast("تم رفع الصورة");
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div
        className={cn(
          "grid h-32 w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-white/20 bg-[conic-gradient(#1b1b1b_25%,#222_0_50%,#1b1b1b_0_75%,#222_0)] bg-[length:20px_20px] sm:w-48",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="معاينة الصورة" className={cn("size-full", contain || purpose === "logo" ? "object-contain p-2" : "object-cover")} />
        ) : (
          <span className="flex flex-col items-center gap-1 text-xs text-mute">
            <ImageIcon className="size-6" aria-hidden />
            لا توجد صورة
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="اختيار ملف صورة"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <Btn onClick={() => input.current?.click()} loading={busy}>
          <Upload className="size-4" aria-hidden />
          رفع صورة
        </Btn>
        <Btn onClick={() => setPicker(true)}>
          <Library className="size-4" aria-hidden />
          من المكتبة
        </Btn>
        {value && (
          <Btn variant="danger" onClick={() => onChange("")}>
            <Trash2 className="size-4" aria-hidden />
            إزالة
          </Btn>
        )}
      </div>
      {picker && (
        <MediaPicker
          onClose={() => setPicker(false)}
          onPick={(u) => {
            onChange(u);
            setPicker(false);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------- Field system ------------------------------ */
export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "image" | "toggle" | "list" | "rating";
  help?: string;
  placeholder?: string;
  ltr?: boolean;
  rows?: number;
  nullable?: boolean;
  purpose?: "logo" | "image";
  group?: string;
};

export type Values = Record<string, unknown>;

export function Fields({ defs, values, onChange }: { defs: FieldDef[]; values: Values; onChange: (name: string, v: unknown) => void }) {
  return (
    <div className="grid gap-5">
      {defs.map((f, idx) => {
        const showGroup = f.group && f.group !== defs[idx - 1]?.group;
        const id = `f-${f.name}`;
        const v = values[f.name];
        return (
          <div key={f.name} className="grid gap-2">
            {showGroup && (
              <h3 className="mt-4 border-b border-white/10 pb-2 font-heading text-base font-bold text-orange first:mt-0">{f.group}</h3>
            )}
            {f.type === "toggle" ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-charcoal px-4 py-3">
                <label htmlFor={id} className="text-sm font-semibold">
                  {f.label}
                  {f.help && <span className="block text-xs font-normal text-mute">{f.help}</span>}
                </label>
                <Toggle checked={Boolean(v)} onChange={(x) => onChange(f.name, x)} label={f.label} />
              </div>
            ) : (
              <>
                <label htmlFor={id} className="text-sm font-semibold text-white/90">
                  {f.label}
                </label>
                {f.type === "text" && (
                  <input
                    id={id}
                    className={inputCls}
                    dir={f.ltr ? "ltr" : undefined}
                    value={String(v ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => onChange(f.name, e.target.value)}
                  />
                )}
                {f.type === "textarea" && (
                  <textarea
                    id={id}
                    rows={f.rows ?? 4}
                    className={cn(inputCls, "resize-y leading-relaxed")}
                    value={String(v ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => onChange(f.name, e.target.value)}
                  />
                )}
                {f.type === "list" && (
                  <textarea
                    id={id}
                    rows={f.rows ?? 5}
                    className={cn(inputCls, "resize-y leading-relaxed")}
                    value={Array.isArray(v) ? (v as string[]).join("\n") : ""}
                    placeholder="سطر لكل عنصر"
                    onChange={(e) => onChange(f.name, e.target.value.split("\n"))}
                  />
                )}
                {f.type === "number" && (
                  <input
                    id={id}
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    className={cn(inputCls, "font-num")}
                    value={v === null || v === undefined ? "" : String(v)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      onChange(f.name, raw === "" ? (f.nullable ? null : 0) : Number(raw));
                    }}
                  />
                )}
                {f.type === "rating" && (
                  <div className="flex items-center gap-1" role="radiogroup" aria-label={f.label}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={v === n}
                        aria-label={`${n} من 5`}
                        onClick={() => onChange(f.name, v === n ? null : n)}
                        className="p-1"
                      >
                        <Star className={cn("size-7 transition-colors", typeof v === "number" && n <= v ? "fill-orange text-orange" : "text-white/25")} />
                      </button>
                    ))}
                    {typeof v === "number" && (
                      <button type="button" className="me-2 text-xs text-mute underline" onClick={() => onChange(f.name, null)}>
                        بدون تقييم
                      </button>
                    )}
                  </div>
                )}
                {f.type === "image" && (
                  <ImageField value={String(v ?? "")} onChange={(u) => onChange(f.name, u)} purpose={f.purpose} />
                )}
                {f.help && <p className="text-xs leading-relaxed text-mute">{f.help}</p>}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Trim strings and drop empty list rows before sending to the server. */
export function cleanValues(defs: FieldDef[], values: Values): Values {
  const out: Values = { ...values };
  for (const f of defs) {
    if (f.type === "list") out[f.name] = (Array.isArray(out[f.name]) ? (out[f.name] as string[]) : []).map((s) => s.trim()).filter(Boolean);
    else if (typeof out[f.name] === "string") out[f.name] = (out[f.name] as string).trim();
  }
  return out;
}
