#!/usr/bin/env bash
# Build and verify the actual application. Each run keeps separate evidence.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
LAB8_KEEP=false
case "${1:-}" in
  --keep) LAB8_KEEP=true ;;
  --help|-h)
    printf '%s\n' 'Usage: bash lab8/verify.sh [--keep]' 'Build, test cache, run standalone and PostgreSQL containers, capture real evidence.' '--keep leaves the verified containers running for the teacher demo.'
    exit 0 ;;
  '') ;;
  *) printf 'Unknown option: %s\n' "$1" >&2; exit 2 ;;
esac
fail() { printf 'Lab 8: %s\n' "$*" >&2; exit 1; }
for LAB8_TOOL in docker node python3 curl; do
  command -v "$LAB8_TOOL" >/dev/null || fail "Missing $LAB8_TOOL. Install Docker/Compose before running this verification. See lab8/README.md."
done
docker info >/dev/null 2>&1 || fail 'Docker daemon is not accessible. Start docker.service and check docker info in this terminal.'
docker compose version >/dev/null 2>&1 || fail 'Docker Compose plugin is missing.'
docker buildx version >/dev/null 2>&1 || fail 'Docker Buildx is missing. On Arch: sudo pacman -S docker-buildx'
if [[ -z "${SCREENSHOT_BROWSER:-}" ]] && command -v chromium >/dev/null; then
  export SCREENSHOT_BROWSER
  SCREENSHOT_BROWSER="$(command -v chromium)"
fi
node - <<'JS' || exit 1
const fs = require('node:fs');
try {
  const browser = process.env.SCREENSHOT_BROWSER || require('playwright').chromium.executablePath();
  if (!fs.existsSync(browser)) {throw new Error('Chromium is missing. Run npx playwright install chromium or set SCREENSHOT_BROWSER.');}
  require('playwright');
} catch (error) {console.error('Lab 8: '+error.message); process.exitCode=1;}
JS

LAB8_RUN="${GITHUB_RUN_ID:-local-$(date -u +%Y%m%dt%H%M%Sz)}-$$"
LAB8_PROJECT="csa316-lab8-$LAB8_RUN"
LAB8_CONTAINER="${LAB8_PROJECT}-standalone"
LAB8_IMAGE="social-event:lab8-$LAB8_RUN"
LAB8_CACHE_IMAGE="social-event:lab8-cache-$LAB8_RUN"
LAB8_EVIDENCE_DIR="lab8/evidence/runs/$LAB8_RUN"
LAB8_CONTEXT="$(mktemp -d)"
LAB8_COMPLETE=false
mkdir -p "$LAB8_EVIDENCE_DIR"
export LAB8_EVIDENCE_DIR LAB8_PROJECT LAB8_CONTAINER LAB8_IMAGE LAB8_RUN
# Port zero lets Docker choose unused ports, so an existing npm start stays available.
export APP_PORT=0
compose=(docker compose --project-name "$LAB8_PROJECT")
cleanup() {
  local LAB8_EXIT=$?
  "${compose[@]}" logs --no-color > "$LAB8_EVIDENCE_DIR/compose-output.txt" 2>&1 || true
  docker logs "$LAB8_CONTAINER" > "$LAB8_EVIDENCE_DIR/standalone-output.txt" 2>&1 || true
  if [[ "$LAB8_KEEP" != true || "$LAB8_COMPLETE" != true ]]; then
    docker rm -f "$LAB8_CONTAINER" >/dev/null 2>&1 || true
    "${compose[@]}" down --volumes --remove-orphans >/dev/null 2>&1 || true
  fi
  if [[ "$LAB8_COMPLETE" != true ]]; then
    LAB8_EXIT="$LAB8_EXIT" python3 - <<'PY'
import json, os
from pathlib import Path
root=Path(os.environ['LAB8_EVIDENCE_DIR'])
for file in root.glob('*.json'):
    if file.stat().st_size == 0:
        file.rename(file.with_suffix('.incomplete.txt'))
(root/'failure.json').write_text(json.dumps({'completed':False, 'exit_code':int(os.environ['LAB8_EXIT']), 'note':'Incomplete verification; inspect this run logs. No successful verification.json was produced.'}, indent=2)+'\n')
PY
  fi
  rm -rf "$LAB8_CONTEXT"
}
trap cleanup EXIT

