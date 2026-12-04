"""Validate the Lab 4 simulation and export Excel, CFD and a short PDF report."""
import argparse
import csv
import json
import os
from pathlib import Path
from statistics import mean

os.environ.setdefault("MPLCONFIGDIR", "/tmp/csa316-matplotlib")


def calculate(source):
    with source.open() as stream:
        rows = list(csv.DictReader(stream))
    if not rows or len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Input must contain unique, nonempty cards')
    for row in rows:
        for key in ('created_day', 'start_day', 'review_day', 'done_day', 'cycle', 'lead'):
            row[key] = int(row[key])
        created, start, review, done = (row[k] for k in
                                      ('created_day', 'start_day', 'review_day', 'done_day'))
        if not 0 <= created <= start <= review <= done:
            raise ValueError(f"Invalid transition order: {row['id']}")
        if row['cycle'] != done - start or row['lead'] != done - created:
            raise ValueError(f"Incorrect supplied metric: {row['id']}")
    daily = []
    for day in range(max(r['done_day'] for r in rows) + 1):
        counts = [0, 0, 0, 0]
        for row in rows:
            if day < row['created_day']:
                continue
            index = (0 if day < row['start_day'] else
                     1 if day < row['review_day'] else
                     2 if day < row['done_day'] else 3)
            counts[index] += 1
        if counts[1] > 2 or counts[2] > 2:
            raise ValueError(f'WIP limit exceeded on day {day}')
        daily.append([day, *counts])
    slowest = max(r['cycle'] for r in rows)
    summary = {
        'data_type': 'simulation', 'cards': len(rows),
        'average_cycle_days': mean(r['cycle'] for r in rows),
        'average_lead_days': mean(r['lead'] for r in rows),
        'average_review_residence_days': mean(r['done_day'] - r['review_day'] for r in rows),
        'slowest_cycle_days': slowest,
        'slowest_cards': [r['id'] for r in rows if r['cycle'] == slowest],
        'max_in_progress': max(d[2] for d in daily),
        'max_review': max(d[3] for d in daily),
    }
    return rows, daily, summary


