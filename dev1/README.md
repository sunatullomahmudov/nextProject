# Dev 1 — Auth, профил ва вазифаҳо

[Дизайн дар Figma Make](https://www.figma.com/make/yyuu7Tpj91UllXxBMQTijj/Task-Management-Platform-UI?p=f&t=hmWGEpRZ6KFmGC9o-0&preview-route=%2Fworkspace.html) · [Swagger](http://127.0.0.1:3000/docs)

Аз main-и нав дар branch-и `dev-1` кор кун. Линки сутуни **Файл** саҳифаи кориро мекушояд. Компонентҳо ва API request-ҳоро дар feature-и назди вазифа соз.

## Auth ва профил

    | Файл | Вазифа |
| --- | --- |
| [register/page.tsx](../app/%28auth%29/register/page.tsx) | **Регистратсия.** Формаро аз макети Auth соз. Ба `POST /auth/register` фирист. Агар корбар аз invitation ояд, `invite_token`-ро ҳам фирист. Папкаи корӣ · [auth](../features/auth). |
| [login/page.tsx](../app/%28auth%29/login/page.tsx) | **Login, logout ва session.** Login бо `POST /auth/login`. Refresh ва logout бо `POST /auth/refresh` ва `POST /auth/logout`. Session бояд барои request-ҳои Dev 2 ҳам дастрас бошад. Папкаи корӣ · [auth](../features/auth). |
| [profile/page.tsx](../app/%28dashboard%29/profile/page.tsx) | **Профил.** `GET /auth/me` барои хондан, `PATCH /auth/me` барои тағйир додани ном ва avatar, `POST /auth/change-password` барои иваз кардани пароль. Папкаи корӣ · [profile](../features/profile). |

## Board ва вазифаҳо

| Файл | Вазифа |
| --- | --- |
| [issues/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/issues/page.tsx) | **Board, сохтани вазифа, search ва filter.** Аз рӯйи Project Board кор кун. `GET/POST …/issues/` барои рӯйхат ва сохтан. Барои search параметри `search` ва барои filter параметрҳои `state`, `priority`, `assignee`, `label`, `cycle`, `module`-ро аз Swagger истифода бар. Статуси карточка бо `PATCH …/issues/{issueId}` ва `state_id` иваз мешавад. Папкаи корӣ · [issues](../features/issues). |
| [[issueId]/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/issues/%5BissueId%5D/page.tsx) | **Issue Detail, комментария ва файлҳо.** Карточкаро бо `GET …/issues/{issueId}` кушо. Edit ва delete дар ҳамон route. Дар дохили экран assignees, labels, comments, relations, activity ва attachments-ро аз endpoint-ҳои мувофиқи Swagger пайваст кун. Папкаи корӣ · [issues](../features/issues). |

## Бо Dev 2 пайваст кардан

- [API client-и умумӣ](../shared/api/client.ts). Барои backend `NEXT_PUBLIC_API_URL` лозим аст. Тарзи фиристодани access token ва коркарди `401`-ро пеш аз навиштани request-ҳо бо Dev 2 мувофиқа кун.
- Барои Board ва формаи issue рӯйхати states, labels ва project members-ро аз Dev 2 гир. Дар request ID-и backend-ро истифода бар.
- Бо Dev 2 мувофиқа кун, ки аз [саҳифаи invitation](../app/invites/%5Btoken%5D/page.tsx) token чӣ хел ба register мегузарад.

## Санҷиш пеш аз PR

`npm run lint` ва `npm run build`-ро гузарон. Бо workspace ва project-и Dev 2 санҷ: login → сохтани issue → иваз кардани status → comment ва upload. PR аз `dev-1` ба `main`.