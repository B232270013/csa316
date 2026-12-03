"""Export real GitHub Projects snapshots as readable HTML/PDF evidence."""
import html
import json
import os
import re
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

os.environ.setdefault('MPLCONFIGDIR', '/tmp/csa316-matplotlib')
from matplotlib import font_manager
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether

ROOT = Path(__file__).parent


def export(name, expected):
    snapshot = json.loads((ROOT / 'evidence' / (name + '-project.json')).read_text())
    items = snapshot['items']
    assert snapshot['totalCount'] == len(items) == expected
    assert len({i['id'] for i in items}) == expected
    cards = []
    for item in items:
        content = item.get('content', {})
        title = item.get('title') or content['title']
        body = content.get('body', '')
        assert body and item.get('status')
        cards.append({'title':title, 'body':body, 'status':item['status'], 'item_id':item['id']})
    if name == 'library':
        roles = Counter(re.search(r'^Persona:\s*(.+)$', c['body'], re.M).group(1) for c in cards)
        assert roles == {'Уншигч':4, 'Номын санч':4}
        assert all(c['status'] == 'Product Backlog' for c in cards)
    title = 'Онлайн номын сан — 8 User Story' if name == 'library' else 'Social Event — 17 Backlog Item'
    generated = datetime.now(timezone.utc).isoformat()
    escape = html.escape
    sections = ''.join(f'<article><h2>{escape(c["title"])}</h2><span>{escape(c["status"])}</span><pre>{escape(c["body"])}</pre></article>' for c in cards)
    page = f'''<!doctype html><html lang="mn"><meta charset="utf-8"><title>{escape(title)}</title>
    <style>body{{margin:32px;background:#f5f7fb;color:#183153;font:15px/1.5 system-ui}}header{{margin-bottom:24px}}h1{{font-size:28px}}.cards{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}}article{{background:white;padding:22px;border:1px solid #d6e1ec;border-radius:12px}}h2{{font-size:19px;margin:0 0 12px}}span{{background:#e5edf5;padding:5px 10px;border-radius:6px}}pre{{font:14px/1.6 system-ui;white-space:pre-wrap;overflow-wrap:anywhere}}small{{color:#52657b}}</style>
    <header><h1>{escape(title)}</h1><p>GitHub Projects API export — actual planning cards, not implemented features.</p><p>Source: <a href="{escape(snapshot['source_url'])}">{escape(snapshot['source_url'])}</a></p><small>Export generated UTC: {generated}. This is a report view, not a native GitHub/Trello UI screenshot.</small></header><main class="cards">{sections}</main></html>'''
    (ROOT / 'evidence' / (name + '-backlog.html')).write_text(page)
    style = ParagraphStyle('body', fontName='BacklogSans', fontSize=9, leading=13, spaceAfter=7)
    heading = ParagraphStyle('heading', parent=style, fontSize=15, leading=20, spaceAfter=10)
    card_heading = ParagraphStyle('cardheading', parent=style, fontSize=11, leading=15, spaceAfter=7)
    story = [Paragraph(title, heading),
             Paragraph('Бодит GitHub Projects snapshot. Бүх карт төлөвлөлтийн backlog; функц хэрэгжсэн гэсэн үг биш.', style),
             Paragraph(escape(snapshot['source_url']), style),
             Paragraph('UTC export: '+generated, style), Spacer(1, 8)]
    if name == 'library':
        story.append(Paragraph('2 persona, тус бүр 4 story; story бүр Given/When/Then, priority, INVEST холбоостой.', style))
    for card in cards:
        text = escape(card['body']).replace('\n', '<br/>')
        story.append(KeepTogether([Paragraph(escape(card['title'])+' — '+escape(card['status']), card_heading),
                                   Paragraph(text, style), Spacer(1, 12)]))
    SimpleDocTemplate(str(ROOT / (name + '-backlog.pdf')), title=title,
                      author='Ushuu70074 — AI-assisted backlog documentation').build(story)
    return {'name':name, 'cards':len(cards), 'source_url':snapshot['source_url'], 'export_generated_at':generated}


if __name__ == '__main__':
    pdfmetrics.registerFont(TTFont('BacklogSans', font_manager.findfont('DejaVu Sans')))
    results = [export('library', 8), export('social', 17)]
    (ROOT / 'evidence/export-summary.json').write_text(json.dumps(results, ensure_ascii=False, indent=2)+'\n')
    print(json.dumps(results, ensure_ascii=False))
