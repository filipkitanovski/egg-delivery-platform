# ЈајцеДоДома — онлајн продавница за свежи јајца (Северна Македонија)

Целосно функционална е-трговија: каталог од Supabase, кошничка, **гостинска нарачка без регистрација**,
плаќање **при достава (готовина)**, кориснички сметки (Supabase Auth) и комплетен админ панел.
Јазик: македонски (кирилица). Валута: MKD.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui-стилови компоненти · Lucide · Supabase (PostgreSQL + Auth + Storage + RLS) · Zod · Vitest · Vercel/GitHub.

## Брз старт (локално)

```powershell
npm.cmd install
Copy-Item .env.example .env.local   # пополнете ги вистинските вредности (видете подолу)
npm.cmd run dev                      # http://localhost:3000
```

Проверка пред објавување:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

## Променливи на околината

| Име | Каде | Белешка |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | клиент+сервер | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | клиент+сервер | publishable (или legacy anon JWT). Безбедно само со RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | **само сервер** | Никогаш во браузер, никогаш во Git. Се користи во Server Actions/RPC нарачки. |
| `NEXT_PUBLIC_SITE_URL` | клиент+сервер | Врвна URL за SEO и auth redirect-и |

`.env.local` е во `.gitignore`. На Vercel истите вредности се внесуваат во Project Settings → Environment Variables (Production/Preview/Development).

## База на податоци (Supabase)

- Миграција: `supabase/migrations/20261224000000_init.sql` — табели `profiles, products, orders, order_items, delivery_zones, store_settings, order_status_history, contact_messages`, RLS политики, тригери (профил при регистрација, враќање залиха при откажување, спречување ескалација на улога) и атомски RPC `create_order(...)`.
- Seed: `supabase/seed.sql` — примерен каталог и подесувања (администраторот ги ревидира пред лансирање).
- Наредување на нарачка е **атомско**: серверски RPC ги заклучува редовите на производите, ја пресметува цената од базата (никогаш од браузерот), ја проверува залихата и минималната нарачка, ја пресметува доставата според зоната/подесувањата, ги зачувува snapshot-цените и ја намалува залихата — сè во една трансакција.
- Примена со Supabase CLI: `supabase db push` (или извршете ги SQL датотеките во SQL Editor).

### Прв администратор

1. Регистрирајте сметка преку сајтот (`/registracija`) и потврдете го-меилот ако е вклучена потврда.
2. Во Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where id =
     (select id from auth.users where email = 'VASA@EMAIL.MK');
   ```
3. Најавете се — линкот „Админ панел“ се појавува на профилот; директно `/admin`.

Детално: `docs/ADMIN_SETUP.md`. Упатство за работа: `docs/upatstvo-mk.md`. Пазарно истражување: `docs/market-research.md`.

## Структура

```
app/                  Next.js рути (Почетна, Производи, Кошничка, Наплата, Најава/Регистрација,
                      Профил, Мои нарачки, За нас, Контакт, Достава, Приватност, Услови, Потврда, Админ)
components/ui/        shadcn/ui-стил компоненти (Button, Input, Label, Card, Badge)
components/           Header, Footer, ProductCard, CartProvider, CheckoutForm, admin форми
lib/supabase/         browser / server (@supabase/ssr) / admin (service role) / middleware клиенти
lib/actions/          Server Actions: createOrder, contact, admin CRUD, profile
lib/                  cart (чиста логика), pricing, validation (zod), types, utils, data
supabase/migrations/  SQL шема со RLS
tests/                Vitest unit тестови (кошничка, цени/достава, валидација)
docs/                 market-research, admin setup, упатство
```

## Безбедност — клучни точки

- RLS на сите табели: јавноста чита само активни производи/зони/подесувања; корисник чита само сопствени нарачки/профил; гости **не можат** директно да читаат нарачки; само `role='admin'` менаџира производи, цени, нарачки, зони.
- Корисник не може сам да си даде admin улога (тригер `prevent_role_escalation` + RLS).
- Нарачки се креираат само преку валидиран серверски endpoint (service_role → RPC) со rate-limit и idempotency-клуч против дупликати.
- Service role клучеви, токени и `.env.local` никогаш не се commits-уват.

## Распоредување (Vercel)

1. Поврзете го GitHub репозиториумот во Vercel (New Project → Import) — framework preset: Next.js.
2. Внесете ги четирите променливи од табелата погоре (Production + Preview).
3. Во Supabase → Authentication → URL Configuration: Site URL = продукциската Vercel URL; Redirect URLs додајте `https://<домен>/auth/callback` и `http://localhost:3000/auth/callback`.
4. Deploy. По деплој, тестирајте: гостинска нарачка на тест-производ, па откажете ја во админ (залихата се враќа).

## Правни страници — важно

`/privatnost` и `/uslovi` се работни верзии со јасно означени празни места. Пред јавно лансирање внесете
официјални податоци за фирмата во Админ → Подесувања и побарајте правен преглед според Законот за
електронска трговија, Законот за заштита на потрошувачите и Законот за заштита на личните податоци на РСМ.
