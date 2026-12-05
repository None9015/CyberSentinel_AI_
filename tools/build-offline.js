import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {domainToASCII} from 'node:url';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const strip=s=>s.replace(/^import .*;\s*$/gm,'').replace(/^export\s+/gm,'');
const sets=[[],[],[]];
for(const line of read('src/config/public-suffix-list.dat').split('\n')){const r=line.trim();if(!r||r.startsWith('//'))continue;const i=r.startsWith('!')?2:r.startsWith('*.')?1:0;const ascii=domainToASCII(r.replace(/^!|^\*\./g,''));if(ascii)sets[i].push(ascii.toLowerCase());}
// The same WHATWG URL parser canonicalizes IP addresses before this check.
const adapter=String.raw`
function isIP(host){return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)&&host.split('.').every(x=>Number(x)<=255)?4:host.includes(':')&&/^[:\da-f]+$/i.test(host)?6:0;}
// RFC 3492 Bootstring decoding, bounded to validated DNS label sizes.
function decodeLabel(label){if(!label.startsWith('xn--')||label.length>63)return label;const s=label.slice(4),out=[];let n=128,i=0,bias=72,pos=0;const cut=s.lastIndexOf('-');if(cut>=0){for(const ch of s.slice(0,cut))out.push(ch.codePointAt(0));pos=cut+1;}while(pos<s.length){const old=i;let w=1;for(let k=36;;k+=36){if(pos>=s.length)return label;const c=s.charCodeAt(pos++);const digit=c>=97&&c<=122?c-97:c>=48&&c<=57?c-22:36;if(digit>=36||digit>Math.floor((2147483647-i)/w))return label;i+=digit*w;const t=k<=bias?1:k>=bias+26?26:k-bias;if(digit<t)break;if(w>Math.floor(2147483647/(36-t)))return label;w*=36-t;}const len=out.length+1;let d=i-old;d=old===0?Math.floor(d/700):Math.floor(d/2);d+=Math.floor(d/len);let k=0;while(d>455){d=Math.floor(d/35);k+=36;}bias=k+Math.floor(36*d/(d+38));n+=Math.floor(i/len);i%=len;if(n>0x10ffff||(n>=0xd800&&n<=0xdfff))return label;out.splice(i,0,n);i++;}return String.fromCodePoint(...out);}
function domainToUnicode(host){return host.split('.').map(decodeLabel).join('.');}
`;
const domain=strip(read('src/utils/domain.js')).slice(strip(read('src/utils/domain.js')).indexOf('function domainParts'));
const inputError=strip(read('src/config/settings.js')).split('class InputError')[1];
const explain=strip(read('src/engine/explain.js'));const localExplain=explain.slice(explain.indexOf('function validateExplanation'),explain.indexOf('async function explainInput'));
const engine=[adapter,`const [exact,wild,exceptions]=${JSON.stringify(sets)}.map(x=>new Set(x));`,domain,'class InputError'+inputError,...['src/config/rules.js','src/utils/urls.js','src/config/reputation-data.js','src/engine/reputation.js','src/engine/messageDetector.js','src/engine/urlDetector.js','src/engine/riskScorer.js','src/engine/recommendations.js','src/engine/emailDetector.js','src/engine/analyzer.js','public/hindi.js','public/qr.js'].map(p=>strip(read(p))),localExplain].join('\n');
const local=String.raw`
async function offlineRequest(path,options={}){try{let output;if(path==='/api/health')output={success:true,status:'ok',engine_version:'1.7.0',external_requests:false,optional_ai_configured:false};else if(path==='/api/analyze'){const {input,type}=JSON.parse(options.body);output=analyzeInput(input,type);}else if(path==='/api/explain'){const {ids,language}=validateExplanation(JSON.parse(options.body));output={success:true,source:'local',language,explanation:localExplanation(ids,language)};}else throw new InputError('Unsupported operation.',404);return new Response(JSON.stringify(output),{status:200});}catch(e){return new Response(JSON.stringify({success:false,error:{message:e instanceof InputError?e.message:'Analysis could not be completed.'}}),{status:e instanceof InputError?e.status:500});}}
`;
let ui=strip(read('public/website.js')).replace(/\bfetch\(/g,'offlineRequest(').replace(' Engine online',' Local engine ready').replace(' Engine offline',' Local engine unavailable');
ui+=`\n$('reputation-import').hidden=false; initReputationImport(); $('ai-consent').disabled=true; $('ai-consent').checked=false;`;
const intel=strip(read('public/intel.js'));
const liveIntel=strip(read('public/live-intel.js'));
let script=`'use strict';\n(()=>{\n${engine}\n${local}\n${ui}\n${intel}\ninitIntel();\n})();`;
const liveRep=strip(read('public/live-reputation.js'));
const hostedScript=`'use strict';\n(()=>{\n${engine}\n${local}\n${ui}\n${intel}\n${liveIntel}\n${liveRep}\ninitLiveReputation();\n})();`;
if(/<\/script/i.test(script))throw Error('Unsafe script delimiter');
const css=read('public/styles.css');
if(/<\/style/i.test(css))throw Error('Unsafe style delimiter');
const hash=s=>createHash('sha256').update(s).digest('base64');
let html=read('public/index.html').replace('<link rel="stylesheet" href="/styles.css">',()=>`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash(script)}'; style-src 'sha256-${hash(css)}'; connect-src 'none'; img-src data: blob:; base-uri 'none'; form-action 'none'; object-src 'none'"><style>${css}</style>`).replace('<script type="module" src="/website.js"></script>','').replace('<script type="module" src="/live-intel.js"></script>','').replace('href="/"','href="#"').replace('Local analysis. Optional AI, only with consent.','100% local analysis. No server or internet needed.').replace('स्थानीय जांच। AI केवल अनुमति से।','पूरी तरह स्थानीय जांच। इंटरनेट की जरूरत नहीं।').replace('Allow optional AI provider to receive indicator IDs and titles only (no message, URL or evidence).','External AI is disabled in this offline edition. English and Hindi local explanations are available.').replace('AI सेवा को केवल संकेतों के नाम और ID भेजने की अनुमति दें। मूल संदेश, लिंक या प्रमाण नहीं भेजे जाएंगे।','इस ऑफलाइन संस्करण में बाहरी AI बंद है। स्थानीय स्पष्टीकरण उपलब्ध है।').replace('59 indicators · Offline scoring · Opt-in AI','59 indicators · Offline scoring · Local explanations').replace('59 संकेत · स्थानीय स्कोर · वैकल्पिक AI','59 संकेत · स्थानीय स्कोर · स्थानीय स्पष्टीकरण').replace('</body>',()=>`<script>${script}</script></body>`);
// No network-capable API implementation is included in the offline HTML.
const notice='\n<!-- Bundled Public Suffix List (Mozilla Public License 2.0). Source and license: https://publicsuffix.org/list/ and https://mozilla.org/MPL/2.0/. Full license follows.\n'+read('src/config/PSL-LICENSE.md').replaceAll('--','—')+'\n-->\n';
writeFileSync(new URL('../OPEN-CYBER-SENTINEL.html',import.meta.url),html+notice);
writeFileSync(new URL('../OPEN-SCAMSHIELD.html',import.meta.url),html+notice);

// Publish only the browser bundle, not the server or environment files.
mkdirSync(new URL('../docs/',import.meta.url),{recursive:true});
if(/<\/script/i.test(hostedScript))throw Error('Unsafe hosted script delimiter');
const hostedHtml=html.replace(`sha256-${hash(script)}`,`sha256-${hash(hostedScript)}`).replace("connect-src 'none'",'connect-src https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt').replace(`<script>${script}</script>`,()=>`<script>${hostedScript}</script>`);
writeFileSync(new URL('../docs/index.html',import.meta.url),hostedHtml+notice);
writeFileSync(new URL('../docs/.nojekyll',import.meta.url),'');

writeFileSync(new URL('../OPEN-ONLINE.html',import.meta.url),hostedHtml+notice);
