import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {analyzeInput} from '../src/engine/analyzer.js';
import {riskCategory} from '../src/engine/riskScorer.js';
import {createApp} from '../src/app.js';
import {settings} from '../src/config/settings.js';
import {decodeQRMatrix,qrDemoMatrix,classifyQR} from '../public/qr.js';
const cases=JSON.parse(readFileSync(new URL('../examples/risk-band-audit.json',import.meta.url),'utf8'));
const bundles=['OPEN-CYBER-SENTINEL.html','docs/index.html'].map(file=>{
 const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const script=html.split('<script>')[1].split('</script>')[0];
 const ctx=vm.createContext({URL,Response});
 vm.runInContext(script.slice(0,script.indexOf('const $=id=>'))+'\nglobalThis.analyze=analyzeInput;})();',ctx);
 return ctx;
});
function verify(r,c){
 assert.ok(r.risk_score>=c.min&&r.risk_score<=c.max,`${c.label}: ${r.risk_score} outside [${c.min},${c.max}]`);
 assert.equal(r.risk_category,riskCategory(r.risk_score));assert.equal(r.rule_score,r.risk_score);
 assert.equal(r.indicators.reduce((n,i)=>n+i.points,0),r.risk_score);
 assert.equal(r.score_breakdown.message_points+r.score_breakdown.url_points,r.risk_score);
 assert.equal(r.score_breakdown.final_score,r.risk_score);
 const scored=r.indicators.filter(i=>i.scored);assert.equal(new Set(scored.map(i=>i.overlap_group)).size,scored.length);
 assert.ok(r.indicators.every(i=>i.points>=0&&i.points<=i.weight));
 for(const u of r.detected_urls)assert.equal(u.risk_category,riskCategory(u.risk_score));
}
for(const c of cases)test('risk bands: '+c.label,()=>{const r=analyzeInput(c.input,c.type);verify(r,c);for(const ctx of bundles)assert.deepEqual(JSON.parse(JSON.stringify(ctx.analyze(c.input,c.type))),r);});
test('multiple links cannot inflate scores, but findings remain visible',()=>{const r=analyzeInput('https://example.xyz https://bit.ly/demo http://example.test https://192.0.2.2','message');assert.equal(r.risk_score,15);assert.equal(r.detected_urls.length,4);assert.equal(r.metadata.scoring_url_index,3);assert.equal(r.indicators.find(i=>i.id==='SHORTENED_URL').exclusion_reason,'other_url');assert.equal(r.indicators.find(i=>i.id==='SHORTENED_URL').points,0);});
test('strongest link remains strongest after URL order changes',()=>{const a=analyzeInput('https://paypa1.test/login https://bit.ly/demo http://192.0.2.1','message');const b=analyzeInput('http://192.0.2.1 https://bit.ly/demo https://paypa1.test/login','message');assert.equal(a.risk_score,b.risk_score);assert.equal(a.risk_score,45);});
test('redirect evidence never discloses query values or credentials',()=>{const r=analyzeInput('https://example.test/redirect?next='+encodeURIComponent('https://paypal.com:SuperSecretPW@evil.test/login?token=SecretToken123'),'url');assert.ok(r.risk_score>=40);assert.ok(r.indicators.some(i=>i.id==='URL_REDIRECT_RISK'));assert.doesNotMatch(JSON.stringify(r),/SuperSecretPW|SecretToken123/);});
test('decoded QR risk matches the typed URL and both deployed bundles',()=>{const q=classifyQR(decodeQRMatrix(qrDemoMatrix));assert.equal(q.kind,'url');const r=analyzeInput(q.value,'url');assert.ok(r.risk_score>=40);for(const ctx of bundles)assert.deepEqual(JSON.parse(JSON.stringify(ctx.analyze(q.value,'url'))),r);});
test('live HTTP regression checks for all risk-band fixtures',async()=>{const server=createApp(settings({RATE_LIMIT:'200'}));await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const url=`http://127.0.0.1:${server.address().port}/api/analyze`;for(const c of cases){const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:c.input,type:c.type})});assert.equal(response.status,200,c.label);const r=await response.json();verify(r,c);assert.deepEqual(r,analyzeInput(c.input,c.type));}}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}});
