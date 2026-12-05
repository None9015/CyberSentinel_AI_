import {normalizeUrl} from '../utils/urls.js';
import {bundledReputation} from '../config/reputation-data.js';
// SHA-256 of WHATWG-normalized HTTP(S) URLs. URL.href is ASCII; fragments
// are retained because client-side routes can differ. Query order and
// path case are preserved; a match does not generalize to an entire domain.
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
export function hashURL(s){if(typeof s!=='string'||s.length>20000||/[^\x00-\x7f]/.test(s))throw Error('Invalid canonical URL');const b=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);b[s.length]=128;new DataView(b.buffer).setUint32(b.length-4,s.length*8);const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const W=new Uint32Array(64),v=new DataView(b.buffer);for(let o=0;o<b.length;o+=64){for(let j=0;j<16;j++)W[j]=v.getUint32(o+4*j);for(let j=16;j<64;j++){const x=W[j-15],y=W[j-2];W[j]=(W[j-16]+(rotr(x,7)^rotr(x,18)^(x>>>3))+W[j-7]+(rotr(y,17)^rotr(y,19)^(y>>>10)))>>>0;}let [a,c,d,e,f,g,h,i]=H;for(let j=0;j<64;j++){const t1=(i+(rotr(f,6)^rotr(f,11)^rotr(f,25))+((f&g)^(~f&h))+K[j]+W[j])>>>0,t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;i=h;h=g;g=f;f=(e+t1)>>>0;e=d;d=c;c=a;a=(t1+t2)>>>0;}[a,c,d,e,f,g,h,i].forEach((n,j)=>H[j]=(H[j]+n)>>>0);}return H.map(n=>n.toString(16).padStart(8,'0')).join('');}
function canonicalReputationURL(url){const {parsed}=normalizeUrl(url);return parsed.href;}
const MAX_FEED_CHARS=10000000,MAX_FEED_ROWS=50000;
// A pasted/downloaded list is an operator assertion, not a cryptographic proof.
// No network, localStorage, telemetry or raw feed URLs in reports.
export function parseReputationFeed(text,{maxChars=MAX_FEED_CHARS,maxRows=MAX_FEED_ROWS}={}){if(typeof text!=='string'||text.length>maxChars)throw Error('Feed exceeds 10 MB.');const clean=text.replace(/^\ufeff/,'').trim();let rows,source;if(clean.startsWith('[')){rows=JSON.parse(clean);if(!Array.isArray(rows))throw Error('Expected PhishTank JSON array.');source='operator-imported verified/online JSON';if(rows.length>maxRows)throw Error('Maximum 50,000 feed entries.');rows=rows.filter(r=>r&&['yes',true].includes(r.verified)&&['yes',true].includes(r.online)).map(r=>r.url);}else{source='operator-imported URL list';rows=clean.split(/\r?\n/);if(rows.length>maxRows)throw Error('Maximum 50,000 feed entries.');}const hashes=new Set();let rejected=0;for(const r of rows){if(typeof r!=='string'||!/^https?:\/\//i.test(r.trim())||r.length>4096){rejected++;continue;}try{hashes.add(hashURL(canonicalReputationURL(r)));}catch{rejected++;}}if(!hashes.size)throw Error('No valid reported phishing URLs found.');return {source,imported_at:new Date().toISOString(),hashes:[...hashes],rejected};}
let activeReputation={source:bundledReputation.source,imported_at:bundledReputation.imported_at,hashes:new Set(bundledReputation.hashes)};
export function installReputation(data){activeReputation={source:data.source,imported_at:data.imported_at,hashes:new Set(data.hashes)};return reputationInfo();}
export function resetReputation(){return installReputation(bundledReputation);}
export function reputationInfo(){return {source:activeReputation.source,imported_at:activeReputation.imported_at,entries:activeReputation.hashes.size,hosts:hostReputationInfo()};}
export function reputationMatch(input){if(!activeReputation.hashes.size)return false;try{const n=normalizeUrl(input);const canonical=canonicalReputationURL(input);if(activeReputation.hashes.has(hashURL(canonical)))return true;return !n.explicit&&activeReputation.hashes.has(hashURL(canonical.replace(/^https:/,'http:')));}catch{return false;}}

// Separate exact hostname reputation: no suffix expansion, no automatic trust verdict.
const HOST_LIMIT=24*1024*1024,HOST_ROWS=650000;
let hostReputation={source:'none',retrieved_at:null,hosts:new Set()};
export function parseHostFeed(text){
 if(typeof text!=='string'||text.length>HOST_LIMIT)throw Error('Hostname feed exceeds size limit.');
 const hosts=new Set();let rows=0,rejected=0;
 for(const line of text.split(/\r?\n/)){if(++rows>HOST_ROWS)throw Error('Hostname feed exceeds row limit.');const value=line.trim().toLowerCase();if(!value||value.startsWith('#'))continue;
  if(value.length>253||!value.includes('.')||!value.split('.').every(x=>x.length<=63&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(x))||/^\d+(?:\.\d+){3}$/.test(value)){rejected++;continue;}
  hosts.add(value);
 }
 if(!hosts.size)throw Error('No valid hostnames in feed.');return {hosts,rejected};
}
export function installHostReputation(data,{source='Phishing.Database community host list',retrieved_at=new Date().toISOString()}={}){hostReputation={source,retrieved_at,hosts:new Set(data.hosts)};return hostReputationInfo();}
export function resetHostReputation(){hostReputation={source:'none',retrieved_at:null,hosts:new Set()};return hostReputationInfo();}
export function hostReputationInfo(){return {source:hostReputation.source,retrieved_at:hostReputation.retrieved_at,entries:hostReputation.hosts.size};}
export function hostReputationMatch(host){return hostReputation.hosts.has(host.toLowerCase().replace(/\.$/,''));}
