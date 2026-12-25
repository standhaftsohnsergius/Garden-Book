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
- `src/lib/pruning-diagrams.ts` — библиотека ботанических SVG-диаграмм «До / После» (**83 варианта для 39 культур**, строго один и тот же фон и скелет в обоих слоях, уникальные префиксы ID градиентов и `<clipPath>`).
- `src/lib/regional-season.ts` — **195 проверенных региональных профилей** (`39 × 5` климатических архетипов, для всех 15 овощных и зеленных культур с `greenhouseRegional`), автосинтез для пользовательских культур/регионов, вердикт по обрезке по месяцу и региону (`ideal`/`caution`/`forbidden`/`dormant`), автоподбор сезонных/тепличных вкладок и сдвиг 12-месячного календаря.
- `src/lib/garden-groups.ts` — свод «Логика ухода по садовым группам и план новичка» (6 групп: семечковые, косточковые, ягодные кустарники с голубикой, полукустарники малина+ежевика, клубника, шелковица + 6 правил для новичка), отображаемый в `SummaryCalendarView.tsx` и статическом `docs/index.html`.
- `src/lib/garden-tools.ts` — беззависимый модуль инструментов: калькулятор удобрений и мер веса (**16 позиций**), **10 правил** совместимости баковых смесей, матрица опыления (**13 культур**), севооборот и соседи (**15 культур**) и **8 быстрых чипов** глобальной диагностики.
- `src/lib/my-garden.ts` — клиентское хранилище «Мой сад» (`localStorage` `garden_book_my_garden_v1`): отметки культур, заметки (сорт/кол-во/год/текст) и сезонный чеклист задач.
- `src/lib/compost-organics.ts` — единый справочник по компостным ямам/коробам (разрезы SVG `bin`/`pit`, C:N 25–30:1, 5 региональных профилей × 4 сезона, запрещённые отходы, диагностика), 6 видам навоза/помёта, 4 деревенским растительным аналогам (бродиловка, ферментированная «горячая» трава газонокосилки, древесная зола, сидераты) и 6 парам несовместимости удобрений.
- `src/lib/passports/` (`fruit-trees.ts`, `stone-fruits.ts`, `berries.ts`, `berry-bushes-extra.ts`, `vegetables-ornamentals.ts`, `vegetables-herbs.ts`, `extra-crops-v13.ts`) — полные проверенные паспорта всех **39** встроенных культур (`10` `fruit_trees` `17/17`, `8` `berry_bushes` `16/16`, `1` `berries` `16/16`, `1` `vines` `17/17`, `15` `vegetables` `16/16`, `4` `ornamentals` `16/16`; **9/9 полей** в разделе 7 `feeding`: готовые препараты, деревенские аналоги и запреты совместимости).
- `src/lib/photo-manifest.ts` — автогенерируемый `scripts/sync-static-passports.mjs` манифест доступных помесячных фото (`AVAILABLE_MONTH_PHOTOS`: **216/468**, `12/39` полностью) и зимних укрытий (`AVAILABLE_SHELTER_MONTHS`: **85/195**, `17/39` полностью). Используется в `src/lib/climate.ts` (`resolveNearestMonth` внутри холодного `Ноя–Мар` или тёплого `Апр–Окт` сезона).
- `src/lib/db.ts` — `syncMissingSeedCrops(db)` идемпотентно добавляет отсутствующие базовые культуры в существующую SQLite БД без затирания пользовательских правок.
- `scripts/sync-static-passports.mjs` — обязательная проверка полноты (100% у каждой из 39 seed-культур + существование каждого из 83 `diagramKey` в `PRUNING_DIAGRAMS` + **195/195** записей в `CROP_REGION_NUANCES` + **6 групп / 6 правил** в `GARDEN_GROUPS_DATA` + проверка `COMPOST_ORGANICS_DATA` и `GARDEN_TOOLS_DATA` + автогенерация `src/lib/photo-manifest.ts` и `PHOTO_MANIFEST` в `docs/index.html`) и пересборка автономного `Garden-Book.html` (`< 12 MB`, без `<link rel="manifest">` / Google Fonts, свежее base64-кодирование всех `months/` и `shelters/` с адаптивным сжатием без ухудшения `public/images/` и `docs/images/`).

При добавлении или изменении культур проверяйте агрономические факты (никакой серной шашки в оцинкованной поликарбонатной теплице; не стричь концы однолетних у кустовидной вишни и верхушки красной/белой смородины; при ослеплении огурца 1–4 узлов оставлять листья, а пчёлоопыляемые в ОГ не ослеплять; виноград резать осенью после листопада; клубнику НСД не скашивать под корень; сладкий и острый перец разносить ≥ 10–30 м и не заглублять при высадке; баклажан снимать строго в технической спелости; не заламывать зелёное перо лука и не класть свежий навоз под лук/корневую петрушку/укроп; у озимого чеснока выламывать стрелку в 1 виток; не сыпать золу в бороздку укропа и под щавель; **под гортензии и голубику категорически нельзя золу, известь, доломитку и навоз** (гортензии `pH 4.5–5.8`, голубика `pH 3.5–4.5`); метельчатую гортензию резать до сокодвижения в марте–начале апреля, у крупнолистной беречь верхушечные цветочные почки (ржавые гвозди — миф); **дюк/черешня/слива/алыча/жимолость самобесплодны (алычу опыляет ТОЛЬКО другая алыча или японская слива, НЕ домашняя слива!); абрикос в МО сажать на сухой холмик 25–30 см + июньская прищипка; персик — 2×/год 3% бордоская (осень + строго до почек весной от курчавости) и сухой туннель в МО; в МО зимует `Morus alba` (в т.ч. чёрноплодные сорта), а `M. nigra` вымерзает; молодую жимолость 1–5 лет НЕ обрезать; облепиха двудомная ветроопыляемая (1 мужской с наветренной стороны), НЕ перекапывать приствольный круг; морковь и картофель — БЕЗ свежего навоза (рогатая морковь / парша картофеля), прореживать морковь вечером с немедленным уносом ботвы; свёкла — нейтральный `pH 6.2–7.2` + бор, БЕЗ полива солью NaCl; пион — почки строго `3–5 см`, не срезать зелёную листву летом; туя — без навоза/золы, не стричь в голую старую древесину, притенять в фев–мар сеткой/мешковиной вместо глухого пластика**; **не смешивать золу/доломитку с мочевиной, навозом, суперфосфатом и МФК — интервал ≥ 2–3 нед.; не смешивать кальциевую селитру с сульфатами и фосфатами; не вносить свежий куриный/свиной навоз к корням и траву после гербицидов; никаких фекалий собак/кошек в компост**), **не хардкодьте «Для юга МО» / «Чаще всего на юге МО» в UI** (всегда используйте `region.short_name` и `getCropMonthContext()`) и всегда запускайте:
1. `node scripts/sync-static-passports.mjs` (0 культур ниже 100%, все 83 `diagramKey` валидны, 195/195 региональных профилей, `Garden Groups` 6/6, `COMPOST_ORGANICS` OK, `Garden Tools` OK, `Monthly & Shelter Photos` OK, `JS syntax OK`).
2. `npx tsc --noEmit && npm run build`.

