#!/usr/bin/env python3
"""Read-only strict production gate; no deploy, credentials, redirects or stored bodies."""
import argparse, concurrent.futures, datetime, email.message, json, re, sys, urllib.request
from pathlib import Path

ORIGIN = 'https://abdulrahman-hajar-portfolio.onrender.com'
CANDIDATE = '5f03e757c7d0d54edfe135d2bc73020835df4d02'
BASELINE = '39d2ba5e4356a3ff3d10470d8838baaa4019fb73'
ROUTES = ('/', '/ar/', '/tr/', '/resume/', '/work/fitflow/', '/work/mizan/', '/work/bookhaven/', '/work/eventify/', '/work/venues-api/')
REQUIRED = {'x-content-type-options':'nosniff','x-frame-options':'deny','referrer-policy':'strict-origin-when-cross-origin','cross-origin-opener-policy':'same-origin','cross-origin-resource-policy':'same-origin'}
MAX_BYTES = 2 * 1024 * 1024
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def assess(route, status, headers, body, expected):
    checks = {}
    for key, value in REQUIRED.items():
        actual = headers.get_all(key, [])
        checks[key] = 'pass' if len(actual)==1 and actual[0].strip().lower()==value else 'missing' if not actual else 'mismatch'
    markers = re.findall(rb'data-deploy-commit="([a-f0-9]{40})"', body)
    marker_ok = len(markers)==1 and markers[0].decode()==expected
    types = headers.get_all('content-type', [])
    html_ok = len(types)==1 and types[0].split(';')[0].strip().lower()=='text/html'
    return {'route':route,'httpStatus':status,'headers':checks,'commitMatches':marker_ok,'html':html_ok,
            'pass':status==200 and marker_ok and html_ok and all(v=='pass' for v in checks.values())}

def probe(route, expected):
    try:
        opener=urllib.request.build_opener(NoRedirect())
        req=urllib.request.Request(ORIGIN+route,headers={'Accept':'text/html','Accept-Encoding':'identity','Cache-Control':'no-cache','User-Agent':'portfolio-v44-readonly-gate/1.0'})
        with opener.open(req,timeout=15) as res:
            if res.headers.get('Content-Encoding','identity').lower()!='identity':
                raise ValueError('unexpected encoding')
            body=res.read(MAX_BYTES+1)
            if len(body)>MAX_BYTES: raise ValueError('response too large')
            return assess(route,res.status,res.headers,body,expected)
    except Exception as exc:
        return {'route':route,'pass':False,'error':type(exc).__name__}

def self_test():
    def headers(skip=None, change=None, duplicate=None):
        h=email.message.Message(); h['Content-Type']='text/html; charset=utf-8'
        for k,v in REQUIRED.items():
            if k!=skip: h[k]=change[1] if change and change[0]==k else v
        if duplicate: h[duplicate]=REQUIRED[duplicate]
        return h
    body=f'<html data-deploy-commit="{CANDIDATE}"></html>'.encode()
    cases=[(200,headers(),body,True),(200,headers(skip='x-frame-options'),body,False),(200,headers(change=('cross-origin-opener-policy','same-origin-allow-popups')),body,False),(200,headers(duplicate='x-frame-options'),body,False),(503,headers(),body,False),(200,headers(),body.replace(CANDIDATE.encode(),BASELINE.encode()),False),(200,headers(),b'<html/>',False),(200,headers(),body+body,False)]
    for status,h,b,expected in cases: assert assess('/',status,h,b,CANDIDATE)['pass']==expected
    h=headers();h.replace_header('Content-Type','application/json');assert not assess('/',200,h,body,CANDIDATE)['pass']
    print('9/9 gate self-tests PASS')

def main():
    p=argparse.ArgumentParser();p.add_argument('--self-test',action='store_true');p.add_argument('--stage',choices=['before','after']);p.add_argument('--output',type=Path,default=Path('release-gate-report.json'));a=p.parse_args()
    if a.self_test: self_test();return 0
    if not a.stage: p.error('Use --self-test or --stage before/after')
    expected=BASELINE if a.stage=='before' else CANDIDATE
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: results=list(pool.map(lambda route:probe(route,expected),ROUTES))
    report={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'stage':a.stage,'expectedCommit':expected,'scope':'Read-only header and commit checks; not permission to deploy','pass':all(r['pass'] for r in results),'routes':results}
    a.output.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8');print(json.dumps(report,indent=2));return 0 if report['pass'] else 1
if __name__=='__main__': sys.exit(main())
