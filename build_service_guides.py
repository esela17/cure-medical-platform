"""Build static, crawlable Arabic service guides. Run: python build_service_guides.py"""
from pathlib import Path
from html import escape as e
import json
import re
import shutil
import xml.etree.ElementTree as ET
from service_guide_content import GUIDES, SOURCES

ROOT = Path(__file__).resolve().parent
BASE = 'https://cureztyx.com/'
DATE = '2026-12-09'
BACKUP = ROOT / 'outputs' / 'service-guides-originals'
BACKUP.mkdir(parents=True, exist_ok=True)

def write(name, text):
    path = ROOT / name
    if path.exists() and not (BACKUP / name).exists():
        (BACKUP / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, BACKUP / name)
    path.write_text(text, encoding='utf-8')

def head(title, description, slug, image, schema):
    schema_json = json.dumps(schema, ensure_ascii=False).replace('</', '<\\/')
    return f'''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} | كيور CURE</title><meta name="description" content="{e(description, quote=True)}">
<link rel="canonical" href="{BASE}{slug}.html"><meta name="theme-color" content="#5146c7">
<meta property="og:locale" content="ar_EG"><meta property="og:type" content="{'website' if slug == 'service-guides' else 'article'}">
<meta property="og:title" content="{e(title, quote=True)} | كيور"><meta property="og:description" content="{e(description, quote=True)}">
<meta property="og:url" content="{BASE}{slug}.html"><meta property="og:image" content="{BASE}{image}">
<meta property="og:image:alt" content="{e(title, quote=True)}"><meta name="twitter:card" content="summary">
<link rel="icon" href="favicon.png"><link rel="preload" href="assets/fonts/HailElastic-Light.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/pages/service-guides.css"><script src="assets/js/service-guides.js" defer></script>
<script type="application/ld+json">{schema_json}</script></head><body>
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="site-header"><div class="wrap header-row"><a class="brand" href="index.html" aria-label="كيور — الرئيسية"><span class="brand-mark" aria-hidden="true">+</span><span><b dir="ltr">CURE</b><small>الرعاية تبدأ بالمعرفة</small></span></a>
<nav class="header-nav" aria-label="التنقل الرئيسي"><a href="index.html" class="desktop-link">الرئيسية</a><a href="service-guides.html">أدلة الخدمات</a><a href="articles.html" class="desktop-link">الثقافة الصحية</a><a class="button" href="contact.html">تواصل مع كيور <span aria-hidden="true">↗</span></a></nav></div><div class="reading-track" aria-hidden="true"><span id="reading-progress"></span></div></header>'''

def footer():
    return '''<footer class="site-footer"><div class="wrap footer-row"><span>كيور CURE · معرفة أوضح، ورعاية أكثر وعيًا.</span><div><a href="about.html">عن كيور</a><a href="privacy.html">الخصوصية</a><a href="contact.html">التواصل</a><a href="service-guides.html">كل الأدلة</a></div></div></footer></body></html>'''

def listing(items):
    return '<ul>' + ''.join(f'<li>{e(item)}</li>' for item in items) + '</ul>'

def card(g, hub=False):
    tag = 'h2' if hub else 'h3'
    attrs = f'data-guide data-category="{e(g["category"])}" data-search="{e(g["name"] + " " + g["keywords"] + " " + g["intro"], quote=True)}"' if hub else ''
    return f'''<a class="guide-card" href="{g['slug']}.html" {attrs}><div class="card-top"><img src="assets/icons/services/{g['icon']}.png" width="100" height="100" alt="" loading="lazy"><span class="card-category">{e(g['category'])}</span></div><{tag}>{e(g['name'])}</{tag}><p>{e(g['intro'].split('.')[0])}.</p><span class="card-link">التحضير · متابعة الأمان · علامات الخطر <span aria-hidden="true">←</span></span></a>'''

SECTIONS = [('when','متى تحتاج الخدمة؟'),('before','قبل الزيارة'),('checks','قائمة متابعة الأمان'),('after','بعد الخدمة'),('problems','مشكلات وحلول'),('danger','علامات الخطر'),('faq','أسئلة شائعة'),('sources','المصادر الطبية')]
def section(key, text):
    index = next(i for i, pair in enumerate(SECTIONS) if pair[0] == key)
    title = SECTIONS[index][1]
    return f'<section class="panel {"danger" if key == "danger" else "faq" if key == "faq" else ""}" id="{key}"><div class="section-kicker" aria-hidden="true">{index+1:02d} / PATIENT GUIDE</div><h2>{title}</h2>{text}</section>'