docker version > "$LAB8_EVIDENCE_DIR/docker-version.txt"
docker compose version > "$LAB8_EVIDENCE_DIR/compose-version.txt"
"${compose[@]}" config > "$LAB8_EVIDENCE_DIR/compose-config.yml"
python3 - <<'PY'
import hashlib, json, os, subprocess
from pathlib import Path
files = [Path(name) for name in ('Dockerfile', '.dockerignore', 'package.json', 'package-lock.json', 'docker-compose.yml', 'lab8/verify.sh')]
files += sorted(p for directory in ('src', 'public') for p in Path(directory).rglob('*') if p.is_file())
source = {'git_commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(),
          'source_files_sha256': {str(p): hashlib.sha256(p.read_bytes()).hexdigest() for p in files}}
Path(os.environ['LAB8_EVIDENCE_DIR'], 'source.json').write_text(json.dumps(source, indent=2)+'\n')
PY
cp Dockerfile .dockerignore package.json package-lock.json "$LAB8_CONTEXT/"
cp -R src public "$LAB8_CONTEXT/"
docker build --progress=plain -t "$LAB8_IMAGE" "$LAB8_CONTEXT" 2>&1 | tee "$LAB8_EVIDENCE_DIR/build-first.txt"
printf '\n<!-- Lab 8 cache check %s: temporary copy only -->\n' "$LAB8_RUN" >> "$LAB8_CONTEXT/public/index.html"
docker build --progress=plain -t "$LAB8_CACHE_IMAGE" "$LAB8_CONTEXT" 2>&1 | tee "$LAB8_EVIDENCE_DIR/build-second.txt"
python3 - <<'PY'
import os
from pathlib import Path
lines = Path(os.environ['LAB8_EVIDENCE_DIR'], 'build-second.txt').read_text().splitlines()
def cached(instruction):
    steps = [line.split()[0] for line in lines if instruction in line]
    assert steps, 'Build instruction not found: '+instruction
    return any(line.startswith(step+' CACHED') for step in steps for line in lines)
assert cached('RUN npm ci --omit=dev'), 'Dependency layer was not cached'
assert not cached('COPY --chown=node:node public ./public'), 'Changed UI layer unexpectedly cached'
PY

docker run -d --name "$LAB8_CONTAINER" -p 127.0.0.1::3000 "$LAB8_IMAGE"
LAB8_STANDALONE_URL="http://$(docker port "$LAB8_CONTAINER" 3000/tcp)"
export LAB8_STANDALONE_URL
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS "$LAB8_STANDALONE_URL/health" > "$LAB8_EVIDENCE_DIR/standalone-health.json"
node -e 'console.log(JSON.stringify({title:"Lab 8 standalone Docker",date:new Date(Date.now()+7*86400000).toISOString()}))' > "$LAB8_EVIDENCE_DIR/standalone-input.json"
curl -fsS -H 'Content-Type: application/json' --data-binary "@$LAB8_EVIDENCE_DIR/standalone-input.json" "$LAB8_STANDALONE_URL/events" > "$LAB8_EVIDENCE_DIR/standalone-event.json"
node tools/capture.cjs "$LAB8_STANDALONE_URL" "$LAB8_EVIDENCE_DIR/app-standalone.png"

