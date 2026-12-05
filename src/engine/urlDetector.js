import {domainToUnicode} from 'node:url';
import {reputationMatch,reputationInfo,hostReputationMatch} from './reputation.js';
import {normalizeUrl} from '../utils/urls.js';
import {domainParts,isWithin,skeleton,distance} from '../utils/domain.js';
import {calculateRisk} from './riskScorer.js';
import {indicator,trustedDomains,suspiciousTlds,shorteners} from '../config/rules.js';
// Registry is a local spelling reference, not a certificate of safety.
const official=Object.values(trustedDomains).flat();
const genericAliases=new Set(['bank','live','office']);
const brands=Object.entries(trustedDomains).map(([brand,domains])=>[brand,[...new Set([brand,...domains.map(d=>domainParts(d).label)])].filter(x=>x&&!genericAliases.has(x))]);
const lureTokens=/^(?:login|signin|verify|verification|secure|support|account|customer|care|billing|kyc|update|reward|refund|payment|pay|password|reset|unlock)$/i;
const lureWords=s=>s.split(/[.-]/).filter(w=>lureTokens.test(w));
const sensitiveTokens=/(?:^|[\/_.-])(?:login|signin|verify|verification|kyc|password|reset|account|update|payment|pay|refund|unlock|secure|billing|support)(?:[\/_.-]|$)/i;
function decodeOnce(s){try{return decodeURIComponent(s);}catch{return s;}}
function swap(a,b){if(a.length!==b.length)return false;let mismatch=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mismatch.push(i);return mismatch.length===2&&mismatch[1]===mismatch[0]+1&&a[mismatch[0]]===b[mismatch[1]]&&a[mismatch[1]]===b[mismatch[0]];}
export function safeHostname(host,ip){if(ip)return host;return host.split('.').map(s=>s.length>24||/\d{4,}/.test(s)||/^(?:token|secret|password|otp|pin|session|key)[-\d]/i.test(s)?'[redacted]':s).join('.');}
export function detectURL(input,{inspectRedirect=true}={}){
 const {parsed,host,ip,explicit,raw,invisible}=normalizeUrl(input),indicators=[];
 const add=(id,...e)=>indicators.push(indicator(id,'url',e));
 const display=safeHostname(host,ip),parts=ip?null:domainParts(host),unicode=ip?'':domainToUnicode(host);
 const trusted=!ip&&official.some(d=>isWithin(host,d));
 const path=decodeOnce(parsed.pathname),sensitive=sensitiveTokens.test(path),hostLure=lureWords(host).length>0;
 let brandSub=false,matchedBrand=null,weakBrand=null,brandLure=false;
 if(reputationMatch(input))add('REPUTATION_MATCH','Exact URL matches locally loaded phishing reputation list');
 if(!ip&&hostReputationMatch(host))add('HOST_REPUTATION_MATCH','Exact hostname appears in community phishing list');
 if(ip)add('IP_ADDRESS',`IP destination: ${display}`);
 if(explicit&&parsed.protocol==='http:')add('HTTP_URL','Explicit HTTP scheme');
 if(parsed.username||parsed.password||/^[a-z]+:\/\/[^/?#]*@/i.test(explicit?raw:'https://'+raw)){
  add('URL_CREDENTIALS','User information or @ separator in URL authority');
  const u=decodeOnce(parsed.username).toLowerCase();
  if(/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(u)&&!isWithin(host,u)&&(official.some(d=>isWithin(u,d))||(domainParts(u).known&&sensitive)))add('URL_AUTHORITY_DECEPTION','Domain-like user information before @ differs from the destination');
 }
 if(!ip){
  const rawLabel=domainToUnicode(parts.label);const sk=skeleton(rawLabel);const visualI=skeleton(rawLabel.replace(/1/g,'i'));
  if(!trusted){
   for(const [brand,names] of brands){
    const strongLabel=(x,b)=>x===b||swap(x,b)||(x.split('-').includes(b)&&lureWords(x).some(w=>w!==b))||(x.startsWith(b)&&lureTokens.test(x.slice(b.length)))||(b.length>=5&&x.startsWith(b)&&/^(?:customer|support|secure|login|signin|verify|billing|account|kyc|pay|update)(?:-|$|care|service|support|login|verify)/.test(x.slice(b.length)))||(b.length>=5&&distance(x,b)<=1&&(hostLure||suspiciousTlds.has(parts.suffix)));
    const match=names.some(b=>strongLabel(sk,b)||(visualI!==sk&&strongLabel(visualI,b))||(b.length>=3&&sk.includes('-')&&sk.replaceAll('-','')===b&&(sensitive||hostLure)))||(sensitive&&trustedDomains[brand].some(d=>sk===d.replaceAll('.','-')));
    const sub=parts.subdomains.some(s=>{const x=skeleton(domainToUnicode(s));return names.some(b=>x===b||(x.split('-').includes(b)&&lureWords(x).some(w=>w!==b)));});
    if(match||sub){matchedBrand=brand;brandSub=sub;brandLure=names.some(b=>sk.startsWith(b)&&lureTokens.test(sk.slice(b.length)));break;}
    if(!weakBrand&&names.some(b=>b.length>=5&&distance(sk,b)<=1))weakBrand=brand;
   }
   if(matchedBrand)add('LOOKALIKE_DOMAIN',`Brand resemblance: ${matchedBrand}`);
   else if(weakBrand)add('DOMAIN_SIMILARITY',`Similar spelling: ${weakBrand}`);
  }
  if(!trusted&&official.some(d=>('.'+host).includes('.'+d+'.')))add('URL_DOMAIN_IN_SUBDOMAIN','Full reference domain occurs inside an unrelated hostname');
  const mixed=unicode.split('.').some(s=>[/\p{Script=Latin}/u,/\p{Script=Cyrillic}/u,/\p{Script=Greek}/u].filter(r=>r.test(s)).length>1);
  if(mixed||invisible)add('UNICODE_DECEPTION',mixed?'Mixed scripts within a hostname label':'Invisible formatting character in URL');
  if(host.split('.').some(s=>s.startsWith('xn--')))add('PUNYCODE','Punycode hostname label');
  if(parts.subdomains.length>=4||brandSub||(!trusted&&parts.subdomains.some(s=>/^(?:login|verify|secure|kyc|account)$/.test(s))))add('SUSPICIOUS_SUBDOMAINS',brandSub?'Brand in subdomain of unrelated destination':`Subdomain count: ${parts.subdomains.length}`);
  const tld=host.split('.').at(-1);if(suspiciousTlds.has(tld))add('SUSPICIOUS_TLD',`Extension: .${tld}`);
  if(shorteners.some(d=>isWithin(host,d)))add('SHORTENED_URL','Known shortening service');
 }else if(invisible)add('UNICODE_DECEPTION','Invisible formatting character in URL');
 if(raw.length>200)add('LONG_URL',`URL length: ${raw.length} characters${raw.length>500?' (over 500)':''}`);
 const encoding=(raw.match(/%[\da-f]{2}/gi)||[]).length,params=[...parsed.searchParams.keys()];
 const redirect=params.some(k=>/^(?:redirect|redirect_uri|return|returnurl|next|url|continue|destination)$/i.test(k));
 const risky=indicators.some(i=>['LOOKALIKE_DOMAIN','UNICODE_DECEPTION','SUSPICIOUS_TLD','IP_ADDRESS','URL_CREDENTIALS','SUSPICIOUS_SUBDOMAINS'].includes(i.id));
 if((sensitive&&risky)||encoding>=12||params.length>20||(!trusted&&redirect))add('URL_PATTERN',encoding>=12?'Repeated percent encoding':params.length>20?'Over 20 query parameters':!trusted&&redirect?'Redirect-related query parameter':'Sensitive path with suspicious destination');
 if(matchedBrand&&(sensitive||hostLure||brandLure))add('URL_BRAND_LOGIN','Brand resemblance and account, verification or payment wording on the same link');
 else if(!trusted&&!ip&&!matchedBrand&&sensitive){const words=lureWords(domainToUnicode(host));const pathCues=new Set(path.toLowerCase().split(/[^a-z]+/).filter(w=>lureTokens.test(w)));if(words.length>=2||(words.length>=1&&/(?:kyc|password|reset|refund|unlock)/i.test(path))||(suspiciousTlds.has(parts.suffix)&&pathCues.size>=2))add('UNVERIFIED_LOGIN','Unfamiliar domain combines account or payment cues with a sensitive path');}
 const publicHost=['github.io','pages.dev','netlify.app','vercel.app','web.app','firebaseapp.com','forms.gle','sites.google.com','docs.google.com','workers.dev','wixsite.com','blogspot.com'].some(d=>isWithin(host,d));
 if(publicHost&&(sensitive||hostLure))add('URL_SENSITIVE_HOSTED','Sensitive-action wording on a public hosting or form service');
 // Inspect an explicit destination embedded in a recognized redirect parameter, never fetch it.
 if(inspectRedirect){let inspected=0;for(const [k,v] of parsed.searchParams){if(!/^(?:redirect|redirect_uri|return|returnurl|next|url|continue|destination|target|redirect_url|q)$/i.test(k)||!/^https?:\/\//i.test(v)||v.length>4096||(k.toLowerCase()==='q'&&!/^\/url\/?$/i.test(path)))continue;if(++inspected>5)break;try{const destination=detectURL(v,{inspectRedirect:false});if(calculateRisk(destination.indicators).risk_score>=40){add('URL_REDIRECT_RISK','Recognized redirect parameter contains a destination with strong warning signs');break;}}catch{}}} 
 if(!trusted&&!ip&&!indicators.length&&new Set(lureWords(domainToUnicode(host))).size>=2)add('UNVERIFIED_LOGIN','Multiple distinct sensitive-action words in an unfamiliar hostname');
 if((!trusted||publicHost)&&!indicators.length)add('URL_UNVERIFIED','No configured structural warning; unfamiliar destination');
 const reputation=reputationInfo();
 return {reputation_status:indicators.some(i=>i.id==='REPUTATION_MATCH')?'listed_phishing':indicators.some(i=>i.id==='HOST_REPUTATION_MATCH')?'listed_hostname':(reputation.entries||reputation.hosts.entries)?'not_listed_unverified':'no_reputation_data',hostname:display,registrable_domain:parts?.registrable?safeHostname(parts.registrable,0):null,indicators,trusted_reference:trusted&&!publicHost,matched_brand:matchedBrand};
}
