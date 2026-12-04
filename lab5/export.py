"""Render editable PlantUML sources and assemble the Lab 5 PDF deliverables."""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageFont
from reportlab.lib.pagesizes import A3, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit

ROOT = Path(__file__).parent

SOCIAL = [
    ('usecase', 'Use Case — Social Event, FR-01–15',
     'Зочин нийтэд нээлттэй мэдээлэл харна. Хэрэглэгч өөрийн гишүүнчлэл ба оролцоог удирдана. Зохион байгуулагч зөвхөн өөрийн бүлэг, арга хэмжээнд удирдах эрхтэй.'),
    ('class', 'Class — бүлэг, гишүүнчлэл, оролцоо',
     'Гишүүнчлэл, элсэх хүсэлт, оролцооны бүртгэлийг тусдаа entity болгосон. Давхар идэвхтэй бичлэгийг constraint, transaction-аар хамгаална. Зөвшөөрөх шийдвэр ба membership үүсгэлт атомик байна.'),
    ('sequence', 'Sequence — бүлэгт нэгдэх, FR-06',
     'Нээлттэй бүлэгт membership шууд үүснэ; зөвшөөрөлтэй бүлэгт pending хүсэлт үүснэ. Давхардлыг шалгаж, нэвтрэлт болон бүлгийн төлөвийг сервер талд баталгаажуулна.'),
    ('architecture', 'Architecture — Layered modular monolith',
     'Жижиг багт нэг серверийн байршуулалт, өөрчлөлтийн уялдааг удирдахад хялбар тул layered modular monolith сонгов. UI, бизнесийн логик, өгөгдлийн хандалтыг тусгаарласнаар service-ийн дүрмийг дангаар нь тестлэх боломжтой. PostgreSQL-ийн transaction, uniqueness болон мөрийн түгжээ нь гишүүнчлэл, багтаамжийн дүрмийг хамгаална. Хэрэглэгч, бүлэг, арга хэмжээний модулийг тусгаарласнаар шинэ боломжийг үе шаттай нэмэх боломжтой.'),
    ('event-registration', 'Sequence — арга хэмжээнд бүртгүүлэх, FR-10',
     'Сүүлийн нэг байранд зэрэг ирсэн хүсэлтүүд event мөрийн түгжээгээр дараалална. Бүртгэх, цуцлах, багтаамж өөрчлөх бүх зам ижил түгжээг ашиглах ёстой; хэрэгжүүлэлтийн тестээр батална.'),
]
LIBRARY = [
    ('usecase', 'Use Case — онлайн номын сан',
     '2 actor, 8 use case: уншигч 4, номын санч 4. Лаб 2-ын LIB-01–08 story-уудтай холбогдоно.'),
    ('class', 'Class — 5 үндсэн класс',
     'User, Book, Copy, Reservation, Loan. Номын нэр болон бодит хувийг ялгаж, нэг хувийн идэвхтэй захиалга/зээлэлтийг давхардуулахгүй.'),
    ('sequence', 'Sequence — ном захиалах, LIB-05',
     'Нэвтрэлт ба эрх шалгасны дараа сул хувь түгжиж, reservation болон copy төлөвийг нэг transaction-д өөрчилнө. Сул хувьгүй эсвэл давхар захиалгатай үед өгөгдөл өөрчлөхгүй.'),
    ('architecture', 'Architecture — Presentation / Business / Data',
     'Номын сангийн жижиг системд нэг сервертэй layered архитектур нь хөгжүүлэлт, байршуулалтыг хялбар болгоно. Catalog болон Circulation service-ийг тусгаарласнаар хайлт ба зээлэлтийн дүрэм холилдохгүй. Repository давхарга SQL, transaction, өгөгдлийн constraint-ийг төвлөрүүлнэ. Бодит хувь, захиалга, зээлэлтийн холбоо хамааралтай өгөгдлийг PostgreSQL найдвартай хадгалж, тестлэх боломж бүрдүүлнэ.'),
]


def diagram_page(document, path, title, description, page_number, source_note):
    width, height = landscape(A3)
    margin = 44
    document.setFont('LabSans', 18)
    document.drawString(margin, height - margin, title)
    document.setFont('LabSans', 9)
    document.drawString(margin, height - margin - 20, source_note)
    lines = simpleSplit(description, 'LabSans', 11, width - 2 * margin)
    caption_height = max(70, len(lines) * 16 + 25)
    area_height = height - 2 * margin - 55 - caption_height
    with Image.open(path) as image:
        image_width, image_height = image.size
    scale = min((width - 2 * margin) / image_width, area_height / image_height)
    rendered_width, rendered_height = image_width * scale, image_height * scale
    document.drawImage(str(path), (width - rendered_width) / 2,
                       margin + caption_height + (area_height - rendered_height) / 2,
                       rendered_width, rendered_height, preserveAspectRatio=True)
    text = document.beginText(margin, margin + caption_height - 10)
    text.setFont('LabSans', 11)
    text.setLeading(16)
    for line in lines:
        text.textLine(line)
    document.drawText(text)
    document.setFont('LabSans', 9)
    document.drawRightString(width - margin, 24, str(page_number))
    document.showPage()


def report(folder, diagrams, target, source_note):
    document = canvas.Canvas(str(target), pagesize=landscape(A3))
    document.setTitle(target.stem)
    document.setAuthor('Б.Мөнгөншагай — B232270013')
    for number, (name, title, description) in enumerate(diagrams, 1):
        diagram_page(document, folder / (name + '.png'), title, description, number, source_note)
    document.save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--jar', type=Path, required=True, help='PlantUML 1.2026.10 JAR')
    parser.add_argument('--font', type=Path, help='Override the automatically located DejaVu Sans font')
    args = parser.parse_args()
    sources = sorted(ROOT.glob('*.puml')) + sorted((ROOT / 'library').glob('*.puml'))
    subprocess.run(['java', '-Djava.awt.headless=true', '-jar', str(args.jar.resolve()),
                    '-failfast2', '-tpng', *map(str, sources)], check=True)
    font = str(args.font) if args.font else ImageFont.truetype('DejaVuSans.ttf', 12).path
    pdfmetrics.registerFont(TTFont('LabSans', font))
    report(ROOT, SOCIAL, ROOT / 'social-event-architecture.pdf', 'Lab 5 | Lab1.docx-оос уялдуулсан шинэ UML загвар, хэрэгжүүлэлтийн төлөвлөгөө')
    report(ROOT / 'library', LIBRARY, ROOT / 'library-architecture.pdf', 'Lab 5 бие даалт | Онлайн номын сан | LIB-01–08')
    manifest = json.loads((ROOT / 'source/manifest.json').read_text())
    originals = []
    for name, entry in manifest.items():
        path = ROOT / 'source' / (name + '.png')
        assert hashlib.sha256(path.read_bytes()).hexdigest() == entry['sha256'], name
        originals.append((name, 'Эх диаграм — ' + name, 'Lab1.docx: ' + entry['source'] + '. Эх зургийг өөрчлөөгүй.'))
    report(ROOT / 'source', originals, ROOT / 'original-analysis.pdf', 'Lab1.docx-ийн эх зураг | Шинэ UML хувилбараас тусдаа эх материал')
    print('Rendered 9 diagrams; PDFs: Social Event 5 pages, library 4 pages, original appendix 16 pages.')


if __name__ == '__main__':
    main()
