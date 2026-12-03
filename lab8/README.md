# Лаборатори 8 — Docker image, cache, Compose

## Хэрэгжүүлэлт

[Dockerfile](../Dockerfile): Node.js 24 Alpine → package.json/lockfile → npm ci --omit=dev → src/public → node хэрэглэгч → /health healthcheck → server. Dependency-г эхэлж хуулдаг тул UI-ийн өөрчлөлт npm ci layer-ийг дахин ажиллуулахгүй. [dockerignore](../.dockerignore) нь .git/.env/node_modules болон лабораторийн зураг/PDF-үүдийг build context-оос хасна.

[Compose](../docker-compose.yml) нь app + PostgreSQL 16, DB healthcheck, persistent volume-той. Аппын host port зөвхөн 127.0.0.1:3000 дээр нээлттэй. PostgreSQL demo credentials нь локал/CI дадлагын утга; үйлдвэрлэлийн deployment-ийн secret тохиргоо биш.

## Давтан шалгах

`docker build -t social-event:1.0 .`, `docker run --rm -p 127.0.0.1:3000:3000 social-event:1.0`, http://localhost:3000. DB-тай: `docker compose up --build --wait`.

[verify.sh](verify.sh) нь түр build context-д UI comment нэмж дахин build хийнэ; repository-ийн эх кодыг өөрчлөхгүй. npm ci layer-ийн ижил BuildKit step CACHED болсныг шалгана. Standalone container дээр event үүсгэж screenshot, дараа нь тусдаа Compose project дээр PostgreSQL-д event үүсгэн, app restart-ийн дараа ижил ID хадгалагдсаныг батална. Cleanup нь зөвхөн энэ туршилтын unique project/container/volume-ийг устгана.

## Бодит ажиллуулах орчин ба нотолгоо

Энэ компьютерт Docker байхгүй тул [Lab 8 Docker workflow](../.github/workflows/lab8-docker.yml)-оор GitHub-ийн Ubuntu runner дээр бодит Docker/Compose ажиллуулна. Энэ нь хэрэглэгчийн компьютер дээр ажилласан гэсэн үг биш. [Бодит run 47157394867](https://github.com/B232270013/csa316/actions/runs/47157394867), commit ed9b04c, амжилттай. Artifact-ийг татаж evidence-д нэмсэн.

Workflow-ийн artifact: `lab8-evidence-<run_id>`. `app-standalone.png`, `app-postgres.png` нь бодит браузер screenshot. `cache-output.png` нь бодит build log-ийн HTML тайлангийн screenshot бөгөөд terminal UI screenshot гэж үзэхгүй; эх log болон SHA256 нь хамт хадгалагдана.

## Баталгаажсан үр дүн

[verification.json](evidence/verification.json): dependency layer cached=true, standalone health=ok, PostgreSQL persistence=true. [Standalone app](evidence/app-standalone.png), [PostgreSQL app](evidence/app-postgres.png), [бодит cache output-ийн дүрслэл](evidence/cache-output.png), [эх build log](evidence/build-second.txt). App restart-ийн өмнөх [үүсгэсэн event](evidence/created-event.json) болон [дараах жагсаалт](evidence/events-after-restart.json)-д ижил ID байна. Run нь GitHub Ubuntu runner дээр гүйцэтгэсэн, энэ локал компьютерт Docker суулгасан гэж үзэхгүй.
