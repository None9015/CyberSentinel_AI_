// Public advisory data only. No analyzer input, DOM evidence or credentials enter this module.
export const INTEL_URL='https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json';
export const INDIA_SNAPSHOT='2026-12-05';
const certList='https://cert-in.org.in/s2cMainServlet?pageid=PUBADVLIST02&year=2026';
export const INDIA_ALERTS=Object.freeze([
 {date:'2026-12-04',id:'CIAD-2026-0063',title:'Preparing cryptographic systems for AI and quantum-era risks',action:'Review cryptographic inventories and migration plans.',kind:'GUIDANCE',url:certList},
 {date:'2026-11-20',id:'CIAD-2026-0062',title:'CERT-In warns about abuse of payment workflows and AI-driven intrusion tools',action:'Require independent approval of payment changes and review exposed systems.',kind:'THREAT ADVISORY',url:certList},
 {date:'2026-11-13',id:'CIAD-2026-0060',title:'CERT-In issues an advisory on The Gentlemen ransomware',action:'Review backup resilience, patching and incident response readiness.',kind:'RANSOMWARE',url:certList},
 {date:'2026-11-04',id:'CIAD-2026-0058',title:'AI-assisted attacks targeting banking and financial services',action:'Strengthen monitoring and restrict privileged access.',kind:'THREAT ADVISORY',url:certList}
]);
const cleanIntel=(value,max)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,max):'';
const intelDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
export function normalizeIntel(data){
 if(!data||!Array.isArray(data.vulnerabilities)||data.vulnerabilities.length>20000||typeof data.dateReleased!=='string'||data.dateReleased.length>50||!Number.isFinite(Date.parse(data.dateReleased)))throw Error('Invalid catalog');
 const seen=new Set(), entries=[];
 for(const v of data.vulnerabilities){if(!v||typeof v.cveID!=='string'||!/^CVE-\d{4}-\d{4,12}$/.test(v.cveID)||!intelDate(v.dateAdded))continue;
 const title=cleanIntel(v.vulnerabilityName,220)||[cleanIntel(v.vendorProject,80),cleanIntel(v.product,100)].filter(Boolean).join(' ');if(!title)continue;
 entries.push({id:v.cveID,date:v.dateAdded,title,action:cleanIntel(v.requiredAction,380)||'Consult official vendor mitigation guidance.',kind:'KNOWN EXPLOITED',ransomware:v.knownRansomwareCampaignUse==='Known'?'Known ransomware use':'Ransomware use not established in catalog',url:'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'});
 }
 entries.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));const latest=entries.filter(e=>{if(seen.has(e.id))return false;seen.add(e.id);return true;}).slice(0,8);if(!latest.length)throw Error('No valid catalog entries');
 return {released:new Date(data.dateReleased).toISOString(),entries:latest};
}
export function initIntel({load=null}={}){
 const get=id=>document.getElementById(id),el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x;};
 const langIntel=(en,hi)=>document.documentElement.lang==='hi'?hi:en;
 const views={home:get('home-view'),about:get('about-view'),compliance:get('compliance-view'),threats:get('threat-view')};
 function routeIntel(){const hash=location.hash.slice(1);const key=['about','compliance','threats'].includes(hash)?hash:'home';for(const [name,view] of Object.entries(views))view.hidden=name!==key;for(const a of document.querySelectorAll('[data-page]')){if(a.dataset.page===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}if(key!=='home'){window.scrollTo(0,0);views[key].querySelector('h1').focus({preventScroll:true});}else if(['analyzer','examples','guide'].includes(hash)){get(hash)?.scrollIntoView({block:'start'});}else window.scrollTo(0,0);}
 window.addEventListener('hashchange',routeIntel);routeIntel();
 function intelCard(item){const article=el('article',undefined,'panel intel-card');article.append(el('div',`${item.kind} · ${item.date}`,'eyebrow'),el('span',item.id,'muted'),el('h3',item.title),el('p',item.action));if(item.ransomware)article.append(el('span',item.ransomware,'ransomware'));const a=el('a','Official source ↗','inline-cta');a.href=item.url;a.rel='noopener noreferrer';article.append(a);return article;}
 get('india-alerts').replaceChildren(...INDIA_ALERTS.map(intelCard));
 let headlines=[...INDIA_ALERTS],index=0,paused=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function showHeadline(){const item=headlines[index];get('headline-link').textContent=item.title;get('headline-link').href=item.url;get('headline-date').textContent=`${item.date} · ${item.id}`;get('headline-source').textContent=item.id.startsWith('CVE-')?'CISA · catalog':'CERT-In · saved';}
 function stepHeadline(delta){index=(index+delta+headlines.length)%headlines.length;showHeadline();}
 function syncPause(){get('headline-pause').setAttribute('aria-pressed',String(paused));get('headline-pause').setAttribute('aria-label',paused?'Resume headlines':'Pause headlines');get('headline-pause').textContent=paused?'▶':'Ⅱ';}
 get('headline-prev').addEventListener('click',()=>stepHeadline(-1));get('headline-next').addEventListener('click',()=>stepHeadline(1));get('headline-pause').addEventListener('click',()=>{paused=!paused;syncPause();});syncPause();showHeadline();
 setInterval(()=>{if(!paused&&!views.home.hidden&&!document.hidden&&!get('headline-link').matches(':focus'))stepHeadline(1);},7000);
 let enabled=false,pending=false,latest=null,lastCheck='',generation=0,requestController=null;
 const enable=get('intel-enable'),refresh=get('intel-refresh');
 function syncIntelButtons(){enable.textContent=load?(enabled?langIntel('Disable live feed','लाइव फीड बंद करें'):langIntel('Enable live feed','लाइव फीड चालू करें')):langIntel('Offline edition','ऑफलाइन संस्करण');enable.disabled=!load;refresh.disabled=!enabled||pending;}
 function statusIntel(message,note){get('intel-status').textContent=message;get('intel-note').textContent=note;}
 function savedStatus(){statusIntel('Saved CERT-In advisory snapshot · 05 Dec 2026',load?'Live catalog is off. Enable it to retrieve current entries.':'This standalone file makes no network requests. Use the GitHub Pages or server edition for live updates.');}
 function stopIntel(){enabled=false;generation++;requestController?.abort();requestController=null;pending=false;syncIntelButtons();if(latest)statusIntel('Live feed paused · saved CISA results',`Last successful check: ${lastCheck} UTC. No further requests until enabled.`);else savedStatus();}
 async function refreshIntel(){if(!enabled||pending||!load)return;const current=++generation;pending=true;const controller=new AbortController();requestController=controller;syncIntelButtons();statusIntel('Checking official catalog…','Only the fixed public CISA mirror is requested.');try{const normalized=normalizeIntel(await load(controller.signal));if(current!==generation||!enabled)return;latest=normalized;lastCheck=new Date().toISOString().replace('T',' ').slice(0,19);get('kev-alerts').replaceChildren(...latest.entries.map(intelCard));headlines=[...INDIA_ALERTS,...latest.entries.slice(0,4)];index=INDIA_ALERTS.length;showHeadline();statusIntel('CISA catalog retrieved',`Catalog released: ${latest.released}. Last checked: ${lastCheck} UTC. Catalog entries are not live attack events.`);}catch{if(current===generation&&enabled)statusIntel('Live feed unavailable · saved content shown',latest?`Last successful check: ${lastCheck} UTC. Cached entries may be stale.`:'Could not retrieve CISA. Dated CERT-In advisories remain available; retry or open the official catalog.');}finally{if(current===generation){pending=false;requestController=null;syncIntelButtons();}}}
 enable.addEventListener('click',()=>{if(enabled){stopIntel();return;}if(!load)return;enabled=true;syncIntelButtons();void refreshIntel();});refresh.addEventListener('click',()=>void refreshIntel());get('language').addEventListener('click',syncIntelButtons);savedStatus();syncIntelButtons();if(load)setInterval(()=>{if(!document.hidden)void refreshIntel();},15*60*1000);
}
