# Лаборатори 12 — AI код, Review, Regression тест

## AI ашиглалтын хүрээ ба prompt харьцуулалт

Энэ репозиторийн анхны validateEvent/createEvent нь AI тусламжтай байсан. Энэ лабораторид түүнийг бодитоор ажиллуулж review хийн, контексттэй шаардлагаар шинэчилсэн. Доорх ерөнхий prompt нь загвар жишээ; тусдаа model-д A/B туршилт хийсэн transcript гэж үзэхгүй. Сайн prompt-ийн нөхцөл нь энэ ажлын үед хэрэгжүүлсэн засварын бодит заавар юм.

**Ерөнхий:** «Write event validation.» Энэ нь title-ийн trim/хязгаар, calendar, timezone, description алдааны бодлого, HTTP boundary, repository side effect-ийг заахгүй.

**Контексттэй:** «Node.js CommonJS, Express API-ийн validateEvent/createEvent-г шинэчил. Title string-ийг trim хийсний дараа 1–120, optional description нь string 0–1000 бөгөөд хэтэрвэл тайрахгүйгээр татгалз. Extended ISO date эсвэл timezone-тай date-time, бодит calendar day, future instant шалга; clock-ийг inject хий. ValidationError-ийг HTTP 400-д map хийж, invalid input DB руу бичихгүй. Өмнөх тестийг хадгалж calendar/locale/boundary regression болон бодит localhost HTTP тест нэм. SQL параметрчлэл, textContent rendering хэвээр байна.»

## Бодит review — 3 асуудал

| Асуудал | Өмнөх бодит үр дүн | Засвар |
|---|---|---|
| Calendar ба locale date | 2030-02-30 → 2030-03-02; June 1, 2030 нь локал timezone-оос хамаарч UTC руу шилжсэн | ISO pattern + UTC calendar round-trip, date-time-д explicit Z/offset |
| Description өгөгдөл алдагдах | 1001 тэмдэгтийг 1000 болгож чимээгүй тайрсан; буруу төрлийг хоосон болгодог байсан | String төрөл, 1000 хязгаар; Invalid description, HTTP 400; UI maxlength |
| Title normalization дараалал | Эргэн тойрондоо зайтай 120 тэмдэгт title raw length-ээс болж татгалзсан | Эхлээд trim, дараа нь 1–120 шалгах |

[Эх кодын snapshot](evidence/validation-before.txt), [ажиллуулсан өмнөх probe](evidence/probe-before.json), [дараах probe](evidence/probe-after.json). Дөрвөн probe-ийн хүлээгдсэн зан үйл өмнө 0/4, дараа 4/4 таарсан. Оролтын жишээ, гаралтыг зохиомлоор орлуулаагүй.

## Эцсийн код ба шалгалт

[Validation](../src/validation.js), [Express mapping](../src/server.js), [26 unit test](../test/event.test.js), [3 HTTP test](../test/http.test.js), [review probe](review-probe.cjs). Optional server HOST/PORT нь тестэд loopback ба ephemeral port ашиглах боломж олгоно; deployment-ийн default 0.0.0.0:3000 хэвээр. HTTP тестийн child process-д DATABASE_URL дамжуулахгүй тул хувийн/production DB ашиглахгүй, зөвхөн өөрийн subprocess-ийг цэвэрлэнэ.

[Локал HTTP гаралт](evidence/http-tests-local.txt), [нийт үр дүн](evidence/local-verification.json): 26 unit + 3 HTTP = 29 pass, 0 fail; lint 0. Sandbox loopback bind хориглосон эхний оролдлогыг шалгалтын эрхтэй орчинд дахин ажиллуулж бодит HTTP үр дүнг авсан. CI Node.js 24 дээр [run 47161999601](https://github.com/B232270013/csa316/actions/runs/47161999601), commit 0b39eb9, мөн 29/29 pass болсон. [CI тестийн гаралт](evidence/ci-tests.txt), [audit JSON](evidence/ci-audit.json).

## Оролтын гэрээ

Date-only YYYY-MM-DD нь UTC midnight. Date-time нь HH:mm эсвэл HH:mm:ss[.sss] ба заавал Z эсвэл ±HH:mm timezone-той. Боломжгүй өдөр, timezone-гүй date-time, locale string татгалзана. Title/description урт нь JavaScript string-ийн UTF-16 нэгжээр хэмжигдэнэ, HTML maxlength-тай нийцнэ. Description хэтэрвэл хэрэглэгч засна, өгөгдлийг тайрч хадгалахгүй.

## Хязгаар ба ил тод байдал

Энэ нь event input/API boundary-ийн сайжруулалт. Бүртгэл, auth/authorization, бүлгийн эрх, оролцооны багтаамжийн бүх FR хэрэгжээгүй; AI-ийн санал бүх системийг production-ready болгосон гэж үзэхгүй. Prompt харьцуулалтын жишээг бодит тусдаа model туршилттой андуурахгүй. Бодит нотолгоо нь before/after код, probe, unit/HTTP тест, CI run юм.
