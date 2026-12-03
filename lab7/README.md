# Лаборатори 7 — GitHub Actions CI

[Workflow](../.github/workflows/ci.yml): push, pull_request, workflow_dispatch дээр checkout → Node.js 24 → npm ci → lint → unit test → high-level audit ажиллана. `package-lock.json`-оор dependency суулгалтыг давтагдахуйц болгосон. Contents permission зөвхөн read, timeout 10 минут; хуучин ижил branch-ийн run-ийг цуцлах concurrency тохиргоотой.

Checkout v7.0.1, setup-node v7.2.0, upload-artifact v7.0.2 нь 2026-12-04-нд албан GitHub release-ээс шалгасан хувилбарууд. Өмнөх v4 action-ийн Node.js 20 deprecation annotation-ийг шинэчилсэн action-аар арилгана. Log-ийг tee хийх үед тестийн exit code алдагдахгүй байхаар bash pipefail бүхий shell ашиглана.

## Бодит шалгалт ба нотолгоо

- [Өмнөх ногоон run 47150900061](https://github.com/B232270013/csa316/actions/runs/47150900061), commit fc9efc3.
- [Браузерын бодит screenshot](evidence/ci-success.png), [URL/огнооны metadata](evidence/ci-success.png.json).
- [Локал lint гаралт](evidence/lint-local.txt), [npm test гаралт](evidence/tests-local.txt).

Локал Node.js v26.13.0 дээр npm test файл түвшинд pass гэж гарсан; тестийн файлыг шууд ажиллуулсан 5 unit test-ийн үр дүнг мөн тусад нь бүртгэнэ. CI нь Node.js 24 ашиглана.

## Санаатай унагаах туршилт

`lab7/intentional-failure` тусдаа branch дээр нэг failing assertion нэмээд push хийнэ. Улаан run, тухайн assertion-ийн лог, screenshot-ийг бүртгэнэ. Энэ branch-ийг main руу merge хийхгүй; үндсэн тестүүдийг ногоон хэвээр хадгална. Туршилтын бодит run үүссэний дараа холбоосыг энд нэмнэ.

## Дахин ажиллуулах

`npm ci`, `npm run lint`, `npm test`, `npm audit --audit-level=high`. Actions tab-аас CI workflow-г Run workflow-оор мөн эхлүүлж болно. Run бүр lint/test/audit-ийн бодит гаралтыг `ci-evidence-<run_id>` artifact болгон 30 хоног хадгална.

Screenshot хэрэгсэл: `npx playwright install chromium`; дараа нь `node tools/capture.cjs <GitHub-run-url> lab7/evidence/example.png`. PNG-ийн хажууд бодит URL, timestamp, browser version бүхий JSON үүснэ. Screenshot-ийг AI-аар зурж орлуулаагүй.
