# Лаборатори 4 — Kanban, Cycle/Lead Time, CFD

Оюутан: Б.Мөнгөншагай (B232270013). Эх: PDF-ийн Лаб 4, [өмнөх Sprint 1](../lab3/sprint-backlog.md).

## Хүлээлгэн өгөх файлууд

- [Excel тооцоолол](kanban-analysis.xlsx): Flow хүснэгтэд Cycle/Lead/Review residence-ийн томьёо; CFD sheet-д өдөр тутмын тоо ба stacked area chart; Summary sheet-д үр дүн.
- [Богино дүгнэлт PDF](analysis.pdf).
- [CFD график](cfd.png), [SVG](cfd.svg), [өдөр тутмын өгөгдөл](cfd.csv).
- [Шилжилтийн эх өгөгдөл](flow.csv), [үр дүн JSON](summary.json), [дахин үүсгэх код](cfd.py).

## Симуляцийн дүрэм ба самбар

Лаб 3-ын 8 story-г To Do → In Progress → Review → Done чиглэлд явуулсан **жишиг симуляци**. Өдөр нь харьцангуй индекс, бодит огноо биш. `created_day=0` үед бүх карт орсон, `start_day` нь In Progress, `review_day` нь Review, `done_day` нь Done болсон эхний өдөр. Шилжилт тухайн өдрийн snapshot-д шууд тооцогдоно. In Progress ба Review тус бүр WIP 2, скрипт өдөр бүр хязгаар зөрчсөн эсэхийг шалгана.

| Үзүүлэлт | Үр дүн |
|---|---:|
| Карт | 8 |
| Дундаж Cycle = Done − Started | 2.5 өдөр |
| Дундаж Lead = Done − Created | 5.875 өдөр |
| Дундаж Review төлөвт байсан хугацаа | 1.25 өдөр |
| In Progress хамгийн их | 2 |
| Review хамгийн их | 2 |
| Өдөр 10 дахь Done | 8 |

## Bottleneck ба WIP дүгнэлт

Хамгийн урт cycle 3 өдөр: US-04, US-05, US-08, US-09. US-05 болон US-08 нь Review төлөвт тус бүр 2 өдөр байсан тул review-ийн хүчин чадал, шалгалтын хэмжээ, засварын давталтыг эхэлж судлах үндэслэлтэй. Энэ өгөгдөл нь хүлээлт ба идэвхтэй review-г ялгахгүй тул «хүний review удаан байсан» гэсэн бодит шалтгааныг тогтоохгүй. Хамгийн урт lead 10 өдөртэй US-08/09 нь эхлэхээсээ өмнө 7 өдөр To Do-д байсан.

WIP хязгааргүй үед илүү хурдан болохыг нэг симуляциас батлахгүй. Олон ажлыг зэрэг эхлүүлэх нь шилжилт, review хүлээлт, context switching-ийг нэмэгдүүлж болно. Ижил ажлууд дээр WIP 2 болон хязгааргүй нөхцөлийг харьцуулан турших шаардлагатай.

## Бодит GitHub ажлын урсгал

[Шинэ Scrum самбар](https://github.com/users/B232270013/projects/3) нь `B232270013/csa316` репотой холбогдсон, To Do / In Progress / Review / Done төлөв болон санал Story Points талбартай. WIP 2 хязгаарыг тайлбарт заасан; GitHub өөрөө автоматаар хориглож байгаа гэсэн үг биш.

Шинэ `Lab1.docx`-ийн SE-* backlog болон FND-01 суурийн **17 бодит GitHub issue** бэлтгэсэн. [Бүлгийн MVP санал sprint](https://github.com/B232270013/csa316/milestone/1)-д FND-01, SE-01–04, нийт 17 SP/20 SP capacity хамаарна. Эдгээр нь шинэ төлөвлөлтийн картууд, дээрх хуучин US-* 8 картын симуляцийн шилжилт биш. Issue холбоос, санал оноо, хуваарилалтыг [github-project.json](github-project.json)-д бүртгэв. Эх [316 lab2 самбар](https://github.com/users/B232270013/projects/2)-ын 14 картыг хадгалсан.

## Дахин ажиллуулах

Python virtual environment-д `pip install -r lab4/requirements.txt` суулгаад `python lab4/cfd.py` ажиллуулна. Скрипт өгөгдөл, огнооны дараалал, Cycle/Lead утга, WIP-ийг шалгаад Excel/PDF/CFD/JSON-ийг дахин үүсгэнэ. PDF-ийн монгол бичвэрийн DejaVu Sans font-ыг Matplotlib-оор автоматаар олно. График болон PDF нь симуляциас тооцсон тайлан; Trello/GitHub UI-ийн screenshot биш.

[Хоёр аккаунтын Kanban бодлого](kanban-policy.md)-д ownership, WIP, Done болон бодит/симуляцийн огнооны ялгааг тодруулав.
