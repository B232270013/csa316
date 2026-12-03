"""Calculate the four Lab 14 metrics from explicitly simulated UTC timestamps."""
import csv
import json
import math
import os
from datetime import datetime, timezone
from pathlib import Path
from statistics import mean, median

os.environ.setdefault('MPLCONFIGDIR', '/tmp/csa316-matplotlib')
ROOT = Path(__file__).parent


def timestamp(value):
    result = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if result.tzinfo is None:
        raise ValueError('All timestamps require an explicit timezone')
    return result.astimezone(timezone.utc)


def calculate():
    context = json.loads((ROOT / 'context.json').read_text())
    start, end = (timestamp(context[k]) for k in ('window_start', 'window_end_exclusive'))
    days = (end - start).total_seconds() / 86400
    if days <= 0:
        raise ValueError('Observation window must be positive')
    with (ROOT / 'deployments.csv').open() as stream:
        rows = list(csv.DictReader(stream))
    if not rows or len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Deployment IDs must be nonempty and unique')
    for row in rows:
        row['commit'] = timestamp(row['commit_at'])
        row['deploy'] = timestamp(row['deployed_at'])
        if not row['commit'] <= row['deploy'] or not start <= row['deploy'] < end:
            raise ValueError('Invalid commit/deploy ordering or observation window')
        if row['failed'] not in ('0', '1'):
            raise ValueError('failed must be 0 or 1')
        row['is_failed'] = row['failed'] == '1'
        row['lead'] = (row['deploy'] - row['commit']).total_seconds() / 3600
        if not math.isclose(row['lead'], float(row['lead_hours'])):
            raise ValueError('Legacy lead_hours disagrees with timestamps')
        row['restore'] = None
        if row['is_failed']:
            row['detected'] = timestamp(row['detected_at'])
            row['restored'] = timestamp(row['restored_at'])
            if not row['deploy'] <= row['detected'] <= row['restored']:
                raise ValueError('Invalid incident ordering')
            row['restore'] = (row['restored'] - row['detected']).total_seconds() / 3600
            if not math.isclose(row['restore'], float(row['restore_hours'])):
                raise ValueError('restore_hours disagrees with timestamps')
        elif row['detected_at'] or row['restored_at'] or row['restore_hours']:
            raise ValueError('Successful deployments must not contain an incident')
    failed = [r for r in rows if r['is_failed']]
    summary = {
        'data_type': context['data_type'], 'deployments': len(rows), 'failed_deployments': len(failed),
        'observation_days': days, 'deployments_per_week': len(rows) / (days / 7),
        'mean_lead_hours': mean(r['lead'] for r in rows),
        'median_lead_hours': median(r['lead'] for r in rows),
        'change_failure_rate_percent': 100 * len(failed) / len(rows),
        'mean_restore_hours': mean(r['restore'] for r in failed) if failed else None,
        'median_restore_hours': median(r['restore'] for r in failed) if failed else None,
    }
    return context, rows, summary


