# allergy-tracker-frontend

React + Vite + Tailwind CSS 4. Дневник аллергии: ежедневный чекап, лекарства с напоминаниями,
АСИТ, календарь, отчёт для врача. Работает как приложение на телефоне (PWA).

## Запуск

```bash
npm install
cp .env.example .env.local   # адрес бэкенда, если не http://127.0.0.1:8000/api/v1
npm run dev
```

Сборка: `npm run build` (результат в `dist/`), проверка кода: `npm run lint`.

## Устройство

- `src/App.jsx` — маршруты; страницы, кроме входа и «Сегодня», грузятся по требованию.
- `src/index.css` — две темы. Классы Tailwind `slate-*`, `emerald-*`, `white` переопределены
  через CSS-переменные: в светлой теме это кремовый фон и синий акцент, в тёмной — тёмно-синий
  фон и лаймовый акцент. Тема переключается в шапке или в «Настройках» (авто / светлая / тёмная).
- `src/components/layout` — на компьютере боковое меню, на телефоне нижнее меню и «Ещё».
- `src/pages/Today.jsx` — главная, `src/pages/Checkup.jsx` — пошаговый чекап.
- `src/lib/i18n.js` + `src/lib/i18n-app.js` — тексты на русском, английском и казахском.
- `src/lib/api.js` — запросы к API; access-токен обновляется автоматически.

## Уведомления и установка (PWA)

- `public/manifest.webmanifest`, иконки в `public/icons/`.
- `public/sw.js` — service worker: показывает push-напоминания, кнопки «Принял(а)» и
  «Через 1 час» работают прямо из уведомления.
- Включаются в «Напоминания» → «Уведомления на этом устройстве». Нужно, чтобы на бэкенде
  были заданы `VAPID_*` ключи, а сайт открывался по HTTPS (или на `localhost`).
- На iPhone push работает только после «Поделиться» → «На экран Домой» (iOS 16.4+).

## Выкладка на Vercel

`vercel.json` уже настроен: все адреса страниц ведут на приложение, `sw.js` не кэшируется.
В Vercel нужна одна переменная окружения — адрес бэкенда:
`VITE_API_BASE_URL=https://<ваш-бэкенд>.up.railway.app/api/v1`
(после её изменения — Redeploy). Пошаговая инструкция — в README бэкенда, раздел «Выкладка».

## Вход через Telegram и Google

Кнопки появляются сами, когда бэкенд настроен (`GET /auth/providers`):
- Telegram: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` на бэкенде и домен сайта, указанный
  боту в @BotFather (`/setdomain`). На `localhost` виджет Telegram не работает.
- Google: `GOOGLE_CLIENT_ID` на бэкенде; в Google Cloud Console в «Authorized JavaScript origins»
  должен быть адрес сайта.
