# Kanban ажлын бодлого

Social Event самбарын Status: To Do → In Progress → Review → Done. To Do-д refinement болсон acceptance criteria-тай карт байна. In Progress-д нэг developer идэвхтэй ажиллана, Review-д diff/тест/CI-ийг шалгана. Done нь acceptance criteria, тест, CI, review, баримт бүгдтэй үед хэрэглэнэ.

| Хяналт | Owner санал | Дүрэм |
|---|---|---|
| Product priority | B232270013 / PO | Хэрэглэгчийн үнэ цэнээр, нэг эх backlog |
| Active work | Хоёр Developer | In Progress <=2; эхэлсэн огноо тэмдэглэх |
| Review queue | Ushuu70074 / SM | Review <=2; саад, хүлээлтийн шалтгаан бүртгэх |
| Done | PO + review хийсэн Developer | Бодит PR/CI/acceptance холбоос; бүтэн бус story хаахгүй |

WIP нь самбарын тайлбарт заасан багийн дүрэм. GitHub өөрөө картын гурав дахь шилжилтийг хориглохоор тохируулаагүй. Шилжилт бүрд бодит timestamp-ийг тэмдэглэж, Created/Started/Review/Done-оос Lead/Cycle-ийг дараагийн ажлаар тооцно.

Лаб 4-ын flow.csv дэх US-* 8 картын огноо нь симуляци. Одоогийн SE-* бодит issue-үүдэд тэдгээрийг хуулж хуурамч бодит түүх үүсгээгүй. PR #18/#19 нь тусдаа Git exercise тул шинэ SE-* story-уудыг Done гэж шилжүүлээгүй.