def build(g, index):
    title = g['name'] + ': دليل المريض للأمان والمتابعة'
    desc = f"دليل {g['name']} من كيور: الاستعداد للزيارة، ما تراقبه أثناء الخدمة، المشكلات الشائعة، علامات الخطر، ونصائح المتابعة بمصادر طبية."
    url = BASE + g['slug'] + '.html'
    image = f"assets/icons/services/{g['icon']}.png"
    schema = {'@context':'https://schema.org','@graph':[
        {'@type':'Article','@id':url+'#article','headline':title,'description':desc,'inLanguage':'ar','url':url,'mainEntityOfPage':url,'image':BASE+image,'dateModified':DATE,'publisher':{'@type':'Organization','name':'كيور CURE','url':BASE},'about':{'@type':'Thing','name':g['name']},'keywords':g['keywords'],'citation':[SOURCES[s][1] for s in g['sources']]},
        {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'الرئيسية','item':BASE},{'@type':'ListItem','position':2,'name':'أدلة الخدمات','item':BASE+'service-guides.html'},{'@type':'ListItem','position':3,'name':g['name'],'item':url}]}]}
    words = len(' '.join([g['intro'],g['when'],*g['before'],*g['checks'],*g['after'],g['danger']]).split())
    content = head(title,desc,g['slug'],image,schema)
    content += f'''<main id="main" class="wrap"><nav class="crumbs" aria-label="مسار الصفحة"><a href="index.html">الرئيسية</a><span aria-hidden="true">/</span><a href="service-guides.html">أدلة الخدمات</a><span aria-hidden="true">/</span><span aria-current="page">{e(g['name'])}</span></nav>
<div class="hero"><div class="hero-copy"><div class="eyebrow">دليل المريض والأسرة · {e(g['category'])}</div><h1>{e(g['name'])}</h1><p class="lead">{e(g['intro'])}</p><div class="meta"><span>قراءة {max(4,round(words/100))} دقائق</span><span>تحديث تحريري: <time datetime="{DATE}">٩ ديسمبر ٢٠٢٦</time></span></div><div class="actions"><a class="button" href="#checks">راجع خطوات الأمان <span aria-hidden="true">↓</span></a><button class="button secondary" type="button" id="print-guide" data-js-only hidden>طباعة الدليل</button><button class="button secondary" type="button" id="copy-link" data-js-only hidden>نسخ الرابط</button></div><div id="tool-status" class="tool-status" role="status"></div></div>
<div class="icon-stage"><span class="hero-number" dir="ltr">CARE GUIDE / {index:02d}</span><img src="{image}" width="280" height="280" alt="أيقونة {e(g['name'])}" fetchpriority="high"><span class="icon-label">افهم الخدمة. شارك في سلامتك.</span></div></div>
<div class="principles"><div><strong>قبل الخدمة</strong><span>اعرف السبب والخطة ومن ينفذها.</span></div><div><strong>أثناء الخدمة</strong><span>اسأل وراقب وأبلغ عن أي تغير.</span></div><div><strong>بعد الخدمة</strong><span>احتفظ بالتعليمات وموعد المتابعة.</span></div></div>
<div class="guide-layout"><aside class="toc" aria-label="فهرس الدليل"><h2>في هذا الدليل</h2>'''
    content += ''.join(f'<a href="#{key}" class="{"danger-link" if key == "danger" else ""}">{text}</a>' for key,text in SECTIONS)
    content += '<small>دليل توعوي للمتابعة، لا يدرّب على تنفيذ الإجراءات الطبية ولا يحل محل خطة المختص.</small></aside><article class="content" aria-label="محتوى دليل الخدمة">'
    content += section('when',f'<p>{e(g["when"])}</p><div class="note"><p>من حقك معرفة اسم مقدم الخدمة وتأهيله، وفهم الإجراء والموافقة عليه، والحفاظ على خصوصيتك. الأطفال والحمل والحالات المعقدة تحتاج خطة خاصة من المختص.</p></div>')
    content += section('before',listing(g['before']))
    checklist = '<p>استخدم هذه النقاط لفتح حوار مع المختص. لا تعني ملاحظتك لها ضمان سلامة الإجراء أو الاستغناء عن التقييم السريري.</p><div class="checklist">'
    checklist += ''.join(f'<label class="check-row"><input type="checkbox" autocomplete="off"><span>{e(item)}</span></label>' for item in g['checks'])
    checklist += '</div><p id="check-status" class="check-status" role="status"></p><p class="check-help">اختيارات مؤقتة للتذكير؛ لا تُرسل إلى كيور ولا تُحفظ في ملف طبي.</p><button class="button secondary" type="button" id="reset-checks" data-js-only hidden>مسح العلامات</button>'
    content += section('checks',checklist)
    content += section('after',listing(g['after']))
    content += section('problems',''.join(f'<div class="problem"><h3>{e(problem)}</h3><p>{e(solution)}</p></div>' for problem,solution in g['problems']))
    content += section('danger',f'<p>{e(g["danger"])}</p>')
    content += section('faq',''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q,a in g['faq']))
    sources = '<p>للتوسع والتحقق من المعلومات الطبية المرتبطة بهذا الدليل:</p><ul class="source-list">'
    sources += ''.join(f'<li><a href="{SOURCES[s][1]}" rel="noopener noreferrer" target="_blank">{e(SOURCES[s][0])}<span class="sr-only"> — يفتح في نافذة جديدة</span></a></li>' for s in g['sources'])
    sources += '</ul><div class="editorial">المصادر إرشادية ولا تمثل اعتمادًا لخدمات كيور. هذا إعداد توعوي بمساعدة أدوات الذكاء الاصطناعي، ولم يُعتمد بعد بمراجعة سريرية مستقلة. تُقدّم تعليمات الطبيب ونشرة المستحضر وخطة الفريق المعالج عند اختلاف التفاصيل. تاريخ التحديث تحريري وليس تاريخ مراجعة طبية.</div>'
    content += section('sources',sources) + '</article></div>'
    related = [other for other in GUIDES if other['category']==g['category'] and other!=g]
    related += [other for other in GUIDES if other!=g and other not in related]
    content += '<section class="related" aria-labelledby="related-title"><div class="section-head"><h2 id="related-title">أكمل معرفتك بالرعاية</h2><a href="service-guides.html">استكشف الأدلة الـ٢٢ ←</a></div><div class="guide-grid">'+''.join(card(x) for x in related[:3])+'</div></section>'
    content += '<section class="cta"><div><h2>استعد لزيارة أكثر وضوحًا</h2><p>جهّز وصفة الطبيب واحتياجات المريض، وتواصل مع كيور للاستفسار عن ملاءمة الخدمة والتغطية والتكلفة. الحجز المنزلي ليس مسارًا للطوارئ.</p></div><a class="button" href="contact.html">استفسر عن الخدمة ←</a></section></main>'+footer()
    write(g['slug']+'.html',content)

