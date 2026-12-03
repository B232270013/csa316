# Лаборатори 14 — DORA тооцоолол ба Retrospective

## Өгөгдөл ба хүлээлгэн өгөх зүйл

Энэ нь 10 deploy, 2 failed deploy бүхий **синтетик сургалтын жишиг**. 2026-11-16 00:00 UTC-ээс 2026-11-30 00:00 UTC хүртэл, төгсгөл exclusive, нийт 14 календарь өдөр. [CSV](deployments.csv)-д commit/deploy/detected/restored UTC timestamp болон давхар шалгах lead/restore hours бий. Энэ репогийн бодит production түүх биш.

[Excel](dora-analysis.xlsx) нь timestamp-аас lead/restore тооцох томьёо, Summary-ийн Python cross-check, dynamic chart ба хэвлэгдэх графиктай. [PDF](dora-report.pdf), [зураг](lead-and-restore.png), [JSON](summary.json), [retrospective ноорог](retrospective.md), [контекст](context.json), [код](dora.py).

| Үзүүлэлт | Томьёо | Дүн |
|---|---|---:|
| Deployment Frequency | 10 / (14/7) | 5 / долоо хоног |
| Mean Lead Time | 50 цаг / 10 deploy | 5 цаг |
| Change Failure Rate | 2 / 10 × 100 | 20% |
| Mean Restore Time | (2+4) цаг / 2 incident | 3 цаг |

Lead median 4.5 цаг; restore median 3 цаг. Зааврын дагуу mean-ийг үндсэн дүн болгов. Restore-д амжилттай мөрүүдийн blank утгыг 0 гэж дундажлаагүй. Timestamp-ийн дараалал, timezone, observation window, lead/restore hours-ийн нийцлийг скрипт шалгадаг.

## Elite / High / Medium / Low харьцуулалт

Гарын авлагад босго өгөөгүй тул [DORA 2024 report](https://dora.dev/research/2024/dora-report/)-ийн [PDF 13-р хуудас](https://services.google.com/fh/files/misc/2024_final_dora_report.pdf#page=13), v2024.3-ийн түүхэн cluster профайлыг хэрэглэв. Багануудыг товч орчуулсан:

| Профайл | Lead | Deploy давтамж | CFR | Recovery |
|---|---|---|---:|---|
| Elite | <1 өдөр | Өдөрт олон | 5% | <1 цаг |
| High | 1 өдөр–1 долоо хоног | Өдөрт 1–долоо хоногт 1 | 20% | <1 өдөр |
| Medium | 1 долоо хоног–1 сар | Долоо хоногт 1–сард 1 | 10% | <1 өдөр |
| Low | 1–6 сар | Сард 1–6 сард 1 | 40% | 1 долоо хоног–1 сар |

Жишгийн 5 deploy/week ба 20% CFR нь High профильтэй, 5 цагийн lead нь Elite-тэй ойр. 3 цагийн recovery нь High/Medium-ийн давхцсан хүрээнд байна. Сургалтын жишгийг **High-төстэй холимог профиль** гэж тайлбарлаж болно; бодит багийг статистикаар ангилсан үр дүн биш. Эх тайлан эдгээрийг survey-ийн cluster гэж тайлбарладаг тул CFR-ийн 5/10/20/40 нь дурын өгөгдлийг ангилах тасралтгүй босго биш. 2024 оны түүхэн харьцуулалтыг 2026 оны шинэ стандарт гэж нэрлээгүй.

## Бодит төслөөс авсан суралцах зүйл

PR #18/#19, ногоон/улаан CI, бодит Docker persistence, Minikube self-healing, Grafana/alert нотолгоо бий. Гэвч CI run count нь production deploy count биш, Лаб 7-ын зориудын assertion нь production incident биш. Иймээс жишгийн 10 deploy, CFR 20%-ийг эдгээр бодит үйлдлээс гаргасан гэж үзэхгүй. Retrospective нь энэ ажлын бодит ажиглалтад тулгуурласан AI-assisted ноорог бөгөөд багийн бодит уулзалтаар батлах үлдсэн.

## Дахин үүсгэх

`pip install -r lab4/requirements.txt`, `python lab14/dora.py`. Бүх raw timestamp-ийг UTC болгож, Excel-д UTC гэж тэмдэглэсэн naive datetime хадгална. Python ба Excel томьёоны дүнг зэрэгцүүлэн шалгана.

[Process review checklist](review-checklist.md)-ийг хоёр дахь аккаунтын branch дээр тусад нь нягталсан.
