# Лаборатори 13 — Prometheus, Grafana, alert

## Stack ба dashboard

[Base Compose](../docker-compose.yml) дээр [monitoring Compose](../docker-compose.monitoring.yml) нэмэхэд app/PostgreSQL/Prometheus/Grafana ажиллана. Prometheus 2.55.1, Grafana 11.5.2 image-үүд pinned; app /metrics-ийг 5 секунд бүр scrape, alert rule-ийг 5 секунд бүр үнэлнэ. Provision хийсэн datasource UID prometheus, dashboard UID social-event.

| Panel | Query | Утга |
|---|---|---|
| Requests per second | rate(http_requests_total[1m]) | Хүсэлтийн counter-ийн секундэд ногдох өөрчлөлт |
| P95 latency | histogram_quantile(0.95,sum by(le)(rate(http_request_duration_seconds_bucket[1m]))) | Histogram bucket-ээс тооцсон ойролцоо P95, секунд |
| Availability | up{job="social-event"} | Prometheus тухайн scrape target-д амжилттай хандсан бол 1, үгүй бол 0 |

App-ийн хоёр metric нь http_requests_total Counter, http_request_duration_seconds Histogram. /metrics өөрөө хэмжилтэд орохгүй; health/static/API хүсэлтүүд нийлбэрт орно. Энэ demo load нь бүрэн NFR capacity benchmark биш.

## Ажиллуулах

```bash
docker compose -f docker-compose.yml -f docker-compose.monitoring.yml up --build
```

App http://localhost:3000, Prometheus http://localhost:9090, Grafana http://localhost:3001. Base Grafana login enabled. [Demo override](docker-compose.demo.yml) нь зөвхөн локал/CI screenshot-д anonymous Viewer нээдэг, бүгд loopback port дээр bound; үндсэн stack-ийн login тохиргоог солихгүй.

## Автомат бодит туршилт

[verify.sh](verify.sh), [GitHub workflow](../.github/workflows/lab13-monitoring.yml) нь unique Compose project дээр 150 GET хүсэлт үүсгэнэ. Target up=1, request count >=150, P95 finite, dashboard >=3 panel гэдгийг Prometheus/Grafana API-аар шалгаж, бодит browser screenshot авна. Дараа нь зөвхөн туршилтын app container-ийг stop хийж AppDown rule (`up==0`, for 30s) firing болохыг хүлээн батална. App-ийг сэргээсний дараа up=1, firing арилсныг шалгана. Cleanup нь зөвхөн энэ run-ийн unique project/volume-ийг устгана.

Локал компьютерт Docker байхгүй тул run нь GitHub Ubuntu runner дээр гүйцэтгэгдэнэ. Амжилттай run-ийн JSON, screenshot болон log-ийг `lab13-evidence-<run_id>` artifact-аас evidence-д татаж нэмнэ. `dashboard.png` нь бодит Grafana UI; `alert-firing.png` нь бодит Prometheus API JSON-ийн label-тай HTML report view. Дохиоллын мессежийг гадны имэйл/чат руу илгээх receiver тохируулаагүй, зөвхөн Prometheus alert rule-г шалгана.

## Бодит үр дүн

[Run 47162911068](https://github.com/B232270013/csa316/actions/runs/47162911068), commit 9689444, амжилттай. [verification.json](evidence/verification.json): request count 156.0, P95 0.00475 секунд, 3 panel, AppDown firing=true, recovered=true. [Бодит Grafana dashboard](evidence/dashboard.png), [сэргэсэн dashboard](evidence/dashboard-recovered.png), [Prometheus alert](evidence/alerts-firing.json), [сэргэсэн alert](evidence/alerts-recovered.json), [raw metrics](evidence/metrics.txt), [Grafana API model](evidence/dashboard-api.json). Энэ нь GitHub Ubuntu runner-ийн бодит ажиллуулалт; production SLA эсвэл бүх ачааллын NFR баталгаа биш.
