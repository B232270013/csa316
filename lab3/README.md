# Лаборатори 3 — Scrum Simulation, Sprint Planning

Энэ лабораторийн суурь нь өмнө хийсэн [F.CSA316 репогийн ажил](../previous-work/README.md). Product Backlog, Sprint Goal, Sprint Backlog, Planning Poker, CSV, PlanITPoker зургийг `25c6d93` commit-оос импортлов.

## Хүлээлгэн өгөх материал

- [Product Backlog](product-backlog.md): 14 story; US-05 = 3 SP болгон уялдуулсан.
- [Sprint Backlog](sprint-backlog.md): 8 story, 20 SP, capacity 24 SP, нөөц 4 SP; гишүүдийн хуваарилалтын санал.
- [Sprint Goal](sprint-goal.md): бүртгэлээс RSVP хүртэлх эх MVP зорилго.
- [Planning Poker тэмдэглэл](planning-poker.md), [бодит эх зураг](planitpoker.png).
- [24 task](tasks.md): story бүрд 3 ажил; [task CSV](data/tasks.csv).
- [Product CSV](data/product-backlog.csv), [Sprint CSV](data/sprint-backlog.csv).

PO + Developer: Б.Мөнгөншагай (`B232270013`), SM + Developer: Б.Өсөабаяр (`Ushuu70074`). Үүргийн эх нь өмнөх README; task-ийн шинэ хуваарилалт багийн баталгаажуулалт хүлээсэн санал. CLI-д хоёр аккаунт холбогдсон, Ushuu70074 Write эрхтэй. Энэ холболт нь бие даасан хүний code review эсвэл Scrum уулзалт хийсэн нотолгоо биш.

## Ажлын урсгал ба Done

Story бүрд issue ба task checklist үүсгэж, Sprint milestone-д холбоно. Feature branch → commit → pull request → lint/test/CI → review → merge дарааллаар явна. Commit-ийг лабораторийн labN нэрээр автоматаар хийнэ. To Do → In Progress → Review → Done төлөв, In Progress/Review тус бүр 2 ажлын санал WIP хязгаартай.

Done болохын тулд story-ийн acceptance criteria хангах, үндсэн/сөрөг тест ажиллах, эрх ба validation шалгах, lint/CI амжилттай болох, PR-ийн чухал асуудлыг шийдэх, тайлбар шинэчлэх шаардлагатай. AI тусламж, бодитоор ашигласан аккаунт, issue/PR/CI холбоосыг бүртгэнэ.

## Шинэ шаардлагын хувилбар

`Lab1.docx` болон шинэ Лаб 2-ын SE-* backlog нь бүлэг, гишүүнчлэл, оролцооны урсгалтай. Түүнд зориулж бэлтгэсэн 17 SP төлөвлөгөөг [proposed-group-sprint](proposed-group-sprint/README.md)-д санал болгон хадгалсан. Түүнийг хуучин 20 SP sprint-д хэрэгжсэн гэж тооцохгүй. [Уялдаа ба шийдэх зүйл](corrections.md).

## Хоёр аккаунтын бодит хуваарилалт

[Team workflow](team-workflow.md), [access/role record](team-access.json). Техник болон process баримтыг өөр аккаунтын branch/PR-аар ялган шалгана.
