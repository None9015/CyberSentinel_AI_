// Optional operator-side download. Only the provider's fixed endpoint is contacted.
// The user's submitted URLs are never sent. Review the provider's terms before redistributing data.
import {writeFileSync,renameSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {parseReputationFeed} from '../src/engine/reputation.js';
export async function fetchPhishTankSnapshot({key='',fetcher=fetch}={}){
 if(key&&!/^[A-Za-z0-9_-]{1,200}$/.test(key))throw Error('Invalid application key');
 const endpoint='https://data.phishtank.com/data/'+(key?key+'/':'')+'online-valid.json';
 const limit=80*1024*1024;
 const response=await fetcher(endpoint,{method:'GET',redirect:'error',headers:{'User-Agent':'phishtank/cyber-sentinel-ai','Accept':'application/json'},signal:AbortSignal.timeout(120000),credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok||!response.body)throw Error('Feed unavailable');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true}),parts=[];let size=0;
 try{if(Number(response.headers.get('content-length'))>limit)throw Error('Feed too large');for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('Feed too large');parts.push(decoder.decode(value,{stream:true}));}parts.push(decoder.decode());}finally{try{await reader.cancel();}catch{}reader.releaseLock();}
 const raw=parts.join('');if(!raw.trimStart().startsWith('['))throw Error('Expected a verified JSON feed');
 const data=parseReputationFeed(raw,{maxChars:limit,maxRows:200000});
 return {...data,source:'PhishTank verified/online JSON download'};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{const {rejected,...snapshot}=await fetchPhishTankSnapshot({key:process.env.PHISHTANK_APP_KEY||''});const target=new URL('../src/config/reputation-data.js',import.meta.url),tmp=new URL('../src/config/reputation-data.js.tmp',import.meta.url);writeFileSync(tmp,'// Authorized operator download. Check provider terms before redistribution.\nexport const bundledReputation = Object.freeze('+JSON.stringify(snapshot)+');\n');renameSync(tmp,target);console.log(`Downloaded ${snapshot.hashes.length} exact URL hashes; ${rejected} invalid rows skipped. Run npm run build:offline and restart the server.`);}catch{console.error('PhishTank download failed; previous snapshot unchanged. Check connectivity, feed limits and your application key.');process.exitCode=1;}
}
