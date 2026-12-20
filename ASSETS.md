# Модели и текстуры города

Модели [tevy](https://tevy.dev/models/casual-walker) версии v1 и материалы [Poly Haven](https://polyhaven.com/license) распространяются на условиях [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

## Геометрия tevy

- [Casual Walker](https://tevy.dev/models/casual-walker) — LOD0 для игроков и LOD2 для прохожих. Веса исходного скелета перенесены на девять костей игрового персонажа.
- [Family Sedan](https://tevy.dev/models/family-sedan) — LOD2.
- [City Taxi](https://tevy.dev/models/city-taxi), [Estate Car](https://tevy.dev/models/estate-car), [Delivery Van](https://tevy.dev/models/delivery-van) — LOD1. Детали объединены в индексированную сетку с отдельными идентификаторами краски, шин, стекла и фар.
- [Corner Shop Block](https://tevy.dev/models/corner-shop-block) — LOD1, [Apartment Block](https://tevy.dev/models/apartment-block) — LOD2. Масштаб подогнан под кварталы игры.
- [Plane Tree](https://tevy.dev/models/plane-tree) — LOD2 с раздельными материалами коры и листвы.

## Материалы Poly Haven

[Кирпич](https://polyhaven.com/a/brick_wall_001), [бетон](https://polyhaven.com/a/concrete_wall_004), [асфальт](https://polyhaven.com/a/asphalt_02), [джинсовая ткань](https://polyhaven.com/a/denim_fabric) и [панорама улицы для отражений](https://polyhaven.com/a/urban_street_01).

## Формат

В meshes.js встроены данные моделей, текстуры JPEG и листва WebP с альфа-каналом. Позиции вершин хранятся в Int16 с масштабом 4000, UV с масштабом 4096, нормали в знаковом байте, индексы в Uint16. Распаковка и материалы находятся в models.js. Сборка работает без внешних запросов за моделями.

## Версия 18

Файл surfaces.js содержит дополнительные текстуры и модели CC0. У моделей tevy использован уровень детализации LOD1 версии v1. Для игры геометрия объединена, а текстуры сжаты и встроены в сборку.

- На улице установлены [люки](https://tevy.dev/models/anti-slip-manhole-cover), [ливневые решётки](https://tevy.dev/models/street-gully-grate), [скамьи](https://tevy.dev/models/park-bench) и [кустарники](https://tevy.dev/models/hazel-shrub).
- В интерьерах используются [шкафчики](https://tevy.dev/models/locker-room-tall-lockers), [стеллажи](https://tevy.dev/models/bookshelf), [лавки](https://tevy.dev/models/empty-mall-bench) и [кашпо](https://tevy.dev/models/empty-mall-planter).
- Для метро добавлены [стены](https://tevy.dev/models/metro-platform-back-wall), [колонны](https://tevy.dev/models/metro-platform-column), [сиденья](https://tevy.dev/models/metro-platform-bench) и [урны](https://tevy.dev/models/metro-platform-litter-bin).
- Из коллекции Poly Haven взяты [трава](https://polyhaven.com/a/grass_ground), [бетонные плиты](https://polyhaven.com/a/concrete_pavement), [брусчатка](https://polyhaven.com/a/pavement_03), [паркет](https://polyhaven.com/a/herringbone_parquet), [терраццо](https://polyhaven.com/a/terrazzo_tiles), [плитка](https://polyhaven.com/a/interior_tiles), [штукатурка](https://polyhaven.com/a/painted_plaster_wall) и [древесина](https://polyhaven.com/a/wood_table_001).

## Игровые персонажи

Илья, Ника и Марк собраны в Blender на основе ресурсов [MakeHuman](https://www.makehumancommunity.org/) (CC0). Для Ники используется вариант в красной куртке и джинсах. Данные скелетов, шагов, текстур и двух уровней детализации уже включены в `cast-data.js`. Исходные GLB хранятся отдельно.

Для повторной упаковки установите sharp 0.35.6 и meshoptimizer 1.3.0. Из корня проекта запустите `node tools/pack-cast.mjs Ilya.glb Nika.glb Mark.glb` с путями к трём экспортам в указанном порядке. Затем пересоберите `world.min.js` командой `esbuild world.js --bundle --minify --outfile=world.min.js`.

## Прохожие

Для жителей города используются три базовых скелета и 12 вариантов пропорций в `residents.js`. Причёски short01, short03, short04, bob01, bob02, afro01 и braid01 взяты из [системного набора MakeHuman Community](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) (CC0). В `hair-data.js` хранятся сетки, подогнанные к голове каждого базового персонажа, и общий атлас WebP. Геометрия создаётся по мере появления жителей и повторно используется для каждого из двух уровней детализации.

## Бег

В `sprint.js` используется обработанный фрагмент 09_01 из [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) (NSF Grant #0196217). [Зеркало исходной записи AMC](https://github.com/Dalek12/Propriocept-Run/blob/HEAD/public/mocap/cmu/09_01.amc). Для игрового скелета сохранены 30 отсчётов высоты таза и углов ног и локтей. При переходе от шага к бегу они смешиваются с циклом Blender.
