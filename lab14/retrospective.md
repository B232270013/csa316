# Sprint Retrospective — хэлэлцэх ноорог

Эх сурвалж: энэ ажлын бодит Git/CI/container/monitoring үр дүн. AI тусламжтай боловсруулсан; багийн уулзалт, гишүүдийн санал хураалт болсон гэж үзэхгүй. PO/SM ба хугацаа нь хэлэлцэх санал.

## Юу сайн болсон бэ?

Хуучин F.CSA316 ажлыг эх commit/hash-тай авч, өөрчлөгдсөн SE-* шаардлагаас ялгасан. Хоёр аккаунтаар бодит PR #18/#19, тус бүр 2 inline comment, conflict resolution хийж CI-г шалгасан. CI-ийн зориудын улаан run нь test exit code pipeline-д дамжиж байгааг баталсан. Docker restart-ийн дараа PostgreSQL event хадгалагдсан, Pod устахад 3 Ready replica нөхөгдсөн, AppDown firing/recovery шалгагдсан. Calendar/description/title-ийн 4 probe засагдаж 29 unit/HTTP тест нэмэлт баталгаа болсон.

## Юуг сайжруулах шаардлагатай вэ?

US-* ба SE-* хоёр хүрээг refinement-аар нэг шийдвэрт оруулах хэрэгтэй. Одоогийн app зөвхөн event create/list MVP; auth/group/capacity шаардлагууд дуусаагүй. Browser-ийг дахин татахад нэг Kubernetes run удааширсан, preinstalled browser ашиглаж зассан. Dependency scan 0 advisory боловч deprecated tooling-ийн migration ба бодит production хэмжилтийн өгөгдөл төлөвлөх хэрэгтэй.

## Дараагийн удаа юуг өөрчлөх вэ?

Story бүрийг acceptance criteria, жижиг task, нэг PR, бодит CI/review холбоостой явуулна. API/calendar boundary-г эхэлж regression тестээр тогтооно. Нотолгоог зөвхөн screenshot бус raw JSON/log, source SHA-тай хадгална. Production deploy/incident-ийн хэмжилтийг CI demo-оос тусгаарлаж бүртгэнэ.

## Хэмжигдэхүйц 5 action item

| # | Ажил | Хариуцах санал | Хугацаа | Done нөхцөл |
|---|---|---|---|---|
| 1 | US-* → SE-* scope ба 2 хүний Scrum хувилбарыг батлах | B232270013 / PO | Дараагийн planning-ээс өмнө | Шийдвэр ба өөрчлөгдсөн backlog нэг эхтэй |
| 2 | Нэвтрэлт, бүлгийн эрхийн FND-01-ийг хэрэгжүүлэх | B232270013 / Developer | Sprint 2 эхний хэсэг | Issue #1-ийн auth/session ба 401/403 тест, PR/CI |
| 3 | Нэг story-д нэг жижиг PR, Review WIP 2 мөрдөх | Ushuu70074 / SM | Sprint 2 турш | PR бүр story/task холбоос, CI, review баримттай |
| 4 | Deprecated ESLint/prom-client migration-ийг compatibility тесттэй төлөвлөх | Хоёр Developer | Дараагийн refinement | Шинэ dependency санал, audit, metrics query нийцэл |
| 5 | Production deploy/incident log-ийн schema ба owner тогтоох | PO + SM | Sprint 2 төгсгөл | Commit/deploy/detected/restored timestamp; CI demo-г production гэж тооцоогүй |

Бодит хэлэлцүүлгийн огноо, оролцогчдын зөвшөөрөл, нэмэлт санал: хүлээгдэж буй. Дээрхийг багш/ангийнхны feedback гэж нэрлээгүй.
