import {INTEL_URL,initIntel} from './intel.js';
// Only an explicitly enabled public feed request. Do not forward credentials, referrer or user input.
export async function loadPublicIntel(signal){
 const response=await fetch(INTEL_URL,{method:'GET',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(12000)])});
 if(!response.ok||!response.body)throw Error('Catalog unavailable');
 const limit=6*1024*1024;if(Number(response.headers.get('content-length'))>limit)throw Error('Catalog too large');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let text='',bytes=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit){await reader.cancel();throw Error('Catalog too large');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}finally{reader.releaseLock();}
}
if(typeof document!=='undefined')initIntel({load:loadPublicIntel});
