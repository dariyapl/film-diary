# Дневник кино 🎬

Личный дневник фильмов и сериалов: React + Vite + Tailwind, база и вход — Supabase (бесплатно), поиск — TMDB (бесплатно), хостинг — GitHub Pages (бесплатно). Тёмная тема, интерфейс на русском, мобильная версия в приоритете.

## Структура

```
src/
  constants/index.js   ← жанры, теги, критерии оценок, типы, статусы
  components/          ← карточка, форма, фильтры, модальное окно…
  pages/               ← вход, главная, добавление/правка, настройки
  lib/supabaseClient.js, tmdb.js, useEntries.js (данные + кэш), image.js
tailwind.config.js     ← цвета (bg, surface, violet, teal, rose…)
supabase.sql           ← таблица, защита данных (RLS), хранилище постеров
```

## 1. Supabase (бесплатно)

1. Зайдите на https://supabase.com → **Start your project** → войдите через GitHub. Карта не нужна.
2. **New project**: имя любое, придумайте пароль БД (сохраните), регион — ближайший к вам (например, Frankfurt). Подождите 1–2 минуты.
3. Слева **SQL Editor → New query** → вставьте всё из файла `supabase.sql` → **Run**. Это создаст таблицу `entries`, правила Row Level Security (каждый видит только свои записи) и хранилище `posters`.
4. **Project Settings → API Keys**: скопируйте **Project URL** и **publishable** ключ (`sb_publishable_…`; в старых проектах — `anon`).
   ⚠️ Ключ `sb_secret_…` (service role) **никогда** не вставляйте в приложение и не публикуйте: он обходит защиту данных. Для работы приложения он не нужен.
5. (Необязательно) **Authentication → Providers → Email → Confirm email**: выключите, если не хотите подтверждать почту письмом.
6. **Authentication → URL Configuration → Site URL**: впишите адрес сайта на GitHub Pages (шаг 4), например `https://ваш-ник.github.io/film-diary/`.

## 2. Ключ TMDB (бесплатно)

1. Регистрация на https://www.themoviedb.org/signup, подтвердите почту.
2. **Настройки → API** (https://www.themoviedb.org/settings/api) → создайте ключ типа **Developer**, вид использования «Personal».
3. Скопируйте **API Key (v3 auth)** — короткая строка из 32 символов.

## 3. Локальный запуск

```bash
npm install
cp .env.example .env     # затем впишите свои значения
npm run dev
```

В `.env`:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_xxxx
VITE_TMDB_API_KEY=ключ_v3
```
Файл `.env` не попадает в git (он в `.gitignore`).

## 4. Деплой на GitHub Pages

1. Создайте на GitHub пустой репозиторий (например, `film-diary`).
2. В папке проекта:
   ```bash
   git init && git add . && git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/ВАШ-НИК/film-diary.git
   git push -u origin main
   npm run deploy
   ```
   `npm run deploy` собирает сайт (ключи из `.env` вшиваются в сборку) и публикует ветку `gh-pages`.
3. В репозитории: **Settings → Pages → Source: Deploy from a branch → ветка `gh-pages` / root**. Через минуту сайт будет на `https://ВАШ-НИК.github.io/film-diary/`.
4. Обновить сайт после правок: `npm run deploy`.

> Ключи TMDB и publishable Supabase неизбежно видны в браузере у любого сайта без своего сервера. Это нормально: данные защищены правилами RLS, а ключ TMDB только читает. Если ключ TMDB «утёк» — просто создайте новый в настройках TMDB.

## 5. Как добавить подругу

Отправьте ей ссылку на сайт. Она открывает **Регистрация**, вводит свою почту и пароль — и получает собственный дневник. Благодаря RLS она не видит ваши записи, а вы — её. Если после этого вы хотите закрыть регистрацию для посторонних: Supabase → **Authentication → Sign In / Providers → отключите «Allow new users to sign up»**.

## 6. Если проект Supabase «уснул»

Бесплатный проект ставится на паузу после ~7 дней без активности.
- **Вручную:** supabase.com → ваш проект → кнопка **Restore project** (данные сохраняются), подождите пару минут.
- **Автоматически:** в репозитории уже есть `.github/workflows/keepalive.yml` — раз в 3 дня он обращается к базе. Добавьте секреты в **Settings → Secrets and variables → Actions**: `SUPABASE_URL` и `SUPABASE_KEY` (publishable-ключ).
- Пока сервер недоступен, приложение работает с локальным кэшем, а изменения отправятся при следующей синхронизации.

## Данные и резервные копии

- Гость: записи только в localStorage этого браузера.
- Аккаунт: Supabase + локальный кэш. Постеры, загруженные файлами, сжимаются до 500 px и лежат в Storage (лимит 1 ГБ).
- **Настройки → Экспорт в JSON** — делайте время от времени. Гостевые записи можно перенести в аккаунт: экспорт → вход → импорт.

Данные о фильмах: TMDB. Продукт использует API TMDB, но не одобрен и не сертифицирован TMDB.
