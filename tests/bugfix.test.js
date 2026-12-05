import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {analyzeInput} from '../src/engine/analyzer.js';
import {extractURLs} from '../src/utils/urls.js';
import {classifyQR} from '../public/qr.js';
import {createApp} from '../src/app.js';
import {settings} from '../src/config/settings.js';
const cases=[
 ['ordinary alert punctuation','Alert:', 'message',0],
 ['comma-separated URLs in prose','Visit https://example.com,https://paypa1.test/login','auto',45],
 ['comma-separated standalone URLs','https://example.com,https://paypa1.test/login','auto',45],
 ['semicolon-separated URLs','Visit https://example.com;https://paypa1.test/login','auto',45],
 ['trusted link cannot hide unverified link','Update your account now or it will be blocked. Visit https://google.com and https://verify-account.test/','auto',40],
 ['bare IPv4 in prose','Visit 192.0.2.45','auto',15],
 ['pasted standalone URL punctuation','https://paypa1.test/login,','auto',45],
 ['pasted host punctuation','https://example.com,','auto',10],
 ['bare IPv6 in prose','Visit [2001:db8::1]','auto',15],
 ['bare IPv6 with path','Visit [2001:db8::1]/login','auto',20],
 ['fullwidth DNS separators','Visit paypa1\uff0etest/login','auto',40],
 ['ordinary URLs with comma in path','https://example.com/a,b','url',10],
 ['safe security advice','Never share your OTP with anyone.','auto',0],
];
const bundles=['OPEN-CYBER-SENTINEL.html','docs/index.html'].map(file=>{const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');const js=html.split('<script>')[1].split('</script>')[0];const ctx=vm.createContext({URL,Response});vm.runInContext(js.slice(0,js.indexOf('const $=id=>'))+'\nglobalThis.analyze=analyzeInput;globalThis.qr=classifyQR;})();',ctx);return ctx;});
for(const [name,input,type,min] of cases)test('bug regression: '+name,()=>{const r=analyzeInput(input,type);assert.ok(r.risk_score>=min);if(min===0)assert.equal(r.risk_score,0);if(name==='ordinary alert punctuation')assert.equal(r.input_type,'message');if(name.includes('separated'))assert.equal(r.detected_urls.length,2);for(const ctx of bundles)assert.deepEqual(JSON.parse(JSON.stringify(ctx.analyze(input,type))),r);});
test('IPv6 wrappers and punctuation',()=>assert.deepEqual(extractURLs('See ([2001:db8::1]/login).'),['[2001:db8::1]/login']));
for(const input of ['https:example.com','javascript:alert(1)','custom://example.com'])test('malformed or unsupported explicit scheme: '+input,()=>assert.throws(()=>analyzeInput(input)));
for(const input of ['upi://pay?pa=demo%40test&am=100&am=1','upi://pay?pa=demo%40test&cu=USD&am=499','upi://pay?pa=demo%40test&cu=INR&cu=USD','upi://pay?pa=demo%0a%40test','upi://pay?pa=demo%E2%80%AE%40test','upi://pay?pa=demo%40test&am=invalid','upi://pay?pa=demo%40test&am=0','upi://pay?pa=demo%40test&am=-20','upi://pay/other?pa=demo%40test','upi://pay?pa=demo%40test#other'])test('ambiguous or invalid UPI rejected: '+input,()=>{assert.equal(classifyQR(input).kind,'unsupported');for(const ctx of bundles)assert.equal(ctx.qr(input).kind,'unsupported');});
test('valid UPI with no preset amount',()=>assert.deepEqual(classifyQR('upi://pay?pa=demo%40test'),{kind:'upi',recipient:'demo@test',amount:null}));
test('valid INR UPI payment',()=>assert.deepEqual(classifyQR('upi://pay?pa=demo%40test&am=12.50&cu=INR'),{kind:'upi',recipient:'demo@test',amount:'12.50'}));
test('folded email header with hidden control rejected',()=>assert.throws(()=>analyzeInput('From: help@example.test\nAuthentication-Results: mx.test;\n spf=pass\u0000','email')));
test('folded legitimate header still parsed',()=>assert.equal(analyzeInput('From: alerts@hdfcbank.com\nAuthentication-Results: mx.test;\n spf=pass; dkim=pass; dmarc=pass','email').risk_score,0));
test('legacy offline alias stays synchronized',()=>assert.equal(readFileSync(new URL('../OPEN-SCAMSHIELD.html',import.meta.url),'utf8'),readFileSync(new URL('../OPEN-CYBER-SENTINEL.html',import.meta.url),'utf8')));
test('API version agrees with package version',async()=>{const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;const server=createApp(settings({}));await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base=`http://127.0.0.1:${server.address().port}`;const h=await(await fetch(base+'/api/health')).json();assert.equal(h.engine_version,version);for(const [input,type] of [['https://example.com','url'],['From: alerts@example.test\nSubject: hello','email']]){const r=await(await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input,type})})).json();assert.equal(r.metadata.engine_version,version);}}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}});
