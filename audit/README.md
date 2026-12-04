# 16 лабораторийн нэгдсэн шалгалт — 2026-12-04

Доорх нь интерфейс шинэчлэхээс өмнөх 31 тесттэй шалгалтын snapshot. Одоогийн [сайт, 38 тест, Chromium UI баталгаажуулалт](../INTERFACE.md)-ыг тусад нь баримтжуулсан.

Үүний дараа Docker суулгаж, [Лаб 8-ын шинэ local шалгалтыг](../lab8/LOCAL-RUN.md) амжилттай хийсэн. Доорх хүснэгтийн «Docker суулгаагүй» гэдэг нь зөвхөн анхны audit-ийн үеийн төлөв.

Эх: репогийн «Лабораторийн-заавар (16 лаб).pdf». Зааврын дугаарлалт 1–7, 8а, 8–14, 16; 15 дугаар байхгүй. [Машинаар шалгасан үр дүн](verification.json), [үндсэн нотолгооны индекс](../EVIDENCE.md).

## Шалгасан зүйл

| Лаб | Дүн, материал | Үлдсэн зүйл |
|---|---|---|
| 1 | Танилцуулга, 3 зорилго, repo/commit холбоос бэлэн | — |
| 2 | Social 17, library 8 картын snapshot, GWT/INVEST, хоёр PDF бэлэн | GitHub Projects ашигласныг багштай тохирох; зааварт Trello/Jira гэж заасан |
| 3 | Эх sprint 20/24 SP, санал sprint 17/20 SP; story бүр 2–4 task, owner бий | Шинэ scope/оноо/хуваарилалт, хоёр хүний багийг батлах |
| 4 | 8 карт; Cycle 2.5, Lead 5.875 өдөр; CFD/Excel/PDF; WIP ≤2 | Өгөгдөл нь симуляци |
| 5 | Social 5, library 4 диаграмын багц; 16 эх зургийн SHA-256 таарсан | PlantUML ашигласныг тайлбарласан; зааварт draw.io/Lucidchart гэж заасан |
| 6 | PR #18/#19-д тус бүр ≥2 review comment, conflict log бэлэн | — |
| 7 | Push/PR CI, ногоон/улаан run-ийн зураг, лог бэлэн | — |
| 8а | 5 минутын script, 8 action item, feedback маягт бэлэн | Семинар хийж бодит багш/ангийн feedback оруулах |
| 8 | Dockerfile/Compose; хадгалсан cache/persistence баталгаа таарсан | Энэ орчинд Docker суулгаагүй тул stack дахин ажиллуулаагүй |
| 9 | 3 Ready Pod, устсан UID, ганц replacement UID raw өгөгдлөөр батлагдсан | Энэ орчинд Minikube суулгаагүй тул cluster дахин ажиллуулаагүй |
| 10 | Одоогийн 26 unit + 5 HTTP тест амжилттай | Зааврын Jest-ийн оронд Node built-in test runner ашигласан |
| 11 | Lint 0; шинэ npm audit: бүх түвшинд 0 advisory; CI gate бэлэн | — |
| 12 | 3 бодит review finding, before/after probe, regression бэлэн | Ерөнхий prompt нь жишээ; тусдаа AI A/B transcript байхгүйг тайланд тэмдэглэсэн |
| 13 | ≥3 panel; AppDown firing → recovery хадгалсан JSON-д таарсан | Docker stack-ийг энд дахин ажиллуулаагүй |
| 14 | DORA дахин тооцоход 5/week, lead 5h, CFR 20%, restore 3h таарсан | Бодит багийн retrospective хийж нооргийг батлах |
| 16 | 6:45 script, шинэчилсэн demo plan, Q&A, үнэлгээний маягт бэлэн | Репетици, амьд хамгаалалт, peer/teacher feedback |

## Энэ шалгалтаар зассан зүйл

- Express-ийн JSON body limit давсан хүсэлт өмнө HTTP 500 болж байсан. Одоо 413 буцаана; хадгалалт өөрчлөгдөхгүйг regression тестээр шалгасан. Эвдэрсэн JSON 400 буцааж сервер үргэлжлэн ажиллахыг мөн шалгасан.
- Лаб 4/5-ын PDF үүсгэгчийн нэг Linux тархацад хамаарах font замыг автоматаар олдог болгосон. Лаб 5-д `--font` override хэвээр.
- Тусдаа `/tmp` Python орчинд заасан сангуудыг суулгаж, Лаб 2-ын хоёр backlog PDF/HTML, Лаб 4-ийн Excel/PDF/PNG/SVG, Лаб 14-ийн Excel/PDF/PNG, Лаб 5-ын хоёр UML PDF багцыг дахин үүсгэж шалгасан. Лаб 5-д одоо байгаа rendered PNG ашигласан; PlantUML JAR-аар дахин render хийгээгүй. Эх экспорт файлуудыг дарж өөрчлөөгүй.
- `npm run labs:check` нэмсэн. Материалын оршин байдал, JSON/JSON-lines, PDF/PNG signature, Office ZIP integrity, арчилж буй Markdown холбоос, Kanban/DORA тооцоолол, sprint task/owner, эх файлын hash, хадгалсан техникийн нотолгоог шалгана. Энэ нь PDF-ийн харагдах байдал эсвэл бүх шаардлагын хэрэгжилтийг автоматаар батлахгүй.
- CI-д лабораторийн шалгалт нэмсэн. Одоогийн 31 тест локал амжилттай; шинэ өөрчлөлтийн CI-г push-ийн дараа батална. Өмнөх run-ийн зураг, түүхэн 29 тестийн тоог өөрчлөөгүй.

## Давтан шалгах

```bash
npm run lint
node test/event.test.js
node test/http.test.js
npm run labs:check
python3 tools/check_labs.py --report audit/verification.json
npm audit --audit-level=high
bash -n lab8/verify.sh lab9/verify.sh lab13/verify.sh
```

HTTP тестэд localhost порт нээх эрх хэрэгтэй. `labs:check` нь Python стандарт сан ашигладаг; PDF/Excel дахин үүсгэх нэмэлт сан шаардахгүй. `lab2/previous-readme.md`, `previous-work` доторх хуучин README-ийн холбоосыг эхийн хувьд өөрчлөлгүй хадгалсан.

GitHub-оос энэ шалгалтын үед уншсан хамгийн сүүлийн CI: [47172523299](https://github.com/B232270013/csa316/actions/runs/47172523299), SHA `46d342a3e79bec309b60bbad0ace1c9b69968458`, success. Энэ нь одоогийн локал засварын run биш. Docker/Kubernetes/monitoring-ийн өмнөх run-уудыг [нотолгооны индекс](../EVIDENCE.md)-ээс үзнэ.

Материал, кодын шалгалт хийгдсэн. Бодит семинар, багийн хэлэлцүүлэг, хамгаалалтын feedback-ийг хийсэн гэж бөглөөгүй. App нь event create/list MVP; backlog дахь auth/group/membership бүх боломж хэрэгжээгүй.
