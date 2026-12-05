import {parseHostFeed,installHostReputation,resetHostReputation,hostReputationInfo} from '../src/engine/reputation.js';
export const HOST_FEED_URL='https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt';
export async function loadCommunityHosts(signal){
 const limit=24*1024*1024;
 const r=await fetch(HOST_FEED_URL,{method:'GET',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])});
 if(!r.ok||!r.body)throw Error('Community feed unavailable');
 const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0;const chunks=[];
 try{if(Number(r.headers.get('content-length'))>limit)throw Error('Community feed too large');for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('Community feed too large');chunks.push(decoder.decode(value,{stream:true}));}chunks.push(decoder.decode());return parseHostFeed(chunks.join(''));}finally{try{await reader.cancel();}catch{}reader.releaseLock();}
}
function initLiveReputation(){
 const panel=$('online-reputation'),button=$('reputation-online-load'),clear=$('reputation-online-clear'),status=$('reputation-online-state');panel.hidden=false;let generation=0,controller;
 const describe=()=>{const info=hostReputationInfo();status.textContent=info.entries?`${info.entries.toLocaleString('en-US')} reported hostnames loaded · retrieved ${info.retrieved_at}. Publication date and completeness not verified.`:'Not connected. Local structural scoring only unless a separate URL list is imported.';};describe();
 button.addEventListener('click',async()=>{const token=++generation;controller?.abort();controller=new AbortController();button.disabled=true;status.textContent='Downloading the public hostname list. Your input stays here…';try{const data=await loadCommunityHosts(controller.signal);if(token!==generation)return;installHostReputation(data);describe();updateInput();if($('input').value.trim())$('form').requestSubmit();}catch{if(token===generation){const prior=hostReputationInfo();status.textContent=prior.entries?'Refresh failed. Previous list retained; its freshness is unknown.':'Feed unavailable. No online reputation check was performed; destinations remain unverified.';}}finally{if(token===generation)button.disabled=false;}});
 clear.addEventListener('click',()=>{generation++;controller?.abort();button.disabled=false;resetHostReputation();describe();updateInput();});
}
