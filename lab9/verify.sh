#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p lab9/evidence
LAB9_PROFILE="csa316-lab9-${GITHUB_RUN_ID:-$$}"
LAB9_FORWARD_PID=''
m() { minikube --profile="$LAB9_PROFILE" "$@"; }
k() { m kubectl -- "$@"; }
cleanup() {
  k get events --sort-by=.lastTimestamp > lab9/evidence/events.txt 2>&1 || true
  if [[ -n "$LAB9_FORWARD_PID" ]]; then kill "$LAB9_FORWARD_PID" 2>/dev/null || true; fi
  m delete >/dev/null 2>&1 || true
}
trap cleanup EXIT
docker build -t social-event:1.0 . 2>&1 | tee lab9/evidence/build.txt
m start --driver=docker --cpus=2 --memory=3072 --wait=all --wait-timeout=180s
k get nodes -o json > lab9/evidence/nodes.json
m image load social-event:1.0
k apply -f lab9/deployment.yaml -f lab9/service.yaml
k rollout status deployment/social-event --timeout=180s
k get pods -l app=social-event -o json > lab9/evidence/pods-before.json
k get pods -l app=social-event -o wide > lab9/evidence/pods-before.txt
python3 - <<'PY'
import json
from pathlib import Path
pods=json.loads(Path('lab9/evidence/pods-before.json').read_text())['items']
assert len(pods)==3 and all(any(c['type']=='Ready' and c['status']=='True' for c in p['status']['conditions']) for p in pods)
Path('lab9/evidence/deleted-pod.json').write_text(json.dumps({'name':pods[0]['metadata']['name'],'uid':pods[0]['metadata']['uid']},indent=2)+'\n')
PY
LAB9_POD="$(python3 -c "import json; print(json.load(open('lab9/evidence/deleted-pod.json'))['name'])")"
k delete pod "$LAB9_POD" --wait=true --timeout=90s | tee lab9/evidence/delete-output.txt
for attempt in $(seq 1 60); do
  k get pods -l app=social-event -o json > lab9/evidence/pods-after.json
  if python3 - <<'PY'
import json,sys
from pathlib import Path
pods=json.loads(Path('lab9/evidence/pods-after.json').read_text())['items']
deleted=json.loads(Path('lab9/evidence/deleted-pod.json').read_text())['uid']
ready=len(pods)==3 and all(p['metadata']['uid']!=deleted and any(c['type']=='Ready' and c['status']=='True' for c in p.get('status',{}).get('conditions',[])) for p in pods)
sys.exit(0 if ready else 1)
PY
  then break; fi
  sleep 2
done
python3 - <<'PY'
import json,os
from pathlib import Path
before=json.loads(Path('lab9/evidence/pods-before.json').read_text())['items']
after=json.loads(Path('lab9/evidence/pods-after.json').read_text())['items']
old=json.loads(Path('lab9/evidence/deleted-pod.json').read_text())['uid']
assert len(after)==3 and all(p['metadata']['uid']!=old for p in after)
assert all(any(c['type']=='Ready' and c['status']=='True' for c in p['status']['conditions']) for p in after)
replacement=set(p['metadata']['uid'] for p in after)-set(p['metadata']['uid'] for p in before)
assert len(replacement)==1
Path('lab9/evidence/verification.json').write_text(json.dumps({'run_id':os.environ.get('GITHUB_RUN_ID'),'sha':os.environ.get('GITHUB_SHA'),'replicas_before':3,'replicas_after':3,'deleted_uid':old,'replacement_uid':next(iter(replacement)),'all_ready':True},indent=2)+'\n')
PY
k get pods -l app=social-event -o wide > lab9/evidence/pods-after.txt
k describe deployment social-event > lab9/evidence/deployment.txt
k port-forward service/social-event 8080:3000 > lab9/evidence/port-forward.txt 2>&1 &
LAB9_FORWARD_PID=$!
curl --retry 30 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:8080/health > lab9/evidence/health.json
node tools/capture.cjs http://127.0.0.1:8080 lab9/evidence/app.png
for stage in before after; do
  node tools/evidence-html.cjs "lab9/evidence/pods-${stage}.txt" "lab9/evidence/pods-${stage}.html" "Lab 9 — actual kubectl pods ${stage} deletion"
  node tools/capture.cjs "file://$PWD/lab9/evidence/pods-${stage}.html" "lab9/evidence/pods-${stage}.png"
done
