# ФрилансХаб — курсовой проект (Angular 19)

Фриланс-платформа: заказчики публикуют заказы, исполнители откликаются, работа ведётся по статусам.

## Запуск

```bash
npm install
npm run start:all     # json-server (http://localhost:3000) + ng serve (http://localhost:4200)
```

Или в двух терминалах: `npm run api` и `npm start`.

Демо-аккаунты (пароль `123456`): `anna@test.ru` (заказчик), `ivan@test.ru` и `maria@test.ru` (исполнители), `admin@test.ru` (администратор).

## Дизайн

Тема оформления: доска заказов. Заказ выглядит как билет с отрывной жёлтой «ножкой», где указан бюджет (`shared/order-ticket`).
Палитра: ультрамарин `#3B3BF5`, маркерно-жёлтый `#FFD43B`, тёмные чернила `#14142B`, холодная бумага `#F4F5FA`.
Шрифты: Unbounded (заголовки) и Onest (текст), подключаются с Google Fonts в `src/index.html`.
Все токены и компоненты стилей лежат в `src/styles.css`. Вёрстка адаптивна, есть видимый фокус с клавиатуры и поддержка `prefers-reduced-motion`.
В кабинете у заказа есть индикатор хода выполнения (опубликован, в работе, на проверке, завершён).

## Соответствие требованиям курсовой

| Требование | Где реализовано |
|---|---|
| 3 модуля (standalone-компонента-оболочки) | `home/` (открытая часть), `auth/` (вход и регистрация), `system/` (личный кабинет) |
| Роутинг в каждом модуле | `app.routes.ts` (редиректы + подключение), `home/home.routes.ts`, `auth/auth.routes.ts`, `system/system.routes.ts` |
| Изоляция/защита роутов | `core/guards/auth.guard.ts`: `authMatch` (закрытая часть), `guestGuard` (вход только гостям), `roleGuard` (роль) |
| Ленивая загрузка | `loadChildren` во всех трёх модулях; `system` ещё и под `canMatch`, поэтому чанк не скачивается без входа |
| Технологии Angular | `*ngIf`, `*ngFor`, `ngModel`, реактивные формы, `routerLink`, DI через `inject()`, pipes, `@Input` |
| Шаблоны отдельно | У всех компонентов `templateUrl`, inline-шаблонов нет |
| GET / POST / PUT / DELETE | `core/services/*.service.ts` (в комментариях помечено каждое) |
| Работа с сервером только через сервисы | `AuthService`, `UsersService`, `OrdersService`, `BidsService`; компоненты HTTP не вызывают |

## Структура

```
src/app/
  core/        models.ts, api.ts, guards/, services/
  shared/      status-badge (бейдж статуса)
  home/        landing, catalog, public-order
  auth/        login, register
  system/      dashboard, my-orders, order-form, order-detail, find-work, my-bids, profile, admin
db.json        «база данных» для json-server
```

## Бизнес-процесс

Заказ: `draft → published → in_progress → review → done` (из `review` можно вернуть в `revision`, затем снова в `review`);
`cancelled` — из `draft`/`published`/`in_progress`.
Отклик: `sent → accepted | rejected`. При выборе исполнителя остальные отклики автоматически отклоняются.

## Ограничения (учебный проект)

- Пароли в `db.json` хранятся открытым текстом, токенов нет: это имитация авторизации для курсовой.
- При удалении аккаунта его заказы не удаляются.
