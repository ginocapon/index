import re, json, os, html, glob

ROOT='/downloads/index-clone-30nov'
DATA=ROOT+'/.work/data'
DATE_MOD='2026-11-30'

TPL={
 'en':   'international/blog/rental-yield-in-padova-how-to-work-out-the-net/index.html',
 'es':   'international/es/blog/rentabilidad-alquiler-padova-neto-real/index.html',
 'ar':   'international/ar/blog/rental-yield-in-padova-how-to-work-out-the-net/index.html',
 'tr':   'international/tr/blog/padova-da-kira-getirisi-gercekte-ne-kazandiginizi-nasil/index.html',
 'pt-br':'international/pt-br/blog/rentabilidade-de-aluguel-em-padua-como-calcular-o-que-voce/index.html',
 'de':   'international/de/blog/mietrendite-in-padua-wie-sie-berechnen-was-sie-wirklich/index.html',
 'fr':   'international/fr/blog/rendement-locatif-a-padoue-comment-calculer-ce-que-vous/index.html',
 'nl':   'international/nl/blog/huurrendement-in-padua-hoe-u-berekent-wat-u-echt-verdient/index.html',
 'sv':   'international/sv/blog/hyresavkastning-i-padova-sa-raknar-du-ut-vad-du-verkligen/index.html',
}
L={
 'en':   dict(prefix='', artlang='', kicker='INTERNATIONAL BLOG',
    byline='Gino Capon · Adapted from the Italian article · Editorial revision {d}', d='30 November 2026',
    fig='Representative image · Foto AI', insum='In short',
    fine='General information, not individual legal, tax, technical or financial advice. Adapted with editorial corrections. Check the current rules and the documents with qualified advisers before making a commitment.',
    srcpre='Sources checked {d}:', more='More articles in English', orig=None,
    morehref='/international/how-it-works/#international-blog', readmore='Read →', alt='Illustrative editorial image',
    hreflang='en', inlang='en'),
 'es':   dict(prefix='es/', artlang=' lang="es"', kicker='BLOG INTERNATIONAL',
    byline='Gino Capon · Adaptado del artículo italiano · Revisión editorial {d}', d='30 de noviembre de 2026',
    fig='Imagen ilustrativa · Foto AI', insum=None,
    fine='Información general, no asesoramiento jurídico, fiscal, técnico ni financiero individual. Adaptado con correcciones editoriales. Traducción editorial del inglés, no revisada por un hablante nativo. Consulte las normas vigentes y los documentos con asesores cualificados antes de asumir un compromiso.',
    srcpre='Fuentes consultadas el {d}:', more='Más artículos', orig='Original en italiano',
    morehref='/international/es/how-it-works/#international-blog', readmore='Leer →', alt='Imagen editorial ilustrativa',
    hreflang='es', inlang='es'),
 'ar':   dict(prefix='ar/', artlang=' lang="ar-SA"', kicker='BLOG INTERNATIONAL',
    byline='جينو كابون · مقتبس من المقال الإيطالي · مراجعة تحريرية في {d}', d='30 نوفمبر 2026',
    fig='صورة توضيحية · Foto AI', insum=None,
    fine='معلومات عامة، وليست استشارة قانونية أو ضريبية أو فنية أو مالية فردية. مقتبس مع تصحيحات تحريرية. ترجمة تحريرية عن الإنجليزية لم يراجعها ناطق أصلي. تحقق من القواعد الحالية والمستندات مع مستشارين مؤهلين قبل أي التزام.',
    srcpre='مصادر جرى فحصها في {d}:', more='مزيد من المقالات', orig='النص الأصلي بالإيطالية',
    morehref='/international/ar/how-it-works/#international-blog', readmore='اقرأ ←', alt='صورة تحريرية توضيحية',
    hreflang='ar-SA', inlang='ar-SA'),
 'tr':   dict(prefix='tr/', artlang=' lang="tr-TR"', kicker='BLOG INTERNATIONAL',
    byline='Gino Capon · İtalyanca makaleden uyarlanmıştır · Editoryal revizyon {d}', d='30 Kasım 2026',
    fig='Temsili görsel · Foto AI', insum=None,
    fine='Genel bilgilerdir; bireysel hukuki, vergisel, teknik veya mali tavsiye değildir. Editoryal düzeltmelerle uyarlanmıştır. İngilizceden editoryal çeviridir, anadili konuşan biri tarafından gözden geçirilmemiştir. Bir taahhütte bulunmadan önce güncel kuralları ve belgeleri nitelikli danışmanlarla kontrol edin.',
    srcpre='{d} tarihinde kontrol edilen kaynaklar:', more='Daha fazla makale', orig='İtalyanca orijinal',
    morehref='/international/tr/how-it-works/#international-blog', readmore='Oku →', alt='Temsilî editoryal görsel',
    hreflang='tr-TR', inlang='tr-TR'),
 'pt-br':dict(prefix='pt-br/', artlang=' lang="pt-BR"', kicker='BLOG INTERNATIONAL',
    byline='Gino Capon · Adaptado do artigo italiano · Revisão editorial em {d}', d='30 de novembro de 2026',
    fig='Imagem ilustrativa · Foto AI', insum=None,
    fine='Informações gerais, não constituem aconselhamento jurídico, fiscal, técnico ou financeiro individual. Adaptado com correções editoriais. Tradução editorial do inglês, não revisada por falante nativo. Confira as regras vigentes e os documentos com consultores qualificados antes de assumir qualquer compromisso.',
    srcpre='Fontes consultadas em {d}:', more='Mais artigos', orig='Original em italiano',
    morehref='/international/pt-br/how-it-works/#international-blog', readmore='Ler →', alt='Imagem editorial ilustrativa',
    hreflang='pt-BR', inlang='pt-BR'),
 'de':   dict(prefix='de/', artlang=' lang="de"', kicker='BLOG INTERNATIONAL',
    byline='Gino Capon · Nach dem italienischen Artikel bearbeitet · Redaktionelle Überarbeitung {d}', d='30. November 2026',
    fig='Illustrationsbild · Foto AI', insum=None,
    fine='Allgemeine Informationen, keine individuelle Rechts-, Steuer-, Technik- oder Finanzberatung. Mit redaktionellen Korrekturen bearbeitet. Redaktionelle Übersetzung aus dem Englischen, nicht von Muttersprachlern geprüft. Prüfen Sie die geltenden Regeln und die Unterlagen mit qualifizierten Beratern, bevor Sie sich verpflichten.',
    srcpre='Am {d} geprüfte Quellen:', more='Weitere Artikel', orig='Original auf Italienisch',
    morehref='/international/de/#blog', readmore='Lesen →', alt='Illustratives Redaktionsbild',
    hreflang='de', inlang='de'),
 'fr':   dict(prefix='fr/', artlang=' lang="fr"', kicker='BLOG INTERNATIONAL',
    byline='Gino Capon · Adapté de l\'article italien · Révision éditoriale du {d}', d='30 novembre 2026',
    fig='Image illustrative · Foto AI', insum=None,
    fine='Informations générales, ne constituant pas un conseil juridique, fiscal, technique ou financier individuel. Adapté avec des corrections éditoriales. Traduction éditoriale de l\'anglais, non relue par un locuteur natif. Vérifiez les règles en vigueur et les documents auprès de conseillers qualifiés avant de vous engager.',
    srcpre='Sources vérifiées le {d} :', more="Plus d'articles", orig='Original en italien',
    morehref='/international/fr/#blog', readmore='Lire →', alt='Image éditoriale illustrative',
    hreflang='fr', inlang='fr'),
 'nl':   dict(prefix='nl/', artlang=' lang="nl"', kicker='INTERNATIONALE BLOG',
    byline='Gino Capon · Bewerkt naar het Italiaanse artikel · Redactionele herziening {d}', d='30 november 2026',
    fig='Illustratieve afbeelding · Foto AI', insum=None,
    fine='Algemene informatie, geen individueel juridisch, fiscaal, technisch of financieel advies. Bewerkt met redactionele correcties. Redactionele vertaling uit het Engels, niet door moedertaalsprekers gecontroleerd. Controleer de geldende regels en documenten met gekwalificeerde adviseurs voordat u zich verbindt.',
    srcpre='Op {d} gecontroleerde bronnen:', more='Meer artikelen', orig='Origineel in het Italiaans',
    morehref='/international/nl/#blog', readmore='Lezen →', alt='Illustratieve redactionele afbeelding',
    hreflang='nl', inlang='nl'),
 'sv':   dict(prefix='sv/', artlang=' lang="sv"', kicker='INTERNATIONELL BLOGG',
    byline='Gino Capon · Bearbetad efter den italienska artikeln · Redaktionell översyn {d}', d='30 november 2026',
    fig='Illustrativ bild · Foto AI', insum=None,
    fine='Allmän information, inte individuell juridisk, skattemässig, teknisk eller finansiell rådgivning. Bearbetad med redaktionella korrigeringar. Redaktionell översättning från engelska, inte granskad av modersmålstalare. Kontrollera gällande regler och handlingar med kvalificerade rådgivare innan du förbinder dig.',
    srcpre='Källor kontrollerade den {d}:', more='Fler artiklar', orig='Original på italienska',
    morehref='/international/sv/#blog', readmore='Läs →', alt='Illustrativ redaktionell bild',
    hreflang='sv', inlang='sv'),
}
ORDER=['en','es','ar','tr','pt-br','de','fr','nl','sv']

