import {rules} from '../config/rules.js';
import {InputError} from '../config/settings.js';
import {hiRules} from '../../public/hindi.js';
const endpoint='https://api.openai.com/v1/chat/completions';
export function validateExplanation(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!['indicator_ids','language','consent'].includes(k))||!Array.isArray(body.indicator_ids)||body.indicator_ids.length>Object.keys(rules).length||body.indicator_ids.some(id=>typeof id!=='string'||!Object.hasOwn(rules,id))||!['en','hi'].includes(body.language)||typeof body.consent!=='boolean')throw new InputError('Supply only known indicator_ids, language (en or hi), and boolean consent.');
 return {ids:[...new Set(body.indicator_ids)],language:body.language,consent:body.consent};
}
function localExplanation(ids,language){
 const chosen=ids.filter(id=>!id.startsWith('COMBO_')).sort((a,b)=>rules[b][0]-rules[a][0]).slice(0,4);
 if(language==='hi')return chosen.length?`इन चेतावनी संकेतों पर ध्यान दें: ${chosen.map(id=>hiRules[id][1]).join(' ')} यह केवल संकेतों पर आधारित आकलन है। किसी आधिकारिक माध्यम से पुष्टि करें।`:'कोई निर्धारित चेतावनी संकेत नहीं मिला। कम स्कोर सुरक्षा की गारंटी नहीं है। अनुरोध की स्वतंत्र रूप से पुष्टि करें।';
 return chosen.length?`${chosen.map(id=>rules[id][3]).join(' ')} These are warning signs, not proof of fraud. Verify the request independently.`:'No configured warning signs were detected. A low score does not guarantee safety; verify the request independently.';
}
export async function explainInput(body,config={},fetcher=globalThis.fetch){
 const {ids,language,consent}=validateExplanation(body);
 const fallback=reason=>({success:true,language,source:'local',reason,explanation:localExplanation(ids,language)});
 if(!consent)return fallback('consent_not_given');
 if(!config.aiKey)return fallback('api_key_not_configured');
 if(!ids.length)return fallback('no_indicators');
 // Only allowlisted server-owned labels are transmitted, never arbitrary user text.
 const indicators=ids.map(id=>({id,title:rules[id][2]}));
 try{
  const response=await fetcher(endpoint,{method:'POST',redirect:'error',headers:{Authorization:`Bearer ${config.aiKey}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(6500),body:JSON.stringify({model:config.aiModel||'gpt-4.1-mini',store:false,max_completion_tokens:300,messages:[{role:'system',content:'Explain the provided warning-sign IDs and titles in one short paragraph for a nontechnical Indian user. Do not invent observations, scores, phone numbers or links. Do not give a definitive fraud verdict. Recommend independent verification. Output plain text only.'},{role:'user',content:JSON.stringify({language:language==='hi'?'Hindi (Devanagari)':'English',indicators})}]})});
  if(!response.ok||!response.body)return fallback('provider_unavailable');
  const reader=response.body.getReader();let bytes=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>32768){await reader.cancel();return fallback('provider_response_too_large');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));const content=data?.choices?.[0]?.message?.content;
  if(typeof content!=='string'||!content.trim()||content.length>2200)return fallback('provider_invalid_response');
  return {success:true,language,source:'ai',explanation:content.trim()};
 }catch{return fallback('provider_unavailable');}
}
