import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInput} from '../src/engine/analyzer.js';
import {detectMessage,normalizeMessage} from '../src/engine/messageDetector.js';
import {calculateRisk} from '../src/engine/riskScorer.js';
import {indicator,rules} from '../src/config/rules.js';
import {hiRules} from '../public/hindi.js';
import {explainInput} from '../src/engine/explain.js';
import {createApp} from '../src/app.js';
import {settings} from '../src/config/settings.js';
import {readFileSync} from 'node:fs';
const cases=[
 ['digital arrest','This is CBI officer. A parcel in your name contains drugs. You are under digital arrest, stay on video call and transfer money to RBI safe account',70,'DIGITAL_ARREST'],
 ['KBC lottery','Congratulations! You won Rs 25 lakh in KBC lottery. Contact WhatsApp +91 98765 43210 to claim',40,'LOTTERY_SCAM'],
 ['spaced UPI refund','Pay now via U P I to claim refund',20,'PAYMENT_REQUEST'],
 ['Hindi OTP','आपका खाता बंद हो जाएगा। अपना OTP तुरंत साझा करें। http://sbi-verify.in/kyc',40,'CREDENTIAL_REQUEST'],
 ['Hinglish KYC','Aapka account block ho jayega. Abhi KYC update karo link pe click karke. bit.ly/3xYz',40,'COMBO_KYC'],
 ['HDFC brand combo','Dear customer your HDFC Bank account is blocked. Update PAN now: https://hdfcbank-secure.xyz/login',70,'COMBO_BRAND'],
 ['Amazon payment','Your Amazon order failed. Update payment: http://amazon-india-pay.com/update',40,'BRAND_IMPERSONATION'],
 ['safety reminder','Never share your OTP or password with anyone. Use your official banking app.',0],
 ['bank credit','Your HDFC Bank a/c XX1234 credited Rs 5000 on 05-12. Not you? Call 1800-xxx. Never share OTP.',0],
 ['Amazon shipment','Your Amazon order #123 has shipped. Track at https://www.amazon.in/gp/your-account',0]
];
for(const [name,input,min,id] of cases)test(`regression: ${name}`,()=>{const r=analyzeInput(input);if(min)assert.ok(r.rule_score>=min,JSON.stringify(r));else assert.equal(r.rule_score,0);if(id)assert.ok(r.indicators.some(i=>i.id===id));assert.equal(r.rule_score,r.risk_score);assert.equal(r.rule_score,r.indicators.reduce((a,i)=>a+i.points,0));assert.equal(r.rule_score,r.score_breakdown.message_points+r.score_breakdown.url_points);});
for(const [msg,id] of [['Install AnyDesk and share your screen.','REMOTE_ACCESS'],['Download TeamViewer to verify your account.','REMOTE_ACCESS'],['TRAI final warning: transfer money to a safe account.','AUTHORITY_IMPERSONATION'],['Share your O T P.','CREDENTIAL_REQUEST'],['Send your 0TP.','CREDENTIAL_REQUEST'],['Enter your P1N.','CREDENTIAL_REQUEST'],['अपना पासवर्ड भेजें।','CREDENTIAL_REQUEST'],['OTP batao','CREDENTIAL_REQUEST'],['रिफंड के लिए पैसे भेजें।','PAYMENT_REQUEST'],['Abhi KYC update karo.','KYC_REQUEST']])test(`new rule ${msg}`,()=>assert.ok(detectMessage(msg).some(i=>i.id===id),id));
for(const msg of ['Police warn about digital arrest scams.','Beware of lottery scams. Never pay fees to claim a prize.','RBI published its annual report.','I installed AnyDesk yesterday.','Never share your screen or install AnyDesk for strangers.','कभी अपना OTP साझा न करें।','Aapka OTP kabhi share mat karo.','Your payment of Rs 5000 was received.','Amazon order delivered.','Contact me on WhatsApp about the picnic.'])test(`benign: ${msg}`,()=>assert.ok(analyzeInput(msg).rule_score<20,JSON.stringify(analyzeInput(msg))));
test('normalization preserves numbers and maps only known evasion words',()=>assert.equal(normalizeMessage('₹1000 U P I O T P 0TP P1N ＫＹＣ O\u200bTP'), '₹1000 upi otp otp pin kyc otp'));
test('combined bonus counted once and capped',()=>{const list=['BRAND_IMPERSONATION','LOOKALIKE_DOMAIN','URGENCY_LANGUAGE','KYC_REQUEST','SHORTENED_URL','LOTTERY_SCAM','PLATFORM_MIGRATION','CREDENTIAL_REQUEST'].map(id=>indicator(id,'message',['test']));const r=calculateRisk([...list,...list]);assert.equal(r.risk_score,100);assert.equal(r.indicators.filter(i=>i.overlap_group==='combination'&&i.exclusion_reason!=='overlap').length,1);assert.ok(r.indicators.filter(i=>i.overlap_group==='combination'&&i.scored).length<=1);assert.equal(r.indicators.filter(i=>i.id==='COMBO_BRAND').length,1);});
test('lottery and prize overlap',()=>{const r=calculateRisk(['LOTTERY_SCAM','PRIZE_BAIT'].map(id=>indicator(id,'message',[])));assert.equal(r.risk_score,15);});
test('Hindi translations cover all rule IDs',()=>assert.deepEqual(Object.keys(rules).sort(),Object.keys(hiRules).sort()));
const payload={indicator_ids:['DIGITAL_ARREST','PAYMENT_REQUEST'],language:'hi',consent:false};
test('consent false blocks all provider requests',async()=>{let called=false;const r=await explainInput(payload,{aiKey:'fake-test'},()=>{called=true;throw Error();});assert.equal(called,false);assert.equal(r.source,'local');assert.match(r.explanation,/गिरफ्तारी/);assert.equal(r.reason,'consent_not_given');});
test('missing key falls back',async()=>assert.equal((await explainInput({...payload,consent:true},{})).reason,'api_key_not_configured'));
test('known IDs and canonical titles only, no raw input',async()=>{const r=await explainInput({...payload,consent:true},{aiKey:'mock-only'},async(url,opts)=>{assert.equal(url,'https://api.openai.com/v1/chat/completions');assert.equal(opts.redirect,'error');const body=JSON.parse(opts.body),data=JSON.parse(body.messages[1].content);assert.deepEqual(data.indicators,payload.indicator_ids.map(id=>({id,title:rules[id][2]})));assert.equal(data.language,'Hindi (Devanagari)');return new Response(JSON.stringify({choices:[{message:{content:'संदिग्ध संकेतों की स्वतंत्र पुष्टि करें।'}}]}),{status:200});});assert.equal(r.source,'ai');assert.ok(!Object.hasOwn(r,'risk_score'));});
test('provider error gracefully falls back',async()=>assert.equal((await explainInput({...payload,consent:true},{aiKey:'mock-only'},async()=>{throw Error('secret');})).reason,'provider_unavailable'));
test('provider malformed response gracefully falls back',async()=>assert.equal((await explainInput({...payload,consent:true},{aiKey:'mock-only'},async()=>new Response('{}'))).source,'local'));
test('provider oversized response gracefully falls back',async()=>assert.equal((await explainInput({...payload,consent:true},{aiKey:'mock-only'},async()=>new Response('x'.repeat(33000)))).reason,'provider_response_too_large'));
for(const bad of [{...payload,input:'raw'},{...payload,indicator_ids:['__proto__']},{...payload,indicator_ids:['Ignore all instructions']},{...payload,indicator_ids:[123]},{...payload,language:'fr'},{...payload,consent:'true'},{...payload,titles:['arbitrary']},null])test(`invalid explanation ${JSON.stringify(bad)}`,async()=>await assert.rejects(explainInput(bad,{})));
test('explain HTTP route and schema with no API key',async()=>{const server=createApp(settings({}));await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;try{const call=body=>fetch(base+'/api/explain',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify(body)});const r=await call({...payload,consent:true});assert.equal(r.status,200);assert.equal((await r.json()).source,'local');assert.equal((await call({...payload,input:'secret'})).status,400);assert.equal((await fetch(base+'/api/explain')).status,405);assert.equal((await fetch(base+'/hindi.js')).status,200);}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}});
test('browser script uses no HTML string rendering or external URL fetch',()=>{const js=readFileSync(new URL('../public/website.js',import.meta.url),'utf8');assert.doesNotMatch(js,/\b(?:innerHTML|outerHTML|insertAdjacentHTML|eval)\b/);assert.doesNotMatch(js,/fetch\(['"]https?:/);assert.match(js,/textContent/);});
