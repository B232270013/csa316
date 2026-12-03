# Лаборатори 11 — Статик шинжилгээ ба dependency audit

## Бодит өмнө/дараах шалгалт (2026-12-04)

ESLint-ийн хүрээг src/test-ээс public/tools хүртэл өргөжүүлж, Node ба browser global-уудыг ялган тохируулав. `curly: all` дүрэм нь нөхцөл/давталтын body-г заавал block болгох багийн style шийдвэр юм. Шинэ дүрмийг **байгаа код** дээр ажиллуулахад 13 curly алдаа, browser callback дахь document global-ийн 1 no-undef, нийт 14 алдаа илэрсэн. Кодонд зориуд алдаа нэмж before үүсгээгүй.

| Файл | Өмнөх алдаа | Засвар |
|---|---:|---|
| public/app.js | 2 | Error path-ийн if body-г block болгох |
| src/server.js | 5 | else, middleware, validation, error, startup if-д block нэмэх |
| src/validation.js | 2 | Validation guard-уудын block |
| tools/capture.cjs | 3 | Guard block ба browser context-д globalThis.document ашиглах |
| tools/evidence-html.cjs | 2 | Workspace/empty-output guard block |
| **Нийт** | **14 → 0** | **Lint pass; 16 тест хэвээр pass** |

[Өмнөх JSON](evidence/lint-before.json), [дараах JSON](evidence/lint-after.json), [засварын дараах тест](evidence/tests-after.txt), [ESLint config](../eslint.config.mjs). Өмнөх жижиг хүрээ, дүрмээр lint pass байсан; одоогийн 14 нь өргөжүүлсэн дүрмийн baseline гэдгийг ялган тэмдэглэв. Өөрчлөлт нь голчлон block/style; хамгаалалтын дүрмийг унтраагаагүй.

## Бодит npm audit

[npm audit JSON](evidence/audit.json): Critical 0, High 0, Moderate 0, Low 0, нийт 0; dependency metadata total 178. Одоогийн lockfile-д Express 4.22.3, pg 8.13.3, prom-client 15.1.3, ESLint 9.39.5 болон screenshot-ийн Playwright 1.65.2 ашигласан. Critical/High update шаардах илэрсэн advisory байхгүй. Энэ нь зөвхөн тухайн scan-ийн мэдэгдэж буй dependency advisory; auth/authorization, бизнесийн логик, container image-ийн бүх эрсдэлийг баталсан гэсэн үг биш.

Суулгалтад prom-client болон ESLint-ийн deprecation мэдэгдэл гарсан. API нийцэл, metrics query-г хамт шалгасан тусдаа migration ажлаар шинэчлэхээр backlog-д тэмдэглэнэ. CI-ийн security gate хэвээр: `npm audit --audit-level=high`; Critical/High илэрвэл job унадаг.

## Давтан шалгах

```bash
npm ci
npm run lint
npm test
npm audit --audit-level=high --json
```

`npm run lint` нь src/test/public/tools бүх JavaScript-ийг хамарна. [CI workflow](../.github/workflows/ci.yml)-ийн Lint болон Dependency audit алхам push/PR бүрд ажиллаж, гаралтыг artifact-д хадгална. Энэ шинэ дүрмийн CI run-ийг push-ийн дараа холбоно.

## Өмнөх security засварын түүх

## Бодит CI баталгаажуулалт (2026-12-03)

- Өмнөх [run 45927466494](https://github.com/B232270013/csa316/actions/runs/45927466494): lint амжилттай, 5/5 тест амжилттай, audit 6 эмзэг байдал (3 high, 1 moderate, 2 low), exit 1.
- Засвар: Express 4.21.2 → 4.22.3; ESLint 9.22.0 → 9.39.5. Audit-ийн санал болгосон хувилбарууд; security gate хэвээр.
- Дараах [run 47134083129](https://github.com/B232270013/csa316/actions/runs/47134083129): install, lint, test, audit бүгд success.

CI логийн холбогдох бодит мөрүүд:
```text
found 0 vulnerabilities
##[group]Run npm run lint
npm run lint
# tests 5
# pass 5
# fail 0
##[group]Run npm audit --audit-level=high
npm audit --audit-level=high
found 0 vulnerabilities
```

Linter өмнө нь ч амжилттай байсан; зохиомол before/after lint алдаа нэмээгүй. Screenshot болон локал audit JSON тусад нь авна.

## Шинэ дүрмийн бодит CI

[Run 47160130627](https://github.com/B232270013/csa316/actions/runs/47160130627), commit c1dc80a, install/lint/16 тест/audit бүгд амжилттай. [CI lint](evidence/ci-lint.txt), [тест](evidence/ci-tests.txt), [audit](evidence/ci-audit.json). Дараагийн Лаб 12-ын regression-ээр тестийн тоо нэмэгдсэн; энэ run нь Лаб 11-ын тухайн үеийн snapshot.
