#!/usr/bin/env python3
"""Read-only public Play listing check. No prices/ratings copied, no status edits.
Public visibility in PL/US is not a guarantee of installation on a particular device.
A failed request or missing app schema is UNKNOWN, never automatic unavailability.
"""
from pathlib import Path
from urllib.request import urlopen,Request
from urllib.parse import urlparse,parse_qs,urlencode
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import argparse,hashlib,json,ssl,os,sys
from lxml import html
EXPECTED_AUTHOR='Łukasz Bednarski STUDIO'
def classify(raw,http,pkg):
    try:
        d=html.fromstring(raw.decode('utf-8'));nodes=[json.loads(n) for n in d.xpath('//script[@type="application/ld+json"]/text()')]
        app=next((x for x in nodes if isinstance(x,dict) and x.get('@type')=='SoftwareApplication'),{})
    except (ValueError,TypeError,StopIteration,UnicodeError):app={}
    result={'result':'unknown','http':http,'title':app.get('name'),'author':app.get('author',{}).get('name')}
    actual=parse_qs(urlparse(app.get('url','')).query).get('id',[None])[0]
    if http==200 and app and actual==pkg:
        result['result']='confirmed' if result['author']==EXPECTED_AUTHOR else 'unexpected_author'
    elif http==200 and app and actual!=pkg:result['result']='package_mismatch'
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--main',required=True,type=Path);p.add_argument('--output',required=True,type=Path);p.add_argument('--review',type=Path);p.add_argument('--product',action='append');a=p.parse_args()
    sources={f.stem:json.loads(f.read_text()) for f in (a.main/'assets/catalog-20261219').glob('*.json')}
    overrides=json.loads(a.review.read_text()) if a.review else {}
    jobs=[];unverified=[];owner_not_on_sale=[]
    for id,product in sources.items():
        if a.product and id not in a.product:continue
        if overrides.get(id,{}).get('owner_status')=='not_on_sale':
            owner_not_on_sale.append(id);continue
        store=product.get('store') or overrides.get(id,{}).get('verified_store_url')
        if not store:unverified.append(id);continue
        pkg=parse_qs(urlparse(store).query).get('id',[None])[0]
        if not pkg:unverified.append(id);continue
        for country in ('PL','US'):jobs.append((id,pkg,country,bool(product.get('store'))))
    ctx=ssl.create_default_context(cafile=os.environ.get('CODEX_PROXY_CERT') or None)
    def fetch(t):
        id,pkg,country,in_catalog=t;url='https://play.google.com/store/apps/details?'+urlencode({'id':pkg,'hl':'en','gl':country});raw=b'';code=0;reason=None
        try:
            with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 (compatible; StudioCatalogAudit/1.0)'}),context=ctx,timeout=30) as r:raw=r.read();code=r.status
        except HTTPError as e:code=e.code;raw=e.read()
        except Exception as e:reason=type(e).__name__
        result=classify(raw,code,pkg)
        result.update({'product':id,'package':pkg,'country':country,'url':url,'checked_at':datetime.now(timezone.utc).isoformat(),'response_sha256':hashlib.sha256(raw).hexdigest(),'catalog_has_store_link':in_catalog,'network_error':reason})
        return result
    with ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(fetch,jobs))
    report={'checks':results,'unverified_without_known_package':unverified,'owner_not_on_sale':owner_not_on_sale,'policy':'No automatic product status changes. Unknown responses require retry and manual review; confirm regional/device availability in Play Console.'}
    a.output.write_text(json.dumps(report,ensure_ascii=False,indent=2));counts={k:sum(r['result']==k for r in results) for k in ('confirmed','unknown','unexpected_author','package_mismatch')}
    print(json.dumps({'products_without_known_package':len(unverified),'owner_not_on_sale':owner_not_on_sale,'results':counts,'catalog_status_review':sorted(set(r['product'] for r in results if r['result']=='confirmed' and not r['catalog_has_store_link']))},ensure_ascii=False))
    return int(any(r['result'] in ('unexpected_author','package_mismatch') for r in results))
if __name__=='__main__':sys.exit(main())