def url(lang, slug):
    return 'https://righettoimmobiliare.it/international/%sblog/%s/' % (L[lang]['prefix'], slug)

def parse_master(path):
    t=open(path).read()
    def g(k):
        m=re.search(r'^%s:: ?(.*?)$'%k, t, re.M)
        return m.group(1).strip() if m else ''
    secs=re.findall(r'^## (.*?)\n(.*?)(?=\n## |\nSOURCES::)', t, re.S|re.M)
    srcs=[]
    m=re.search(r'^SOURCES:: ?(.*?)$', t, re.M)
    for part in m.group(1).split(' | '):
        lab,u=part.rsplit('=',1)
        srcs.append([lab.strip(),u.strip()])
    return dict(slug=g('SLUG'),title=g('TITLE'),lead=g('LEAD'),desc=g('DESC'),
                summary=g('SUMMARY'),sections=[[a.strip(),b.strip()] for a,b in secs],
                sources=srcs, orig=g('ORIG'))

def build_head(tpl, lang, a, allslugs):
    c=L[lang]; can=url(lang,a['L'][lang]['slug']); title=a['L'][lang]['title']; desc=a['L'][lang]['desc']
    full=title+' | Righetto International'
    h=tpl
    h=re.sub(r'<title>.*?</title>', '<title>%s</title>'%html.escape(full), h, flags=re.S)
    h=re.sub(r'(<meta content=")[^"]*(" name="description"/>)', lambda m: m.group(1)+html.escape(desc,quote=True)+m.group(2), h)
    h=re.sub(r'<link href="[^"]*" rel="canonical"/>', '<link href="%s" rel="canonical"/>'%can, h)
    h=re.sub(r'(<meta content=")[^"]*(" property="og:title"/>)', lambda m: m.group(1)+html.escape(full,quote=True)+m.group(2), h)
    h=re.sub(r'(<meta content=")[^"]*(" property="og:description"/>)', lambda m: m.group(1)+html.escape(desc,quote=True)+m.group(2), h)
    h=re.sub(r'(<meta content=")[^"]*(" property="og:url"/>)', lambda m: m.group(1)+can+m.group(2), h)
    h=re.sub(r'(<meta content=")[^"]*(" name="twitter:title"/>)', lambda m: m.group(1)+html.escape(full,quote=True)+m.group(2), h)
    h=re.sub(r'(<meta content=")[^"]*(" name="twitter:description"/>)', lambda m: m.group(1)+html.escape(desc,quote=True)+m.group(2), h)
    ld={"@context":"https://schema.org","@type":"Article","headline":title,"description":desc,
        "inLanguage":c['inlang'],"url":can,"mainEntityOfPage":can,
        "author":{"@type":"Person","name":"Gino Capon"},
        "publisher":{"@type":"Organization","name":"Righetto Immobiliare"},
        "translationOfWork":{"@type":"Article","inLanguage":"it","url":"https://righettoimmobiliare.it/blog-"+a['orig']},
        "dateModified":DATE_MOD,
        "citation":[u for _,u in a['L'][lang]['sources']]}
    h=re.sub(r'<script type="application/ld\+json">.*?</script>',
             '<script type="application/ld+json">%s</script>'%json.dumps(ld,ensure_ascii=False), h, flags=re.S)
    links=''.join('<link href="%s" hreflang="%s" rel="alternate"/>'%(url(lg,allslugs[lg]),L[lg]['hreflang']) for lg in ORDER)
    links+='<link href="%s" hreflang="x-default" rel="alternate"/>'%url('en',allslugs['en'])
    h=re.sub(r'(?:<link href="https://righettoimmobiliare\.it/international/[^"]*" hreflang="[^"]*" rel="alternate"/>)+', links, h)
    return h

