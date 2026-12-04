# 16 лабораторийн нотолгооны индекс

Код/тайлан/экспорт бэлэн. Доорх нь бодит ажиллуулалт, source материал, шошголсон simulation болон хүний оролцоотой үлдсэн алхмыг тодорхой заана.

2026-12-04-ний [нэгдсэн шалгалт](audit/README.md)-ын дараа [шинэ интерфейс](INTERFACE.md) нэмсэн: одоогийн код 26 validation + 5 repository + 7 HTTP = 38 тесттэй, [Chromium UI үр дүн](audit/interface-verification.json)-тэй. Доорх CI-ийн тестийн тоонууд тухайн run-ийн түүхэн дүн. `npm run labs:check` нь хадгалсан файлуудыг давтан шалгана.

| Лаб | Үндсэн баримт | Баталгаажуулалт |
|---|---|---|
| 1 | [Тайлан](lab1/README.md), [repo metadata](lab1/personal-repo.json) | Public intro repo, README/goals, 3 lab1 commit push |
| 2 | [Social PDF](lab2/social-backlog.pdf), [Library PDF](lab2/library-backlog.pdf), [8 story snapshot](lab2/evidence/library-project.json) | Бодит Projects 17/8 карт, library persona 4/4, GWT/INVEST |
| 3 | [Sprint](lab3/sprint-backlog.md), [Poker source](lab3/planitpoker.png), [team workflow](lab3/team-workflow.md) | Эх 20/24 SP, шинэ санал 17/20 SP; шинэ багийн vote баталгаажуулах |
| 4 | [Excel](lab4/kanban-analysis.xlsx), [CFD](lab4/cfd.png), [дүгнэлт](lab4/analysis.pdf) | 8 картын simulation; cycle 2.5 өдөр, lead 5.875 өдөр, WIP <=2 |
| 5 | [Social PDF](lab5/social-event-architecture.pdf), [Library PDF](lab5/library-architecture.pdf), [эх хавсралт](lab5/original-analysis.pdf) | 9 rendered PlantUML, 16 өөрчлөлтгүй source зураг/hash |
| 6 | [PR/review report](lab6/README.md), [4 comment](lab6/evidence/reviews.json), [conflict](lab6/evidence/merge-conflict.txt) | PR #18/#19 merged; хоёр аккаунт, review |
| 7 | [Ногоон screenshot](lab7/evidence/ci-success.png), [улаан](lab7/evidence/ci-failure.png), [run IDs](lab7/evidence/runs.json) | Green 47155864042, intentional failure 47155989397; failing branch main-д ороогүй |
| 8а | [Семинарын script/checklist](lab8a/README.md) | Бэлтгэл 5 минут, 8 action item; бодит classroom feedback хүлээгдэж буй |
| 8 | [Шинэ local facts](lab8/evidence/runs/local-20261204t035302z-67020/verification.json), [app](lab8/evidence/runs/local-20261204t035302z-67020/app-postgres.png), [SQL](lab8/evidence/runs/local-20261204t035302z-67020/postgres-query.txt), [local demo](lab8/LOCAL-RUN.md) | Энэ компьютер дээр local run амжилттай: cache, 3 healthy container, PostgreSQL query, app restart, DB volume-той recreate persistence; өмнөх [CI 47157394867](https://github.com/B232270013/csa316/actions/runs/47157394867) snapshot тусдаа |
| 9 | [Facts](lab9/evidence/verification.json), [before](lab9/evidence/pods-before.json), [after](lab9/evidence/pods-after.json) | [47160025919](https://github.com/B232270013/csa316/actions/runs/47160025919), c43bb55, 3 Ready → delete → шинэ UID, 3 Ready |
| 10 | [16 тестийн CI](lab10/evidence/ci-tests.txt), [screenshot](lab10/evidence/ci-success.png) | [47158930239](https://github.com/B232270013/csa316/actions/runs/47158930239), d89b6e7, 16/16 pass; Лаб 12-д 29 болсон |
| 11 | [Before](lab11/evidence/lint-before.json), [after](lab11/evidence/lint-after.json), [audit](lab11/evidence/ci-audit.json) | [47160130627](https://github.com/B232270013/csa316/actions/runs/47160130627), c1dc80a, 14→0 lint, advisory 0 |
| 12 | [Before probe](lab12/evidence/probe-before.json), [after](lab12/evidence/probe-after.json), [CI test](lab12/evidence/ci-tests.txt) | [47161999601](https://github.com/B232270013/csa316/actions/runs/47161999601), 0b39eb9, 26 unit + 3 HTTP pass |
| 13 | [Facts](lab13/evidence/verification.json), [dashboard](lab13/evidence/dashboard.png), [alert](lab13/evidence/alerts-firing.json), [recovery](lab13/evidence/alerts-recovered.json) | [47162911068](https://github.com/B232270013/csa316/actions/runs/47162911068), 9689444, 156 requests, P95 ~0.00475s, 3 panel, alert/recovery |
| 14 | [Excel](lab14/dora-analysis.xlsx), [PDF](lab14/dora-report.pdf), [retrospective](lab14/retrospective.md) | Synthetic 10 deploy/14 өдөр: 5/week, lead 5h, CFR 20%, restore 3h; бодит production/уулзалтын өгөгдөл биш |
| 16 | [Script](lab16/presentation.md), [demo](lab16/demo-plan.md), [Q&A](lab16/questions.md), [feedback form](lab16/peer-evaluation.md) | 6:45 бэлтгэл; бодит хамгаалалт, peer/teacher feedback хүний оролцоотой |

## Аккаунт ба PR trace

B232270013-ийн техникийн өөрчлөлтүүд, Ushuu70074-ийн process/lab-evidence branch-ийн lab2/3/4/8a/14/16 commit-ууд тусдаа. [PR #20](https://github.com/B232270013/csa316/pull/20)-д B232270013 review хийж, нэрийн бодлого ба root index-ийн зөрүүг засуулах санал өгсөн.

## Нотолгоог уншихдаа

PNG бүрийн хажуугийн JSON нь бодит URL/UTC timestamp/browser version-той. Cache, kubectl, alert болон backlog export-ийн зарим PNG нь captured text/API өгөгдлийн label-тай report view; native terminal/Trello/GitHub UI гэж үзэхгүй. Эх JSON/log нь хамт бий. Бодит CI/container evidence-ийг simulation огноо болон production DORA-тай хольж тооцоогүй.

## Хүний оролцоотой үлдсэн зүйл

Шинэ SE-* scope/Planning Poker, хоёр гишүүний хувилбарыг баг/багштай батлах; семинар, retrospective хэлэлцүүлэг, хамгаалалт, peer/teacher feedback бодитоор хийх. App нь event create/list MVP: бүх auth/group/registration FR дууссан гэж тэмдэглээгүй.
