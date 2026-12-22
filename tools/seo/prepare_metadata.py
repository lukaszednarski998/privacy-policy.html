#!/usr/bin/env python3
"""Prepare review copies and patches. Never edits the input checkouts or publishes.
Requires lxml and seo_check.py beside this file. Refuses a nonempty output directory.
"""
from pathlib import Path
from html import escape
import argparse,copy,difflib,hashlib,json,re,shutil,subprocess
from lxml import html,etree
from seo_check import LANGS,BASE,suffix,product_id,canonical,meta
SCRIPT=re.compile(r'(<script\b[^>]*\btype=[\"\']application/ld\+json[\"\'][^>]*>)(.*?)(</script\s*>)',re.I|re.S)
def dump(o):return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--main',required=True,type=Path);p.add_argument('--watch',required=True,type=Path);p.add_argument('--output',required=True,type=Path);p.add_argument('--date',required=True);a=p.parse_args()
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',a.date):p.error('Use YYYY-MM-DD for the real preparation/deployment date.')
    out=a.output.resolve()
    if out.exists() and any(out.iterdir()):p.error('Output directory must be empty.')
    out.mkdir(parents=True,exist_ok=True)
    originals={'privacy-policy.html':a.main.resolve(),'lukaszednarski998.github.io':a.watch.resolve()};changes=[];modified_urls=set()
    for repo,src in originals.items():
        dst=out/repo
        for f in src.rglob('*'):
            if '.git' in f.parts or not f.is_file() or f.suffix not in {'.html','.xml','.txt','.json','.js','.py','.yml','.yaml'}:continue
            target=dst/f.relative_to(src);target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,target)
    def save(repo,rel,text):
        src=originals[repo]/rel;dst=out/repo/rel;before=src.read_bytes();after=text.encode()
        if before==after:return
        if rel.endswith('.html'):
            # HTML body is preserved byte for byte except non-visible JSON-LD script blocks.
            clean=lambda s:SCRIPT.sub('',s).split('<body',1)[1]
            assert clean(before.decode())==clean(text),rel+': body changed'
            d=html.fromstring(text);modified_urls.update(canonical(d))
        dst.write_bytes(after);changes.append({'repository':repo,'path':rel,'before_sha256':sha(before),'after_sha256':sha(after),'bytes_before':len(before),'bytes_after':len(after)})
    for repo,folder in [('privacy-policy.html',''),('lukaszednarski998.github.io','watch-games-world/')]:
        for lang in LANGS:
            rel=folder+'index'+suffix(lang)+'.html';src=originals[repo]/rel;text=src.read_text();d=html.fromstring(text);url=canonical(d)[0]
            cards=d.xpath('//article[@data-catalog-id]');ids=list(dict.fromkeys(c.get('data-catalog-id') for c in cards))
            def repl(m):
                o=json.loads(m[2])
                if '@graph' in o:
                    o['@graph']=[n for n in o['@graph'] if n.get('@type')!='ItemList']
                elif o.get('@type')=='ItemList':
                    items={product_id(n['item']['url'],lang):n for n in o['itemListElement']}
                    assert set(items)==set(ids),rel
                    o['itemListElement']=[dict(copy.deepcopy(items[pid]),position=i) for i,pid in enumerate(ids,1)]
                    o['@id']=url+'#catalog';o['numberOfItems']=len(ids)
                elif o.get('@type')=='WebSite' and repo=='privacy-policy.html':
                    o['@id']=BASE+'privacy-policy.html/#website'
                    page={'@type':'CollectionPage','@id':url+'#webpage','url':url,'name':d.xpath('//title/text()')[0],'description':meta(d,'description')[0],'inLanguage':lang,'isPartOf':{'@id':o['@id']},'mainEntity':{'@id':url+'#catalog'}}
                    o={'@context':'https://schema.org','@graph':[o,page]}
                return m[1]+dump(o)+m[3]
            text=SCRIPT.sub(repl,text)
            if repo=='privacy-policy.html' and lang=='en':
                seen=set()
                def dedup(m):
                    node=html.fragment_fromstring(m[0]);key=node.get('property')
                    if key not in {'og:title','og:description','og:type','og:url'}:return m[0]
                    if key in seen:return ''
                    seen.add(key);return m[0]
                head,tail=text.split('</head>',1);head=re.sub(r'<meta\b[^>]*>',dedup,head,flags=re.I);text=head+'</head>'+tail
            save(repo,rel,text)
    # Add reciprocal language links and a page list to the existing auxiliary indexes.
    repo='privacy-policy.html'
    for lang in LANGS:
        rel='apps/index'+suffix(lang)+'.html';text=(originals[repo]/rel).read_text();d=html.fromstring(text);url=canonical(d)[0];base=BASE+'privacy-policy.html/apps/'
        alts=''.join('<link rel="alternate" hreflang="'+l+'" href="'+base+'index'+suffix(l)+'.html">' for l in LANGS)
        alts+='<link rel="alternate" hreflang="x-default" href="'+base+'index.html">'
        cards=d.xpath('//article[@data-catalog-id]')
        elements=[{'@type':'ListItem','position':i,'item':{'@type':'WebPage','name':c.xpath('.//h3')[0].text_content(),'url':base+c.xpath('.//h3/a/@href')[0]}} for i,c in enumerate(cards,1)]
        graph={'@context':'https://schema.org','@graph':[{'@type':'CollectionPage','@id':url+'#webpage','url':url,'name':d.xpath('//title/text()')[0],'description':meta(d,'description')[0],'inLanguage':lang,'mainEntity':{'@id':url+'#catalog'}},{'@type':'ItemList','@id':url+'#catalog','numberOfItems':len(elements),'itemListElement':elements}]}
        text=text.replace('</head>',alts+'<script type="application/ld+json">'+dump(graph)+'</script></head>',1)
        save(repo,rel,text)
    # Remove catalog aliases from sitemap entries; keep the aliases and canonical tags themselves.
    alias_slugs=('arvion-breakout-wear-os','arvion-my-pet-3d-wear-os','checkers-royal-wear-os','royal-chess-wear-os','snake-wear-os')
    aliases={BASE+'privacy-policy.html/apps/'+s+suffix(l)+'.html' for s in alias_slugs for l in LANGS}
    for f in originals[repo].glob('sitemap*'):
        if f.suffix not in {'.xml','.txt'} or f.name=='sitemap-test.txt':continue
        text=f.read_text()
        if f.suffix=='.xml':
            def entry(m):
                block=m[0];node=etree.fromstring(block.encode());loc=next((x for x in node.iter() if etree.QName(x).localname=='loc'),None)
                if loc is None:return block
                u=loc.text
                if u in aliases:return ''
                if u==BASE+'privacy-policy.html/apps/':
                    new=u+'index.html';block=block.replace(u,new,1);u=new
                if u in modified_urls:block=re.sub(r'<lastmod>.*?</lastmod>','<lastmod>'+a.date+'</lastmod>',block)
                return block
            text=re.sub(r'<url\b[^>]*>.*?</url>',entry,text,flags=re.S)
        else:
            text=''.join(line for line in text.splitlines(keepends=True) if line.strip() not in aliases)
            text=text.replace(BASE+'privacy-policy.html/apps/\n',BASE+'privacy-policy.html/apps/index.html\n')
        save(repo,f.name,text)
    repo='lukaszednarski998.github.io';rel='watch-games-world/sitemap.xml';text=(originals[repo]/rel).read_text()
    text=re.sub(r'<lastmod>[^<]+</lastmod>','<lastmod>'+a.date+'</lastmod>',text);save(repo,rel,text)
    rel='sitemap.xml';text=(originals[repo]/rel).read_text();text=re.sub(r'(<loc>'+re.escape(BASE+'watch-games-world/sitemap.xml')+r'</loc>\s*<lastmod>)[^<]+',lambda m:m[1]+a.date,text);save(repo,rel,text)
    manifest={'prepared_date':a.date,'remote_writes':False,'body_changes':False,'bases':{repo:subprocess.check_output(['git','-C',str(src),'rev-parse','HEAD'],text=True).strip() for repo,src in originals.items()},'changes':changes}
    (out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    for repo in originals:
        pieces=[]
        for c in changes:
            if c['repository']!=repo:continue
            rel=c['path']
            result=subprocess.run(['git','diff','--no-index','--',str(originals[repo]/rel),str(out/repo/rel)],capture_output=True,text=True)
            if result.returncode not in (0,1):raise RuntimeError(result.stderr)
            patch=result.stdout
            patch=re.sub(r'^diff --git .*$',lambda m:'diff --git a/'+rel+' b/'+rel,patch,count=1,flags=re.M)
            patch=re.sub(r'^--- .*$',lambda m:'--- a/'+rel,patch,count=1,flags=re.M)
            patch=re.sub(r'^\+\+\+ .*$',lambda m:'+++ b/'+rel,patch,count=1,flags=re.M)
            pieces.append(patch)
        (out/(repo+'.patch')).write_text(''.join(pieces))
    print(json.dumps({'changed_files':len(changes),'by_repo':{r:sum(c['repository']==r for c in changes) for r in originals}}))
if __name__=='__main__':main()
