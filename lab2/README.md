# Лаборатори 2 — Хэрэглэгчийн түүх ба Product Backlog

Оюутан: Б.Мөнгөншагай (B232270013). Үндсэн төсөл: Social Event.

## Зорилго ба эх сурвалж

`Лабораторийн-заавар (16 лаб).pdf`-ийн Лаб 2-ын дагуу хэрэглэгчийн дүр тодорхойлж, хэрэглэгчийн түүхийг INVEST шалгуураар үнэлэн, Given–When–Then acceptance criteria бичиж, үнэ цэнээр эрэмбэлсэн backlog бэлтгэв.

Social Event төслийн шаардлагын эх нь `Lab1.docx`. Тус баримтын бүлэг, гишүүнчлэл, элсэх хүсэлт, арга хэмжээний оролцооны урсгалыг үндсэн хүрээ болгов. Өмнөх материал дахь найз нэмэх, санал хураалт, calendar sync нь энэ эх баримтын FR-01–FR-15 хүрээнд ороогүй тул шинэ backlog-д нэмээгүй. Өмнөх story-уудыг устгаагүй: [хуучин шалгуур](legacy-acceptance.md), [өмнөх README](previous-readme.md) болон Лаб 3-т түүхэн хувилбар нь үлдсэн. Шинэ story-д `SE-` ID хэрэглэсэн тул хуучин `US-` ID-тай андуурахгүй. Лаб 3-т эх US-* 20 SP төлөвлөгөө болон шинэ SE-* 17 SP саналыг тусад нь холбон хадгалсан.

## Материал

| Файл | Агуулга |
|---|---|
| [personas.md](personas.md) | Зочин, хэрэглэгч, зохион байгуулагчийн зорилго, хэрэгцээ |
| [product-backlog.md](product-backlog.md) | 16 эрэмбэлсэн story, эх шаардлагын FR холбоос |
| [acceptance.md](acceptance.md) | Story тус бүрийн эерэг ба сөрөг GWT шалгуур |
| [invest.md](invest.md) | Story бүрийн INVEST үнэлгээ |
| [backlog.csv](backlog.csv) | Самбарын карт бэлтгэх бүтэцтэй өгөгдөл |
| [library-homework.md](library-homework.md) | PDF-д тусгайлан заасан онлайн номын сангийн бие даалт: 2 дүр, 8 story |

## Баг ба Scrum ажлын санал

| Гишүүн | GitHub | Үүргийн санал |
|---|---|---|
| Б.Мөнгөншагай, B232270013 | B232270013 | Product Owner; backlog, эрэмбэ, acceptance criteria; хөгжүүлэлтэд оролцоно |
| Б.Өсөабаяр, B232270074 | Ushuu70074 | Scrum Master; ажлын явц, саад, review; хөгжүүлэлтэд оролцоно |

Нэр ба үүргийн суурь нь `previous-readme.md`. Хоёр дахь GitHub аккаунтыг хэрэглэгч өгсөн; үүргийн санал нь багийн бодит зөвшөөрлийг орлохгүй. Scrum-ийн Developer үүргийг хоёр гишүүн хавсран гүйцэтгэхээр төлөвлөв. 3–4 хүний баг бүрдүүлэх Лаб 3-ын нөхцөлийг хоёр хүний хувилбараар гүйцэтгэхийг багштай баталгаажуулах шаардлагатай.

2026-12-03-нд `Ushuu70074` аккаунтад `B232270013/csa316` репозиторийн Write collaborator урилга илгээсэн (invitation ID `348349135`). 2026-12-04-нд урилга хүлээн авсан, Write эрх болон CLI нэвтрэлт баталгаажсан.

## Самбарт шилжүүлэх дараалал

1. Trello-д `Social Event — F.CSA316` самбар, `Product Backlog` жагсаалт үүсгэнэ.
2. `backlog.csv`-ийн эрэмбээр story бүрд нэг карт үүсгэнэ. Картын нэр нь `Name`, тайлбар нь `Description`, label нь `Priority` байна. CSV нь солилцооны өгөгдөл; Trello-д шууд импортолсон гэж үзэхгүй.
3. Refinement-аар GWT болон INVEST-ийг баг хэлэлцэж, story point-ийг Лаб 3 дээр үнэлнэ.
4. Самбарын бодит URL, харагдах screenshot-ийг тайланд нэмнэ. Онлайн номын сангийн бие даалтыг тусдаа самбарт эсвэл тодорхой ялгасан жагсаалтад байрлуулна.

Хэрэглэгч GitHub Projects ашиглахыг хүссэн тул бодит backlog-ийг GitHub дээр байгуулсан. Social Event 17 карт (16 story + FND-01), номын сан 8 карттай. Trello/Jira UI гэж тайлагнаагүй; GitHub API snapshot болон түүнээс гаргасан PDF/report screenshot-ийг өгсөн. Өмнөх Google Sheets/Docs холбоосыг мөн эх материал болгон хадгалсан.

## Хүлээн авах ба Done нөхцөл

Story нь FR холбоос, хэрэгцээ, эрэмбэ, GWT, INVEST тайлбартай болсон үед sprint planning-д ороход бэлэн. Story-г хэрэгжүүлсэн гэж хаахдаа acceptance criteria-г тестлэх, lint/CI амжилттай болох, PR-ийн өөрчлөлтийг шалгах, холбогдох тайлбарыг шинэчлэх шаардлагатай. Өөр аккаунтаар автоматаар хийсэн review-г бие даасан хүний review гэж тайлагнахгүй. Бодит issue, branch, PR, CI холбоосуудыг үүссэн үед нь бүртгэнэ.

## Өмнөх лабораторийн эх

Хэрэглэгчийн хүсэлтээр [F.CSA316 репогийн lab2 / lab2-1 README](../previous-work/README.md), Google Docs/Sheets холбоос болон US-* backlog-ийг импортолсон. Лаб 3-ын үндсэн төлөвлөгөө нь уг эхийн 20 SP хувилбар болсон. SE-* шинэ шаардлагын төлөвлөгөө нь Лаб 3-ын `proposed-group-sprint` дотор санал хэлбэрээр бий. Ushuu70074-ийн Write урилга хүлээн авсан, CLI холболт 2026-12-04-нд баталгаажсан.

## Бодит самбар ба экспорт

- [Social Event — 17 карт](https://github.com/users/B232270013/projects/3), [API snapshot](evidence/social-project.json), [PDF](social-backlog.pdf).
- [Онлайн номын сан — 8 story](https://github.com/users/B232270013/projects/4), [API snapshot](evidence/library-project.json), [PDF](library-backlog.pdf), [report screenshot](evidence/library-backlog.png).
- [Экспортын код](export_backlogs.py), [card count/огноо](evidence/export-summary.json). Номын сангийн persona тус бүр 4 story, бүх карт Product Backlog төлөвтэйг код шалгасан.

Эдгээр шинэ Projects нь private; owner B232270013, Ushuu70074-д WRITER collaborator эрх олгосон. PDF ба snapshot нь repo-д нээлттэй тул backlog-ийн агуулгыг тусад нь уншиж болно. Report screenshot нь actual API өгөгдлийн дүрслэл бөгөөд native GitHub/Trello UI screenshot биш. Функцүүд хэрэгжсэн эсвэл Sprint Done болсон гэж дүгнээгүй.

Ushuu70074-ийн process/lab-evidence branch дээр экспорт, Scrum тайлбар, хамгаалалтын бэлтгэлийг тусад нь commit/PR-аар баримтжуулна. Бүх ажил AI-assisted; хоёр хүний бие даасан уулзалт/review хийсэн гэж тэмдэглээгүй.
