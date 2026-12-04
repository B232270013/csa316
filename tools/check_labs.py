"""Check lab deliverables and saved evidence offline without changing the originals."""
import argparse
import csv
import hashlib
import importlib.util
import json
import re
from collections import Counter
from contextlib import ExitStack
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
DELIVERABLES = {
    '1': ['personal-repo.json', 'profile.md', 'goals.md'],
    '2': ['social-backlog.pdf', 'library-backlog.pdf', 'acceptance.md', 'invest.md'],
    '3': ['sprint-goal.md', 'sprint-backlog.md', 'tasks.md', 'planning-poker.md', 'planitpoker.png'],
    '4': ['kanban-analysis.xlsx', 'analysis.pdf', 'cfd.png', 'flow.csv'],
    '5': ['social-event-architecture.pdf', 'library-architecture.pdf', 'original-analysis.pdf'],
    '6': ['evidence/reviews.json', 'evidence/merge-conflict.txt', 'greeting.txt'],
    '7': ['evidence/ci-success.png', 'evidence/ci-failure.png', 'evidence/runs.json'],
    '8a': ['README.md'],
    '8': ['verify.sh', 'evidence/verification.json', 'evidence/app-postgres.png'],
    '9': ['deployment.yaml', 'service.yaml', 'evidence/pods-before.png', 'evidence/pods-after.png'],
    '10': ['evidence/ci-tests.txt', 'evidence/ci-success.png'],
    '11': ['evidence/lint-before.json', 'evidence/lint-after.json', 'evidence/ci-audit.json'],
    '12': ['review-probe.cjs', 'evidence/probe-before.json', 'evidence/probe-after.json'],
    '13': ['dashboard.json', 'evidence/dashboard.png', 'evidence/alerts-firing.json', 'evidence/alerts-recovered.json'],
    '14': ['dora-analysis.xlsx', 'dora-report.pdf', 'retrospective.md', 'deployments.csv'],
    '16': ['presentation.md', 'demo-plan.md', 'questions.md', 'peer-evaluation.md'],
}


