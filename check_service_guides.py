"""Local structural and browser checks; outputs are excluded from deployment."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
from service_guide_content import GUIDES

ROOT=Path(__file__).resolve().parent
OUT=ROOT/'outputs'/'service-guides-checks'; OUT.mkdir(parents=True,exist_ok=True)
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=[];self.links=[];self.h1=0;self.schema=[];self.in_schema=False;self.json=''
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        if tag in ('a','link','img','script'):
            for key in ('href','src'):
                if key in a:self.links.append(a[key])
        if tag=='script' and a.get('type')=='application/ld+json':self.in_schema=True;self.json=''
    def handle_data(self,text):
        if self.in_schema:self.json+=text
    def handle_endtag(self,tag):
        if tag=='script' and self.in_schema:self.schema.append(json.loads(self.json));self.in_schema=False

files=['service-guides.html']+[g['slug']+'.html' for g in GUIDES]
for name in files:
    parser=Parser();parser.feed((ROOT/name).read_text(encoding='utf-8'))
    assert parser.h1==1,name
    assert len(parser.ids)==len(set(parser.ids)),name
    assert parser.schema,name
    for link in parser.links:
        parsed=urlsplit(link)
        if parsed.scheme or parsed.netloc:continue
        if parsed.path:assert (ROOT/unquote(parsed.path)).exists(),(name,link)
        elif parsed.fragment:assert parsed.fragment in parser.ids,(name,link)
catalog=json.loads((ROOT/'articles_catalog.json').read_text(encoding='utf-8'))
assert all(sum(a['slug']==g['slug'] for a in catalog)==1 for g in GUIDES)
sitemap=(ROOT/'sitemap.xml').read_text(encoding='utf-8');ET.fromstring(sitemap)
assert all(name in sitemap for name in files)
assert {p.stem for p in (ROOT/'assets/icons/services').glob('*.png') if p.stem.isascii()}=={g['icon'] for g in GUIDES}
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=ROOT.as_uri()+'/'
results={'pages':len(files),'unique_services':len(GUIDES),'broken_local_links':0,'checks':[]}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=['--no-proxy-server'])
        page=browser.new_page();errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        for width in (375,1440):
            page.set_viewport_size({'width':width,'height':900})
            for name in files:
                page.goto(base+name,wait_until='domcontentloaded',timeout=60000)
                page.evaluate('document.fonts.ready')
                page.locator('img').evaluate_all('(images)=>images.forEach(i=>i.loading="eager")')
                page.wait_for_function('(Array.from(document.images)).every(i => i.loading === "lazy" || i.complete)', timeout=30000)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,'overflow')
                assert page.locator('h1').count()==1
                assert page.locator('img').evaluate_all('(images)=>images.every(i=>i.complete && i.naturalWidth>0 || i.loading==="lazy")'), (name, page.locator('img').evaluate_all('(images)=>images.filter(i=>i.loading!=="lazy" && !i.naturalWidth).map(i=>i.src)'))
            page.goto(base+'service-guides.html')
            page.screenshot(path=str(OUT/f'library-{width}.png'),full_page=False)
            page.locator('#guide-search').fill('قسطرة')
            assert page.locator('[data-guide]:visible').count()==1
            page.locator('#guide-search').fill('اكسجين')
            assert page.locator('[data-guide]:visible').count()>0
            page.locator('#guide-search').fill('لايوجدنتيجة123')
            assert page.locator('#empty-results').is_visible()
            page.locator('#guide-search').fill('')
            page.locator('#guide-category').select_option('الجروح والتعافي')
            assert page.locator('[data-guide]:visible').count()==3
            page.goto(base+'tarkib-kanyoula-fil-manzil.html')
            page.locator('img').evaluate_all('(images)=>images.forEach(i=>i.loading="eager")')
            page.wait_for_function('Array.from(document.images).every(i => i.complete && i.naturalWidth > 0)')
            page.evaluate('Promise.all(document.getAnimations().map(a => a.finished))')
            page.screenshot(path=str(OUT/f'guide-{width}.png'),full_page=True)
            page.locator('.check-row input').first.check()
            assert '1 من 4' in page.locator('#check-status').inner_text()
            page.locator('#reset-checks').click()
            assert page.locator('.check-row input:checked').count()==0
            page.locator('summary').first.click()
            assert page.locator('details').first.get_attribute('open') is not None
            results['checks'].append(f'{width}px: all 23 pages, no horizontal overflow; search, filters, checklist, FAQ passed')
        page.emulate_media(media='print')
        page.pdf(path=str(OUT/'cannula-guide-print.pdf'),format='A4',print_background=True)
        page.emulate_media(media='screen',reduced_motion='reduce')
        assert page.locator('.icon-stage img').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
        context=browser.new_context(java_script_enabled=False,viewport={'width':375,'height':812})
        nojs=context.new_page();nojs.goto(base+'service-guides.html')
        assert nojs.locator('[data-guide]:visible').count()==22
        nojs.goto(base+'service-nasogastric-tube.html')
        assert nojs.locator('#danger').inner_text()
        assert not errors,errors
        results['checks'].append('Print PDF, reduced motion and content without JavaScript passed')
        browser.close()
finally:server.shutdown()
(OUT/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(results,ensure_ascii=True))
