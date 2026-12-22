#!/usr/bin/env python3
"""Regression checks against review copies; source repositories are not modified."""
from pathlib import Path
import argparse,shutil,tempfile,json,re
from seo_check import audit
from availability_watch import classify,EXPECTED_AUTHOR
p=argparse.ArgumentParser();p.add_argument('--main',required=True,type=Path);p.add_argument('--watch',required=True,type=Path);a=p.parse_args()
with tempfile.TemporaryDirectory() as temp:
    root=Path(temp);m=root/'privacy-policy.html';w=root/'lukaszednarski998.github.io';shutil.copytree(a.main,m);shutil.copytree(a.watch,w)
    assert not audit(m,w)['errors'],'Clean proposal must pass'
    f=w/'watch-games-world/index-pl.html';original=f.read_text()
    cases=[
        ('broken-store-url',lambda s:s.replace('"installUrl":"https://play.google.com/store/apps/details?id=pl.arvion.realkart"','"installUrl":"https://play.google.com/store/apps/details?id=wrong.package"',1),'schema-store-url'),
        ('missing-hreflang',lambda s:re.sub(r'<link[^>]*hreflang="pl"[^>]*/?>','',s,count=1),'hreflang'),
        ('wrong-catalog-count',lambda s:s.replace('"numberOfItems":71','"numberOfItems":70',1),'catalog-size'),
        ('malformed-jsonld',lambda s:s.replace('"@graph":[','"@graph":[,',1),'json-syntax')]
    for name,change,rule in cases:
        updated=change(original);assert updated!=original,name+' mutation did not run';f.write_text(updated)
        result=audit(m,w);assert any(e['rule']==rule for e in result['errors']),name+' was not detected';print(name+': PASS');f.write_text(original)
    assert not audit(m,w)['errors']
    product=m/'assets/catalog-20261219/run-in-city-3d.json'
    before=product.read_text();record=json.loads(before);record['store']='https://play.google.com/store/apps/details?id=pl.arvion.runincity3d';product.write_text(json.dumps(record))
    assert any(e['rule']=='owner-availability' for e in audit(m,w)['errors'])
    product.write_text(before);print('owner-confirmed-not-on-sale: PASS')
# A consent/error page returning HTTP 200 must never be treated as an available app.
assert classify(b'<html><title>Before you continue</title></html>',200,'x')['result']=='unknown'
assert classify(b'<html>Not found</html>',404,'x')['result']=='unknown'
raw=json.dumps({'@type':'SoftwareApplication','name':'Example','url':'https://play.google.com/store/apps/details?id=x','author':{'name':EXPECTED_AUTHOR}},ensure_ascii=False).encode()
raw=b'<html><script type="application/ld+json">'+raw+b'</script></html>'
assert classify(raw,200,'x')['result']=='confirmed'
assert classify(raw,200,'y')['result']=='package_mismatch'
print('Play response classification: 4 cases PASS')
