import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {analyzeInput} from '../src/engine/analyzer.js';
import {createApp} from '../src/app.js';
import {settings} from '../src/config/settings.js';
const base='From: HDFC Bank Support <support@hdfcbank-secure.test>\nReply-To: help@reply-service.test\nReturn-Path: <bounce@mail-service.test>\nSubject: Account verification\nAuthentication-Results: mx.receiver.test; spf=fail; dkim=fail; dmarc=fail';
const good='From: alerts@hdfcbank.com\nReply-To: customer@hdfcbank.com\nAuthentication-Results: receiver.test; spf=pass; dkim=pass; dmarc=pass';
const cases=[
 ['multiple signals',base,65,'EMAIL_BRAND_DECEPTION'],
 ['legitimate-looking headers',good,0],
 ['missing results','From: person@example.test\nSubject: Hello',0,'EMAIL_AUTH_MISSING'],
 ['different reply domain','From: person@example.test\nReply-To: person@other.test',15,'EMAIL_REPLY_MISMATCH'],
 ['same registrable domain','From: user@a.example.co.in\nReply-To: user@b.example.co.in',0],
 ['legitimate mail service bounce domain','From: user@example.test\nReturn-Path: <bounce@mailer.test>',0,'EMAIL_RETURN_MISMATCH'],
 ['null bounce path','From: user@example.test\nReturn-Path: <>',0],
 ['duplicate From','From: a@example.test\nFrom: b@example.test',25,'EMAIL_FROM_CONFLICT'],
 ['duplicate Reply-To','From: a@example.test\nReply-To: a@example.test\nReply-To: b@other.test',25,'EMAIL_FROM_CONFLICT'],
 ['malformed sender','From: not-an-address\nSubject: hello',10,'EMAIL_FROM_UNCLEAR'],
 ['display name deception','From: SBI Support <help@unrelated.test>',25,'EMAIL_BRAND_DECEPTION'],
 ['domain impersonation','From: user@paypa1.test',25,'EMAIL_BRAND_DECEPTION'],
 ['genuine domain','From: SBI Support <help@sbi.co.in>',0],
 ['folded CRLF authentication','From: user@example.test\r\nAuthentication-Results: receiver.test;\r\n\tspf=fail;\r\n\tdkim=fail; dmarc=fail',25,'EMAIL_DMARC_FAIL'],
 ['SPF softfail','From: user@example.test\nAuthentication-Results: receiver.test; spf=softfail',10,'EMAIL_SPF_FAIL'],
 ['DKIM fail only','From: user@example.test\nAuthentication-Results: receiver.test; dkim=fail',10,'EMAIL_DKIM_FAIL'],
 ['conflicting reported results','From: user@example.test\nAuthentication-Results: mx1.test; spf=fail\nAuthentication-Results: mx2.test; spf=pass',10,'EMAIL_AUTH_CONFLICT'],
 ['comments not parsed as auth','From: user@example.test\nAuthentication-Results: receiver.test; spf=pass (note; dmarc=fail)',0],
 ['quoted values not parsed as auth','From: user@example.test\nAuthentication-Results: receiver.test; spf=pass reason="note; dmarc=fail"',0],
 ['body excluded','From: user@example.test\nSubject: hello\n\nAuthentication-Results: receiver.test; dmarc=fail\nReply-To: a@other.test',0,'EMAIL_AUTH_MISSING'],
 ['ARC reports not trusted','From: user@example.test\nARC-Authentication-Results: i=1; mx.test; dmarc=fail',0,'EMAIL_AUTH_MISSING'],
 ['display injection rendered as no raw text','From: <script>@example.test\nSubject: secret',10,'EMAIL_FROM_UNCLEAR'],
 ['benign third-party domain no brand match','From: Billing Team <billing@mailer.test>\nReply-To: help@shop.test\nAuthentication-Results: mx.test; spf=pass',15,'EMAIL_REPLY_MISMATCH'],
];
for(const [label,input,expected,id] of cases)test('email: '+label,()=>{const r=analyzeInput(input,'email');assert.equal(r.risk_score,expected,JSON.stringify(r.indicators));assert.equal(r.rule_score,r.risk_score);assert.equal(r.indicators.reduce((n,i)=>n+i.points,0),expected);assert.equal(r.score_breakdown.message_points,expected);assert.equal(r.email_header.verification_status,'unverified_pasted_headers');if(id)assert.ok(r.indicators.some(i=>i.id===id));});
test('email: explicit authentication states',()=>{assert.deepEqual(analyzeInput(base,'email').email_header.authentication,{spf:'fail',dkim:'fail',dmarc:'fail'});assert.deepEqual(analyzeInput(good,'email').email_header.authentication,{spf:'pass',dkim:'pass',dmarc:'pass'});});
test('email: privacy and no raw evidence',()=>{const r=analyzeInput('From: SecretName <unique-private@example.test>\nTo: private-receiver@example.test\nSubject: PrivateSecret123\nReceived: from internal.test by mail.test\nDKIM-Signature: b=SecretSignature;\nAuthentication-Results: receiver.test; dmarc=fail','email');assert.doesNotMatch(JSON.stringify(r),/SecretName|unique-private|private-receiver|PrivateSecret123|internal\.test|SecretSignature|receiver\.test/);});
test('email: auto detection',()=>assert.equal(analyzeInput(base).input_type,'email'));
for(const input of ['', 'not a header','x'.repeat(20001),'From: user@example.test\nnot a field','foo: bar'])test('email: rejects invalid header '+input.slice(0,20),()=>assert.throws(()=>analyzeInput(input,'email')));
test('email: offline and backend parity',()=>{const html=readFileSync(new URL('../docs/index.html',import.meta.url),'utf8');const script=html.split('<script>')[1].split('</script>')[0];const ctx=vm.createContext({URL,Response});vm.runInContext(script.slice(0,script.indexOf('const $=id=>'))+'\nglobalThis.analyze=analyzeInput;})();',ctx);for(const [,input] of cases)assert.deepEqual(JSON.parse(JSON.stringify(ctx.analyze(input,'email'))),analyzeInput(input,'email'));});
test('email: actual HTTP endpoint and request validation',async()=>{const server=createApp(settings({}));await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const endpoint=`http://127.0.0.1:${server.address().port}/api/analyze/email`;const post=body=>fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let r=await post({input:base});assert.equal(r.status,200);assert.deepEqual(await r.json(),analyzeInput(base,'email'));for(const bad of [{input:base,type:'url'},{input:base,extra:1},{input:42}]){r=await post(bad);assert.equal(r.status,400);}}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}});

test('email: auto does not ignore a malicious body after headers',()=>{const r=analyzeInput('From: sender@example.test\nSubject: Notice\n\nSend me your OTP immediately.');assert.equal(r.input_type,'message');assert.ok(r.indicators.some(i=>i.id==='CREDENTIAL_REQUEST'));});
test('email: malformed result token is not a pass',()=>assert.equal(analyzeInput('From: sender@example.test\nAuthentication-Results: mx.test; spf=pass-fail','email').email_header.authentication.spf,'not_reported'));
