"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { Btn, Fields, Modal, api, cleanValues, useAdmin, type FieldDef, type Values } from "@/components/admin/ui";
import { cn } from "@/lib/format";

type Item = Values & { id: number; visible: boolean };

export type CrudConfig = {
  entity: string;
  title: string;
  singular: string;
  hint?: string;
  fields: FieldDef[];
  defaults: Values;
  summary: (item: Item) => { title: string; subtitle?: string; image?: string };
  emptyText: string;
};

export function CrudManager({ cfg }: { cfg: CrudConfig }) {
  const { toast, saved } = useAdmin();
  const [items, setItems] = useState<Item[] | null>(null);
  const [editing, setEditing] = useState<{ id: number | null; values: Values } | null>(null);
  const [confirm, setConfirm] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const base = `/api/admin/entities/${cfg.entity}`;

  const load = useCallback(async () => {
    try {
      const d = await api<{ items: Item[] }>(base);
      setItems(d.items);
    } catch (e) {
      toast((e as Error).message, "err");
      setItems([]);
    }
  }, [base, toast]);

  useEffect(() => {
    let alive = true;
    api<{ items: Item[] }>(base)
      .then((d) => alive && setItems(d.items))
      .catch((e) => {
        toast((e as Error).message, "err");
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, [base, toast]);

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const body = cleanValues(cfg.fields, editing.values);
      if (editing.id === null) await api(base, { method: "POST", body });
      else await api(`${base}/${editing.id}`, { method: "PATCH", body });
      toast("تم الحفظ بنجاح");
      saved();
      setEditing(null);
      await load();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (it: Item) => {
    try {
      await api(`${base}/${it.id}`, { method: "PATCH", body: { visible: !it.visible } });
      setItems((cur) => cur?.map((x) => (x.id === it.id ? { ...x, visible: !x.visible } : x)) ?? cur);
      toast(it.visible ? "تم إخفاء العنصر" : "تم إظهار العنصر");
      saved();
    } catch (e) {
      toast((e as Error).message, "err");
    }
  };

  const remove = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await api(`${base}/${confirm.id}`, { method: "DELETE" });
      toast("تم الحذف");
      saved();
      setConfirm(null);
      await load();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    if (!items) return;
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    try {
      await api(base, { method: "PUT", body: { ids: next.map((x) => x.id) } });
      saved();
    } catch (e) {
      toast((e as Error).message, "err");
      load();
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold">{cfg.title}</h2>
          {cfg.hint && <p className="mt-1 text-sm text-soft">{cfg.hint}</p>}
        </div>
        <Btn variant="primary" onClick={() => setEditing({ id: null, values: { ...cfg.defaults } })}>
          <Plus className="size-4" aria-hidden />
          إضافة {cfg.singular}
        </Btn>
      </div>

      <div className="mt-7">
        {items === null ? (
          <p className="py-16 text-center text-soft">جارٍ التحميل…</p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 p-12 text-center text-soft">{cfg.emptyText}</div>
        ) : (
          <ul className="grid gap-3">
            {items.map((it, i) => {
              const s = cfg.summary(it);
              return (
                             <li
                  key={it.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-graphite p-3.5 transition-opacity",
                    it.visible ? "border-white/10" : "border-white/5 opacity-60",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3 basis-64">
                    <span dir="ltr" className="font-num w-6 shrink-0 text-xs font-bold text-mute">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.image !== undefined && (
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-charcoal">
                        {s.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.image} alt="" className="size-full object-cover" />
                        ) : null}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-semibold">{s.title}</p>
                      {s.subtitle && <p className="truncate text-xs text-soft">{s.subtitle}</p>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 ms-auto">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", it.visible ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-mute")}>
                      {it.visible ? "ظاهر" : "مخفي"}
                    </span>
                    <div className="flex items-center gap-1">
                      <IconBtn label="تحريك للأعلى" onClick={() => move(i, -1)} disabled={i === 0}>
                        <ArrowUp className="size-3.5" />
                      </IconBtn>
                      <IconBtn label="تحريك للأسفل" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                        <ArrowDown className="size-3.5" />
                      </IconBtn>
                      <IconBtn label={it.visible ? "إخفاء" : "إظهار"} onClick={() => toggle(it)}>
                        {it.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                      </IconBtn>
                      <IconBtn label="تعديل" onClick={() => setEditing({ id: it.id, values: { ...it } })}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn label="حذف" danger onClick={() => setConfirm(it)}>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </div>
                </li>

              );
            })}
          </ul>
        )}
      </div>

      {editing && (
        <Modal title={editing.id === null ? `إضافة ${cfg.singular}` : `تعديل ${cfg.singular}`} onClose={() => setEditing(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Fields
              defs={cfg.fields}
              values={editing.values}
              onChange={(name, v) => setEditing((cur) => (cur ? { ...cur, values: { ...cur.values, [name]: v } } : cur))}
            />
            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Btn onClick={() => setEditing(null)}>إلغاء</Btn>
              <Btn type="submit" variant="primary" loading={busy}>
                حفظ
              </Btn>
            </div>
          </form>
        </Modal>
      )}

      {confirm && (
        <Modal title="تأكيد الحذف" onClose={() => setConfirm(null)}>
          <p className="leading-relaxed">
            هل أنت متأكد من حذف «<strong>{cfg.summary(confirm).title}</strong>»؟ لا يمكن التراجع عن هذا الإجراء. يمكنك إخفاءه بدلاً من حذفه.
          </p>
          <div className="mt-7 flex justify-end gap-3">
            <Btn onClick={() => setConfirm(null)}>إلغاء</Btn>
            <Btn variant="danger" loading={busy} onClick={remove}>
              حذف نهائي
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
           className={cn(
        "grid size-8 place-items-center rounded-lg border border-white/10 transition-colors disabled:opacity-30",
        danger ? "text-red-300 hover:bg-red-500/15" : "text-white hover:border-orange hover:text-orange",
      )}
    >
      {children}
    </button>
  );
}
