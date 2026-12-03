# Лаборатори 3 — Scrum Simulation, Sprint Planning

Эх: 16 лабораторийн PDF-ийн Лаб 3, [Лаб 2-ын Social Event backlog](../../lab2/README.md), `Lab1.docx`.

Бэлдсэн зүйл: [нэг хуудасны Sprint Backlog](sprint-backlog.md), [Sprint Goal](sprint-goal.md), [үнэлгээтэй Product Backlog](product-backlog.md), [Planning Poker санал ба маягт](planning-poker.md), [20 task](tasks.md). Бүтэцтэй өгөгдөл: [product CSV](data/product-backlog.csv), [sprint CSV](data/sprint-backlog.csv), [task CSV](data/tasks.csv).

17 SP-ийн сонголт нь 20 SP урьдчилсан capacity-аас хэтрээгүй. Энэ бол simulation-ийн бэлтгэл; бодит уулзалт, нууц санал хураалт, хэрэгжсэн sprint гэж үзэхгүй. [Нээлттэй шийдвэр](corrections.md).

## Багийн ажлын урсгал

1. PO backlog-ийг эрэмбэлж, acceptance criteria-г тайлбарлана. SM planning-ийн явц, саадыг бүртгэнэ.
2. Хоёр гишүүн Developer-ийн хувиар story-г үнэлж, capacity ба ажлаа тохирно.
3. Story-д нэг issue, task checklist үүсгэж, sprint milestone-д холбоно. `feature/SE-01-group-search` зэрэг branch-аар ажиллана.
4. Өдөр тутам Done / дараагийн ажил / саадыг тэмдэглэнэ. To Do → In Progress → Review → Done төлөв; In Progress/Review тус бүр 2 ажлын санал WIP хязгаартай.
5. Commit-ийг хэрэглэгчийн заавраар лабораторийн labN нэрээр автоматаар хийнэ. PR-д issue, өөрчлөлт, шалгалтын үр дүнг хавсаргана. Ашигласан аккаунт, AI тусламжийг тэмдэглэнэ.
6. Sprint төгсгөлд демо, review, retrospective хийж, үлдсэн ажлыг backlog руу буцаана.

## Definition of Done

- Эерэг, сөрөг GWT шалгуур хангаж, холбоотой тест ажилласан байх.
- Нэвтрэлт, эрх, давхардал, зэрэгцээ хүсэлтийн холбогдох шалгалт ажилласан байх.
- Тест/lint/CI амжилттай, бодит гаралт эсвэл run холбоос бүртгэсэн байх.
- PR шалгаж, чухал асуудлыг шийдсэн байх; өөр аккаунтаар хийсэн автомат review-г бие даасан хүний review гэж үзэхгүй.
- Хэрэглэх заавар, шаардлага–код–тестийн холбоос шинэчлэгдсэн байх.

## Хүлээлгэн өгөх төлөв

Markdown/CSV төлөвлөгөө бэлэн. Гишүүдийн зөвшөөрөл, бодит Planning Poker хүлээгдэж байна. Самбар, issue, milestone-ийг Лаб 2/4 болон team-workflow-д бодит холбоостой нэмсэн. Энэ лабын хүрээнд аппликейшны функц хэрэгжүүлээгүй. Хоёр GitHub аккаунтын CLI нэвтрэлт, Ushuu70074-ийн Write эрх баталгаажсан.
