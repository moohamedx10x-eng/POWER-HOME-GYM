"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Flame, Scale, TriangleAlert } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { buildWhatsAppLink, cn } from "@/lib/format";

const ACTIVITY = [
  { label: "قليل الحركة", hint: "عمل مكتبي وبدون تمارين", factor: 1.2 },
  { label: "نشاط خفيف", hint: "تمارين 1–3 أيام أسبوعياً", factor: 1.375 },
  { label: "نشاط متوسط", hint: "تمارين 3–5 أيام أسبوعياً", factor: 1.55 },
  { label: "نشاط عالٍ", hint: "تمارين 6–7 أيام أسبوعياً", factor: 1.725 },
  { label: "نشاط مكثف", hint: "تدريب شاق أو عمل بدني", factor: 1.9 },
] as const;

const GOALS = [
  { id: "bulk", label: "تضخيم", factor: 1.15, protein: 1.8, note: "فائض سعرات تقديري +15%" },
  { id: "cut", label: "تنشيف", factor: 0.8, protein: 2.2, note: "عجز سعرات تقديري −20%" },
  { id: "keep", label: "ثبات", factor: 1, protein: 1.6, note: "سعرات الحفاظ على الوزن" },
] as const;

function bmiCategory(bmi: number) {
  if (bmi < 18.5) return { label: "نحافة", tone: "text-sky-300" };
  if (bmi < 25) return { label: "وزن طبيعي", tone: "text-emerald-300" };
  if (bmi < 30) return { label: "زيادة وزن", tone: "text-amber-300" };
  return { label: "سمنة", tone: "text-red-300" };
}