def build_article(lang, a):
    c=L[lang]; d=a['L'][lang]
    p=[]
    p.append('<article class="rw-section rw-copy rw-article rw-blogpost"%s>'%c['artlang'])
    p.append('<p class="rw-kicker">%s</p>'%c['kicker'])
    p.append('<h1>%s</h1>'%d['title'])
    p.append('<p class="rw-article-lead">%s</p>'%d['lead'])
    p.append('<p class="rw-byline">%s</p>'%c['byline'].format(d=c['d']))
    img=a['img']
    p.append('<figure class="rw-fig"><img alt="%s" decoding="async" fetchpriority="high" height="900" src="/img/blog/%s" width="1900"/><figcaption>%s</figcaption></figure>'%(c['alt'],img,c['fig']))
    if c['insum']:
        p.append('<div class="rw-insum"><b>%s</b><p>%s</p></div>'%(c['insum'],d['summary']))
    for i,(h2,body) in enumerate(d['sections'],1):
        p.append('<h2 id="section-%d">%s</h2><p>%s</p>'%(i,h2,body))
    p.append('<p class="rw-fine">%s</p>'%c['fine'])
    links=' '.join('<a href="%s">%s</a>.'%(u,l) for l,u in d['sources'])
    p.append('<p>%s %s</p>'%(c['srcpre'].format(d=c['d']),links))
    if c['orig']:
        p.append('<p><a href="%s">%s</a> · <a href="/blog-%s" hreflang="it" lang="it">%s</a></p>'%(c['morehref'],c['more'],a['orig'],c['orig']))
    else:
        p.append('<p><a href="%s">%s</a></p>'%(c['morehref'],c['more']))
    p.append('</article>')
    return ''.join(p)

def main():
    arts={}
    for f in sorted(glob.glob(DATA+'/a*.json')):
        a=json.load(open(f))
        arts[a['num']]=a
    print('articles loaded:',sorted(arts))
    for num in sorted(arts):
        a=arts[num]
        allslugs={lg:a['L'][lg]['slug'] for lg in ORDER}
        for lang in ORDER:
            tpl=open(os.path.join(ROOT,TPL[lang])).read()
            head_end=tpl.find('</head>')+7
            body_start=tpl.find('<article')
            art_end=tpl.find('</article>')+len('</article>')
            head=build_head(tpl[:head_end],lang,a,allslugs)
            chrome=tpl[head_end:body_start]
            footer=tpl[art_end:]
            page=head+chrome+build_article(lang,a)+footer
            outdir=os.path.join(ROOT,'international',L[lang]['prefix'],'blog',a['L'][lang]['slug'])
            os.makedirs(outdir,exist_ok=True)
            open(os.path.join(outdir,'index.html'),'w').write(page)
    print('pages written:', sum(1 for _ in glob.glob(ROOT+'/international/**/blog/*/index.html',recursive=True)))

if __name__=='__main__':
    main()
