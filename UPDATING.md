# Як випустити Draconia Reborn

Вебгра на Render і офлайн-запускач використовують один підписаний випуск. Вихідний файл гри — `game.html` у гілці `main` репозиторію `drogos95/draconia`.

1. Звір поточну вершину `main` і версію в `update.json`. Починай зі свіжого коду. Зміни номер версії у заголовку, налаштуваннях і експорті збереження в `game.html`. Додай опис у README.
2. Запусти тести команд нижче. Для браузерних тестів потрібен Playwright із Chromium. Змінна `CHROMIUM_BIN` може вказувати на встановлений браузер. Для SQL використовуй окрему порожню тестову базу за [інструкцією онлайн-гри](online/README.md).
3. Збери випуск за допомогою постійного ключа. У прикладі `SIGNING_KEY` містить локальний шлях до приватного PEM за межами репозиторію. Сценарій звіряє його з `public.key`. Якщо звірка не пройшла, зупини випуск і віднови оригінальний ключ. Не додавай ключ, його архів або інші секрети у Git чи журнали.
4. Якщо змінено спільні правила, перевір і онови функцію Supabase `roads-guard` до публікації клієнта. Використай чинний `online/guard/index.js` та `rules.js` із того самого шаблону. Звір активну версію і вміст обох файлів. Збережи поточну авторизацію. Міграції потрібні лише за наявності відповідних змін у схемі.
5. Перевір, чи не змінилася вершина `main`. Опублікуй одним комітом зміни джерел, тестів і документації разом з `update.json` та новим `releases/<sha256>.html`. Додай нові ресурси, якщо вони є. Не перезаписуй старі випуски чи кореневий стартовий `Draconia.zip`. Каталог `dist` локальний.
6. Render автоматично збирає `draconia-roads` із `main`. Звір SHA коміту і статус `live` у Render, а потім версію на [сайті](https://draconia-roads.onrender.com/). Перевір повторне відкриття після оновлення. Не очищуй сховище гравця під час перевірки.

## Перевірки перед випуском

```sh
set -e
node test.cjs
node pets153-test.cjs
node square153-test.cjs
python3 forge153-mobile.py
python3 social153-mobile.py
python3 estate153-mobile.py
python3 homes153-mobile.py
node encounters151-test.cjs
node paths151-test.cjs
node world151-test.cjs
python3 world151-mobile.py
python3 politics151-mobile.py
python3 menus152-mobile.py
python3 dialogs152-mobile.py
node royal144-test.cjs
node races123.cjs
python3 portraits135-mobile.py
node hero-economy143-test.cjs
node text143-test.cjs
python3 adaptive-labels-mobile.py
node combat141-test.cjs
node advice141-test.cjs
node tactics115.cjs
node balance131.cjs
node crowns130.cjs
node campaign78.cjs
node playthrough112.cjs
node playthrough122.cjs
python3 combat141-mobile.py
python3 market1421-mobile.py
python3 landscape1421-mobile.py
python3 gear1421-mobile.py
python3 world1421-mobile.py
node combat1394-test.cjs
node market1394-test.cjs
node caravan-kit-test.cjs
node outfit146-test.cjs
node dust147-test.cjs
node trails148-test.cjs
node warm149-test.cjs
python3 latency149-mobile.py
python3 presence149-mobile.py
python3 stable148-mobile.py
python3 dust147-mobile.py
python3 reliquary146-mobile.py
node reliquary140-test.cjs
node commands142-test.cjs
python3 reliquary142-mobile.py
node trophies183.cjs
python3 reliquary140-mobile.py
python3 rail140-mobile.py
python3 regalia147-mobile.py
python3 effects150-mobile.py
python3 sphere150-mobile.py
python3 worldtabs140-mobile.py
python3 social140-mobile.py
node online/guard/test.cjs
node online/guard/shared143-test.cjs
node online/client.cjs
python3 polish1394-mobile.py
python3 ui1395-mobile.py
python3 battle1395-mobile.py
python3 audit1395-mobile.py
python3 map139-mobile.py
python3 terrain1394-mobile.py
```

Якщо випуск додає нові зображення, можна перевірити їх завантаження й повторне відкриття зі справжньої попередньої версії. Перед збіркою збережи копію попереднього підписаного `dist/site/play.html` поза каталогом `dist`. Після збірки виконай `DRACONIA_PREVIOUS_SHELL=/path/to/previous.html python3 site/update-mobile.py`. Тест використовує локальні файли та окремий тестовий профіль.

Для 1.53.0 перед публікацією клієнта онови `roads-guard` зі спільними правилами вихованців, банку та переходів площі. Схема бази й атласи зображень залишилися без змін. Перевір старі банківські команди, відновлення ходів у лісі та вкладки володінь на 320 і 390 пікселях. Для профілів звір освітлення в усі чотири періоди доби.

У 1.52.1 меню використовують палітру раси й ілюстрації з 1.52.0. Нові зображення та зміни на сервері не потрібні. Перевірки меню охоплюють спільну палітру карток, зміну раси, виділення активного району й відмінності між ілюстраціями.

Для 1.52.0 додай до випуску п’ять аркушів WebP по 16 сцен із посилань `--atlas152-0` … `--atlas152-4` у `game.html`. Звір підпис випуску, завантаження зображень, старе збереження й режим без ілюстрацій. Тести меню використовують локальні відповіді замість облікових записів гравців. Серверні правила та схема бази даних у цьому випуску не змінювалися.

Для 1.51.0 застосуй `online/048_roads151.sql` після 047 і перевір права на `roads_politics151`. Локальні перевірки описано в [онлайн-довідці](online/README.md). Перед публікацією клієнта онови `roads-guard` з актуальними `index.js` і зібраним `rules.js`. Нові дії `accord151_…` та `calling151_…` звіряються зі станом героя. Попередні бої зберігають свої правила, додаткових кроків перенесення для гравців немає.

Для 1.50.0 опублікуй атлас `assets/fe56a1186f63877b9d5db7b392f245038dd0b92e891dfe570dfed35ee5c0e3f9.webp`. У ньому три стовпці й шість рядків. Перші 12 клітинок відповідають комплектам, наступні 5 — власним сферам божеств. Клієнт читає власну сферу з храму або трону. Тести використовують локальні відповіді. Попередні атласи зберігай для старих випусків. У 1.50.0 спільні правила збігаються з 1.49.0, міграцій немає.

Для 1.49.0 спочатку онови обидва файли `roads-guard`. Команда `jewel140/best` перевіряє пріоритет, версію колекції, день, HP та склад усього набору. Зміни застосовуються за один запис. Попередні одиночні команди залишаються сумісними. Швидкі дії з коротким маршрутом можуть використовувати останній підтверджений стан, якщо його версія збігається. Перевірка акаунта, повторення кожного переходу й перевірка версії при записі обов’язкові. Перевір повільну відповідь, повторний дотик, конкурентний запис, згортання та відновлення після розриву. Нових ресурсів і міграцій немає.

Для 1.48.0 перед публікацією клієнта онови спільні правила в `roads-guard`. Команда `hub64/wild/0` доступна за 0 ходів, а `actions/forest/0` вимагає хід і потрібний рівень. Перевір координати кнопок площі, таверни й торгівлі та відновлення ходів з відкритою сторінкою лісу. Нових ресурсів і міграцій немає.

Для 1.47.0 онови `roads-guard` перед клієнтом. Команда `jewel140/dustall/0/<rev>/<day>` обмінює доступні копії на пил за одну дію. Перевірки власності, кількості копій і ліміту пилу виконуються у спільних правилах. Міграції не потрібні. Перевір оновлення атласу 12 ефектів із підписаної 1.46.0.

## Перевірка балансу

Симулятори працюють локально. Для порівняння використай файл попереднього підписаного випуску та однакові параметри. У першій таблиці порівнюй втрати в одному бою окремо від загибелі за п’ять боїв. У другій відступ не зараховується ані як загибель, ані як перемога.

```sh
OLD=releases/e3643898cd9af1cea7ce6ef6fdc34d34fa172d5ae4b3c94f8569e7f2d40c4765.html
node wild-balance141.cjs --file="$OLD" --samples=96 --rebirth --late
node wild-balance141.cjs --samples=96 --rebirth --late
TRIALS=16 MODES=hint,stock,cycle node dragon-balance141.cjs "$OLD" game.html
```

Для 1.42.0 спочатку онови правила `roads-guard`. Міграція бази не потрібна. Разом із грою опублікуй атлас прикрас `assets/<sha256>.webp`. Звір його SHA-256 з іменем файлу й перевір завантаження атласу при оновленні з попередньої версії.

## Збірка з кореня репозиторію

Підстав актуальний номер версії та текст оновлення. Потрібні Node.js 20+ і Python з пакетом `cryptography`.

```sh
set -e
python3 release.py "$VERSION" "$SIGNING_KEY" "$NOTES"
python3 verify.py dist/Draconia.zip
node site/build.cjs
node site/test.cjs
python3 site/update-mobile.py
node online/guard/build.cjs > dist/rules.js
```
