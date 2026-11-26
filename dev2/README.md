# Dev 2 — Workspace, проектҳо ва огоҳиномаҳо

[Дизайн дар Figma Make](https://www.figma.com/make/yyuu7Tpj91UllXxBMQTijj/Task-Management-Platform-UI?p=f&t=hmWGEpRZ6KFmGC9o-0&preview-route=%2Fworkspace.html) · [Swagger](http://127.0.0.1:3000/docs)

Аз main-и нав дар branch-и `dev-2` кор кун. Линки сутуни **Файл** саҳифаи кориро мекушояд. Компонентҳо ва API request-ҳоро дар feature-и назди вазифа соз.

## Workspace ва даъватҳо

| Файл | Вазифа |
| --- | --- |
| [workspaces/page.tsx](../app/%28dashboard%29/workspaces/page.tsx) | **Workspace.** Экрани Workspace-ро соз. `GET/POST /workspaces/` барои дидан ва сохтан. Барои URL аз `workspaceSlug` истифода бар. Папкаи корӣ · [workspaces](../features/workspaces). |
| [settings/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/settings/page.tsx) | **Workspace settings.** `GET/PATCH /workspaces/{workspaceSlug}` барои маълумот ва таҳрир. Амалҳои delete, leave ва transfer ownership-ро аз рӯйи иҷозати корбар ва Swagger пайваст кун. Папкаи корӣ · [workspaces](../features/workspaces). |
| [members/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/members/page.tsx) | **Workspace members ва фиристодани invitation.** Рӯйхат, илова, иваз кардани role ва хориҷ кардани member тавассути `…/members`. Барои даъват `POST …/members/invite`. Папкаи корӣ · [members](../features/members), [invitations](../features/invitations). |
| [[token]/page.tsx](../app/invites/%5Btoken%5D/page.tsx) | **Қабул кардани invitation.** Бо `GET /invites/{token}` ҳолати даъватро бин. Бо `POST /invites/{token}/accept` қабул кун. Гузариши корбари нав ба register-ро бо Dev 1 мувофиқа кун. Папкаи корӣ · [invitations](../features/invitations). |

## Проектҳо

| Файл | Вазифа |
| --- | --- |
| [projects/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/page.tsx) | **Projects.** Рӯйхат ва формаи сохтани project бо `GET/POST …/projects/`. Барои кушодани project аз `projectId` истифода бар. Папкаи корӣ · [projects](../features/projects). |
| [settings/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/settings/page.tsx) | **Project settings, members, states ва labels.** Таҳрир ва archive-и project, аъзои project, статусҳо ва labels-ро дар ҳамин экран гузор. Барои ҳар қисм endpoint-и худашро аз Swagger истифода бар. Рӯйхати states, labels ва аъзоро барои Board ба Dev 1 дастрас кун. Папкаи корӣ · [projects](../features/projects), [members](../features/members), [states](../features/states), [labels](../features/labels). |

## Cycles ва Modules

| Файл | Вазифа |
| --- | --- |
| [cycles/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/cycles/page.tsx) | **Cycles ва Cycle Detail.** Рӯйхат, сохтан, таҳрир, delete ва илова ё хориҷ кардани issue аз cycle. Файли ҷории Cycles нуқтаи оғоз аст. Барои Cycle Detail дар структураи ҳозира route-и ҷудогона вуҷуд надорад. Папкаи корӣ · [cycles](../features/cycles). |
| [modules/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/modules/page.tsx) | **Modules.** Рӯйхат, сохтан, таҳрир, delete ва идора кардани issue-ҳои module-ро ба `…/modules/` ва endpoint-ҳои дохилаш пайваст кун. Папкаи корӣ · [modules](../features/modules). |

## Огоҳиномаҳо

| Файл | Вазифа |
| --- | --- |
| [notifications/page.tsx](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/notifications/page.tsx) | **Notifications.** Рӯйхат бо `GET …/notifications/`. Якто ё ҳамаашро бо endpoint-ҳои `read` ва `read-all` хондашуда кун. Папкаи корӣ · [notifications](../features/notifications). |

## Файлҳои умумӣ

- [Dashboard layout](../app/%28dashboard%29/layout.tsx) барои sidebar ва header.
- [Project layout](../app/%28dashboard%29/workspaces/%5BworkspaceSlug%5D/projects/%5BprojectId%5D/layout.tsx) барои tab-ҳои project.
- [API client-и умумӣ](../shared/api/client.ts) бо session-и Dev 1. Пеш аз тағйири файли муштарак бо ҳамкор мувофиқа кун.

## Санҷиш пеш аз PR

`npm run lint` ва `npm run build`-ро гузарон. Баъди login санҷ: workspace → project → states ва labels → cycle ё module → notification. Як issue-и Dev 1-ро ба cycle ё module илова карда санҷ. PR аз `dev-2` ба `main`.
