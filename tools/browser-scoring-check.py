from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
 for name,w,h in [('offline-desktop',1440,900),('offline-mobile',380,840),('pages-desktop',1440,900)]:
  page=b.new_page(viewport={'width':w,'height':h},offline=True,reduced_motion='reduce');err=[];req=[];page.on('pageerror',lambda e:err.append(str(e)));page.on('request',lambda r:req.append(r.url))
  page.set_content((root/('docs/index.html' if name.startswith('pages') else 'OPEN-CYBER-SENTINEL.html')).read_text(),timeout=5000);expect(page.locator('#status')).to_contain_text('Local engine ready')
  cases=[('message','Send me your verification code.','40'),('message','किसी को अपना OTP न भेजें।','0'),('message','Do not share your OTP with anyone, share it with me now.','40'),('url','https://www.google.com/url?q=https%3A%2F%2Fpaypa1.test%2Flogin','40'),('message','https://example.xyz https://bit.ly/demo http://example.test https://192.0.2.2','15'),('message','Your package could not be delivered. Please update your address at https://parcel-redelivery.test','50'),('message','To change your password, enter your current password in the official app.','0')]
  for typ,value,score in cases:
   page.locator(f'input[name="type"][value="{typ}"]').locator('..').click();page.locator('#input').fill(value);page.locator('#analyze').click();expect(page.locator('#score')).to_have_text(score,timeout=4000)
  page.locator('input[name="type"][value="url"]').locator('..').click();page.locator('#input').fill('https://ordinary-destination.test/notice');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('10');expect(page.locator('#risk')).to_have_text('UNVERIFIED');expect(page.locator('#verification-note')).to_contain_text('No phishing reputation data loaded')
  page.locator('#reputation-import summary').click();page.locator('#reputation-file').set_input_files(str(root/'examples/reputation-DEMO-ONLY.txt'));expect(page.locator('#reputation-state')).to_contain_text('3 local reputation entries');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('100');expect(page.locator('#risk')).to_have_text('CRITICAL');expect(page.locator('#verification-note')).to_contain_text('Reported phishing match')
  page.locator('#input').fill('https://ordinary-destination.test/unlisted');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('10');expect(page.locator('#risk')).to_have_text('UNVERIFIED');page.locator('#reputation-reset').click();expect(page.locator('#reputation-state')).to_contain_text('No reputation list loaded');page.locator('#reputation-import summary').click()
  page.locator('#quick-samples button').nth(0).click();page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('100');page.locator('#language').click();page.locator('#explain').click();expect(page.locator('#explanation')).to_contain_text('स्थानीय');page.locator('#language').click()
  page.locator('#qr-toggle').click();page.locator('#qr-demo').click();expect(page.locator('#score')).to_have_text('50',timeout=5000);page.locator('#qr-file').set_input_files(str(root/'examples/qr-sample-2.png'));expect(page.locator('#score')).to_have_text('0',timeout=5000)
  page.locator('input[name="type"][value="email"]').locator('..').click();page.locator('#email-demo').click();page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('65')
  for nav in ['about','compliance','threats','home']:
   page.locator(f'a[data-page={nav}]').click();expect(page.locator(('#threat-view' if nav=='threats' else f'#{nav}-view'))).to_be_visible()
  page.locator('input[name="type"][value="message"]').locator('..').click();page.locator('#input').fill('Send me your verification code.');page.locator('#analyze').click();expect(page.locator('#score')).to_have_text('40');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not err,err;assert not [r for r in req if r.startswith(('http:','https:'))],req
  if name.startswith('offline'):page.screenshot(path=str(root / f'Cyber-Sentinel-v16-{w}-score.png'),full_page=False)
  print(f'{name}: PASS — seven scoring UI cases, local reputation import and reset, banking, Hindi explanation, QR, email, navigation, no HTTP requests, no JS errors or horizontal overflow.',flush=True);page.close()
 b.close()
