# Лаб 8 — Энэ компьютер дээр хийсэн бодит Docker шалгалт

2026-12-04 11:54 (Asia/Ulaanbaatar). Run: `local-20261204t035302z-67020`. **Бүх шалгалт амжилттай**. [Raw verification.json](evidence/runs/local-20261204t035302z-67020/verification.json), [Docker хувилбар](evidence/runs/local-20261204t035302z-67020/docker-version.txt), [source SHA-256](evidence/runs/local-20261204t035302z-67020/source.json).

## Багшид одоо нээж харуулах

- **Standalone Docker сайт:** http://localhost:32771
- **PostgreSQL-той Docker Compose сайт:** http://localhost:32774
- [Standalone screenshot](evidence/runs/local-20261204t035302z-67020/app-standalone.png)
- [PostgreSQL screenshot](evidence/runs/local-20261204t035302z-67020/app-postgres.png)
- [3 healthy container-ийн гаралт](evidence/runs/local-20261204t035302z-67020/containers.txt)
- [Dockerfile](../Dockerfile), [Compose](../docker-compose.yml), [.dockerignore](../.dockerignore).

Портууд нь шалгалтын төгсгөлд хүчинтэй байсан. Docker restart хийхэд автоматаар сонгосон порт өөрчлөгдөж болно. Доорх командыг **төслийн үндсэн хавтсанд**, Docker эрхтэй терминалд ажиллуулна.

```bash
docker ps --filter name=csa316-lab8-local-20261204t035302z-67020
docker images social-event
docker port csa316-lab8-local-20261204t035302z-67020-standalone 3000/tcp
APP_PORT=0 docker compose -p csa316-lab8-local-20261204t035302z-67020 port app 3000
```

DB бичлэгээ багшид харуулах:

```bash
APP_PORT=0 docker compose -p csa316-lab8-local-20261204t035302z-67020 exec db psql -U event -d events -c 'SELECT id,title,date FROM events ORDER BY date;'
```

`Lab 8 PostgreSQL persistence` нэртэй event-ийн ID:

```text
dd663998-2f6d-43c1-afca-da25b5638a89
```

Энэ ID нь [SQL query](evidence/runs/local-20261204t035302z-67020/postgres-query.txt), [үүсгэсэн event](evidence/runs/local-20261204t035302z-67020/created-event.json), [app restart-ийн дараа](evidence/runs/local-20261204t035302z-67020/events-after-restart.json), [container recreate-ийн дараа](evidence/runs/local-20261204t035302z-67020/events-after-recreate.json) бүгдэд ижил байна.

## Шалгасан үр дүн

| Шалгалт | Бодит үр дүн |
|---|---|
| Image build | Node.js 24 Alpine image амжилттай бүтсэн; image-ийн User=node |
| Layer cache | Түр HTML comment өөрчлөхөд npm ci CACHED; public COPY дахин бүтээгдсэн |
| Standalone | /health ok, event HTTP API, browser screenshot HTTP 200 |
| Compose | app + PostgreSQL 16 хоёулаа healthy |
| PostgreSQL | Үүсгэсэн event ID нь шууд SQL query-д байсан |
| App restart | Ижил ID-тай event хэвээр |
| DB/app down → up | eventdata volume-оос ижил ID-тай event сэргэсэн |
| Screenshot | Шинэ интерфейсийн бодит standalone/PostgreSQL зураг ба browser metadata |

[Build 1](evidence/runs/local-20261204t035302z-67020/build-first.txt), [build 2](evidence/runs/local-20261204t035302z-67020/build-second.txt), [cache report зураг](evidence/runs/local-20261204t035302z-67020/cache-output.png), [Compose logs](evidence/runs/local-20261204t035302z-67020/compose-output.txt). Cache зураг нь build log-ийн report view; terminal UI биш.

Өгөгдөл хадгалах volume: `csa316-lab8-local-20261204t035302z-67020_eventdata`. Энэ нь энгийн npm start-ийн `data/events.json`-оос тусдаа PostgreSQL сан.

## Зассан хоёр runtime асуудал

1. Автомат host port нь app restart-ийн дараа өөрчлөгдсөн. Скрипт restart-ийн дараа `docker compose port app 3000`-оор шинэ хаягаа уншдаг болсон.
2. Давтан run-ийн ижил HTML comment өмнөх BuildKit cache-д байсан. Одоо comment-д unique run ID нэмдэг тул өөрчлөгдсөн UI layer-ийг зөв шалгана.

Өмнөх хоёр incomplete run-ийн raw logs, failure тайлбарыг өөрийн хавтаст нь хадгалсан. Тэдгээрт амжилтын verification.json байхгүй. Амжилттай run нь дээрх `035302z-67020` юм. Одоогийн кодын Git commit хараахан шинэчлэгдээгүй тул source.json дахь файлуудын hash-ийг нотолгоо болгон хамт хадгалсан.

## Дахин ажиллуулах ба зогсоох

Дахин бүх шалгалтыг өөр unique project дээр хийх:

```bash
bash lab8/verify.sh --keep
```

Энэ run-ийн асаалттай container-уудыг л зогсоох (DB volume-ийг хадгална):

```bash
docker stop csa316-lab8-local-20261204t035302z-67020-standalone
APP_PORT=0 docker compose -p csa316-lab8-local-20261204t035302z-67020 down
```
