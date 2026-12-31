КАССА МАГАЗИНА — АВТОНОМНЫЙ ПРОЕКТ iOS

Что подготовлено:
- HTML кассы встроен в приложение и открывается локально, без сервера.
- Удалена загрузка ZXing с CDN.
- Сканирование выполняется нативной камерой iPhone через AVFoundation.
- Поддерживаются EAN-8, EAN-13, UPC-E, Code 128, Code 39, Code 93, QR, PDF417, Aztec, Data Matrix и ITF-14.
- После распознавания код передаётся в существующую функцию processScan кассы.
- Каталог/клиенты/настройки, которые использовали localStorage, остаются локальными на устройстве.

Как получить IPA:
1. Откройте папку проекта в Xcode на Mac (создайте iOS App project с именем KassaOffline и добавьте два файла KassaOfflineApp.swift и index.html в target).
2. В Signing & Capabilities выберите свою Team (Apple ID) и уникальный Bundle Identifier.
3. В Info.plist добавьте NSCameraUsageDescription = «Камера используется для сканирования штрихкодов товаров».
4. Выберите Any iOS Device (arm64) → Product → Archive.
5. В Organizer выберите Distribute App для экспорта подписанного IPA.

ВАЖНО: этот архив содержит исходники, а не подписанный IPA. Для сборки и подписи нужен Mac с Xcode и Apple signing identity. В этой среде Xcode отсутствует, поэтому честно выдать готовый устанавливаемый IPA нельзя.