def hub():
    title='أدلة خدمات الرعاية المنزلية: ٢٢ دليلًا للمريض والأسرة'
    desc='مكتبة كيور للتوعية بخدمات التمريض والفحوص والرعاية المنزلية: التحضير، متابعة الأمان، علامات الخطر ونصائح ما بعد الخدمة.'
    schema={'@context':'https://schema.org','@type':'CollectionPage','name':title,'description':desc,'url':BASE+'service-guides.html','inLanguage':'ar','mainEntity':{'@type':'ItemList','numberOfItems':len(GUIDES),'itemListElement':[{'@type':'ListItem','position':i+1,'name':g['name'],'url':BASE+g['slug']+'.html'} for i,g in enumerate(GUIDES)]}}
    out=head(title,desc,'service-guides','assets/icons/services/wound_care.png',schema)
    out+='''<main id="main" class="wrap"><nav class="crumbs" aria-label="مسار الصفحة"><a href="index.html">الرئيسية</a><span aria-hidden="true">/</span><span aria-current="page">أدلة الخدمات</span></nav><section class="hero hub-hero"><div><div class="eyebrow">مكتبة كيور · ٢٢ دليلًا للرعاية المنزلية</div><h1>معرفة تطمئنك.<br><span class="hub-title-accent">ورعاية تفهم تفاصيلها.</span></h1><p class="lead">اعرف ما تحتاجه قبل الزيارة، وما تلاحظه أثناء الخدمة، ومتى تطلب المساعدة. أدلة عملية للمريض والأسرة، خطوة بخطوة.</p><a class="button" href="#library">اختر دليل خدمتك ↓</a></div><div class="hub-visual" aria-hidden="true">'''
    out+=''.join(f'<img src="assets/icons/services/{icon}.png" alt="" width="150" height="150">' for icon in ['cannula','blood_pressure','wound_care','doctor_visit'])
    out+='</div></section><div class="principles"><div><strong>مصادر طبية واضحة</strong><span>روابط للمراجع داخل كل دليل.</span></div><div><strong>مشاركة واعية في الرعاية</strong><span>قائمة متابعة قابلة للتأشير والطباعة.</span></div><div><strong>اعرف متى تطلب المساعدة</strong><span>تحذيرات محددة لكل خدمة.</span></div></div><section id="library" aria-label="مكتبة أدلة الخدمات"><div class="filter-bar" data-js-only hidden><label for="guide-search">ابحث عن الخدمة أو ما يتعلق بها<input id="guide-search" type="search" placeholder="مثال: كانيولا، سكر، غيار جروح…" autocomplete="off"></label><label for="guide-category">نوع الرعاية<select id="guide-category"><option value="">كل الخدمات</option>'
    out+=''.join(f'<option value="{e(cat)}">{e(cat)}</option>' for cat in dict.fromkeys(g['category'] for g in GUIDES))
    out+='</select></label></div><p class="results-meta" id="result-count" role="status">٢٢ دليلًا للرعاية المنزلية</p><div class="guide-grid">'+''.join(card(g,True) for g in GUIDES)+'</div><p class="empty" id="empty-results" hidden>لا توجد نتيجة مطابقة. جرّب اسمًا آخر أو اختر كل الخدمات.</p></section><div class="note" style="margin-block:35px"><p>هذه أدلة تثقيفية وليست وصفات علاج أو تعليمات لتنفيذ إجراءات طبية بنفسك. تعتمد ملاءمة الرعاية المنزلية على تقييم المختص؛ وعند أعراض طارئة اطلب الإسعاف بدل انتظار الحجز.</p></div></main>'+footer()
    write('service-guides.html',out)

