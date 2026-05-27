# План ассетов

## Общие правила

- Базовая координатная система экрана: `668x1448`.
- `WebP` использовать для непрозрачных полноэкранных и портретных изображений.
- `PNG` использовать для вырезанных персонажей, UI-деталей, иконок и slot symbols.
- Все PNG с прозрачностью должны иметь чистый alpha-канал без фона и без лишней темной подложки.
- Промпты указаны на английском языке, чтобы их можно было напрямую использовать в image generation.

## Приоритеты

- `P0` — критично для узнаваемой сборки экрана.
- `P1` — нужно для финального сходства с референсом.
- `P2` — polish-детали, которые можно заменить CSS на первом проходе.

## Директории

```text
assets/
  bg/
  characters/
  icons/
  ui/
```

## Фон

| Приоритет | Путь | Размер | Прозрачность | Назначение | Промпт генерации |
| --- | --- | --- | --- | --- | --- |
| P0 | `assets/bg/ice-arena.webp` | `668x1448` | Нет | Полный фон: ледяная арена, лес, факелы, деревянные укрепления, синее знамя и затемненный нижний участок под слот/карты. | `Dark fantasy mobile RPG battle arena, snowy forest at night, icy circular battlefield, pine trees on both sides, wooden barricades, blue banner on the left, warm torches, cinematic cold blue lighting, slightly top-down isometric camera, vertical 668x1448 composition, no characters, no UI, high detail.` |

## Персонажи и портреты

| Приоритет | Путь | Размер | Прозрачность | Назначение | Промпт генерации |
| --- | --- | --- | --- | --- | --- |
| P0 | `assets/characters/ice-brutal-boss.png` | `420x540` | Да | Центральный босс, размещение в макете примерно `x:124`, `y:150`, `w:420`, `h:540`. | `Huge ice brute boss monster, white fur, blue crystal spikes on shoulders and back, massive claws, metal wrist guards, roaring open mouth, dark fantasy mobile RPG, slightly top-down battle view, dramatic cold blue lighting, transparent background, full body, high detail.` |
| P0 | `assets/characters/enemy-pack.png` | `668x620` | Да | Общий слой мелких врагов вокруг босса для первого HTML-макета; размещение примерно `x:0`, `y:250`, `w:668`, `h:620`. | `Six small dark fantasy enemy fighters arranged around an empty central boss area, each holding simple weapons, top-down mobile RPG battle view, varied poses, leave center mostly empty, transparent background, no health bars, cold blue rim light.` |
| P0 | `assets/characters/player-tank-back.png` | `150x190` | Да | Левый герой со спины, тяжелый воин с пушкой и синей накидкой. | `Stocky armored warrior seen from behind, red hair and beard hinted from side, blue cloak, heavy cannon firing with small muzzle flash, dark fantasy mobile RPG, top-down battle view, transparent background, high detail.` |
| P0 | `assets/characters/player-ice-back.png` | `135x185` | Да | Центральная беловолосая героиня со спины с оружием. | `White-haired female ice mage or rogue seen from behind, fur collar, slim silhouette, holding a weapon, dark fantasy mobile RPG, top-down battle view, transparent background, high detail, cold blue lighting.` |
| P0 | `assets/characters/player-hunter-back.png` | `150x190` | Да | Правый герой со спины, охотник в шляпе с оружием и вспышкой выстрела. | `Rugged hunter gunslinger seen from behind, wide brim hat, leather coat, firing a weapon with small muzzle flash, dark fantasy mobile RPG, top-down battle view, transparent background, high detail.` |
| P0 | `assets/characters/hero-warrior.webp` | `220x260` | Нет | Портрет нижней карточки 1: рыжий бородатый воин, уровень `8`, синяя рамка делается CSS. | `Close-up portrait of a red-haired bearded fantasy warrior, stern expression, armor and blue scarf, dark fantasy mobile RPG card art, cold cinematic lighting, centered bust portrait, no frame, no text.` |
| P0 | `assets/characters/hero-ice-mage.webp` | `220x260` | Нет | Портрет нижней карточки 2: беловолосая героиня в меховом воротнике, уровень `12`, фиолетовая рамка делается CSS. | `Close-up portrait of a white-haired female ice mage, pale face, fur collar, intense eyes, dark fantasy mobile RPG card art, cold cinematic lighting, centered bust portrait, no frame, no text.` |
| P0 | `assets/characters/hero-hunter.webp` | `220x260` | Нет | Портрет нижней карточки 3: охотник в шляпе, уровень `9`, зеленая рамка делается CSS. | `Close-up portrait of a rugged fantasy hunter gunslinger, wide brim brown hat, leather coat, short beard, dark fantasy mobile RPG card art, cold cinematic lighting, centered bust portrait, no frame, no text.` |
| P1 | `assets/characters/avatar-warrior.webp` | `68x68` | Нет | Аватар строки damage panel для воина; можно нарезать из `hero-warrior.webp`, если качество достаточно. | `Square cropped avatar of a red-haired bearded fantasy warrior, readable at small size, dark fantasy mobile RPG, no frame, no text.` |
| P1 | `assets/characters/avatar-ice-mage.webp` | `68x68` | Нет | Аватар строки damage panel для ледяной героини; можно нарезать из `hero-ice-mage.webp`, если качество достаточно. | `Square cropped avatar of a white-haired female ice mage, readable at small size, dark fantasy mobile RPG, no frame, no text.` |
| P1 | `assets/characters/avatar-hunter.webp` | `68x68` | Нет | Аватар строки damage panel для охотника; можно нарезать из `hero-hunter.webp`, если качество достаточно. | `Square cropped avatar of a rugged fantasy hunter wearing a wide brim hat, readable at small size, dark fantasy mobile RPG, no frame, no text.` |

