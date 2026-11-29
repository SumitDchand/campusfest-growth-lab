"""Create a separate, chart-led review PDF; preserve the submitted original.

Run from any directory with the project's ReportLab/pypdf Python runtime.
The design research stays in ignored .review/deck-research, outside the PDF.
All charts and text are vectors. No screenshots, template art or book citations.
"""
from pathlib import Path
import json
import os
import subprocess

from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.review' / 'visual-draft' / 'Attendee_Growth_Strategy.pdf'
REVIEW = ROOT / '.review' / 'visual-draft'
REVIEW.mkdir(parents=True, exist_ok=True)
OUT.parent.mkdir(exist_ok=True)

# Use exactly the application's calculation functions and unchanged source data.
result = subprocess.run([
    'node', '--experimental-strip-types', '--input-type=module', '-e',
    "import {defaultPlan,forecast,snapshot} from './lib/analytics.ts';"
    "import fs from 'node:fs';"
    "const data=JSON.parse(fs.readFileSync('data/attendee.json','utf8'));"
    "console.log(JSON.stringify({plan:defaultPlan,forecast:forecast(defaultPlan),"
    "history:snapshot(data,'2025-04-20')}));"
], cwd=ROOT, capture_output=True, text=True, check=True)
D = json.loads(result.stdout)
PLAN, F, HIST = D['plan'], D['forecast'], D['history']
assert F['base'] == 3000 and F['stretch'] == 3600 and F['downside'] == 2456
assert HIST['visitors'] == 2050 and HIST['spend'] == 274000
assert sum(b['reach'] for b in PLAN['bets']) == 30000
assert sum(b['budget'] for b in PLAN['bets']) == 260000
assert sum(b['registrations'] * PLAN['showup'] for b in PLAN['bets'][:2]) / F['base'] == .6

FONT_DIR = Path(os.environ.get('CAMPUSFEST_FONT_DIR', '/usr/share/fonts/truetype'))
# Point CAMPUSFEST_FONT_DIR at a folder containing NotoSans-Regular.ttf,
# NotoSans-Bold.ttf, DejaVuSans.ttf and DejaVuSans-Bold.ttf to regenerate.
pdfmetrics.registerFont(TTFont('Body', str(FONT_DIR / 'NotoSans-Regular.ttf')))
pdfmetrics.registerFont(TTFont('Bold', str(FONT_DIR / 'NotoSans-Bold.ttf')))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Bold', italic='Body', boldItalic='Bold')
pdfmetrics.registerFont(TTFont('Symbols', str(FONT_DIR / 'DejaVuSans.ttf')))
pdfmetrics.registerFont(TTFont('SymbolsBold', str(FONT_DIR / 'DejaVuSans-Bold.ttf')))
pdfmetrics.registerFontFamily('Symbols', normal='Symbols', bold='SymbolsBold', italic='Symbols', boldItalic='SymbolsBold')

W, H = 1600, 900
INK = '#242830'
MUTED = '#5B626C'
WINE = '#6A213A'
TEAL = '#146A65'
LIGHT_TEAL = '#E8F1EF'
LINE = '#D9D9D5'
SOFT = '#F5F2EC'
BAR_BG = '#ECEAE6'
RED = '#9B3C33'
WHITE = '#FFFFFF'
C = canvas.Canvas(str(OUT), pagesize=(W, H), pageCompression=1)
C.setTitle('CampusFest | Attendee Growth | Visual Review Draft')
C.setAuthor('Sumit Dutiyachand')
C.setSubject('RISA Challenge A: three-slide attendee growth strategy')
BOUNDS = []
PAGE = 0


def rect(x, y, w, h, color):
    C.setFillColor(HexColor(color))
    C.rect(x, H-y-h, w, h, stroke=0, fill=1)


def rule(x, y, w, color=LINE, thick=1):
    C.setStrokeColor(HexColor(color)); C.setLineWidth(thick)
    C.line(x, H-y, x+w, H-y)


def para(x, y, w, text, size=22, color=INK, bold=False, max_h=None, leading=None):
    style = ParagraphStyle('body', fontName='Bold' if bold else 'Body',
                           fontSize=size, leading=leading or size*1.22,
                           textColor=HexColor(color), spaceAfter=0)
    render_text = text
    for char in set(text):
        if not pdfmetrics.getFont('Body').face.charToGlyph.get(ord(char),0):
            assert pdfmetrics.getFont('Symbols').face.charToGlyph.get(ord(char),0), repr(char)
            render_text = render_text.replace(char, f'<font name="Symbols">{char}</font>')
    p = Paragraph(render_text, style)
    _, h = p.wrap(w, 1000)
    assert max_h is None or h <= max_h + .2, (PAGE, text, h, max_h)
    assert 0 <= x and x+w <= W and 0 <= y and y+h <= H, (PAGE, text, x,y,w,h)
    p.drawOn(C, x, H-y-h)
    BOUNDS.append(dict(page=PAGE, x=x,y=y,w=w,h=h,size=size,text=text))
    return h


