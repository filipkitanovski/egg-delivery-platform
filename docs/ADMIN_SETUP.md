# Поставување на администратор

## Чекор 1 — креирајте сметка
Одете на `/registracija`, пополнете име, е-пошта, телефон и лозинка. Ако проектот има вклучено
„Confirm email“ во Supabase → Authentication → Providers → Email, кликнете на врската во е-поштата.

## Чекор 2 — доделете admin улога (SQL)
Во Supabase Dashboard → SQL Editor (или преку Management API со `sbp_` токенот):

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'VASA@EMAIL.MK');
```

Проверка:

```sql
select p.id, p.full_name, p.role, u.email
from public.profiles p join auth.users u on u.id = p.id;
```

## Чекор 3 — најава и пристап
Најавете се на `/najava`. Линкот „Админ панел“ се појавува на `/profil`; директно: `/admin`.
Само сметки со `profiles.role = 'admin'` можат:
- да креираат/менуваат производи и залиха,
- да гледаат и статусираат **сите** нарачки (вкл. гостински) и да обележуваат плаќање како примено,
- да уредуваат зони на достава и подесувања на продавницата,
- да читаат пораки од контакт формата и да прикачуваат слики во Storage bucket-от `products`.

> Безбедност: корисник не може сам да си ја смени улогата — базата ја одбива промената (тригер
> `prevent_role_escalation`) освен ако ја прави веќе постоечки администратор.

## Чекор 4 — пополнете го бизнис профилот
Админ → Подесувања: име на продавница, телефон, е-пошта, адреса, работно време, социјални мрежи,
минимална нарачка, праг за бесплатна достава и стандардна цена. Овие податоци се прикажуваат во
фусната, на Контакт и во Условите/Приватноста (заменете ги placeholder-ите пред лансирање).

## Чекор 5 — Supabase Auth URL-и
Supabase → Authentication → URL Configuration:
- **Site URL:** продукциската Vercel URL (на пр. `https://egg-delivery-platform.vercel.app`)
- **Redirect URLs:** 
  - `https://<вашиот-домен>/auth/callback`
  - `http://localhost:3000/auth/callback`

Без ова, врските за потврда на е-пошта и ресетирање лозинка ќе водат на погрешна адреса.
