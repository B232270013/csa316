# Demo ажиллагааны төлөвлөгөө

## Танилцуулахаас 15 минутын өмнө

1. Main-ийн сүүлийн төлөвийг авч, `npm ci`, `npm run lint`, `npm test`, `npm run labs:check` ажиллуулна. Expected: 38 pass, 0 fail. Local bind sandbox-той agent орчноос гадна энгийн терминал/CI дээр HTTP тест ажиллана.
2. Source/тайлангийн scope-г шалгана: хайлт, календарь, хадгалалт, browser-specific оролцооны бүртгэл, event create/list; auth/group UI байхгүй.
3. Тусдаа терминалд `DATABASE_URL='' HOST=127.0.0.1 PORT=3000 npm start` ажиллуулж http://localhost:3000 нээнэ. Энэ нь `data/events.json`-д хадгалдаг локал demo; өөрийн production DATABASE_URL-ийг ашиглахгүй. 6 жишээ ивентийг бодит зар гэж танилцуулахгүй.
4. [Ногоон 29 тестийн CI](https://github.com/B232270013/csa316/actions/runs/47161999601), [санаатай улаан CI](https://github.com/B232270013/csa316/actions/runs/47155989397), [PR #18](https://github.com/B232270013/csa316/pull/18), [PR #19](https://github.com/B232270013/csa316/pull/19) tab-уудыг бэлдэнэ.
5. Лаб 5 PDF, Лаб 8/9/13 screenshot ба raw verification JSON, Лаб 14 Excel-ийг нээнэ.

## Амьд app ба error demo

Form-д «Клубын уулзалт», «Багийн demo», маргаашийн огноо оруулаад Үүсгэх дарна. Жагсаалтад гарсныг харуулна.

```bash
curl -i -H 'Content-Type: application/json' --data '{"title":"Invalid calendar","date":"2030-02-30T10:00:00Z"}' http://127.0.0.1:3000/events
```

Expected: HTTP 400, Invalid date; жагсаалтад шинэ event үүсэхгүй.

## Live push → CI сонголт

Демо үеэр main-ийн тестийг эвдэхгүйгээр тусдаа feature branch дээр шинэ note үүсгэнэ:

```bash
git switch -c "demo/lab16-$(date +%Y%m%d-%H%M%S)"
printf 'Lab 16 live CI demo
' > lab16/live-demo.txt
git add lab16/live-demo.txt
git commit -m lab16
git push -u origin HEAD
gh run list --repo B232270013/csa316 --branch "$(git branch --show-current)" --workflow ci.yml --limit 1
```

Run-ийн URL-ийг нээж checkout/install/lint/test/audit алхмуудыг харуулна. Queue удааширвал өмнө дууссан бодит run-ийг source SHA-тай харуулж, шинэ run pending байгааг үнэн зөв хэлнэ. Demo-ийн branch-ийг шууд main руу merge хийх шаардлагагүй; дуусмагц `git switch main` хийнэ.

## Container/monitoring хэсэг

Локал Docker/Minikube суусан орчин байвал verify script-үүдийг танилцуулгаас өмнө ажиллуулна. Энэ ажлын баталгаажсан орчин нь GitHub Ubuntu runner; cluster/stack нь cleanup хийгдсэн тул localhost Grafana одоо автоматаар ажиллаж байгаа гэж үзэхгүй.

Давтан remote туршилт: `gh workflow run lab8-docker.yml`, `gh workflow run lab9-kubernetes.yml`, `gh workflow run lab13-monitoring.yml` (тус бүр `--repo B232270013/csa316 --ref main`). Эдгээрийг 5–7 минутын ярианы дундуур бүрэн дуусна гэж тооцохгүй, урьдчилж эхлүүлнэ. Screenshot-ийг бодит UI эсвэл captured output report гэдгийг тайлбарлана.

## Fallback ба дуусгах

Интернет/CI queue саатвал репод байгаа бодит PNG/JSON/log, тэдгээрийн run URL/SHA-ийг харуулна. Synthetic DORA-г simulation гэж шошголно. App процессийг зөвхөн өөрийн терминалд Ctrl+C-ээр зогсооно; бусдын процесс/өгөгдлийг устгах команд хэрэглэхгүй. Асуулт, feedback-ийг peer-evaluation.md-д дараа нь бодитоор бөглөнө.