def label(x, y, text, size=22, color=INK, bold=False, width=None, align='left'):
    font = 'Bold' if bold else 'Body'
    runs = []
    for char in text:
        active = font if pdfmetrics.getFont(font).face.charToGlyph.get(ord(char),0) else ('SymbolsBold' if bold else 'Symbols')
        assert pdfmetrics.getFont(active).face.charToGlyph.get(ord(char),0), repr(char)
        if runs and runs[-1][0] == active:runs[-1] = (active,runs[-1][1]+char)
        else:runs.append((active,char))
    tw = sum(pdfmetrics.stringWidth(part,face,size) for face,part in runs)
    assert width is None or tw <= width + .2, (PAGE, text, tw, width)
    left = x-tw if align == 'right' else x
    assert left >= 0 and left+tw <= W, (PAGE, text)
    C.setFillColor(HexColor(color))
    pos = left
    for face,part in runs:
        C.setFont(face,size)
        C.drawString(pos,H-y-size*.92,part)
        pos += pdfmetrics.stringWidth(part,face,size)
    BOUNDS.append(dict(page=PAGE,x=left,y=y,w=tw,h=size*1.1,size=size,text=text))


def arrow(x, y, length=47, color=MUTED):
    # A connector in the quantitative funnel or decision workflow.
    C.setStrokeColor(HexColor(color)); C.setLineWidth(1.6)
    C.line(x,H-y,x+length,H-y)
    C.line(x+length,H-y,x+length-7,H-y+5)
    C.line(x+length,H-y,x+length-7,H-y-5)


def start(n, section, title, subtitle):
    global PAGE
    PAGE = n
    C.bookmarkPage(f'slide-{n}')
    C.addOutlineEntry(section, f'slide-{n}', level=0)
    rect(0,0,W,H,WHITE)
    label(64,28,'CAMPUSFEST  /  ATTENDEE GROWTH',15,WINE,True)
    label(1536,28,f'{n:02d} / 03',15,MUTED,align='right')
    para(64,66,1472,title,48,INK,True,max_h=65)
    para(64,132,1472,subtitle,21,MUTED,max_h=29)
    rule(64,179,1472)


def footer(text):
    rule(64,852,1472)
    para(64,866,1472,text,13,MUTED,max_h=22)


# SLIDE 1: the acquisition model, visibly separated from historical evidence.
start(1,'Target and funnel','3,000 visitors planned. 3,600 at stretch.',
      'Sumit Dutiyachand  |  Bengaluru  |  Eight weeks for the next festival edition')
label(64,209,'Audience plan',25,INK,True)
label(64,250,'Exclusive audience',17,MUTED)
label(304,250,'Reach quota',17,MUTED)
label(476,244,'Registrations',17,MUTED)
label(476,265,'base / stretch',16,MUTED)
audiences = [
    ('College clubs','Trusted peers'),
    ('Friends / referrals','Group attendance'),
    ('High-intent search','Programme fit'),
    ('Interest groups','Relevant communities'),
    ('Consented drop-offs','Finish an existing RSVP'),
]
for i, (b, (name, why)) in enumerate(zip(PLAN['bets'],audiences)):
    y = 302+i*67
    label(64,y,name,22,bold=True,width=229)
    label(64,y+29,why,17,MUTED,width=229)
    label(304,y,f"{b['reach']:,}",22,width=150)
    rect(304,y+35,145,6,BAR_BG)
    rect(304,y+35,145*b['reach']/10000,6,WINE)
    label(476,y,f"{b['registrations']:,} / {b['stretchRegistrations']:,}",22,width=180)
rule(64,647,574)
label(64,667,'Why Bengaluru',23,WINE,True)
para(64,700,574,'College clubs + a metro-accessible venue make group travel testable. Validate access before launch.',20,max_h=76)

