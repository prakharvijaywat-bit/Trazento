function init(){
const $=s=>document.querySelector(s),menu=$('#menu'),nav=$('nav'),url=new URL(window.route||location.href,'https://preview.invalid'),q=url.searchParams
const event=name=>{(window.testEvents??=[]).push(name); if(!window.offline)window.trazentoTrack?.(name)}
// Keep the verified Google Business links in shared social lists on all pages.
if (!window.offline) for (const list of document.querySelectorAll('.social-links')) {
  for (const [href, label] of [
    ['https://www.google.com/maps?cid=17122617766425143820', 'Google Business Profile & Maps'],
    ['https://g.page/r/CQwqkJgjwp_tEBM/review', 'Write a Google review']
  ]) {
    if (Array.from(list.querySelectorAll('a')).some(a => a.href === href)) continue;
    const item=document.createElement('li'), link=document.createElement('a');
    link.href=href; link.textContent=label; link.target='_blank'; link.rel='noopener noreferrer';
    item.append(link); list.append(item);
  }
}

menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
for (const link of nav.querySelectorAll('a')) {
  const target = new URL(link.href).hash
  const path = window.offline ? target.slice(1) : new URL(link.href).pathname
  if (path === url.pathname) link.setAttribute('aria-current','page')
}
nav.addEventListener('click',event=>{
  if(event.target.closest('a')) {
    nav.classList.remove('open')
    menu.setAttribute('aria-expanded','false')
  }
})
document.onkeydown=e=>{if(e.key==='Escape' && nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}else if(e.key==='Escape' && nav.querySelector('details').open){nav.querySelector('details').open=false;nav.querySelector('summary').focus()}}
if($('#steps')){
let n=5,rows=['Website inquiry|Product demo requested','Details validated|Email and requirement present','Duplicate check|No matching contact','CRM contact created|Record #1042','Sales owner assigned|Maya Chen · B2B sales','Follow-up scheduled|Call Alex tomorrow at 10 AM','Team notified|New task in Maya’s queue','Dashboard updated|1 new lead · 0 unassigned']
function show(){
const activeStage = n < 3 ? 'capture' : n < 6 ? 'route' : 'follow-up'
for (const node of document.querySelectorAll('[data-stage]')) {
  const active = node.dataset.stage === activeStage
  node.toggleAttribute('data-active',active)
  if (active) node.setAttribute('aria-current','step')
  else node.removeAttribute('aria-current')
}
$('#count').textContent=n+' / 8';$('progress').value=n;$('#steps').innerHTML=rows.slice(Math.max(0,n-3),n).map((r,i,a)=>{let [t,d]=r.split('|');return '<div class="step"><b>'+(i===a.length-1?'→':'✓')+'</b><span><strong>'+t+'</strong>'+d+'</span></div>'}).join('');$('#next').textContent=n===8?'Replay ↻':'Next step →'}
$('#next').onclick=()=>{n=n%8+1;show();event('sample_view')};$('#reset').onclick=()=>{n=1;show()};show()
}
let cart={},currency='USD'
try {
  const saved = JSON.parse(localStorage.quote || '{}')
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    for (const [service, hours] of Object.entries(saved)) {
      if (/^[a-z0-9][a-z0-9-]*$/.test(service) && Number.isInteger(hours) && hours >= 1 &&
        hours <= (service === 'virtual-assistant' ? 500 : 1)) cart[service] = hours
    }
  }
  if (['USD', 'INR', 'EUR'].includes(localStorage.currency)) currency = localStorage.currency
} catch {}
const trackingKeys = ['source','medium','campaign','term','content','referral'].map(key => 'utm_' + key)
const currentTracking = Object.fromEntries(trackingKeys.filter(key => q.has(key)).map(key => [key, q.get(key).slice(0,160)]))
let attribution = currentTracking
try {
  if (Object.keys(currentTracking).length) sessionStorage.setItem('trazentoAttribution', JSON.stringify(currentTracking))
  else attribution = JSON.parse(sessionStorage.getItem('trazentoAttribution') || '{}') || {}
} catch {}
function save(){try{localStorage.quote=JSON.stringify(cart);localStorage.currency=currency}catch{}}
if($('[data-add]')){event('service_view');let a=$('[data-add]');a.onclick=()=>{cart[a.dataset.add]??=1;save();a.textContent='Added ✓';event('quote_click')}}
let list=$('#list'),sel=$('#currency')
function price(){if(!sel)return;let r=JSON.parse($('#rate').dataset.rates)[currency],hrs=cart['virtual-assistant']||1
$('#rate').textContent='Virtual assistance · '+(r?currency+' '+r.join('–')+' per hour'+(list&&cart['virtual-assistant']?' · '+hrs+' h estimate '+currency+' '+r.map(v=>(v*hrs).toFixed(2)).join('–'):''):'Request a written '+currency+' quote')}
if(sel){sel.value=currency;sel.onchange=()=>{currency=sel.value;save();price()};price()}
function draw(){let items=JSON.parse(list.dataset.items);list.replaceChildren()
for(let [k,v] of Object.entries(cart)){if(!Object.hasOwn(items,k)){delete cart[k];continue}
let div=document.createElement('div');div.textContent=items[k]
if(k==='virtual-assistant'){let inp=document.createElement('input');Object.assign(inp,{type:'number',min:1,max:500,value:v});inp.setAttribute('aria-label','Hours');inp.onchange=()=>{cart[k]=Math.min(500,Math.max(1,Math.floor(+inp.value||1)));inp.value=cart[k];save();price()};div.append(' · Hours ',inp)}
let b=document.createElement('button');b.textContent='Remove';b.onclick=()=>{delete cart[k];save();draw();price()};div.append(b);list.append(div)}
if(!list.children.length)list.textContent='No selected services. You can still request a custom quote.';save()}
if(list)draw()
if(url.pathname.startsWith('/lp/')){let s=q.get('utm_term');if(['topic_revops','topic_crm-selection'].includes(s)){let target='/services/'+(s==='topic_revops'?'revops':'crm-implementation')+url.search;location.replace(window.offline?'#'+target:target)}}
const f=$('form');if(!f)return
if(window.offline)$('#notice').textContent='Offline walkthrough · Use fictional details. Nothing is stored or sent by this form.'
let e=f.elements
let aliases={'Zoho CRM consulting':'zoho-crm','Email marketing automation':'email-marketing','Reporting and data analytics':'crm-data-analytics','Accounting and bookkeeping support':'bookkeeping','Administrative support':'administration','Virtual assistance':'virtual-assistant','CRM Implementation':'crm-implementation','HubSpot Consulting':'hubspot-consulting','Salesforce Consulting':'salesforce-consulting','RevOps':'revops','CRM Automation':'crm-automation','CRM Integrations':'crm-integrations','Zoho CRM':'zoho-crm','CRM Data Analytics':'crm-data-analytics','CRM Audit & Optimisation':'crm-audit','Ongoing CRM Management':'ongoing-management','Virtual Assistant':'virtual-assistant','Finance & Bookkeeping':'bookkeeping'}
let s=q.get('service')
e.service.value=Array.from(e.service.options).find(o=>o.text===s||o.value===s||o.value===aliases[s])?.value||''
if(q.get('type')==='quote')e.intent.value='Quote'
let zone=Intl.DateTimeFormat().resolvedOptions().timeZone
for(let z of new Set([zone,'UTC',...(Intl.supportedValuesOf?.('timeZone') || [])]))e.zone.add(new Option(z,z))
e.intent.onchange=()=>$('#schedule').hidden=e.intent.value!=='Consultation';e.intent.onchange()
const status = $('#status')
const button = f.querySelector('button[type=submit]')
let busy = false
let lastPayload
let requestId
f.addEventListener('input', () => event('form_start'), {once:true})
f.onsubmit = async ev => {
  ev.preventDefault()
  if (busy) return
  e.name.value = e.name.value.trim()
  e.email.value = e.email.value.trim()
  e.need.value = e.need.value.trim()
  if (!f.reportValidity()) return
  const data = {...Object.fromEntries(new FormData(f)), currency, items:list?cart:{}, source:url.pathname, marketing:false}
  for (const key of trackingKeys) data[key] = typeof attribution[key] === 'string' ? attribution[key].slice(0,160) : ''
  if (data.intent !== 'Consultation') data.time = data.zone = ''
  const payload = JSON.stringify(data)
  if (payload !== lastPayload) requestId = window.offline ? '' : crypto.randomUUID()
  lastPayload = payload
  busy = button.disabled = true
  status.textContent = 'Saving…'
  try {
    if (!window.offline) {
      const response = await fetch('/api/inquiry', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data, id:requestId}), signal:AbortSignal.timeout(12000)
      })
      if (!response.ok || (await response.json()).id !== requestId) {
        const message = {
          400:'Check your contact details and preferences, then try again.',
          429:'Too many requests. Wait a minute before trying again.',
          503:'Inquiry intake is temporarily unavailable. Try again later.'
        }[response.status]
        throw Object.assign(new Error(), {feedback:message})
      }
    }
    status.textContent = window.offline
      ? 'Preview complete. Your details stayed in this browser.'
      : 'Request saved. Receipt ' + requestId + '. We’ll follow up about next steps.'
    event('generate_lead')
    const intentEvent = {Quote:'quote_submit',Consultation:'consultation_submit',Assessment:'assessment_submit'}[data.intent]
    if(intentEvent)event(intentEvent)
    button.hidden = true
    f.querySelectorAll('input,select,textarea').forEach(field => field.disabled = true)
  } catch (error) {
    event('form_error')
    status.textContent = (error.feedback || 'We couldn’t confirm your receipt. Retry the same request.') + ' Your entries are still here.'
    busy = button.disabled = false
    button.textContent = 'Retry request'
  }
}
button.disabled = false
$('#form-loading').hidden = true
}
if(!window.offline)init()
