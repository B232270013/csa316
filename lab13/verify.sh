#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p lab13/evidence
LAB13_PROJECT="csa316-lab13-${GITHUB_RUN_ID:-$$}"
compose=(docker compose --project-name "$LAB13_PROJECT" -f docker-compose.yml -f docker-compose.monitoring.yml -f lab13/docker-compose.demo.yml)
cleanup() {
  "${compose[@]}" logs --no-color > lab13/evidence/compose-output.txt 2>&1 || true
  "${compose[@]}" down --volumes --remove-orphans >/dev/null 2>&1 || true
}
trap cleanup EXIT
query() { curl -fsSG --data-urlencode "query=$1" http://127.0.0.1:9090/api/v1/query; }
"${compose[@]}" up -d --build --wait --wait-timeout 120
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:9090/-/ready > lab13/evidence/prometheus-ready.txt
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3001/api/health > lab13/evidence/grafana-health.json
for attempt in $(seq 1 30); do
  query 'up{job="social-event"}' > lab13/evidence/up.json
  if python3 - <<'PY'
import json,sys
from pathlib import Path
items=json.loads(Path('lab13/evidence/up.json').read_text()).get('data',{}).get('result',[])
sys.exit(0 if items and items[0]['value'][1]=='1' else 1)
PY
  then break; fi
  sleep 2
done
for request in $(seq 1 150); do
  curl -fsS http://127.0.0.1:3000/events >/dev/null
  sleep 0.1
done
sleep 12
curl -fsS http://127.0.0.1:3000/metrics > lab13/evidence/metrics.txt
query 'http_requests_total' > lab13/evidence/requests.json
query 'histogram_quantile(0.95,sum by(le)(rate(http_request_duration_seconds_bucket[1m])))' > lab13/evidence/p95.json
curl -fsS http://127.0.0.1:3001/api/dashboards/uid/social-event > lab13/evidence/dashboard-api.json
curl -fsS http://127.0.0.1:9090/api/v1/status/buildinfo > lab13/evidence/prometheus-build.json
python3 - <<'PY'
import json,math
from pathlib import Path
def read(name):return json.loads(Path('lab13/evidence/'+name).read_text())
assert float(read('up.json')['data']['result'][0]['value'][1])==1
assert float(read('requests.json')['data']['result'][0]['value'][1])>=150
latency=float(read('p95.json')['data']['result'][0]['value'][1]);assert math.isfinite(latency) and latency>=0
assert len(read('dashboard-api.json')['dashboard']['panels'])>=3
PY
node tools/capture.cjs 'http://127.0.0.1:3001/d/social-event/social-event-monitoring?orgId=1&from=now-5m&to=now&refresh=5s&kiosk' lab13/evidence/dashboard.png
"${compose[@]}" stop app
for attempt in $(seq 1 45); do
  curl -fsS http://127.0.0.1:9090/api/v1/alerts > lab13/evidence/alerts-firing.json
  if python3 - <<'PY'
import json,sys
from pathlib import Path
items=json.loads(Path('lab13/evidence/alerts-firing.json').read_text()).get('data',{}).get('alerts',[])
sys.exit(0 if any(a['labels'].get('alertname')=='AppDown' and a['state']=='firing' for a in items) else 1)
PY
  then break; fi
  sleep 2
done
python3 - <<'PY'
from pathlib import Path
import json
items=json.loads(Path('lab13/evidence/alerts-firing.json').read_text())['data']['alerts']
assert any(a['labels'].get('alertname')=='AppDown' and a['state']=='firing' for a in items)
PY
node tools/evidence-html.cjs lab13/evidence/alerts-firing.json lab13/evidence/alert-report.html 'Lab 13 — actual Prometheus AppDown alert'
node tools/capture.cjs "file://$PWD/lab13/evidence/alert-report.html" lab13/evidence/alert-firing.png
"${compose[@]}" start app
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3000/health > lab13/evidence/recovered-health.json
for attempt in $(seq 1 30); do
  curl -fsS http://127.0.0.1:9090/api/v1/alerts > lab13/evidence/alerts-recovered.json
  query 'up{job="social-event"}' > lab13/evidence/up-recovered.json
  if python3 - <<'PY'
import json,sys
from pathlib import Path
items=json.loads(Path('lab13/evidence/alerts-recovered.json').read_text()).get('data',{}).get('alerts',[])
up=json.loads(Path('lab13/evidence/up-recovered.json').read_text()).get('data',{}).get('result',[])
sys.exit(0 if up and up[0]['value'][1]=='1' and not any(a['labels'].get('alertname')=='AppDown' and a['state']=='firing' for a in items) else 1)
PY
  then break; fi
  sleep 2
done
python3 - <<'PY'
from pathlib import Path
import json,os
def read(name):return json.loads(Path('lab13/evidence/'+name).read_text())
assert read('up-recovered.json')['data']['result'][0]['value'][1]=='1'
assert not any(a['labels'].get('alertname')=='AppDown' and a['state']=='firing' for a in read('alerts-recovered.json')['data']['alerts'])
facts={'run_id':os.environ.get('GITHUB_RUN_ID'),'sha':os.environ.get('GITHUB_SHA'),'request_count':float(read('requests.json')['data']['result'][0]['value'][1]),'p95_seconds':float(read('p95.json')['data']['result'][0]['value'][1]),'panels':len(read('dashboard-api.json')['dashboard']['panels']),'alert_fired':True,'alert_recovered':True}
Path('lab13/evidence/verification.json').write_text(json.dumps(facts,indent=2)+'\n')
PY
node tools/capture.cjs 'http://127.0.0.1:3001/d/social-event/social-event-monitoring?orgId=1&from=now-5m&to=now&refresh=5s&kiosk' lab13/evidence/dashboard-recovered.png
