#!/usr/bin/env python3
"""Read-only consistency check for both Studio catalogs. No publication or edits.
Dependency: lxml. Run with --main <privacy-policy.html repo> --watch <github.io repo>.
Rich-result eligibility is reported separately from metadata consistency.
"""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import argparse, collections, json, re, sys
from lxml import html, etree
LANGS=('en','pl','de','fr','es','it','pt-br','ja','ko','zh-cn','tr','id','ru','uk')
BASE='https://lukaszednarski998.github.io/'
def suffix(lang): return '' if lang=='en' else '-'+lang
def norm(value): return ' '.join(str(value or '').split())
def walk(obj):
    if isinstance(obj,dict):
        yield obj
        for value in obj.values(): yield from walk(value)
    elif isinstance(obj,list):
        for value in obj: yield from walk(value)
def canonical(doc): return doc.xpath('//link[@rel="canonical"]/@href')
def meta(doc,key): return doc.xpath('//meta[@name=$k or @property=$k]/@content',k=key)
def product_id(url,lang):
    stem=urlparse(url).path.rsplit('/',1)[-1]
    ending=suffix(lang)+'.html'
    return stem[:-len(ending)] if stem.endswith(ending) else None
def audit(main,watch):
    errors=[];notes=[];pages=[];products={}
    review_file=Path(__file__).with_name('availability-review.json')
    availability_review=json.loads(review_file.read_text()) if review_file.exists() else {}
    def fail(path,rule,detail=''): errors.append({'path':str(path),'rule':rule,'detail':detail})
    for f in sorted((main/'assets/catalog-20261219').glob('*.json')):
        p=json.loads(f.read_text());products[f.stem]=p
        if availability_review.get(f.stem,{}).get('owner_status')=='not_on_sale' and (p.get('store') or p.get('status')=='available'):fail(f,'owner-availability','Owner confirmed this product is not on sale')
        if p.get('id')!=f.stem:fail(f,'source-id')
        if set(p.get('descriptions',{}))!=set(LANGS):fail(f,'source-languages')
        if (p.get('status')=='available') != bool(p.get('store')):fail(f,'source-availability')
    if not products: fail(main,'missing-catalog')
    jobs=[]
    for root,folder,kind in [(watch,'watch-games-world/','home'),(main,'','home'),(main,'apps/','listing')]:
        for lang in LANGS: jobs.append((root,folder+'index'+suffix(lang)+'.html',lang,kind,None))
    for pid in products:
        for lang in LANGS: jobs.append((main,'apps/'+pid+suffix(lang)+'.html',lang,'detail',pid))
    for root,rel,lang,kind,pid in jobs:
        f=root/rel;label=root.name+'/'+rel
        if not f.exists():fail(label,'missing-file');continue
        doc=html.fromstring(f.read_text());cs=canonical(doc)
        origin=BASE+('privacy-policy.html/' if root==main else '')
        url=origin+rel
        # Preserve the existing canonical convention for each index family.
        expected=url[:-10] if rel.endswith('index.html') and rel!='apps/index.html' else url
        if cs!=[expected]:fail(label,'canonical',str(cs))
        if len(doc.xpath('//title'))!=1 or not norm(''.join(doc.xpath('//title/text()'))):fail(label,'title')
        if len(meta(doc,'description'))!=1 or not norm(meta(doc,'description')[0]):fail(label,'description')
        if len(doc.xpath('//h1'))!=1:fail(label,'h1')
        if doc.get('lang','').lower()!=lang:fail(label,'html-lang')
        if any('noindex' in x.lower() for x in meta(doc,'robots')):fail(label,'noindex')
        for key in ['og:title','og:description','og:type','og:url']:
            vals=meta(doc,key)
            if len(vals)>1:fail(label,'duplicate-meta',key)
        if meta(doc,'og:url') and meta(doc,'og:url')!=[expected]:fail(label,'og-url')
        links=doc.xpath('//head/link[@hreflang]');alts={n.get('hreflang').lower():n.get('href') for n in links}
        if len(links)!=len(alts):fail(label,'duplicate-hreflang')
        family='apps/'+pid if pid else rel[:-len('index'+suffix(lang)+'.html')]+'index'
        for target in LANGS:
            t=origin+family+suffix(target)+'.html'
            if target=='en' and family.endswith('index') and family!='apps/index':t=t[:-10]
            if alts.get(target)!=t:fail(label,'hreflang',target)
        nodes=[]
        for script in doc.xpath('//script[@type="application/ld+json"]'):
            try:nodes.extend(walk(json.loads(script.text or '')))
            except (ValueError,TypeError) as e:fail(label,'json-syntax',str(e))
        apps=[n for n in nodes if n.get('@type')=='SoftwareApplication']
        lists=[n for n in nodes if n.get('@type')=='ItemList']
        cards=doc.xpath('//article[@data-catalog-id]');ids=list(dict.fromkeys(c.get('data-catalog-id') for c in cards))
        if kind in ('home','listing'):
            if set(ids)!=set(products):fail(label,'visible-catalog-set')
            if len(lists)!=1:fail(label,'catalog-list-count',str(len(lists)))
            else:
                li=lists[0];els=li.get('itemListElement',[])
                if li.get('numberOfItems')!=len(ids) or len(els)!=len(ids):fail(label,'catalog-size')
                schema_ids=[]
                for pos,el in enumerate(els,1):
                    if el.get('position')!=pos:fail(label,'position')
                    app=el.get('item',el);aid=product_id(app.get('url',''),lang);schema_ids.append(aid)
                    if aid not in products:fail(label,'unknown-schema-product',str(aid));continue
                    card=next((c for c in cards if c.get('data-catalog-id')==aid),None)
                    if card is None:continue
                    if norm(app.get('name'))!=norm(card.xpath('.//h3')[0].text_content()):fail(label,'schema-name',aid)
                    if kind=='home':
                        p=products[aid];links=card.xpath('.//a[contains(@href,"play.google.com/store/apps/details")]/@href')
                        if links!=([p['store']] if p.get('store') else []):fail(label,'visible-store-url',aid)
                        if (card.get('data-available')=='true')!=bool(p.get('store')):fail(label,'visible-status',aid)
                        if norm(app.get('description'))!=norm(card.xpath('.//p')[0].text_content()):fail(label,'schema-description',aid)
                        if (app.get('installUrl') or None)!=(p.get('store') or None):fail(label,'schema-store-url',aid)
                if schema_ids!=ids:fail(label,'catalog-order')
        if kind=='detail':
            if len(apps)!=1:fail(label,'detail-schema-count')
            else:
                app=apps[0];p=products[pid]
                if app.get('url')!=expected:fail(label,'detail-schema-url')
                if (app.get('installUrl') or None)!=(p.get('store') or None):fail(label,'detail-store-url')
                if norm(app.get('description'))!=norm(p['descriptions'][lang]['short']):fail(label,'detail-description')
                if norm(app.get('name'))!=norm(doc.xpath('//h1')[0].text_content()):fail(label,'detail-name')
        for app in apps:
            offers=app.get('offers',[]);offers=offers if isinstance(offers,list) else [offers]
            if any('price' not in off for off in offers):fail(label,'incomplete-offer')
        semantic_only=sum(not a.get('offers') or not (a.get('aggregateRating') or a.get('review')) for a in apps)
        pages.append({'path':label,'lang':lang,'kind':kind,'apps':len(apps),'semantic_only_apps':semantic_only})
    # Scope sitemap validation to the catalog, preserving unrelated legal pages.
    aliases=('arvion-breakout-wear-os','arvion-my-pet-3d-wear-os','checkers-royal-wear-os','royal-chess-wear-os','snake-wear-os')
    for root,rel in [(main,'sitemap.xml'),(watch,'watch-games-world/sitemap.xml')]:
        f=root/rel
        try:tree=etree.parse(str(f))
        except Exception as e:fail(f,'sitemap-xml',str(e));continue
        locs=tree.xpath('/*[local-name()="urlset"]/*[local-name()="url"]/*[local-name()="loc"]/text()')
        if len(locs)!=len(set(locs)):fail(f,'sitemap-duplicates')
        for u in locs:
            if any('/apps/'+a+suffix(l)+'.html' in u for a in aliases for l in LANGS):fail(f,'sitemap-alias',u)
        expected_pages=[]
        for jobroot,rel2,lang,kind,pid in jobs:
            if jobroot!=root:continue
            u=BASE+('privacy-policy.html/' if root==main else '')+rel2
            if rel2.endswith('index.html') and rel2!='apps/index.html':u=u[:-10]
            expected_pages.append(u)
        for u in expected_pages:
            if u not in locs:fail(f,'sitemap-missing',u)
    notes.append('No guarantee of Google rich results. Semantic-only SoftwareApplication nodes lack verified, visible offers/reviews by design.')
    return {'products':len(products),'pages_checked':len(pages),'errors':errors,'notes':notes,'pages':pages}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--main',required=True,type=Path);p.add_argument('--watch',required=True,type=Path);p.add_argument('--output',type=Path);a=p.parse_args()
    r=audit(a.main.resolve(),a.watch.resolve())
    if a.output:a.output.write_text(json.dumps(r,ensure_ascii=False,indent=2))
    print(json.dumps({'products':r['products'],'pages_checked':r['pages_checked'],'errors':len(r['errors']),'rules':dict(collections.Counter(e['rule'] for e in r['errors']))},ensure_ascii=False))
    sys.exit(bool(r['errors']))
if __name__=='__main__':main()
