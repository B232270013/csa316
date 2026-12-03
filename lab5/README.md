# Лаборатори 5 — UML ба архитектурын багц

Оюутан: Б.Мөнгөншагай (B232270013). Эх: `Lab1.docx`, Лаб 2-ын SE-* шаардлага, PDF-ийн Лаб 5.

## Хүлээлгэн өгөх PDF

- [Social Event архитектурын багц](social-event-architecture.pdf): Use Case, Class, бүлэгт нэгдэх Sequence, Architecture, нэмэлт арга хэмжээний бүртгэлийн Sequence — 5 хуудас.
- [Онлайн номын сангийн бие даалт](library-architecture.pdf): 2 actor/8 use case, 5 класс attribute/method-той, ном захиалах Sequence, Layered Architecture ба 4 өгүүлбэр үндэслэл — 4 хуудас.
- [Өмнөх шинжилгээний 16 эх диаграм](original-analysis.pdf): `Lab1.docx`-оос авсан зураг, эх файлын заалттай хавсралт. PNG-үүд `source/`, SHA256 нь [manifest](source/manifest.json)-д бий.

## Засварлах эх

Social Event: [usecase.puml](usecase.puml), [class.puml](class.puml), [sequence.puml](sequence.puml), [architecture.puml](architecture.puml), [event-registration.puml](event-registration.puml).

Номын сан: [usecase](library/usecase.puml), [class](library/class.puml), [sequence](library/sequence.puml), [architecture](library/architecture.puml). Бүх `.puml` нь засварлах боломжтой PlantUML эх; PNG нь дүрсэлсэн хувилбар. Зааврын draw.io/Lucidchart-ын оронд PlantUML ашигласан.

## Шаардлага ба загварын уялдаа

| Шаардлага | Загварын элемент |
|---|---|
| FR-01–03, FR-09 | User, Guest; public group/event мэдээлэл |
| FR-04/05, FR-15 | Group, Membership дахь ORGANIZER эрх |
| FR-06/07/14 | Membership, JoinRequest; нээлттэй/зөвшөөрөлтэй элсэлт |
| FR-08/12/13 | Group-д харьяалагдах Event, үүсгэсэн User, status/capacity |
| FR-10/11, NFR-06 | Registration, event transaction/lock, идэвхтэй бичлэгийн uniqueness |
| LIB-01–08 | User, Book, Copy, Reservation, Loan; 2 дүрийн 8 үйлдэл |

Шинэ use case диаграмд 3 дүр ба 15 FR багтсан. Зохион байгуулагч нь хэрэглэгчийн, хэрэглэгч нь зочны унших үйлдлүүдийг өвлөнө. Гишүүнчлэл дэх ORGANIZER эрх нь тухайн бүлэгт хязгаарлагдана. Өөрчлөх бүх үйлдэл session болон сервер талын эрх шалгалт шаарддаг.

Өмнөх source/class.png-д control болон entity классууд хамт байсан. Шинэ class diagram-д 6 үндсэн entity ба cardinality-г цэвэр ялгаж, service-ийн хариуцлагыг sequence/architecture-д харуулсан. Эх зургийг шинэ зураг гэж өөрчлөөгүй, шинэ загвар нь хэрэгжүүлэлтийн санал.

## Архитектурын үндэслэл

Хоёр хүний жижиг багт нэг Express сервертэй layered modular monolith удирдахад хялбар. UI, бизнесийн service, repository-ийг тусгаарласнаар дүрмүүдийг дангаар нь тестлэх боломжтой. PostgreSQL-ийн transaction ба constraint нь давхар бүртгэл болон багтаамж хэтрэхээс хамгаалах суурь болно. Бүлэг/гишүүнчлэл, арга хэмжээ/оролцоог модулиар тусгаарлаж, цааш өргөтгөх боломж бүрдүүлнэ.

Энэ нь зорьж буй архитектур; одоогийн `src/server.js` нь зөвхөн event create/list MVP бөгөөд бүх entity, auth, service хараахан хэрэгжээгүй. Бүлэг цуцлах нь эх use case тайлбарт байсан ч FR-01–15-д тусдаа FR биш; нэмэх эсэхийг requirement refinement-д шийднэ. Админы модераци, audit, backup/restore ба HTTPS deployment-ийг нэмэлт техникийн хүрээгээр төлөвлөнө.

## Дахин үүсгэх ба шалгалт

PlantUML `v1.2026.10`-ийн LGPL JAR, Java, Graphviz шаардлагатай. Албан эх: [PlantUML release](https://github.com/plantuml/plantuml/releases/tag/v1.2026.10). Python орчинд `pip install -r lab5/requirements.txt`, дараа нь `python lab5/export.py --jar /path/to/plantuml-lgpl-1.2026.10.jar` ажиллуулна. Font-ийг `--font /path/to/DejaVuSans.ttf`-ээр сольж болно.

9 диаграмыг headless Java-аар амжилттай дүрсэлж, sequence ба class-ийн харагдах байдлыг шалгасан. Source-ийн 16 зургийн hash-ийг PDF үүсгэх бүрд баталгаажуулна. Бэлтгэлд AI ашигласан; багшийн баталгаажуулалт эсвэл хамгаалалт болсон гэж үзэхгүй.
