# Ивент, уулзалт зохион байгуулах апп

Энэ бол **Программ хангамж хөгжүүлэлтийн процесс** хичээлийн хүрээнд Scrum
аргачлалаар хөгжүүлэх жижиг веб аппликейшний төсөл юм. Аппликейшн нь хэрэглэгч
бүртгүүлэх, найз нэмэх, ивент үүсгэх, найзуудаа урих болон RSVP төлөв өгөх
боломжийг бүрдүүлнэ.

## Багийн гишүүд
Б.Мөнгөншагай B232270013 (Product Owner) <br>
Б.Өсөабаяр B232270074 (Scrum Master)

## Төслийн зорилго

Энэ төслөөр бид Scrum аргачлалыг дагаж, хэрэглэгчдийн уулзалт болон ивентээ
төлөвлөхөд туслах веб аппликейшн хөгжүүлнэ. Хөгжүүлэлтийн явцад User Story,
Product Backlog, Story Point, Sprint Backlog болон Sprint Goal ашиглана.

## Үндсэн боломжууд

- Хэрэглэгч бүртгүүлж, профайл үүсгэх
- Username эсвэл утасны дугаараар найз нэмэх
- Гарчиг, тайлбар, огноотой ивент үүсгэх
- Найз эсвэл бүлгийг ивентэд урих
- `Going`, `Maybe`, `Not going` гэсэн RSVP төлөв сонгох
- Удахгүй болох ивентүүдийг харах
- Ивентэд сэтгэгдэл бичих
- Ивент эхлэхээс өмнө сануулах мэдэгдэл авах

## Төслийн бүтэц

```text
F.CSA316/
├── README.md
└── lab3/
    ├── product-backlog.md
    ├── sprint-backlog.md
    ├── sprint-goal.md
    ├── planning-poker.md
    ├── planitpoker.png
    └── data/
        ├── product-backlog.csv
        └── sprint-backlog.csv
```


# Лабораторийн ажил №2: Хэрэглэгчийн хэрэгцээг ойлгох ба User Story бичих

- [Product Backlog spreadsheet](https://docs.google.com/spreadsheets/d/1NFpSVgU-zQz9UT4s2x59WhwXxUB7FEMHr8oiGdggr14/edit?usp=sharing)
- [User Story document](https://docs.google.com/document/d/117xW3mew3uKfxu8KQw4i8j0noch87lYAUA4SFgTiVLU/edit?usp=sharing)

# Лабораторийн ажил №3: User Story үнэлэх ба эхний Sprint төлөвлөх

Lab 2-ын Product Backlog дээр суурилсан Story Point үнэлгээ, Sprint 1 Backlog,
Sprint Goal болон Planning Poker тэмдэглэл нь [`lab3`](./lab3) хавтаст байна.

### Баримтууд

- [Product Backlog](./lab3/product-backlog.md) — бүх User Story, priority, Story Point болон төлөв
- [Sprint 1 Backlog](./lab3/sprint-backlog.md) — Sprint-д сонгосон ажлууд ба ажлын задлал
- [Sprint Goal](./lab3/sprint-goal.md) — Sprint-ийн зорилго, амжилтын шалгуур, Done шалгуур
- [Planning Poker тэмдэглэл](./lab3/planning-poker.md) — Story Point үнэлгээний үндэслэл
- [Planning Poker зураг](./lab3/planitpoker.png)
- [Product Backlog CSV](./lab3/data/product-backlog.csv)
- [Sprint Backlog CSV](./lab3/data/sprint-backlog.csv)

### Sprint 1-ийн товч мэдээлэл

| Үзүүлэлт | Утга |
|---|---|
| Хугацаа | 2 долоо хоног буюу 10 ажлын өдөр |
| Capacity | 24 SP |
| Сонгосон ажил | 20 SP |
| Нөөц | 4 SP |
| Зорилго | Бүртгэлээс RSVP хүртэлх MVP урсгалыг бэлэн болгох |

## Дараагийн хийх ажлууд

- Sprint 1-ийн User Story бүрийн acceptance criteria-г тодорхойлох
- Хөгжүүлэлтийн ажлуудыг жижиг task болгон задлах
- Үндсэн урсгал болон form validation-ийн тестүүдийг нэмэх
- Sprint-ийн явцад User Story-ийн төлөвийг `TODO`, `In Progress`, `Done` болгон шинэчлэх
- Дараагийн Sprint-д US-06, US-07, US-11 болон US-12-ыг төлөвлөх

## Анхаарах зүйл

US-05-ийн Story Point нь зарим баримтад `2`, Planning Poker болон Sprint Backlog-т
`3` гэж бичигдсэн байна. Эцсийн тайлан өгөхөөс өмнө бүх баримт болон CSV файлд нэг
ижил утгыг ашиглан засварлах шаардлагатай.