# Two directly labelled funnel scenarios. Arrows show calculations, not scale.
label(700,209,'Reach → registration → arrival',25,INK,True)
label(700,251,'REACH',16,MUTED,True)
label(999,251,'REGISTRATIONS',16,MUTED,True)
label(1310,251,'VERIFIED VISITORS',16,MUTED,True)
for y,case,regs,outcome,walkins,color in [
    (294,'BASE',F['registrations'],F['base'],100,WINE),
    (462,'STRETCH',F['stretchRegistrations'],F['stretch'],140,TEAL),
]:
    label(700,y,case,16,color,True)
    label(700,y+30,'30,000',55,INK,True,width=220)
    arrow(922,y+62,50)
    label(999,y+30,f'{regs:,}',55,INK,True,width=220)
    arrow(1224,y+62,50)
    label(1310,y+24,f'{outcome:,}',64,color,True,width=226)
    label(700,y+101,f'{regs/30000:.1%} register',21,MUTED)
    label(999,y+101,f'80% show-up + {walkins} walk-ins',21,color,width=537)
rule(700,647,836)
label(700,667,'Show-up is the critical assumption',23,WINE,True)
para(700,700,836,'History: 2,050 visitors; 68.75% registered show-up.<br/>At 65% show-up, this plan delivers only <b>2,456</b> visitors.',21,max_h=76)

rule(64,790,1472)
label(64,808,'₹3,00,000 budget',25,WINE,True)
label(492,808,'₹100 base / ₹83.33 stretch per visitor',23,INK,True)
label(1090,808,'4,000 visitor capacity*',23,INK,True)
footer('Plan assumptions: reach, rates, budget and capacity. One acquisition credit per person; recovery excluded elsewhere. *Two-day total; validate daily occupancy. History: supplied workbook, 20 Apr 2025.')
C.showPage()


# SLIDE 2: a horizontal contribution chart with the decision metadata beside it.
start(2,'Ranked investments','Peers account for 60% of planned arrivals',
      'Double down on captains and referrals. ₹2,60,000 allocated + ₹40,000 reserve = ₹3,00,000.')
label(64,216,'RANK / INITIATIVE',17,MUTED,True)
label(514,216,'MODELLED VISITORS',17,MUTED,True)
label(980,216,'BUDGET',17,MUTED,True)
label(1160,216,'OWNER / RESOURCES',17,MUTED,True)
label(1480,216,'ICE',17,MUTED,True)

names = ['College captains','Bring your plus-one','Find your programme','Communities with a plan','Finish the RSVP']
mechanics = ['Peer Q&A + coordinated arrival','Friend invites; reward verified arrivals','Programme pages answer intent','Relevant group Q&A + arrival plan','Consented reminders remove friction']
owners = ['Meera · 8 captains','Dev · 6 captains','Arjun · 2 captains','Nisha · 4 captains','Meera + operations']
weeks = ['Weeks 1-6','Weeks 2-7','Weeks 1-7','Weeks 2-7','Weeks 4-8']
pilots = [10000,8000,5000,5000,2000]

# Honest common scale; the first two series share the emphasis color.
plotx, plotw = 514, 350
for tick in [0,500,1000]:
    x = plotx+plotw*tick/1000
    label(x,250,f'{tick:,}',15,MUTED,align='right' if tick else 'left')
    C.setStrokeColor(HexColor('#EAE8E4')); C.setLineWidth(.6)
    C.line(x,H-277,x,H-710)

for i,b in enumerate(PLAN['bets']):
    y = 287+i*87
    color = WINE if i<2 else TEAL
    label(64,y+2,str(i+1).zfill(2),23,color,True)
    label(112,y,names[i],25,bold=True,width=390)
    label(112,y+34,mechanics[i],18,MUTED,width=390)
    value = round(b['registrations']*PLAN['showup'])
    rect(plotx,y+6,plotw*value/1000,26,color)
    label(plotx+plotw*value/1000+13,y+2,f'{value:,}',25,color,True,width=100)
    label(980,y,f"₹{b['budget']//1000}k",26,bold=True,width=150)
    label(980,y+35,f'Pilot ₹{pilots[i]//1000}k',18,MUTED,width=150)
    label(1160,y,owners[i],21,bold=True,width=290)
    label(1160,y+35,weeks[i],19,MUTED,width=290)
    ice = (b['impact']+b['confidence']+b['ease'])/3
    label(1480,y,f'{ice:.1f}',27,color,True,width=56)
    if i<4:rule(64,y+72,1472)

para(64,738,1472,'<b>2,900 planned campaign arrivals + 100 walk-ins.</b> Six leads and 20 captains assumed; pilots and gates on slide 3.',21,max_h=29)
para(64,785,1472,'<b>Deprioritize:</b> broad paid social (₹274/visitor) and large creator retainers (₹337).<br/>Historical college partnerships (₹81) and referrals (₹69) justify testing peer channels first.',21,max_h=55)
footer('ICE = mean of Impact, Confidence, Ease (1-10); judgment scores. Contributions are attributed forecasts, not proven causal lift. Secure venue, programme, people and unique IDs first. Historical costs: workbook, 20 Apr 2025.')
C.showPage()