function useCountUp(target: number | null, duration = 700) {
  const [value, setValue] = useState(target ?? 0);
  const from = useRef(target ?? 0);
  useEffect(() => {
    if (target == null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const span = reduce ? 1 : duration;
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / span);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = origin + (target - origin) * eased;
      from.current = v;
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  min: number;
  max: number;
  step?: number;
}) {
  const n = parseFloat(value);
  const valid = Number.isFinite(n) && n >= min && n <= max;
  const pct = Math.max(0, Math.min(100, (((Number.isFinite(n) ? n : min) - min) / (max - min)) * 100));
  return (
    <div>
      <label htmlFor={id} className="flex items-center justify-between text-sm font-semibold text-charcoal">
        {label}
        <span className="text-xs font-normal text-charcoal/50">
          {min}–{max}
        </span>
      </label>
      <div
        className={cn(
          "mt-2 flex items-center rounded-xl border bg-white px-4 transition-colors focus-within:border-orange",
          valid || value === "" ? "border-charcoal/15" : "border-red-400",
        )}
      >
        <input
          id={id}
          inputMode="decimal"
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="font-num h-14 w-full bg-transparent text-2xl font-bold text-charcoal outline-none"
          aria-invalid={!valid && value !== ""}
        />
        <span className="shrink-0 text-sm font-medium text-charcoal/55">{unit}</span>
      </div>
      <input
        type="range"
        aria-label={`${label} (منزلق)`}
        className="phg-range mt-4 w-full"
        style={{ ["--p" as string]: `${pct}%` }}
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Calculator({ whatsappUrl }: { whatsappUrl: string }) {
  const [weight, setWeight] = useState("75");
  const [height, setHeight] = useState("175");
  const [age, setAge] = useState("25");
  const [activity, setActivity] = useState(2);
  const [goal, setGoal] = useState<(typeof GOALS)[number]["id"]>("keep");

  const result = useMemo(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const a = parseFloat(age);
    if (!(w >= 30 && w <= 300 && h >= 120 && h <= 230 && a >= 14 && a <= 90)) return null;
    const g = GOALS.find((x) => x.id === goal)!;
    const bmi = w / Math.pow(h / 100, 2);
    // Mifflin–St Jeor (men)
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    const tdee = bmr * ACTIVITY[activity].factor;
    const calories = tdee * g.factor;
    const protein = w * g.protein;
    return { bmi, bmr, tdee, calories, protein, g };
  }, [weight, height, age, activity, goal]);

  const calories = useCountUp(result ? Math.round(result.calories) : null);
  const protein = useCountUp(result ? Math.round(result.protein) : null);
  const bmiVal = useCountUp(result ? Math.round(result.bmi * 10) / 10 : null);
  const cat = result ? bmiCategory(result.bmi) : null;
  const marker = result ? Math.max(2, Math.min(98, ((result.bmi - 15) / 25) * 100)) : 0;

  return (
    <section id="calculator" className="section overflow-hidden bg-bone text-charcoal">
      <div className="bg-grid-dark absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]" aria-hidden />
      <div className="wrap relative">
        <div className="max-w-3xl">
          <Reveal>
            <p className="eyebrow">
              <span className="num">06</span> حاسبة السعرات وBMI
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="t-h1 mt-5">
              اعرف احتياجك... <span className="text-orange-600">وحدد هدفك.</span>
            </h2>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Inputs */}
          <Reveal className="lg:col-span-7">
            <form
              onSubmit={(e) => e.preventDefault()}
              aria-label="مدخلات الحاسبة"
              className="rounded-3xl border border-charcoal/10 bg-white/60 p-6 backdrop-blur sm:p-9"
            >
              <div className="grid gap-8 sm:grid-cols-3">
                <NumberField id="calc-weight" label="الوزن" unit="كغ" value={weight} onChange={setWeight} min={30} max={300} step={0.5} />
                <NumberField id="calc-height" label="الطول" unit="سم" value={height} onChange={setHeight} min={120} max={230} />
                <NumberField id="calc-age" label="العمر" unit="سنة" value={age} onChange={setAge} min={14} max={90} />
              </div>

              <fieldset className="mt-9">
                <legend className="text-sm font-semibold">مستوى النشاط</legend>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {ACTIVITY.map((a, i) => (
                    <label
                      key={a.label}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-all",
                        activity === i
                          ? "border-charcoal bg-charcoal text-white"
                          : "border-charcoal/15 bg-white hover:border-orange",
                        i === 4 && "sm:col-span-2",
                      )}
                    >
                      <input
                        type="radio"
                        name="activity"
                        className="sr-only"
                        checked={activity === i}
                        onChange={() => setActivity(i)}
                      />
                      <span
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full border-2",
                          activity === i ? "border-orange" : "border-charcoal/30",
                        )}
                        aria-hidden
                      >
                        {activity === i && <span className="size-2 rounded-full bg-orange" />}
                      </span>
                      <span>
                        <span className="block text-sm font-bold">{a.label}</span>
                        <span className={cn("block text-xs", activity === i ? "text-white/60" : "text-charcoal/55")}>{a.hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-9">
                <legend className="text-sm font-semibold">الهدف</legend>
                <div className="mt-3 grid grid-cols-3 gap-2.5 rounded-2xl bg-charcoal/[0.06] p-1.5">
                  {GOALS.map((g) => (
                    <label key={g.id} className="cursor-pointer">
                      <input type="radio" name="goal" className="peer sr-only" checked={goal === g.id} onChange={() => setGoal(g.id)} />
                      <span className="block rounded-xl px-2 py-3 text-center font-heading text-sm font-bold text-charcoal/70 transition-all peer-checked:bg-orange peer-checked:text-charcoal peer-checked:shadow-[var(--shadow-orange)] peer-focus-visible:outline-2 peer-focus-visible:outline-orange sm:text-base">
                        {g.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {!result && (
                <p role="alert" className="mt-6 flex items-center gap-2 text-sm font-medium text-red-600">
                  <TriangleAlert className="size-4" aria-hidden />
                  تحقق من القيم المدخلة ضمن النطاقات المحددة.
                </p>
              )}
            </form>
          </Reveal>

          {/* Results */}
          <Reveal variant="fromEnd" className="lg:col-span-5">
            <div
              className="beam relative flex h-full flex-col overflow-hidden rounded-3xl bg-charcoal p-7 text-white sm:p-9"
              aria-live="polite"
            >
              <div className="bg-grid absolute inset-0 opacity-30" aria-hidden />
              <div className="relative">
                <p className="flex items-center gap-2 text-sm font-semibold text-orange">
                  <Flame className="size-4" aria-hidden />
                  السعرات اليومية التقديرية
                </p>
                <p className="mt-3 flex items-baseline gap-3">
                  <span dir="ltr" className="font-num text-[4.2rem] font-extrabold leading-none tracking-tight sm:text-[5rem]">
                    {result ? Math.round(calories).toLocaleString("en-US") : "—"}
                  </span>
                  <span className="text-soft">سعرة / يوم</span>
                </p>
                {result && (
                  <p className="mt-3 text-sm text-soft">
                    {result.g.note} · معدل الاستهلاك اليومي ≈{" "}
                    <span className="font-num font-semibold text-white">{Math.round(result.tdee).toLocaleString("en-US")}</span>
                  </p>
                )}
              </div>

              <div className="relative mt-8 grid gap-6 border-t border-white/10 pt-7 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-orange">
                    <Scale className="size-4" aria-hidden />
                    مؤشر كتلة الجسم
                  </p>
                  <p dir="ltr" className="font-num mt-2 text-start text-4xl font-extrabold">
                    {result ? bmiVal.toFixed(1) : "—"}
                  </p>
                  {cat && <p className={cn("mt-1 text-sm font-bold", cat.tone)}>{cat.label}</p>}
                </div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-orange">
                    <Activity className="size-4" aria-hidden />
                    البروتين التقديري
                  </p>
                  <p className="mt-2 flex items-baseline gap-2">
                    <span dir="ltr" className="font-num text-4xl font-extrabold">
                      {result ? Math.round(protein) : "—"}
                    </span>
                    <span className="text-sm text-soft">جم / يوم</span>
                  </p>
                </div>
              </div>

              {/* BMI scale */}
              <div className="relative mt-6" aria-hidden>
                <div className="flex h-2 overflow-hidden rounded-full" dir="ltr">
                  <span className="h-full bg-sky-400/80" style={{ width: "14%" }} />
                  <span className="h-full bg-emerald-400/80" style={{ width: "26%" }} />
                  <span className="h-full bg-amber-400/80" style={{ width: "20%" }} />
                  <span className="h-full bg-red-400/80" style={{ width: "40%" }} />
                </div>
                {result && (
                  <span
                    dir="ltr"
                    className="absolute -top-1.5 size-4 -translate-x-1/2 rounded-full border-[3px] border-white bg-charcoal transition-all duration-700"
                    style={{ left: `${marker}%` }}
                  />
                )}
              </div>

              <div className="relative mt-auto pt-8">
                <p className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-soft">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-orange" aria-hidden />
                  هذه النتائج تقديرية (معادلة <bdi dir="ltr">Mifflin-St Jeor</bdi>) وليست تشخيصاً أو نصيحة طبية. استشر مختصاً قبل تغيير نظامك الغذائي أو
                  التدريبي.
                </p>
                <div className="mt-5">
                  <Button
                    href={buildWhatsAppLink(whatsappUrl, "السلام عليكم، استخدمت الحاسبة وأرغب في الاستفسار عن التدريب المناسب لهدفي.")}
                    variant="ghost"
                    size="sm"
                    arrow
                  >
                    ناقش هدفك مع النادي
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
