(function () {
  'use strict';
  const ID = 'G-9RVG881VPD', KEY = 'trazentoAnalyticsConsentV1';
  const enabledHost = location.hostname === 'www.trazento.net' && location.protocol === 'https:';
  const allowed = new Set(['generate_lead','quote_click','consultation_click','service_view','form_start','form_error','sample_view','email_click','whatsapp_click','checkout_view','checkout_click','quote_submit','consultation_submit','assessment_submit']);
  let choice = null, started = false;
  try { choice = localStorage.getItem(KEY); } catch {}
  const remember = v => { choice = v; try { localStorage.setItem(KEY,v); } catch {} };
  const safePage = () => {
    const canonical = document.querySelector('link[rel=canonical]');
    try { const normalized = new URL(canonical?.href || location.origin + location.pathname); if (normalized.origin === 'https://www.trazento.net') return normalized.origin+normalized.pathname; } catch {}
    return 'https://www.trazento.net/';
  };
  const safeReferrer = () => {try{return document.referrer ? new URL(document.referrer).origin : ''}catch{return ''}};
  function start(){
    if(!enabledHost || choice !== 'allow') return;
    if(started){
      window['ga-disable-'+ID]=false;
      window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      return;
    }
    started = true;
    window['ga-disable-'+ID] = false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safePage(),page_referrer:safeReferrer()});
    window.gtag('event','page_view',{page_location:safePage(),page_referrer:safeReferrer()});
    if(location.pathname.replace(/\/$/,'')==='/checkout')window.trazentoTrack('checkout_view');
    const script=document.createElement('script');
    script.async=true; script.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(script);
  }
  window.trazentoTrack=function(name){
    if(started && choice==='allow' && enabledHost && allowed.has(name)){
      window.gtag('event',name,{page_location:safePage(),page_referrer:safeReferrer()});
    }
  };
  const panel=document.createElement('section');panel.className='analytics-consent';panel.hidden=true;panel.setAttribute('aria-label','Analytics preferences');
  const heading=document.createElement('strong');heading.textContent='Analytics preferences';
  const desc=document.createElement('p');desc.textContent='Allow optional Google Analytics cookies to help us improve this website. You can decline and still use every service. We do not send inquiry details to analytics.';
  const buttons=document.createElement('div');buttons.className='analytics-consent-actions';
  const allow=document.createElement('button');allow.type='button';allow.textContent='Allow analytics';allow.className='btn';
  const deny=document.createElement('button');deny.type='button';deny.textContent='Decline analytics';deny.className='btn';
  const policy=document.createElement('a');policy.href='/cookies';policy.textContent='Cookie policy';
  const settings=document.createElement('button');settings.className='analytics-settings';settings.type='button';settings.textContent='Analytics preferences';settings.setAttribute('aria-expanded','false');
  function close(){panel.hidden=true;settings.setAttribute('aria-expanded','false')}
  function open(){panel.hidden=false;settings.setAttribute('aria-expanded','true')}
  function optOut(){
    const wasStarted=started;
    remember('deny');window['ga-disable-'+ID]=true;
    if(wasStarted && window.gtag) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    for(const name of document.cookie.split(';').map(c=>c.split('=')[0].trim()).filter(n=>/^_ga(?:_|$)/.test(n))){
      for(const domain of ['', '; domain=www.trazento.net','; domain=.trazento.net']) document.cookie=name+'=; max-age=0; path=/'+domain+'; Secure; SameSite=Lax';
    }
    close();
  }
  allow.addEventListener('click',()=>{remember('allow');close();start();});
  deny.addEventListener('click',optOut);
  settings.addEventListener('click',()=>{panel.hidden?open():close()});
  buttons.append(allow,deny,policy);panel.append(heading,desc,buttons);
  document.body.append(panel);
  const footer=document.querySelector('footer .wrap')||document.querySelector('footer')||document.body;footer.append(settings);
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a'); if(!a)return;
    const href=a.getAttribute('href')||'';
    if(a.matches('.booking-link')) window.trazentoTrack('consultation_click');
    else if(href.startsWith('mailto:')||a.hasAttribute('data-email-user'))window.trazentoTrack('email_click');
    else if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href))window.trazentoTrack('whatsapp_click');
    else if(/^\/checkout(?:[?#]|$)/.test(href))window.trazentoTrack('checkout_click');
    else if(/^\/quote(?:[?#]|$)/.test(href))window.trazentoTrack('quote_click');
  });
  if(choice==='allow')start();else if(choice!=='deny')open();
})();