def integrate():
    catalog=json.loads((ROOT/'articles_catalog.json').read_text(encoding='utf-8-sig'))
    slugs={g['slug'] for g in GUIDES}
    catalog=[a for a in catalog if a['slug'] not in slugs]
    entries=[{'title':g['name']+' — دليل الأمان والمتابعة','slug':g['slug'],'desc':g['intro'],'image':f"assets/icons/services/{g['icon']}.png"} for g in GUIDES]
    write('articles_catalog.json',json.dumps(entries+catalog,ensure_ascii=False,indent=2)+'\n')
    for name in ['index.html','articles.html','services-icons.html']:
        text=(ROOT/name).read_text(encoding='utf-8-sig')
        if 'id="service-guides-entry"' not in text:
            banner='<section id="service-guides-entry" style="max-width:1120px;margin:28px auto;padding:24px;border:1px solid #ded9f5;border-radius:22px;background:#f0edff;text-align:center;color:#26213e"><h2 style="margin:0 0 8px;font-size:24px">دليل المريض لكل خدمة</h2><p style="margin:0 0 12px">٢٢ دليلًا: التحضير للزيارة، متابعة الأمان، المشكلات الشائعة وعلامات الخطر.</p><a href="service-guides.html" style="display:inline-block;background:#5146c7;color:white;padding:10px 22px;border-radius:12px;text-decoration:none">استكشف أدلة خدمات كيور ←</a></section>'
            if name=='index.html':
                # Keep landing hero intact; place library immediately before services.
                text=re.sub(r'(?=<section\b[^>]*\bid="services")',lambda m:banner+'\n',text,count=1)
            else:
                text=text.replace('</main>',banner+'\n</main>',1)
        if name=='index.html':
            # Give each existing icon card a crawlable guide link without changing booking links.
            for g in GUIDES:
                marker=f'data-service-guide="{g["icon"]}"'
                if marker in text: continue
                pattern=r'(<img\b[^>]*\bsrc="assets/icons/services/'+re.escape(g['icon'])+r'\.png"[^>]*>)'
                text=re.sub(pattern,lambda m:f'<a {marker} href="{g["slug"]}.html" aria-label="دليل {g["name"]}">{m.group(1)}</a>',text,count=1)
            text=text.replace('إعطاء حقن عضل، بالوريد، وعمل اختبار الحساسية قبل المضادات الحيوية وفق أعلى اشتراطات الأمان والتعقيم لتجنب الألم والتورم.', 'إعطاء الحقن الموصوفة بعد مراجعة الدواء والحساسية وملاءمة الرعاية المنزلية، مع متابعة الاستجابة. تُقيّم الحاجة لاختبار الحساسية طبيًا، ولا يضمن الاختبار غياب التفاعلات.')
        write(name,text)
    ns='http://www.sitemaps.org/schemas/sitemap/0.9'
    ET.register_namespace('',ns)
    tree=ET.parse(ROOT/'sitemap.xml'); root=tree.getroot()
    for slug in ['service-guides',*[g['slug'] for g in GUIDES]]:
        url=BASE+slug+'.html'
        entry=next((x for x in root if x.findtext('{'+ns+'}loc')==url),None)
        if entry is None:
            entry=ET.SubElement(root,'{'+ns+'}url');ET.SubElement(entry,'{'+ns+'}loc').text=url
        date=entry.find('{'+ns+'}lastmod')
        if date is None: date=ET.SubElement(entry,'{'+ns+'}lastmod')
        date.text=DATE
    ET.indent(tree,space='  ')
    write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n'+ET.tostring(root,encoding='unicode')+'\n')

if __name__=='__main__':
    assert len(GUIDES)==22 and len({g['icon'] for g in GUIDES})==22
    for i,g in enumerate(GUIDES,1): build(g,i)
    hub();integrate()
    print('Built 22 service guides + library; updated catalog, navigation and sitemap.')