def read_json(relative):
    return json.loads((ROOT / relative).read_text())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check():
    checks = []
    for lab, files in DELIVERABLES.items():
        for name in ['README.md', *files]:
            path = ROOT / ('lab' + lab) / name
            require(path.is_file() and path.stat().st_size > 0, f'Missing/empty: {path}')
        checks.append(f'lab{lab}: deliverables present')

    # Historical README copies keep their original relative links verbatim.
    originals = {'lab2/previous-readme.md'}
    count = 0
    for path in ROOT.rglob('*'):
        relative = path.relative_to(ROOT)
        if any(part.startswith('.') or part == 'node_modules' for part in relative.parts):
            continue
        if not path.is_file():
            continue
        if path.suffix == '.json':
            if relative.parts[:2] == ('lab8', 'evidence') and path.name == 'compose-ps.json':
                # Docker Compose emits one JSON object per service.
                for line in path.read_text().splitlines():
                    if line.strip():
                        json.loads(line)
            else:
                json.loads(path.read_text())
        elif path.suffix == '.png':
            require(path.read_bytes()[:8] == b'\x89PNG\r\n\x1a\n', f'Invalid PNG: {relative}')
        elif path.suffix == '.pdf':
            require(path.read_bytes().startswith(b'%PDF-'), f'Invalid PDF: {relative}')
        elif path.suffix in ('.xlsx', '.docx'):
            with ZipFile(path) as archive:
                require(archive.testzip() is None, f'Corrupt archive: {relative}')
        elif path.suffix == '.md' and str(relative) not in originals and relative.parts[0] != 'previous-work':
            for target in re.findall(r'\]\(([^)]+)\)', path.read_text()):
                if '://' in target or target.startswith(('#', 'mailto:')):
                    continue
                local = target.split('#')[0]
                require(not local or (path.parent / local).exists(), f'Broken link: {relative}: {target}')
        count += 1
    checks.append(f'{count} files: JSON, archive integrity, file signatures and maintained Markdown links checked')

    for lab, module_name in [('lab4', 'cfd'), ('lab14', 'dora')]:
        spec = importlib.util.spec_from_file_location(module_name, ROOT / lab / (module_name + '.py'))
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        values = module.calculate(ROOT / lab / 'flow.csv') if lab == 'lab4' else module.calculate()
        require(values[-1] == read_json(f'{lab}/summary.json'), f'{lab}: stale summary')
        if lab == 'lab4':
            with (ROOT / lab / 'cfd.csv').open() as stream:
                daily = [[int(value) for value in row] for row in list(csv.reader(stream))[1:]]
            require(daily == values[1], 'lab4: stale CFD data')
        checks.append(f'{lab}: all saved metrics match recalculation')

    manifest = read_json('lab5/source/manifest.json')
    source = ROOT / 'Lab1.docx'
    with ExitStack() as stack:
        archive = stack.enter_context(ZipFile(source)) if source.exists() else None
        for name, item in manifest.items():
            content = (ROOT / 'lab5/source' / (name + '.png')).read_bytes()
            require(hashlib.sha256(content).hexdigest() == item['sha256'], f'Changed source image: {name}')
            if archive:
                require(content == archive.read(item['source']), f'DOCX source mismatch: {name}')
    checks.append(f'lab5: {len(manifest)} original diagram hashes verified')

    imported = read_json('previous-work/manifest.json')
    for name, digest in imported['files'].items():
        content = (ROOT / 'previous-work/F.CSA316' / name).read_bytes()
        blob = b'blob ' + str(len(content)).encode() + b'\0' + content
        require(hashlib.sha1(blob).hexdigest() == digest, f'Changed historical source: {name}')
    checks.append('previous-work: imported Git blob hashes verified')

    for folder, expected in [('lab3', 20), ('lab3/proposed-group-sprint', 17)]:
        with (ROOT / folder / 'data/sprint-backlog.csv').open() as stream:
            rows = list(csv.DictReader(stream))
        stories = [row for row in rows if row['StoryID'] != 'TOTAL']
        points = 'StoryPoint' if folder == 'lab3' else 'ProposedSP'
        require(sum(int(row[points]) for row in stories) == expected, f'{folder}: incorrect story points')
        require(expected <= int(stories[0]['CapacitySP']), f'{folder}: capacity exceeded')
        with (ROOT / folder / 'data/tasks.csv').open() as stream:
            tasks = list(csv.DictReader(stream))
        counts = Counter(task['StoryID'] for task in tasks)
        require(set(counts) == {row['StoryID'] for row in stories}, f'{folder}: task/story mismatch')
        require(all(2 <= n <= 4 for n in counts.values()), f'{folder}: expected 2–4 tasks per story')
        require(all(task['ProposedOwner'] for task in tasks), f'{folder}: missing task owner')
        checks.append(f'{folder}: points, capacity, tasks and owners checked')

    for name, expected in [('social', 17), ('library', 8)]:
        snapshot = read_json(f'lab2/evidence/{name}-project.json')
        require(snapshot['totalCount'] == len(snapshot['items']) == expected, f'lab2: {name} card count')
        require(len({item['id'] for item in snapshot['items']}) == expected, f'lab2: duplicate {name} cards')
    reviews = read_json('lab6/evidence/reviews.json')
    require(all(len(reviews[pr]) >= 2 for pr in ('18', '19')), 'lab6: missing reviews')
    require(all(read_json('lab8/evidence/verification.json')[key] is True for key in ('dependency_layer_cached', 'postgres_persistence')), 'lab8: failed verification')
    before = read_json('lab9/evidence/pods-before.json')['items']
    after = read_json('lab9/evidence/pods-after.json')['items']
    deleted = read_json('lab9/evidence/deleted-pod.json')['uid']
    require(len(before) == len(after) == 3, 'lab9: expected three pods')
    require(deleted in {p['metadata']['uid'] for p in before} - {p['metadata']['uid'] for p in after}, 'lab9: deleted pod still present')
    require(len({p['metadata']['uid'] for p in after} - {p['metadata']['uid'] for p in before}) == 1, 'lab9: replacement mismatch')
    require(all(any(c['type'] == 'Ready' and c['status'] == 'True' for c in p['status']['conditions']) for p in before + after), 'lab9: unready pod')
    firing = read_json('lab13/evidence/alerts-firing.json')['data']['alerts']
    recovered = read_json('lab13/evidence/alerts-recovered.json')['data']['alerts']
    is_down = lambda item: item['labels'].get('alertname') == 'AppDown' and item['state'] == 'firing'
    require(any(map(is_down, firing)) and not any(map(is_down, recovered)), 'lab13: alert/recovery mismatch')
    require(len(read_json('lab13/dashboard.json')['panels']) >= 3, 'lab13: missing dashboard panels')
    checks.append('lab2/6/8/9/13: saved board, review, cache/persistence, pod replacement and alert evidence checked')
    for verification in sorted((ROOT / 'lab8/evidence/runs').glob('*/verification.json')):
        evidence = verification.parent
        facts = json.loads(verification.read_text())
        require(all(facts[key] is True for key in ('dependency_layer_cached', 'ui_layer_rebuilt', 'postgres_query_verified', 'postgres_persistence', 'volume_survives_recreate')), f'lab8: incomplete successful run: {evidence.name}')
        created = json.loads((evidence / 'created-event.json').read_text())
        for filename in ('events-after-restart.json', 'events-after-recreate.json'):
            events = json.loads((evidence / filename).read_text())
            require(any(event['id'] == created['id'] and event['title'] == created['title'] for event in events), f'lab8: event lost: {filename}')
        require(created['id'] in (evidence / 'postgres-query.txt').read_text(), 'lab8: missing SQL proof')
        image = json.loads((evidence / 'image-inspect.json').read_text())[0]
        require(image['Config']['User'] == 'node', 'lab8: image must use the node user')
        for screenshot in ('app-standalone.png', 'app-postgres.png'):
            metadata = json.loads((evidence / (screenshot + '.json')).read_text())
            require(metadata['http_status'] == 200, f'lab8: invalid screenshot response: {screenshot}')
        checks.append(f'lab8: {facts["origin"]} run {evidence.name}: SQL, restart/recreate persistence, non-root image and screenshots verified')
    return checks


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', type=Path, help='Write the offline verification result as JSON')
    args = parser.parse_args()
    try:
        checks = check()
    except (ValueError, OSError, KeyError) as error:
        parser.exit(1, f'FAIL: {error}\n')
    result = {'checked_at': datetime.now(timezone.utc).isoformat(), 'scope': 'offline files and saved evidence; no live GitHub/container verification', 'checks': checks}
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print('\n'.join('PASS: ' + item for item in checks))
