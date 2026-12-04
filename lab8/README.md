# Лаборатори 8 — Docker image, cache, Compose

## Одоогийн төлөв

**2026-12-04-нд энэ Arch Linux компьютер дээр шинэ сайтаа Docker-оор бодитоор шалгаж дуусгасан.** Docker 29.10.1, Compose 5.8.0, Buildx 0.39.1. `bash lab8/verify.sh --keep` бүх алхмаар амжилттай, standalone/app/db гурван container healthy бөгөөд багшид үзүүлэхээр асаалттай үлдээсэн.

[Бодит local run ба багшид үзүүлэх командууд](LOCAL-RUN.md), [verification.json](evidence/runs/local-20261204t035302z-67020/verification.json), [container төлөв](evidence/runs/local-20261204t035302z-67020/containers.txt). Standalone: http://localhost:32771, PostgreSQL-той сайт: http://localhost:32774. Эдгээр нь run-ийн үеийн порт; дараа restart хийхэд `docker port`/`docker compose port`-оор дахин шалгана.

Өмнөх GitHub Actions-ийн [run 47157394867](https://github.com/B232270013/csa316/actions/runs/47157394867), commit `ed9b04c` амжилттай байсан. `evidence/`-ийн үндсэн хавтас дахь хуучин зураг, лог нь тэр run-ийн snapshot. Шинэ локал зураг/лог нь `evidence/runs/local-20261204t035302z-67020/` дотор тусдаа бий.

## Миний Docker файлууд

| Файл | Үүрэг |
|---|---|
| [Dockerfile](../Dockerfile) | Node.js 24 Alpine дээр production dependency, backend, frontend хуулж image бүтээнэ. Root бус node хэрэглэгч, /health healthcheck-тэй. Локал файл сангийн /app/data бичих эрхтэй. |
| [.dockerignore](../.dockerignore) | node_modules, .git, .env, лабораторийн эх материал, локал өгөгдөл, audit файлуудыг context-оос хасна. |
| [docker-compose.yml](../docker-compose.yml) | app + PostgreSQL 16; DB healthcheck; eventdata нэртэй volume. APP_PORT-оор host портыг сонгоно, default 3000. |
| [verify.sh](verify.sh) | Бодит build/cache/container/DB/persistence/screenshot шалгалт. |
| [GitHub workflow](../.github/workflows/lab8-docker.yml) | Main дахь app/Docker өөрчлөлтөөр болон Run workflow-оор автомат шалгана. |

## 1. Энэ компьютер дээр Docker суулгах

Arch Linux-ийн өөрийн терминалд ажиллуулна. Sudo нууц үгийг терминалд л оруулна.

```bash
sudo pacman -S --needed docker docker-compose docker-buildx
sudo systemctl enable --now docker
sudo usermod -aG docker sha
```

Шинэ docker group-ийг авахын тулд системээс гараад дахин нэвтэрнэ. Дараа нь:

```bash
docker info
docker compose version
docker buildx version
```

Гараад орохгүйгээр нэг удаа шинэ shell авах сонголт нь `newgrp docker`; доорх командыг тэр шинэ shell дотроос ажиллуулна. Docker Desktop шаардлагагүй; энэ заавар Docker Engine ашиглана.

## 2. Бүх шалгалтыг бодитоор хийж, багшид үзүүлэхээр үлдээх

Төслийн үндсэн хавтсанд:

```bash
npm ci
bash lab8/verify.sh --keep
```

Playwright-ийн Chromium байхгүй бол `npx playwright install chromium`; системийн Chromium байгаа үед скрипт автоматаар ашиглана.

Скрипт дараахыг өөрөө хийнэ:

1. Docker daemon, Compose, Buildx, шаардлагатай хэрэгслүүдийг шалгана. Дутуу бол эхлэхгүй.
2. Одоогийн Dockerfile/src/public/package файлуудын SHA-256, Git commit, Docker хувилбарыг бичнэ.
3. Unique tag-тай image build хийнэ.
4. Түр хуулбарын HTML-д comment нэмж дахин build хийнэ. `npm ci` layer CACHED, өөрчлөгдсөн public layer дахин бүтээгдсэнийг шалгана. Репогийн HTML-ийг өөрчлөхгүй.
5. Standalone container-ийг чөлөөтэй loopback порт дээр асааж, health/event API, бодит browser screenshot авна.
6. Тусдаа unique Compose project-д app + PostgreSQL асаана. Одоогийн localhost:3000 сайтыг зогсоохгүй.
7. Event үүсгэж, PostgreSQL query-д яг тэр ID байгааг шалгана.
8. App restart-ийн дараа ижил event байгааг шалгана.
9. App/DB container-уудыг down → up хийж дахин үүсгэхэд volume-оос event сэргэсэн эсэхийг шалгана.
10. Screenshot, logs, raw JSON, verification.json-ийг шинэ `lab8/evidence/runs/<run-id>/` хавтаст хадгална.

**Зөвхөн бүх алхам амжилттай бол `Lab 8 verification PASSED` гарна.** Үүний дараа хэвлэгдсэн хоёр URL-ийг нээнэ. `--keep` нь баталгаажсан container-уудыг багшид үзүүлэхээр асаалттай үлдээнэ. Цэвэрлэгээний командыг мөн яг project/container-ийн нэртэй хэвлэнэ.

`--keep`-гүй ажиллуулбал шалгалтын дараа зөвхөн тухайн run-ийн түр container/volume-уудыг цэвэрлэнэ; нотолгоо файлууд үлдэнэ. Скриптийн шалгалтын өгөгдөл таны үндсэн Compose project эсвэл локал `data/events.json`-д хүрэхгүй.

## 3. Гараар багшид үзүүлэх дараалал

```bash
docker build -t social-event:1.0 .
docker images social-event
docker run --rm --name social-event-demo -p 127.0.0.1:3002:3000 social-event:1.0
```

http://localhost:3002 нээж ивент үүсгэнэ. Өөр терминалд:

```bash
docker ps
docker logs social-event-demo
curl http://localhost:3002/health
```

Health нь `{"status":"ok"}` байна. Сайт/PostgreSQL demo-г одоогийн npm сервертэй давхцуулахгүйгээр 3003 порт дээр ажиллуулах:

```bash
APP_PORT=3003 docker compose up --build --wait
APP_PORT=3003 docker compose ps
```

http://localhost:3003 нээж `Docker PostgreSQL шалгалт` нэртэй event үүсгэнэ. Бодит DB бичлэг харуулах:

```bash
APP_PORT=3003 docker compose exec db psql -U event -d events -c 'SELECT id,title,date FROM events ORDER BY date;'
APP_PORT=3003 docker compose restart app
```

Health эргэж хэвийн болсны дараа сайтыг refresh хийнэ; ивент хэвээр байна. Бүх container-ийг дахин үүсгэж volume-ийг шалгах:

```bash
APP_PORT=3003 docker compose down
APP_PORT=3003 docker compose up --wait
```

Дахин сайт нээж, ижил ID-тай event байгааг үзүүлнэ. `down` дээр `--volumes` нэмэхгүй: энэ гараар үзүүлэх DB-ийн өгөгдлийг хадгална.

Cache харуулахдаа дахин build хийнэ:

```bash
docker build --progress=plain -t social-event:1.0 .
```

`COPY package.json package-lock.json` → `RUN npm ci --omit=dev` → `COPY src/public` дараалалтай тул dependency файлууд өөрчлөгдөөгүй үед npm ci layer CACHED болно. UI өөрчлөлтийн туршилтыг verify.sh түр context-д хийдэг.

## Багшид хүлээлгэн өгөх зүйл

- Dockerfile + docker-compose.yml + .dockerignore.
- Шинэ run-ийн Docker build/cache log, ажиллаж буй хоёр container-ийн гаралт.
- Standalone болон PostgreSQL сайтын бодит screenshot.
- DB query, restart/recreate-ийн өмнө/дараах ижил event ID, verification.json.
- Docker layer cache, host:container port, Compose service, persistent volume-ийн богино тайлбар.

Cache зураг нь бодит build log-оос үүсгэсэн report view; native terminal UI гэж нэрлэхгүй. `source.json` нь засварлагдсан локал файлуудын hash-тай тул commit SHA дангаараа шинэ кодыг баталсан гэж тайлбарлахгүй. Шинэ локал ажиллуулалтад шинэ run-ийн screenshot-ийг үзүүлнэ.