auto_wait() { curl --retry 30 --retry-all-errors --retry-delay 1 -fsS "$@"; }
"${compose[@]}" up -d --build --wait --wait-timeout 180
"${compose[@]}" ps --format json > "$LAB8_EVIDENCE_DIR/compose-ps.json"
LAB8_POSTGRES_URL="http://$("${compose[@]}" port app 3000)"
export LAB8_POSTGRES_URL
auto_wait "$LAB8_POSTGRES_URL/health" > "$LAB8_EVIDENCE_DIR/postgres-health.json"
node -e 'console.log(JSON.stringify({title:"Lab 8 PostgreSQL persistence",date:new Date(Date.now()+8*86400000).toISOString(),category:"technology",location:"Docker Compose demo",organizer:"Lab 8",capacity:20,cover:"workshop"}))' > "$LAB8_EVIDENCE_DIR/postgres-input.json"
curl -fsS -H 'Content-Type: application/json' --data-binary "@$LAB8_EVIDENCE_DIR/postgres-input.json" "$LAB8_POSTGRES_URL/events" > "$LAB8_EVIDENCE_DIR/created-event.json"
"${compose[@]}" exec -T db psql -U event -d events -c 'SELECT id,title,date FROM events ORDER BY date;' > "$LAB8_EVIDENCE_DIR/postgres-query.txt"
"${compose[@]}" restart app
LAB8_POSTGRES_URL="http://$("${compose[@]}" port app 3000)"
export LAB8_POSTGRES_URL
auto_wait "$LAB8_POSTGRES_URL/events" > "$LAB8_EVIDENCE_DIR/events-after-restart.json"
python3 - <<'PY'
import json, os
from pathlib import Path
root=Path(os.environ['LAB8_EVIDENCE_DIR'])
created=json.loads((root/'created-event.json').read_text())
events=json.loads((root/'events-after-restart.json').read_text())
assert any(e['id']==created['id'] and e['title']==created['title'] for e in events), 'Event lost after app restart'
assert created['id'] in (root/'postgres-query.txt').read_text(), 'Created event not found in PostgreSQL query'
PY
# Recreate both containers while retaining the named DB volume.
"${compose[@]}" down
"${compose[@]}" up -d --wait --wait-timeout 180
LAB8_POSTGRES_URL="http://$("${compose[@]}" port app 3000)"
export LAB8_POSTGRES_URL
auto_wait "$LAB8_POSTGRES_URL/events" > "$LAB8_EVIDENCE_DIR/events-after-recreate.json"
python3 - <<'PY'
import json, os
from pathlib import Path
root=Path(os.environ['LAB8_EVIDENCE_DIR'])
created=json.loads((root/'created-event.json').read_text())
events=json.loads((root/'events-after-recreate.json').read_text())
assert any(e['id']==created['id'] for e in events), 'DB volume did not retain the event'
PY
node tools/capture.cjs "$LAB8_POSTGRES_URL" "$LAB8_EVIDENCE_DIR/app-postgres.png"
docker ps --filter "name=$LAB8_PROJECT" > "$LAB8_EVIDENCE_DIR/containers.txt"
docker image inspect "$LAB8_IMAGE" > "$LAB8_EVIDENCE_DIR/image-inspect.json"
node tools/evidence-html.cjs "$LAB8_EVIDENCE_DIR/build-second.txt" "$LAB8_EVIDENCE_DIR/cache-report.html" 'Lab 8 — captured Docker cache build output'
node tools/capture.cjs "file://$PWD/$LAB8_EVIDENCE_DIR/cache-report.html" "$LAB8_EVIDENCE_DIR/cache-output.png"
python3 - <<'PY'
import json, os
from datetime import datetime, timezone
from pathlib import Path
root=Path(os.environ['LAB8_EVIDENCE_DIR'])
facts={'checked_at':datetime.now(timezone.utc).isoformat(),
       'origin':'github-actions' if os.environ.get('GITHUB_ACTIONS')=='true' else 'local',
       'run_id':os.environ['LAB8_RUN'], 'project':os.environ['LAB8_PROJECT'],
       'image':os.environ['LAB8_IMAGE'], 'standalone_container':os.environ['LAB8_CONTAINER'],
       'standalone_url':os.environ['LAB8_STANDALONE_URL'], 'postgres_url':os.environ['LAB8_POSTGRES_URL'],
       'dependency_layer_cached':True, 'ui_layer_rebuilt':True, 'standalone_health':'ok',
       'postgres_query_verified':True, 'postgres_persistence':True, 'volume_survives_recreate':True,
       'source_manifest':'source.json'}
(root/'verification.json').write_text(json.dumps(facts, indent=2)+'\n')
PY
LAB8_COMPLETE=true
printf '\nLab 8 verification PASSED. Evidence: %s\n' "$LAB8_EVIDENCE_DIR"
if [[ "$LAB8_KEEP" == true ]]; then
  printf 'Standalone site: %s\nPostgreSQL site: %s\n' "$LAB8_STANDALONE_URL" "$LAB8_POSTGRES_URL"
  printf 'Stop only this demo: docker rm -f %s\n' "$LAB8_CONTAINER"
  printf 'APP_PORT=0 docker compose --project-name %s down\n' "$LAB8_PROJECT"
else
  printf 'Demo containers will be removed; the separate evidence files remain.\n'
fi
