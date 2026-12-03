#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p lab8/evidence
LAB8_PROJECT="csa316-lab8-${GITHUB_RUN_ID:-$$}"
LAB8_CONTAINER="${LAB8_PROJECT}-standalone"
LAB8_CONTEXT="$(mktemp -d)"
compose=(docker compose --project-name "$LAB8_PROJECT")
cleanup() {
  "${compose[@]}" logs --no-color > lab8/evidence/compose-output.txt 2>&1 || true
  docker logs "$LAB8_CONTAINER" > lab8/evidence/standalone-output.txt 2>&1 || true
  docker rm -f "$LAB8_CONTAINER" >/dev/null 2>&1 || true
  "${compose[@]}" down --volumes --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$LAB8_CONTEXT"
}
trap cleanup EXIT
cp Dockerfile .dockerignore package.json package-lock.json "$LAB8_CONTEXT/"
cp -R src public "$LAB8_CONTEXT/"
docker build --progress=plain -t social-event:1.0 "$LAB8_CONTEXT" 2>&1 | tee lab8/evidence/build-first.txt
printf '\n<!-- Lab 8: cache verification in a temporary build context -->\n' >> "$LAB8_CONTEXT/public/index.html"
docker build --progress=plain -t social-event:cache-check "$LAB8_CONTEXT" 2>&1 | tee lab8/evidence/build-second.txt
python3 - <<'PY'
from pathlib import Path
lines=Path('lab8/evidence/build-second.txt').read_text().splitlines()
steps=[line.split()[0] for line in lines if 'RUN npm ci --omit=dev' in line]
assert steps and any(line.startswith(step+' CACHED') for step in steps for line in lines), 'Dependency layer was not cached'
PY
docker run -d --name "$LAB8_CONTAINER" -p 127.0.0.1:3002:3000 social-event:1.0
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3002/health > lab8/evidence/standalone-health.json
curl -fsS -H 'Content-Type: application/json' --data '{"title":"Lab 8 Docker demo","date":"2030-06-01T10:00:00Z"}' http://127.0.0.1:3002/events > lab8/evidence/standalone-event.json
node tools/capture.cjs http://127.0.0.1:3002 lab8/evidence/app-standalone.png
"${compose[@]}" up -d --build --wait --wait-timeout 120
"${compose[@]}" ps --format json > lab8/evidence/compose-ps.json
curl -fsS -H 'Content-Type: application/json' --data '{"title":"Lab 8 PostgreSQL persistence","date":"2030-06-02T10:00:00Z"}' http://127.0.0.1:3000/events > lab8/evidence/created-event.json
"${compose[@]}" restart app
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3000/events > lab8/evidence/events-after-restart.json
python3 - <<'PY'
from pathlib import Path
import json,os
created=json.loads(Path('lab8/evidence/created-event.json').read_text())
events=json.loads(Path('lab8/evidence/events-after-restart.json').read_text())
assert any(event['id']==created['id'] for event in events), 'Event lost after application restart'
Path('lab8/evidence/verification.json').write_text(json.dumps({'sha':os.environ.get('GITHUB_SHA'),'run_id':os.environ.get('GITHUB_RUN_ID'),'dependency_layer_cached':True,'standalone_health':'ok','postgres_persistence':True},indent=2)+'\n')
PY
node tools/capture.cjs http://127.0.0.1:3000 lab8/evidence/app-postgres.png
node tools/evidence-html.cjs lab8/evidence/build-second.txt lab8/evidence/cache-report.html 'Lab 8 — actual Docker cache output'
node tools/capture.cjs "file://$PWD/lab8/evidence/cache-report.html" lab8/evidence/cache-output.png
docker image inspect social-event:1.0 > lab8/evidence/image-inspect.json
