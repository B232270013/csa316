# Social Event — шинэ интерфейс

Монгол хэлтэй, desktop/tablet/mobile-д тохирсон event сайт. Dark green / mint өнгө, локал зураг/фонт, native dialog болон гарын товчлуурын удирдлагатай. [Desktop зураг](audit/interface-desktop.png), [mobile зураг](audit/interface-mobile.png), [бодит Chromium шалгалт](audit/interface-verification.json).

## Ажиллуулах

```bash
npm ci
npm start
```

http://localhost:3000 нээнэ. Өмнөх сервер ажиллаж байвал Ctrl+C-ээр зогсоогоод дахин асаана. Browser хуучин загвараа харуулбал Ctrl+Shift+R дарна.

Энгийн горим `data/events.json` файлд event болон оролцооны бүртгэлийг хадгална; сервер дахин эхлэхэд уншина. Энэ файл Git-д орохгүй. Анхны эхлэлтэд 6 **жишээ ивент** нэмнэ, дэлгэрэнгүйд жишээ болохыг тэмдэглэнэ. Хоосон сангаар эхлэх бол анхны эхлэлтдээ `SEED_DEMO=false npm start` хэрэглэнэ. Байгаа файлын өгөгдлийг энэ тохиргоо арилгахгүй.

PostgreSQL хувилбар: `docker compose up --build --wait`. Server эхлэхдээ хуучин events хүснэгтийг хадгалж, metadata-ийн `details` JSONB багана ба registrations хүснэгтийг байхгүй бол нэмнэ. [Лаб 8-ын шинэ local Docker run](lab8/LOCAL-RUN.md)-аар шинэ сайт/PostgreSQL startup, metadata-тай event үүсгэлт, SQL query, app restart болон DB container recreate-ийн дараах persistence бодитоор шалгагдсан. Өмнөх Docker/Minikube нотолгоо нь өмнөх commit-уудын snapshot хэвээр.

## Боломжууд

- Нүүр хуудас, онцлох ивент, 6 ангилал, ивентийн нэр/тайлбар/байршил/зохион байгуулагчаар хайлт.
- Өнөөдөр, 7/30 хоног, өнгөрсөн ивентээр шүүх; огноо, шинэ, оролцогчоор эрэмбэлэх; grid/list харагдац, үр дүнг нэмж ачаалах.
- Ивентийн дэлгэрэнгүй, шууд `#event/<id>` холбоос, хадгалах, холбоос хуулах, `.ics` календарь файл татах.
- Оролцоогоо серверт бүртгүүлэх, цуцлах, «Миний ивент»-ээс харах. Хязгаар дүүрсэн эсвэл дууссан арга хэмжээнд шинээр бүртгэхгүй. Давхар хүсэлт нэг оролцоог давхар тоолохгүй.
- Сарын календарь, сар солих, өдөр сонгож ивентийг шүүх.
- Нэр, ангилал, огноо, байршил, зохион байгуулагч, суудлын хязгаар, танилцуулга, нүүр зурагтай ивент үүсгэх.
- Loading, empty, error, retry, амжилтын мэдэгдэл; тусламж/нууцлалын dialog; mobile цэс.

Хадгалсан жагсаалт болон санамсаргүй visitor түлхүүр энэ хөтөчид хадгалагдана. Оролцооны бүртгэл серверт visitor түлхүүртэй холбогдоно; энэ нь хэрэглэгчийн аккаунт эсвэл төхөөрөмж хоорондын login биш. Нийтэд зөвхөн оролцогчдын тоо харагдана. Хөтөчийн өгөгдлөө цэвэрлэвэл өмнөх бүртгэлээ удирдах түлхүүр алдагдана.

## Хэрэгжүүлэлт ба шалгалт

Express, PostgreSQL дэмжлэг, validation, `/health`, `/metrics`, лабораторийн workflow-ууд хадгалагдсан. Зураг болон Manrope фонт локал тул хуудас нээхэд гаднын CDN шаардахгүй. [Зургийн эх сурвалж](public/images/SOURCES.md), [font лиценз](public/fonts/OFL.txt).

File repository нь өөрчлөлтүүдийг дарааллаар боловсруулж, түр файл → rename аргаар хадгална. Тусдаа process-ууд нэг JSON файлыг зэрэг удирдах зориулалтгүй; олон replica-д shared PostgreSQL хэрэглэнэ. PostgreSQL бүртгэл нь transaction, event мөрийн lock, unique constraint ашиглана.

```bash
npm test
npm run lint
npm run labs:check
npm run test:ui
```

38 автомат тест: 26 validation, 5 metadata/persistence/capacity, 7 HTTP. Сүүлийн суудалд зэрэг ирсэн хүсэлт, давхар бүртгэл, цуцлалт, өөр visitor-ийн мэдээллийг харахгүй байх, файлыг дахин нээхэд хадгалалт сэргэсэн эсэхийг шалгасан.

`npm run test:ui` нь Playwright Chromium шаарддаг. Системийн Chromium ашиглах жишээ: `SCREENSHOT_BROWSER=/usr/bin/chromium npm run test:ui`. Скрипт тусдаа түр файл сан, localhost сервер ажиллуулж, дараа нь өөрийн process/түр өгөгдлийг цэвэрлэнэ. Үндсэн `data/events.json`-д хүрэхгүй. Screenshot ба JSON дүн `audit/interface-*` файлуудад хадгалагдана.

Chromium дээр 1440px desktop, 768px tablet, 390px mobile, хайлт/шүүлтүүр, хадгалалтын reload, бүртгэл/цуцлалт, календарь, ICS таталт, form/API, deep link reload, HTML injection-ийн escaping, Escape, mobile menu, network error/retry шалгасан. Browser JavaScript алдаа гараагүй.
