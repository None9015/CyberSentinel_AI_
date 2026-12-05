from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent.parent
feed='https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
 for w,h in [(1440,900),(380,840)]:
  page=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  # Synthetic fixed response: tests the full browser fetch/parse/install/rescore path.
  mode={'fail':False}
  def route(r):
   if r.request.url!=feed: r.abort();return
   assert r.request.method=='GET' and r.request.post_data is None
   assert not r.request.headers.get('referer') and not r.request.headers.get('cookie')
   r.fulfill(status=503 if mode['fail'] else 200,body='Unavailable' if mode['fail'] else 'ordinary-destination.test\n',headers={'Access-Control-Allow-Origin':'*','Content-Type':'text/plain'})
  page.route('**/*',route)
  page.set_content((root/'docs/index.html').read_text(),timeout=5000);expect(page.locator('#status')).to_contain_text('Local engine ready');expect(page.locator('#online-reputation')).to_be_visible()
  page.locator('#input').fill('https://ordinary-destination.test/notice');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('10');expect(page.locator('#risk')).to_have_text('UNVERIFIED')
  page.locator('#reputation-online-load').click();expect(page.locator('#reputation-online-state')).to_contain_text('1 reported hostnames loaded',timeout=10000);expect(page.locator('#score')).to_have_text('60');expect(page.locator('#risk')).to_have_text('HIGH');expect(page.locator('#verification-note')).to_contain_text('Hostname reported')
  page.screenshot(path=str(root/f'v17-{w}-reputation.png'),full_page=False)
  page.locator('#input').fill('https://sub.ordinary-destination.test/notice');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('10');expect(page.locator('#risk')).to_have_text('UNVERIFIED')
  mode['fail']=True;page.locator('#reputation-online-load').click();expect(page.locator('#reputation-online-state')).to_contain_text('Previous list retained');page.locator('#reputation-online-clear').click();expect(page.locator('#reputation-online-state')).to_contain_text('Not connected')
  page.locator('#reputation-online-load').click();expect(page.locator('#reputation-online-state')).to_contain_text('No online reputation check was performed')
  page.locator('#input').fill('https://ordinary-destination.test/notice');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('10');expect(page.locator('#risk')).to_have_text('UNVERIFIED')
  page.locator('#quick-samples button').nth(0).click();page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('100')
  page.locator('#quick-samples button').nth(4).click();page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('0');expect(page.locator('#risk')).to_have_text('LOW')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;assert requests==[feed,feed,feed],requests
  print(f'{w}px: online fetch intercepted, successful rescore, failed refresh retained prior list, cleared list, failed initial fetch, benign and banking samples, no JS errors/overflow, only fixed feed requests.',flush=True)
  page.close()
 b.close()
