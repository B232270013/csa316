# Лаборатори 6 — Branch, Conflict, Review

## Бодитоор хийсэн мөчлөг

| Үйлдэл | Нотолгоо |
|---|---|
| B232270013-ийн эхний feature branch | `lab6/greeting-a`, эх commit `7cdf75a` |
| Ushuu70074-ийн хоёр дахь feature branch | `lab6/greeting-b`, эх commit `273cb06` |
| Эхний PR | [#19](https://github.com/B232270013/csa316/pull/19), author B232270013, merge `d4246c8` |
| Хоёр дахь PR | [#18](https://github.com/B232270013/csa316/pull/18), author Ushuu70074, merge `981a409` |
| PR бүрд эсрэг аккаунтаас 2 inline comment | [reviews.json](evidence/reviews.json), нийт 4 comment |
| Ижил greeting.txt мөрийн бодит conflict | [git merge гаралт](evidence/merge-conflict.txt), exit 1; [эх marker](evidence/conflict-markers.txt) |
| Conflict resolution | merge commit `4b07924`, хоёр parent-тай |
| Эцсийн нэгтгэсэн текст | [greeting.txt](greeting.txt), системийн нэр + setup + branch/PR урсгал |

PR #19-ийн өөрчлөлтүүд CI [47153103033](https://github.com/B232270013/csa316/actions/runs/47153103033), [47153119832](https://github.com/B232270013/csa316/actions/runs/47153119832)-д амжилттай болсон. Conflict шийдсэн PR #18-ийн CI [47153789766](https://github.com/B232270013/csa316/actions/runs/47153789766), [47153808599](https://github.com/B232270013/csa316/actions/runs/47153808599) амжилттай болсон. Хоёр PR хоёулаа main руу merge болсон; branch-уудыг түүхэн нотолгоо болгон хадгалсан.

## Review-ээс хийсэн засвар

Ushuu70074 нь эхний PR-д системийн нэрийг тодруулах, ажиллуулах команд ба localhost хаяг нэмэх 2 санал өгсөн; `9f6bb3d` commit-д хэрэгжүүлсэн. B232270013 нь хоёр дахь PR-д системийн нэрийг жигд болгох, «Work together» тайлбарыг feature branch → PR → CI/review → merge гэсэн тодорхой урсгалаар солих 2 санал өгсөн; `569b814` commit-д хэрэгжүүлсэн.

## Conflict-ийг хэрхэн шийдсэн

Эх branch-ууд ижил main commit-оос салж, greeting.txt-ийн ижил эх мөрийг өөрчилсөн. Эхний PR merge болсны дараа хоёр дахь branch дээр `git merge origin/main` хийхэд content conflict гарсан. Marker бүрийг уншиж, эхний branch-ийн системийн нэр/setup тайлбар ба хоёр дахь branch-ийн хамтран ажиллах дарааллыг гурван мөр болгон хадгалсан. `git add`, `git commit -m lab6`, push хийсний дараа CI-г дахин шалгаж merge хийв.

Эх marker файл нь **зориуд хадгалсан нотолгоо** бөгөөд runtime файлд үлдсэн conflict биш. Эцсийн greeting.txt-д marker байхгүй. README/greeting нь аппликейшны runtime кодыг өөрчлөөгүй тул шинэ unit test нэмээгүй.

## AI ба аккаунтын үйлдэл

Хэрэглэгчийн зөвшөөрсөн хоёр аккаунтын CLI/connector нэвтрэлтийг ашиглан бодит branch, commit, PR, comment, merge үүсгэсэн. Комментууд болон PR тайлбарт AI тусламжтай review гэдгийг ил тод тэмдэглэсэн. Үүнийг хоёр хүний бие даасан review эсвэл нүүр тулсан хэлэлцүүлэг хийсэн гэж тайлагнахгүй.
