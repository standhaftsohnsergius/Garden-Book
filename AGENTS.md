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

Каждая садовая культура в **Garden-Book** (существующая и любая новая, добавляемая в код или через UI/API) должна соответствовать единому стандарту и чеклисту **16–17 разделов**, зафиксированному в:

- `docs/CROP_CARD_STANDARD.md` — полные редакционные требования, матрица из 18 разделов (овощи — **16/16** с разделом 18 ОГ/парник vs Теплица + 4 сезона ухода за теплицей; ягодные/декоративные — **16/16**; плодовые деревья и виноград — **17/17**) и список запрещённых агрономических мифов.
- `src/lib/crop-standard.ts` — TypeScript-схема `CropPassport`, `TrainingVariant`, `CultivationEnvironments`, декларация `CROP_STANDARD_SECTIONS`, валидатор `evaluateCropCompleteness()` и генератор шаблонов `buildDefaultPassport()` / `mergePassportWithDefaults()`.
- `src/lib/pruning-diagrams.ts` — библиотека ботанических SVG-диаграмм «До / После» (**45 вариантов для 20 культур**, строго один и тот же фон и скелет в обоих слоях, уникальные префиксы ID градиентов и `<clipPath>`).
- `src/lib/regional-season.ts` — **100 проверенных региональных профилей** (`20 × 5` климатических архетипов, для всех 11 овощных и зеленных культур с `greenhouseRegional`), автосинтез для пользовательских культур/регионов, вердикт по обрезке по месяцу и региону (`ideal`/`caution`/`forbidden`/`dormant`), автоподбор сезонных/тепличных вкладок и сдвиг 12-месячного календаря.
- `src/lib/compost-organics.ts` — единый справочник по компостным ямам/коробам (разрезы SVG `bin`/`pit`, C:N 25–30:1, 5 региональных профилей × 4 сезона, запрещённые отходы, диагностика), 6 видам навоза/помёта, 4 деревенским растительным аналогам (бродиловка, ферментированная «горячая» трава газонокосилки, древесная зола, сидераты) и 6 парам несовместимости удобрений.
- `src/lib/passports/` (`fruit-trees.ts`, `berries.ts`, `vegetables-ornamentals.ts`, `vegetables-herbs.ts`) — полные проверенные паспорта всех 20 встроенных культур (100% по чеклисту, **9/9 полей** в разделе 7 `feeding`: готовые препараты, деревенские аналоги и запреты совместимости).
- `src/lib/db.ts` — `syncMissingSeedCrops(db)` идемпотентно добавляет отсутствующие базовые культуры в существующую SQLite БД без затирания пользовательских правок.
- `scripts/sync-static-passports.mjs` — обязательная проверка полноты (100% у каждой seed-культуры + существование каждого `diagramKey` в `PRUNING_DIAGRAMS` + **100/100** записей в `CROP_REGION_NUANCES` + проверка `COMPOST_ORGANICS_DATA`) и синхронизация в `docs/index.html` и автономный `Garden-Book.html` (`< 12 MB`, base64-кодирование новых обложек без устаревших `*_spring/_autumn/_winter/_winter_shelter`).

При добавлении или изменении культур проверяйте агрономические факты (никакой серной шашки в оцинкованной поликарбонатной теплице; не стричь концы однолетних у кустовидной вишни и верхушки красной смородины; при ослеплении огурца 1–4 узлов оставлять листья, а пчёлоопыляемые в ОГ не ослеплять; виноград резать осенью после листопада; клубнику НСД не скашивать под корень; сладкий и острый перец разносить ≥ 10–30 м и не заглублять при высадке; баклажан снимать строго в технической спелости; не заламывать зелёное перо лука и не класть свежий навоз под лук/корневую петрушку/укроп; у озимого чеснока выламывать стрелку в 1 виток; не сыпать золу в бороздку укропа и под щавель; **под гортензии категорически нельзя золу, известь и доломитку (pH 4.5–5.8, хвойный опад/кислый торф/сера); метельчатую резать до сокодвижения в марте–начале апреля, у крупнолистной беречь верхушечные цветочные почки, синеть умеет только крупнолистная от Al³⁺ при pH 5.0–5.5 (ржавые гвозди — миф)**; **не смешивать золу/доломитку с мочевиной, навозом, суперфосфатом и МФК — интервал ≥ 2–3 нед.; не смешивать кальциевую селитру с сульфатами и фосфатами; не вносить свежий куриный/свиной навоз к корням и траву после гербицидов; никаких фекалий собак/кошек в компост**), **не хардкодьте «Для юга МО» / «Чаще всего на юге МО» в UI** (всегда используйте `region.short_name` и `getCropMonthContext()`) и всегда запускайте:
1. `node scripts/sync-static-passports.mjs` (0 культур ниже 100%, все `diagramKey` валидны, 100/100 региональных профилей, `COMPOST_ORGANICS` OK, `JS syntax OK`).
2. `npx tsc --noEmit && npm run build`.