def export(rows, daily, summary, output):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib import font_manager
    from openpyxl import Workbook
    from openpyxl.chart import AreaChart, Reference
    from openpyxl.styles import Font, PatternFill
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

    output.mkdir(parents=True, exist_ok=True)
    with (output / 'cfd.csv').open('w', newline='') as stream:
        writer = csv.writer(stream, lineterminator='\n')
        writer.writerow(['day', 'todo', 'in_progress', 'review', 'done'])
        writer.writerows(daily)
    (output / 'summary.json').write_text(json.dumps(summary, indent=2) + '\n')

    workbook = Workbook()
    metrics = workbook.active
    metrics.title = 'Flow'
    metrics.append(['Simulation data — relative days; not team production history'])
    metrics.append(['ID', 'Created', 'Started', 'Review', 'Done', 'Cycle', 'Lead', 'Review residence'])
    for i, row in enumerate(rows, 3):
        metrics.append([row['id'], row['created_day'], row['start_day'], row['review_day'],
                        row['done_day'], f'=E{i}-C{i}', f'=E{i}-B{i}', f'=E{i}-D{i}'])
    end = len(rows) + 2
    metrics.append(['AVERAGE', None, None, None, None,
                    f'=AVERAGE(F3:F{end})', f'=AVERAGE(G3:G{end})', f'=AVERAGE(H3:H{end})'])
    metrics.freeze_panes = 'B3'
    metrics.auto_filter.ref = f'A2:H{end}'
    sheet = workbook.create_sheet('CFD')
    sheet.append(['Day', 'To Do', 'In Progress', 'Review', 'Done'])
    for day in daily:
        sheet.append(day)
    chart = AreaChart()
    chart.title = 'Cumulative Flow — simulation'
    chart.grouping = 'stacked'
    chart.y_axis.title = 'Cards'
    chart.x_axis.title = 'Relative day (end-of-day snapshot)'
    # Done is the bottom band so its growth is easy to read.
    for column in (5, 4, 3, 2):
        chart.add_data(Reference(sheet, min_col=column, min_row=1, max_row=len(daily)+1), titles_from_data=True)
    chart.set_categories(Reference(sheet, min_col=1, min_row=2, max_row=len(daily)+1))
    chart.height, chart.width = 12, 22
    sheet.add_chart(chart, 'G2')
    overview = workbook.create_sheet('Summary')
    overview.append(['Metric', 'Measured in simulation'])
    for key, value in summary.items():
        overview.append([key, ', '.join(value) if isinstance(value, list) else value])
    overview.append(['WIP limits', 'In Progress 2; Review 2'])
    for tab in workbook:
        header = 2 if tab == metrics else 1
        for cell in tab[header]:
            cell.fill = PatternFill('solid', fgColor='183153')
            cell.font = Font(color='FFFFFF', bold=True)
        for column in tab.columns:
            tab.column_dimensions[column[0].column_letter].width = min(58, max(15, max(len(str(c.value or '')) for c in column)+2))
    workbook.save(output / 'kanban-analysis.xlsx')

    fig, axis = plt.subplots(figsize=(10, 5.4), layout='constrained')
    plot_daily = [*daily, [daily[-1][0] + 1, *daily[-1][1:]]]
    axis.stackplot([d[0] for d in plot_daily], *[[d[index] for d in plot_daily] for index in (4, 3, 2, 1)],
                   labels=['Done', 'Review', 'In Progress', 'To Do'],
                   colors=['#5abf90', '#f3b64c', '#4c8fd4', '#d5deea'], step='post')
    axis.set(title='Social Event — cumulative flow (SIMULATION)', xlabel='Relative day', ylabel='Cards')
    axis.set_xticks([d[0] for d in daily])
    axis.set_xlim(0, plot_daily[-1][0])
    axis.set_ylim(0, len(rows))
    axis.legend(loc='upper center', bbox_to_anchor=(.5, -.13), ncols=4)
    fig.savefig(output / 'cfd.png', dpi=160)
    fig.savefig(output / 'cfd.svg')
    svg = output / 'cfd.svg'
    svg.write_text('\n'.join(line.rstrip() for line in svg.read_text().splitlines()) + '\n')
    plt.close(fig)

    pdfmetrics.registerFont(TTFont('LabSans', font_manager.findfont('DejaVu Sans')))
    style = ParagraphStyle('body', fontName='LabSans', fontSize=9, leading=14)
    heading = ParagraphStyle('heading', parent=style, fontSize=15, leading=20, spaceAfter=12)
    body = [Paragraph('Лаборатори 4 — Cycle/Lead Time шинжилгээ', heading),
            Paragraph('Б.Мөнгөншагай, B232270013. Өгөгдөл: 8 картын жишиг симуляци; бодит багийн ажлын түүх биш.', style), Spacer(1, 10)]
    table = [['Карт', 'Эхэлсэн', 'Review', 'Done', 'Cycle', 'Lead']]
    table += [[r['id'], r['start_day'], r['review_day'], r['done_day'], r['cycle'], r['lead']] for r in rows]
    table = Table(table, colWidths=[75, 65, 65, 65, 65, 65])
    table.setStyle(TableStyle([('FONTNAME', (0, 0), (-1, -1), 'LabSans'), ('FONTSIZE', (0, 0), (-1, -1), 9),
                               ('BACKGROUND', (0, 0), (-1, 0), '#d5deea'), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
    body.extend([table, Spacer(1, 12)])
    paragraphs = [
        f"Cycle = Done − Started, Lead = Done − Created. Дундаж Cycle Time {summary['average_cycle_days']} өдөр, Lead Time {summary['average_lead_days']} өдөр.",
        'Хамгийн урт cycle нь 3 өдөр: US-04, US-05, US-08, US-09. US-05, US-08 нь Review төлөвт тус бүр 2 өдөр байсан тул review-ийн хүчин чадал, шалгалтын хэмжээг түрүүлж шинжилнэ. Энэ нь хүлээлт болон идэвхтэй review-г ялгасан бодит хэмжилт биш.',
        'In Progress болон Review тус бүр WIP 2 хязгаараа зөрчөөгүй. Хязгааргүй WIP илүү хурдан байхыг энэ нэг симуляциас тогтоохгүй. Илүү олон ажлыг зэрэг эхлүүлэх нь review хүлээлт, context switching-ийг нэмэгдүүлэх боломжтой; ижил өгөгдөлтэй харьцуулсан туршилтаар шалгана.'
    ]
    body.extend(Paragraph(text, style) for text in paragraphs)
    SimpleDocTemplate(str(output / 'analysis.pdf')).build(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, default=Path(__file__).with_name('flow.csv'))
    parser.add_argument('--output-dir', type=Path, default=Path(__file__).parent)
    arguments = parser.parse_args()
    rows, daily, summary = calculate(arguments.input)
    export(rows, daily, summary, arguments.output_dir)
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
