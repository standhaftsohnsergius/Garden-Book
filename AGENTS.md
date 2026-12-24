<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Garden-Book: Обязательный стандарт карточки культуры

Каждая садовая культура в **Garden-Book** (существующая и любая новая, добавляемая в код или через UI/API) должна соответствовать единому стандарту и чеклисту **15–17 разделов**, зафиксированному в:

- `docs/CROP_CARD_STANDARD.md` — полные редакционные требования, таблица разделов по категориям и чеклист из 17 пунктов.
- `src/lib/crop-standard.ts` — TypeScript-схема `CropPassport`, декларация `CROP_STANDARD_SECTIONS`, валидатор `evaluateCropCompleteness()` и генератор шаблонов `buildDefaultPassport()` / `mergePassportWithDefaults()`.
- `src/lib/passports/` — полные практические паспорта встроенных культур (100% по чеклисту).
- `scripts/sync-static-passports.mjs` — обязательная проверка полноты (100% у каждой seed-культуры) и синхронизация паспортов в `docs/index.html` и автономный артефакт `Garden-Book.html`.

При добавлении или изменении культур всегда проверяйте:
1. `node scripts/sync-static-passports.mjs` (0 культур ниже 100% по чеклисту, `JS syntax OK`).
2. `npx tsc --noEmit && npm run build`.

