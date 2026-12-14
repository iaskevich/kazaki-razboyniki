# Модели и текстуры версии 17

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