## UI

| Приоритет | Путь | Размер | Прозрачность | Назначение | Промпт генерации |
| --- | --- | --- | --- | --- | --- |
| P0 | `assets/ui/boss-portrait.png` | `96x96` | Да | Черепной портрет/эмблема босса в верхней HP-панели. | `Dark fantasy boss emblem, skull portrait inside jagged bronze and iron frame, icy blue shadows, mobile RPG UI icon, transparent background, no text.` |
| P0 | `assets/ui/slot-frame.png` | `620x250` | Да | Основная металлическая рамка слот-механики с золотыми ребрами и боковыми цилиндрами; размещение примерно `x:24`, `y:865`, `w:620`, `h:250`. | `Ornate horizontal slot machine frame for dark fantasy mobile RPG, aged steel, gold trim, blue enamel accents, three reel window openings, cylindrical side caps, transparent background, no symbols, no text, high detail.` |
| P0 | `assets/ui/slot-frame-no-lever.png` | `620x250` | Да | Копия основной рамки без правого рычага. Используется в HTML-мокапе вместе с отдельным ассетом `assets/ui/slot-lever.png`. | Производный ассет из `assets/ui/slot-frame.png`: правая область рычага вырезана до прозрачности без перегенерации изображения. |
| P1 | `assets/ui/energy-dial.png` | `128x128` | Да | Левая круглая рамка энергии со синим магическим символом; числа `35` и `МАКС: 100` остаются HTML-текстом. | `Round fantasy energy dial UI, dark metal rim, gold details, glowing blue water magic flame symbol in center, mobile RPG, transparent background, no numbers, no text.` |
| P1 | `assets/ui/slot-lever.png` | `74x210` | Да | Правый рычаг слота с синей сферой. | `Vertical slot machine lever for dark fantasy mobile RPG UI, brass handle, blue glowing orb on top, dark steel base, transparent background, high detail.` |
| P1 | `assets/ui/slot-center-marker.png` | `64x72` | Да | Верхний центральный золотой указатель выбранной линии над барабанами. | `Small ornate golden slot machine center marker, downward triangle pointer, blue gem accent, dark fantasy mobile RPG UI, transparent background, no text.` |
| P2 | `assets/ui/snow-particles.png` | `668x1448` | Да | Ненавязчивый overlay со снежными частицами; можно заменить CSS pseudo-elements. | `Sparse drifting snow particle overlay for vertical mobile screen, tiny soft white and blue dots, transparent background, no scene, no UI.` |

## Иконки статусов и классов

