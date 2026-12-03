# Лаборатори 10 — Автомат unit тест ба CI

[Test файл](../test/event.test.js) нь Node.js built-in test runner, strict assert ашигласан 16 тесттэй. Бизнесийн хүрээ нь одоогийн MVP-ийн event input validation/create; бүх Social Event FR-ийг хэрэгжсэн гэж үзэхгүй.

| Ангилал | Шалгасан зүйл |
|---|---|
| Хэвийн | Ирээдүйн event, title trim/default description, timezone ба description хадгалах |
| Хилийн | 120 тэмдэгт зөвшөөрөх, 121 татгалзах, одоогийн агшин future биш |
| Сөрөг | Хоосон/алга input, буруу title/date төрөл, parse болохгүй ба өнгөрсөн огноо |
| Mock | Яг нэг canonical event хадгалах; invalid input repository дуудахгүй; storage алдаа caller-д дамжих |
| Side effect | Оруулсан frozen object өөрчлөгдөхгүй |

Өмнөх 2 normal + 2 edge + 1 mock шаардлагыг хадгалж, бодит boundary/алдааны нэмэлт тохиолдлууд оруулсан. Clock-ийг now аргументаар өгсөн тул тестүүд бодит өдрөөс хамаарахгүй. Repository dependency injection нь тестийг PostgreSQL, сүлжээнээс тусгаарлана.

## AAA жишээ

Mock тестэд calls жагсаалт, repository, input бэлтгэх нь Arrange; createEvent дуудах нь Act; нэг canonical бичлэг дамжсан ба буцсан id зөв эсэхийг шалгах нь Assert. Invalid input-ийн тест нь DB руу бичилт огт гарахгүйг, repository failure тест нь алдааг залгихгүйг батална.

## Бодит үр дүн

[Локал direct test гаралт](evidence/tests-local.txt): 16 test, 16 pass, 0 fail. [Lint](evidence/lint-local.txt) амжилттай. Локал Node v26.13.0-ийн npm test нь файл түвшний summary гаргадаг тул individual тестийн нотолгоог `node test/event.test.js`-ээр мөн авсан.

[CI workflow](../.github/workflows/ci.yml) нь Node.js 24 дээр push/PR бүрд npm ci, lint, npm test, audit ажиллуулна. [16/16 тест амжилттай CI run 47158930239](https://github.com/B232270013/csa316/actions/runs/47158930239), commit d89b6e7: [бодит screenshot](evidence/ci-success.png), [CI тестийн гаралт](evidence/ci-tests.txt), [capture metadata](evidence/ci-success.png.json). Өмнөх ногоон/санаатай улаан CI туршилт [Лаб 7](../lab7/README.md)-д, failing test нь main-ээс тусдаа branch-д байгаа.

## Давтан хийх

```bash
npm ci
npm run lint
npm test
node test/event.test.js
```

Тестүүд auth/group ownership эсвэл API-ийн интеграцийн бүх асуудлыг батлахгүй. PostgreSQL persistence-ийг Лаб 8-ын бодит Compose туршилтаар тусад нь шалгасан. Calendar-ийн боломжгүй огноо, description-ийн хэт урт утгын одоогийн зан үйлийг Лаб 12-ын кодын review-д тусад нь нягтална.

## Дараагийн өргөтгөл

Энэ лабораторийн commit d89b6e7 нь 16 тестийн baseline. Лаб 12-ын review-ийн дараа одоогийн test/event.test.js 26 unit, test/http.test.js 3 HTTP тесттэй болсон; нэмэлт regression-ийг [Лаб 12](../lab12/README.md)-д тайлбарлав.
