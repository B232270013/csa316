# Social Event — F.CSA316

Программ хангамжийн хөгжүүлэлтийн процесс хичээлийн 16 лабораторийн код, тайлан, PDF/Excel, бодит CI/container/monitoring нотолгоо. [Бүх лабораторийн evidence index](EVIDENCE.md).

## Ажиллаж буй app

Event үүсгэх/жагсаах MVP, calendar/ISO/timezone/title/description validation, PostgreSQL эсвэл in-memory repository. 26 unit + 5 HTTP = **31 тест**. Auth, бүлэг, гишүүнчлэл, оролцооны бүрэн FR нь backlog/архитектурын дараагийн хүрээ.

```bash
npm ci
npm run lint
npm test
npm run labs:check
DATABASE_URL='' HOST=127.0.0.1 PORT=3000 npm start
```

http://localhost:3000. CI болон Docker нь Node.js 24 ашиглана. PostgreSQL: `docker compose up --build --wait`. Энэ ажлын Docker/Minikube/Grafana шалгалтууд GitHub Ubuntu runner дээр бодитоор ажилласан, runner-ийн stack cleanup болсон; локал localhost service нь дээрх командаар өөрөө эхлүүлсний дараа ажиллана.

## Хоёр аккаунтын ажил

- `B232270013`: техникийн код, API/validation, тест, UML, CI/container/monitoring.
- `Ushuu70074`: backlog PDF/export, Scrum workflow, Kanban, evidence review, demo бэлтгэл; тусдаа `process/lab-evidence` branch, [PR #20](https://github.com/B232270013/csa316/pull/20).

[Team workflow](lab3/team-workflow.md). PR #18/#19-д тус бүр 2 inline comment, бодит conflict, CI, merge бий. Commit нэр нь lab1, lab2, …, lab8a, lab16 гэсэн тухайн лабораторийн нэр; хуучин commit author/date-г өөрчлөөгүй.

## Лабораториуд

| Лаб | Материал |
|---|---|
| [1](lab1/README.md) | [Тусдаа танилцуулгын repo](https://github.com/B232270013/mungunshagai-intro), 3 commit |
| [2](lab2/README.md) | 16 Social Event story + FND, номын сангийн 8 story, бодит Projects, PDF |
| [3](lab3/README.md) | Эх 20 SP sprint, шинэ 17 SP санал, task/owner, Planning Poker эх |
| [4](lab4/README.md) | Kanban policy, Excel, CFD, Cycle/Lead simulation |
| [5](lab5/README.md) | Social Event ба library UML PDF, засварлах PlantUML, эх 16 диаграм |
| [6](lab6/README.md) | Хоёр branch/PR, 4 review comment, бодит merge conflict |
| [7](lab7/README.md) | Locked CI, ногоон/зориудын улаан run, screenshot/log |
| [8а](lab8a/README.md) | 5 минутын семинарын script, 8 action item, feedback маягт |
| [8](lab8/README.md) | Бодит Docker cache, standalone, Compose/PostgreSQL persistence |
| [9](lab9/README.md) | 3 Ready Pod, delete/replacement UID, self-healing |
| [10](lab10/README.md) | 16 тестийн baseline, дараа нь 29 хүртэлх regression |
| [11](lab11/README.md) | Lint 14→0, npm audit 0 advisory, CI proof |
| [12](lab12/README.md) | Кодын probe/review, calendar/description/title засвар, 29 тест |
| [13](lab13/README.md) | Grafana 3 panel, request/P95, AppDown firing/recovery |
| [14](lab14/README.md) | DORA simulation Excel/PDF, 2024 benchmark, retrospective ноорог |
| [16](lab16/README.md) | 6:45 script, live demo plan, Q&A, peer feedback маягт |

Зааврын дугаарлалтаар 8а орсон, 15 дугаар байхгүй; нийт 16 ажил.

[Нэгдсэн шалгалт ба үлдсэн ажил](audit/README.md). `npm run labs:check` нь 16 лабораторийн материал, хадгалсан нотолгоо, тооцоолол, эх зургийн hash болон дотоод холбоосыг офлайн шалгана. Шинэ 413/400 HTTP regression-ийг локал шалгасан; өмнөх 29 тесттэй CI run-ууд тухайн үеийн snapshot хэвээр.

## Backlog ба эх материал

[Social Event board](https://github.com/users/B232270013/projects/3), [Library board](https://github.com/users/B232270013/projects/4), [санал Sprint 2](https://github.com/B232270013/csa316/milestone/1). Шинэ Projects private, хоёр аккаунт collaborator; [snapshot/PDF](lab2/README.md) нь repo-д унших боломжтой.

[Өмнөх F.CSA316 репогоос авсан Лаб 1–3](previous-work/README.md)-ыг source commit/hash-тай хадгалсан. `Lab1.docx`-ийн эх диаграмын PNG/hash ба шинэ загварын уялдаа Лаб 5-д бий. Лаб 4/14-ийн өгөгдөл simulation, Classroom seminar/peer feedback/багшийн үнэлгээ/бодит retrospective хэлэлцүүлэг хүлээгдэж буй. GitHub Projects, PlantUML, хоёр гишүүний хувилбар ашигласныг тайланд тодорхой бичсэн.
