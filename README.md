# Power Home Gym & Fitness — باور هوم جيم

موقع عربي (RTL) كامل مع لوحة تحكم `/admin`. Next.js App Router + TypeScript + Tailwind CSS v4 + Drizzle ORM + PostgreSQL.

## المتطلبات
| المتغير | الوصف |
|---|---|
| `DATABASE_URL` | رابط PostgreSQL (Neon أو أي مزود). للاستضافة السحابية أضف `?sslmode=require`. |
| `ADMIN_SETUP_KEY` | مفتاح سري طويل يُستخدم فقط لإنشاء المدير الأول واستعادة الوصول (`openssl rand -hex 24`). |
| `NEXT_PUBLIC_SITE_URL` | (اختياري) الرابط العام للموقع لاستخدامه في Open Graph وsitemap وrobots. |

انسخ `.env.example` إلى `.env` واملأ القيم. لا توجد أسماء مستخدمين أو كلمات مرور افتراضية في أي مكان.

## خطوات النشر
1. `npm install`
2. **Migration:** `npx drizzle-kit push` (يقرأ `DATABASE_URL` من البيئة) لإنشاء الجداول.
3. **Seed:** تلقائي وآمن (idempotent) عند أول تحميل للموقع أو للوحة: يُدخل الأسعار والخدمات والمميزات والأسئلة الشائعة والبيانات الرسمية فقط. لا مدربون ولا آراء وهمية.
4. **Build:** `npm run build` ثم `npm run start` (أو نشر مباشر على Vercel / Netlify / أي منصة تدعم Next.js Server Runtime).
5. افتح `/admin`: عند أول زيارة (جدول `admin_users` فارغ) تظهر شاشة الإعداد الأول؛ أدخل `ADMIN_SETUP_KEY` ثم اختر اسم المستخدم وكلمة المرور. بعدها يتعطل الإعداد الأول نهائياً.

## الأمان
- كلمات المرور بـ bcrypt (cost 12)، جلسات في قاعدة البيانات بكوكي `HttpOnly` + `SameSite=Strict` + `Secure` عند HTTPS.
- فحص صلاحيات المدير على الخادم في كل API، وفحص Origin لمنع CSRF، وتحقق Zod من كل المدخلات.
- Rate limiting لتسجيل الدخول والإعداد والاستعادة (مخزّن في PostgreSQL فيعمل على Serverless).
- الصور: التحقق من البايتات الفعلية، قبول JPG/PNG/WebP فقط (حتى 10MB)، تحويل إلى WebP وتخزين دائم في جدول `media` (BYTEA) وعرضها عبر `/api/media/[id]`. لا يُستخدم `public/uploads`.
- استعادة كلمة المرور: من شاشة الدخول ← «نسيت كلمة المرور؟» باستخدام `ADMIN_SETUP_KEY`.
- سجل نشاطات للعمليات الإدارية.

## ملاحظات
- صور `public/images/*` صور توضيحية (Pexels) لحين رفع صور النادي من لوحة التحكم؛ يظهر عليها تنبيه «صورة توضيحية».
- بعض المنصات تحدّ حجم جسم الطلب (مثل 4.5MB على Vercel) — اضغط الصور قبل رفعها عند الحاجة.
