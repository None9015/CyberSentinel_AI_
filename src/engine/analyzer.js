import {reputationInfo,reputationMatch} from './reputation.js';
import {analyzeEmailHeaders,looksLikeEmailHeaders} from './emailDetector.js';
import {InputError} from '../config/settings.js';
import {indicator} from '../config/rules.js';
import {extractURLs,autoType} from '../utils/urls.js';
import {detectURL} from './urlDetector.js';
import {detectMessage,normalizeMessage} from './messageDetector.js';
import {calculateRisk} from './riskScorer.js';
import {generateRecommendations} from './recommendations.js';

// Do not combine independent links' weak signals into a fictitious single threat.
// Evaluate the message with each destination independently, retain the strongest
// contextual assessment, and show every other URL's individual assessment.
export function analyzeInput(input,type='auto',{maxInput=20000,maxUrls=30}={}) {
 if(typeof input!=='string'||!input.trim())throw new InputError('Input must be a non-empty string.');
 if(input.length>maxInput)throw new InputError('Input exceeds the configured length limit.',413);
 if(!['auto','message','url','email'].includes(type))throw new InputError('Type must be auto, message, url or email.');
 const input_type=type==='auto'?(looksLikeEmailHeaders(input)?'email':autoType(input)):type;
 if(input_type==='email')return analyzeEmailHeaders(input);
 const autoLink=input_type==='url'&&type==='auto'&&!/[?#]/.test(input)&&!reputationMatch(input)?extractURLs(input,1)[0]:null;
 const links=input_type==='url'?[autoLink||input]:extractURLs(input,maxUrls);
 const results=links.map(url=>{try{return detectURL(url);}catch(e){if(input_type==='url'||!(e instanceof InputError))throw e;return {hostname:null,registrable_domain:null,indicators:[indicator('MALFORMED_URL','url',['Embedded link failed URL validation']),...(/^(?:javascript|data):/i.test(url)?[indicator('UNSAFE_SCHEME','url',['Non-web executable or embedded-content scheme'])]:[])]};}});
 const messageText=input_type==='message'?links.reduce((text,link)=>text.replaceAll(link,' [link] '),input):'';
 const normalized=input_type==='message'?normalizeMessage(messageText):'';
 const strongSignals=new Set(['REPUTATION_MATCH','HOST_REPUTATION_MATCH','URL_SENSITIVE_HOSTED','LOOKALIKE_DOMAIN','UNICODE_DECEPTION','IP_ADDRESS','URL_CREDENTIALS','URL_AUTHORITY_DECEPTION','UNVERIFIED_LOGIN','UNSAFE_SCHEME','URL_REDIRECT_RISK','URL_DOMAIN_IN_SUBDOMAIN']);
 const uncertainSignals=new Set([...strongSignals,'SHORTENED_URL','MALFORMED_URL']);
 const individually=results.map(r=>calculateRisk(r.indicators));
 // Cache equivalent message contexts so 30 URLs don't repeat the same text scan.
 const contexts=new Map();
 const assessments=(results.length?results:[null]).map(r=>{
  const urlRisk=!!r&&r.indicators.some(i=>strongSignals.has(i.id));
  const hasUnverifiedLink=!!r&&(!r.trusted_reference||r.indicators.some(i=>uncertainSignals.has(i.id)));
  const key=`${urlRisk}:${hasUnverifiedLink}`;
  if(!contexts.has(key))contexts.set(key,input_type==='message'?detectMessage(messageText,{urlRisk,hasLinks:links.length>0,hasUnverifiedLink}):[]);
  const matchedBrand=!!r?.matched_brand&&new RegExp('\\b'+r.matched_brand+'(?:bank)?\\b','i').test(normalized);
  return calculateRisk([...contexts.get(key),...(r?.indicators||[])],{allowBrandCombo:matchedBrand});
 });
 const winner=assessments.reduce((best,s,i)=>s.risk_score>assessments[best].risk_score||(s.risk_score===assessments[best].risk_score&&(individually[i]?.risk_score||0)>(individually[best]?.risk_score||0))?i:best,0);
 const score=assessments[winner];
 const seen=new Set(score.indicators.map(i=>i.id));
 for(const r of results)for(const i of r.indicators)if(!seen.has(i.id)){seen.add(i.id);score.indicators.push({...i,points:0,scored:false,exclusion_reason:'other_url'});}
 const summary=score.indicators.some(i=>i.id==='REPUTATION_MATCH')?'A destination matches the locally loaded phishing reputation list. Do not open it.':score.indicators.some(i=>i.id==='HOST_REPUTATION_MATCH')?'A destination hostname appears in the community phishing list. This is a strong warning, not proof about every page.':score.risk_score>=40?'Multiple or strong suspicious indicators were detected.':score.indicators.some(i=>i.id==='SHORTENED_URL')?'Destination hidden: risk is incomplete until the original address is independently verified.':score.indicators.some(i=>i.id==='MALFORMED_URL')?'An embedded link could not be parsed. Its destination and risk remain unknown.':score.indicators.some(i=>i.id==='URL_UNVERIFIED')?'Unverified destination: no structural phishing evidence was detected. The caution score is not a safety verdict.':score.risk_score?'Some potential warning signs were detected.':'No configured warning signs were detected. The sender and destination have not been verified.';
 return {success:true,schema_version:'1.0',input_type,...score,summary,detected_urls:results.map((r,i)=>({hostname:r.hostname,reputation_status:r.reputation_status||'unparseable',registrable_domain:r.registrable_domain,risk_score:individually[i].risk_score,risk_category:individually[i].risk_category,indicators:individually[i].indicators.map(x=>x.id)})),recommended_actions:generateRecommendations(score.indicators),metadata:{engine_version:'1.7.0',reputation:reputationInfo(),score_interpretation:'heuristic_warning_strength_not_probability',verification_status:'not_independently_verified',analysis_method:'rule_based',external_requests:false,score_basis:'strongest_message_and_single_url_context',scoring_url_index:results.length?winner:null},disclaimer:'Risk score measures detected warning signs, not the probability of fraud. No sender, site, redirect or recipient has been independently verified. A low score is not a guarantee of safety.'};
}