| Приоритет | Путь | Размер | Прозрачность | Назначение | Промпт генерации |
| --- | --- | --- | --- | --- | --- |
| P0 | `assets/icons/status-shield.png` | `64x64` | Да | Красный статус-щит босса; число `3` остается HTML-текстом поверх иконки. | `Red defensive shield status icon, dark fantasy mobile RPG, metallic rim, subtle glow, transparent background, no number, no text.` |
| P0 | `assets/icons/status-ice.png` | `64x64` | Да | Синий ледяной статус босса. | `Blue ice crystal status icon, frosty glow, dark fantasy mobile RPG UI, transparent background, no text.` |
| P0 | `assets/icons/status-fire.png` | `64x64` | Да | Оранжевый огненный статус босса. | `Orange fire burst status icon, warm glow, dark fantasy mobile RPG UI, transparent background, no text.` |
| P1 | `assets/icons/class-tank.png` | `64x64` | Да | Голубая hex-иконка класса для левого героя и его карточки. | `Blue hexagonal tank class icon, small shield symbol, dark fantasy mobile RPG UI, transparent background, no text.` |
| P1 | `assets/icons/class-ice.png` | `64x64` | Да | Фиолетовая hex-иконка класса для центральной героини и ее карточки. | `Purple hexagonal ice mage class icon, small crystal or arcane symbol, dark fantasy mobile RPG UI, transparent background, no text.` |
| P1 | `assets/icons/class-hunter.png` | `64x64` | Да | Зеленая hex-иконка класса для правого героя и его карточки. | `Green hexagonal hunter class icon, small crosshair or leaf-like mark, dark fantasy mobile RPG UI, transparent background, no text.` |
| P1 | `assets/icons/gear.png` | `64x64` | Да | Иконка настроек в правом верхнем углу; допустима замена CSS/SVG, если стиль совпадает. | `Silver gear settings icon, beveled metal, dark fantasy mobile RPG UI, transparent background, no text.` |

## Slot symbols

| Приоритет | Путь | Размер | Прозрачность | Назначение | Промпт генерации |
| --- | --- | --- | --- | --- | --- |
| P0 | `assets/icons/symbol-ice-crystal.png` | `128x128` | Да | Крупный синий ледяной кристалл на левом барабане. | `Large blue ice crystal slot symbol, faceted, glowing, dark fantasy mobile RPG, transparent background, centered, no text.` |
| P0 | `assets/icons/symbol-shield.png` | `128x128` | Да | Синий щит на центральном барабане. | `Blue and gold shield slot symbol, fantasy mobile RPG, clean readable silhouette, transparent background, centered, no text.` |
| P0 | `assets/icons/symbol-bullets.png` | `128x128` | Да | Три золотые пули на центральном нижнем барабане. | `Three golden bullets slot symbol, vertical arrangement, fantasy mobile RPG, transparent background, centered, no text.` |
| P0 | `assets/icons/symbol-fire.png` | `128x128` | Да | Оранжевое пламя на правом барабане. | `Orange flame slot symbol, glowing fire, fantasy mobile RPG, transparent background, centered, no text.` |
| P0 | `assets/icons/symbol-medkit.png` | `128x128` | Да | Зеленая аптечка/лечебный символ на правом нижнем барабане. | `Green healing medkit slot symbol, glowing square icon with medical cross, fantasy mobile RPG, transparent background, centered, no text.` |
| P1 | `assets/icons/symbol-blue-gem.png` | `128x128` | Да | Синий кристалл/самоцвет для верхней видимой позиции правого барабана. | `Blue faceted gem slot symbol, magical glow, fantasy mobile RPG, transparent background, centered, no text.` |
| P1 | `assets/icons/symbol-purple-artifact.png` | `128x128` | Да | Фиолетовый артефакт для нижней видимой позиции левого барабана. | `Purple magical artifact slot symbol, ornate gem core with arcane glow, fantasy mobile RPG, transparent background, centered, no text.` |

## Что не выносить в ассеты на первом проходе

- Pause-кнопка, `AUTO`, `x2`, таймер, текст boss HP, damage values и уровни героев — HTML/CSS.
- HP-полосы босса, врагов и героев — CSS.
- Красное кольцо опасной зоны под боссом — CSS с `border`, `box-shadow` и `filter`.
- Барабаны слота, progress `35/100`, цветные полосы damage panel и рамки карточек героев — CSS, если визуальное сходство не проседает.