def export(context, rows, summary):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib import font_manager
    from openpyxl import Workbook
    from openpyxl.chart import BarChart, Reference
    from openpyxl.drawing.image import Image
    from openpyxl.styles import Font, PatternFill
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

    (ROOT / 'summary.json').write_text(json.dumps(summary, indent=2) + '\n')
    failed = [r for r in rows if r['is_failed']]
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.4), layout='constrained')
    axes[0].bar([r['id'] for r in rows], [r['lead'] for r in rows],
                color=['#dc645a' if r['is_failed'] else '#4c8fd4' for r in rows])
    axes[0].set(title='Commit-to-deploy lead time', xlabel='Simulated deployment ID', ylabel='Hours')
    axes[1].bar([r['id'] for r in failed], [r['restore'] for r in failed], color='#dc645a')
    axes[1].set(title='Recovery of failed deployments', xlabel='Simulated deployment ID', ylabel='Hours')
    fig.suptitle('DORA classroom SIMULATION — not production data')
    fig.savefig(ROOT / 'lead-and-restore.png', dpi=160)
    plt.close(fig)

    workbook = Workbook()
    data = workbook.active
    data.title = 'Deployments'
    data.append(['ID', 'Commit UTC', 'Deploy UTC', 'Failed', 'Detected UTC', 'Restored UTC', 'Lead hours', 'Restore hours'])
    for number, row in enumerate(rows, 2):
        plain = lambda value: value.replace(tzinfo=None)
        data.append([row['id'], plain(row['commit']), plain(row['deploy']), int(row['is_failed']),
                     plain(row['detected']) if row['is_failed'] else None,
                     plain(row['restored']) if row['is_failed'] else None,
                     f'=(C{number}-B{number})*24', f'=IF(D{number}=1,(F{number}-E{number})*24,"")'])
        for column in (2, 3, 5, 6):
            data.cell(number, column).number_format = 'yyyy-mm-dd hh:mm "UTC"'
    data.freeze_panes = 'B2'
    data.auto_filter.ref = f'A1:H{len(rows)+1}'
    settings = workbook.create_sheet('Context')
    settings.append(['Key', 'Value'])
    settings.append(['Data type', context['data_type']])
    settings.append(['Window start', timestamp(context['window_start']).replace(tzinfo=None)])
    settings.append(['Window end exclusive', timestamp(context['window_end_exclusive']).replace(tzinfo=None)])
    settings['B3'].number_format = settings['B4'].number_format = 'yyyy-mm-dd hh:mm "UTC"'
    settings.append(['Benchmark', context['benchmark_url'] + ', page 13; historical 2024 profiles'])
    settings.append(['Note', context['note']])
    last = len(rows) + 1
    table = workbook.create_sheet('Summary')
    table.append(['Metric', 'Excel formula', 'Python cross-check'])
    table.append(['Deployments', f'=COUNTA(Deployments!A2:A{last})', summary['deployments']])
    table.append(['Observation days', '=Context!B4-Context!B3', summary['observation_days']])
    table.append(['Deployments / week', '=B2/(B3/7)', summary['deployments_per_week']])
    table.append(['Mean lead hours', f'=AVERAGE(Deployments!G2:G{last})', summary['mean_lead_hours']])
    table.append(['Change failure rate', f'=SUM(Deployments!D2:D{last})/B2', summary['change_failure_rate_percent']/100])
    table.append(['Mean restore hours', f'=IFERROR(AVERAGEIF(Deployments!D2:D{last},1,Deployments!H2:H{last}),"N/A")', summary['mean_restore_hours'] if summary['mean_restore_hours'] is not None else 'N/A'])
    table.append(['Median lead hours', f'=MEDIAN(Deployments!G2:G{last})', summary['median_lead_hours']])
    table['B6'].number_format = table['C6'].number_format = '0.0%'
    plot = workbook.create_sheet('Charts')
    image = Image(str(ROOT / 'lead-and-restore.png'))
    image.width, image.height = 1000, 400
    plot.add_image(image, 'A1')
    chart = BarChart()
    chart.title = 'Lead time from Excel formulas'
    chart.y_axis.title = 'Hours'
    chart.add_data(Reference(data, min_col=7, min_row=1, max_row=last), titles_from_data=True)
    chart.set_categories(Reference(data, min_col=1, min_row=2, max_row=last))
    plot.add_chart(chart, 'A25')
    for sheet in workbook:
        for cell in sheet[1]:
            cell.fill = PatternFill('solid', fgColor='183153')
            cell.font = Font(color='FFFFFF', bold=True)
        for column in sheet.columns:
            sheet.column_dimensions[column[0].column_letter].width = min(58, max(18, max(len(str(c.value or '')) for c in column) + 2))
    workbook.save(ROOT / 'dora-analysis.xlsx')

    pdfmetrics.registerFont(TTFont('DoraSans', font_manager.findfont('DejaVu Sans')))
    body = ParagraphStyle('body', fontName='DoraSans', fontSize=10, leading=15)
    heading = ParagraphStyle('heading', parent=body, fontSize=16, leading=22, spaceAfter=10)
    elements = [Paragraph('Лаборатори 14 — DORA жишиг тооцоолол', heading),
                Paragraph('Б.Мөнгөншагай — B232270013. Синтетик 10 deploy, 14 хоног; бодит production өгөгдөл биш.', body), Spacer(1, 12)]
    results = [['Үзүүлэлт', 'Тооцоолол'],
               ['Deployment Frequency', f"{summary['deployments_per_week']:g} / долоо хоног"],
               ['Mean Lead Time', f"{summary['mean_lead_hours']:g} цаг"],
               ['Change Failure Rate', f"{summary['change_failure_rate_percent']:g}%"],
               ['Mean Restore Time', f"{summary['mean_restore_hours']:g} цаг" if failed else 'N/A']]
    result_table = Table(results, colWidths=[230, 230])
    result_table.setStyle(TableStyle([('FONTNAME',(0,0),(-1,-1),'DoraSans'),('FONTSIZE',(0,0),(-1,-1),10),('BACKGROUND',(0,0),(-1,0),'#d5deea'),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
    elements.extend([result_table, Spacer(1, 12)])
    for text in [
        'DF = deploy count / (observation days / 7). Lead = deployed_at − commit_at. CFR = failed / total × 100. Restore = restored_at − detected_at, зөвхөн failed мөрүүдийн дундаж.',
        'Энэ зааврын дагуу арифметик дундаж хэрэглэв; lead-ийн median-ийг нэмэлтээр Excel/JSON-д харуулав. Хоёр incident-ийн жижиг жишгээс бодит багийн түвшин, SLA тогтоохгүй.',
        '2024 DORA тайлангийн 13-р хуудасны түүхэн cluster профайлтай харьцуулалтыг README-д тайлбарласан. CI унасан run нь production incident биш. Retrospective нь багийн баталгаажуулалт хүлээсэн ноорог.'
    ]:
        elements.extend([Paragraph(text, body), Spacer(1, 8)])
    SimpleDocTemplate(str(ROOT / 'dora-report.pdf')).build(elements)


if __name__ == '__main__':
    context, rows, summary = calculate()
    export(context, rows, summary)
    print(json.dumps(summary, indent=2))
