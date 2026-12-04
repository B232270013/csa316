# 6:45 минутын танилцуулгын script

Ярих үүрэг нь санал: B232270013 — асуудал/архитектур/код; Ushuu70074 — Scrum/CI evidence/demo ажиллагаа. Энэ нь репетицийн бэлтгэл, танилцуулга болсон тухай тайлан биш.

## 0:00–0:45 — Асуудал ба шийдэл, B232270013

«Social Event нь сонирхол нэгтэй хүмүүсийн бүлэг, элсэх хүсэлт, арга хэмжээ, оролцоог нэг дор зохион байгуулах зорилготой. Бид хэрэглэгч, зохион байгуулагч, зочны шаардлагыг ялгаж, давхар гишүүнчлэл болон багтаамж хэтрэхгүй байх дүрмийг шинжилсэн. Өнөөдрийн demo нь хайлт, календарь, хадгалалт, ивент үүсгэх болон энэ хөтөчтэй холбогдсон оролцооны бүртгэлтэй сайт. Бүлэг, нэвтрэлт, оролцооны бүрэн боломжууд нь backlog ба архитектурын дараагийн хүрээ юм.»

Харуулах: Лаб 5 use case PDF, root-ийн scope.

## 0:45–1:35 — Scrum ба хоёр аккаунтын ажил, Ushuu70074

«Өмнөх ажлын 14 US story, Planning Poker зургийг эх commit/hash-тай нь хадгалсан. Хуучин Sprint 1 нь 20 SP, capacity 24. Шинэ бүлгийн шаардлагад 16 SE story ба нэвтрэлтийн суурь item бэлтгэж, 17 SP-ийн санал sprint гаргасан. GitHub Projects дээр карт, acceptance criteria, санал оноо, owner-той болгосон. Техникийн кодыг B232270013, process/evidence ажлыг Ushuu70074-ийн branch/commit-аар ялгасан. Шинэ story-уудыг лабораторийн тайлан бичсэнээр Done гэж хаагаагүй.»

Харуулах: Projects 3, Лаб 3 team workflow, хоёр author-тай git log.

## 1:35–2:15 — Архитектур, B232270013

«Жижиг багт нэг сервертэй layered modular monolith сонгосон. UI, validation/business logic, repository-г ялган, PostgreSQL transaction/constraint-ээр гишүүнчлэл, capacity-г хамгаалах загвар гаргасан. Use Case, Class, Sequence, Architecture-ийг засварлах PlantUML эх ба PDF болгосон. Source Lab1.docx-ийн 16 эх диаграмыг өөрчлөлтгүй хавсаргасан. Одоогийн код нь загварын бүх модулийг хараахан хэрэгжүүлээгүй.»

Харуулах: class, group join ба event registration sequence.

## 2:15–3:15 — Амьд app demo, B232270013

«Шинэ ивентэд гарчиг, тайлбар, ирээдүйн огноо оруулъя. Амжилттай үүсвэл жагсаалтад шинэ ID-тай гарна. Backend нь гарчгийн уртыг trim-ийн дараа шалгаж, боломжгүй календарь өдөр, timezone-гүй datetime, хэт урт description-ийг 400 болгоно. Өмнөх validation 2030-02-30-ыг March 2 болгож зөвшөөрч байсныг бодит probe-оор илрүүлж зассан.»

Үйлдэл: form-оор event үүсгэх; API-аар invalid calendar 400-г үзүүлэх. Private/production DB ашиглахгүй.

## 3:15–4:15 — Test, CI ба review, Ushuu70074

«26 validation, 5 repository, 7 HTTP тест нийт 38 pass; мөн desktop/mobile Chromium урсгалууд шалгагдсан. Хэт том JSON хүсэлт 413, эвдэрсэн JSON 400 буцаахыг нэмэлтээр шалгасан. Lint-ийн хүрээг public/tools хүртэл өргөжүүлэхэд 14 асуудал гарч, засварын дараа 0 болсон. npm audit 0 advisory. Лаб 7-д main-ээс тусдаа branch дээр нэг assertion зориуд унагааж, улаан run болон screenshot авсан. PR #18/#19-д эсрэг аккаунтаас тус бүр 2 inline comment оруулж, засвар ба бодит merge conflict-ийн дараа CI-г шалган нэгтгэсэн.»

Харуулах: npm test; ногоон/улаан Actions run; нэг бодит review comment ба conflict log.

## 4:15–5:20 — Docker ба Kubernetes, Ushuu70074

«Docker build-ийн UI өөрчлөлт dependency layer-ийг CACHED хэвээр үлдээсэн. PostgreSQL-той Compose дээр app restart хийсний дараа event ID хадгалагдсан. Minikube дээр 3 Ready replica гаргаж, нэг Pod-ийг устгахад яг нэг шинэ UID үүсэж 3 Ready болсон. Эдгээр туршилт GitHub Ubuntu runner дээр бодитоор ажилласан, raw JSON/log, screenshot нь репод бий. Эх Kubernetes demo нь in-memory байсан; шинэ default файл сан ч Pod-ийн дотоод диск тул shared PostgreSQL холбохгүйгээр replica-ийн өгөгдлийг сэргээдэг гэж тайлбарлахгүй.»

Харуулах: Лаб 8 cache/persistence ба Лаб 9 before/after UID.

## 5:20–6:10 — Monitoring, DORA, B232270013

«Prometheus request counter, duration histogram цуглуулж, Grafana-д request rate, P95, availability 3 panel гарсан. 150 хүсэлтийн ачаалал үүсгэхэд нийт 156 хүсэлт, ойролцоо P95 0.00475 секунд бүртгэсэн. App-ийг stop хийхэд AppDown firing, сэргээхэд alert арилсан. DORA-ийн 10 deploy нь сургалтын синтетик өгөгдөл: 5/week, lead 5h, CFR 20%, restore 3h. Эдгээрийг production эсвэл зориудын CI failure-тай хольж тооцоогүй.»

Харуулах: бодит Grafana screenshot, alert JSON; DORA Excel.

## 6:10–6:45 — Сурсан зүйл ба дараагийн хүрээ, B232270013

«Шаардлагаас эхлээд backlog, архитектур, branch/review, тест, CI, container, monitoring хүртэлх ажлыг нэг репод уялдуулсан. Бид кодоос гадна source SHA, raw evidence, давтан ажиллуулах script хадгалсан. Дараагийн хүрээ нь auth/group эрх, бодит багийн refinement, production deploy/incident хэмжилт. Багш, ангийнхны feedback-ийг бодитоор авсны дараа action item-уудыг шинэчилнэ.»