# SLIDE 3: an experiment decision sheet and an evidence-to-execution workflow.
start(3,'Experiments and decisions','Small pilots decide what scales',
      '₹30,000 for first tests, included in the allocations. Review twice weekly; release further funds only after gates pass.')
cols = [64,357,653,1116]
widths = [268,270,430,420]
for x,t,color in zip(cols,['BET / CRITICAL RISK','FIRST TEST','SCALE SIGNAL → ACTION','CHANGE / STOP → ACTION'],[MUTED,MUTED,TEAL,RED]):
    label(x,216,t,17,color,True,width=widths[cols.index(x)])
rule(64,251,1472)
decisions = [
    ('1  College captains','Access / travel',
     '4 colleges','200 prospects',
     '≥12.5% register; ≤₹90 / confirmed','Add 4 colleges',
     '<8% register','Fix club access and travel'),
    ('2  Plus-one referrals','Overlap / reward abuse',
     '100 inviters','Log unique invitee IDs',
     '≥10% register; ≤₹90 / visitor*','Expand successful captain groups',
     '<6% register or >5% abuse','Freeze suspect rewards; deduplicate'),
    ('3  Programme pages','Weak intent / unclear offer',
     'Two page variants','200 prospects per variant',
     '≥12.5% register; ≤₹80 / confirmed','Keep the stronger page',
     '<8% register','Rewrite offer; cap paid traffic'),
    ('4  Communities','Poor relevance / opt-outs',
     'Two group sessions','200 prospects',
     '≥12.5% register; ≥80% arrival intent','Expand relevant groups',
     '<8% register or >3% opt-out','Retarget; stop opted-out contact'),
    ('5  RSVP rescue','Low lift / attribution overlap',
     '400 eligible drop-offs','Random split 1:1',
     '≥5 percentage-point completion lift','Scale; retain arrival holdout',
     'Lift ≤0 or >3% opt-out','Stop or revise the reminder'),
]
for i,row in enumerate(decisions):
    y = 273+i*88
    name,risk,test,sample,scale,scale_action,stop,stop_action = row
    label(cols[0],y,name,23,bold=True,width=widths[0])
    label(cols[0],y+33,risk,18,MUTED,width=widths[0])
    label(cols[1],y,test,22,bold=True,width=widths[1])
    label(cols[1],y+33,sample,19,MUTED,width=widths[1])
    label(cols[2],y,scale,21,TEAL,True,width=widths[2])
    label(cols[2],y+33,'→ '+scale_action,20,INK,width=widths[2])
    label(cols[3],y,stop,21,RED,True,width=widths[3])
    label(cols[3],y+33,'→ '+stop_action,20,INK,width=widths[3])
    rule(64,y+72,1472)

label(64,736,'The product closes the decision loop',23,WINE,True)
flow = [(64,'Dashboard','Dated metrics'),(380,'AI diagnosis','Inspect tool evidence'),
        (740,'User confirmation','Approve proposed task'),(1175,'Action board','Owner, deadline, result')]
for i,(x,title,detail) in enumerate(flow):
    label(x,778,title,23,INK,True)
    label(x,812,detail,19,MUTED)
    if i<len(flow)-1:
        nextx=flow[i+1][0]
        arrow(nextx-78,792,48,WINE)
if os.environ.get('CAMPUSFEST_SITE_URL'):
    C.linkURL(os.environ['CAMPUSFEST_SITE_URL'],(64,H-840,1536,H-734),relative=0,thickness=0)
footer('Proposed directional gates, not significance claims. *Projected visitor cost. Rescue lift versus control; retain holdout to measure arrivals. Between gates: revise and retest. North star: distinct verified external visitors.')
C.showPage()
C.save()

reader = PdfReader(OUT)
assert len(reader.pages) == 3
text = '\n'.join(p.extract_text() for p in reader.pages)
for title in ['Influence','Hacking Growth','Lean Analytics','Cialdini']:
    assert title not in text
assert 'Sumit Dutiyachand' in reader.pages[0].extract_text()
(REVIEW/'text.txt').write_text(text)
(REVIEW/'layout.json').write_text(json.dumps(BOUNDS,indent=2))
(REVIEW/'calculation-evidence.json').write_text(json.dumps(D,indent=2))
print(f'Created: {OUT}\nPages: {len(reader.pages)}; text blocks: {len(BOUNDS)}; bytes: {OUT.stat().st_size}')
