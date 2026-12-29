(() => {
  'use strict';
  if (location.origin !== 'https://agapechristiancentre.uk') return;
  const id = 'G-P2VNBVKDRS', key = 'agape-analytics-v1', lifetime = 180 * 86400;
  function choice() {
    try {
      const pref = JSON.parse(localStorage.getItem(key));
      if (pref && pref.until > Date.now() && typeof pref.allow === 'boolean') return pref.allow;
    } catch {}
  }
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.style.cssText = 'color:inherit;text-decoration:underline;font:inherit;background:none;border:none;cursor:pointer;padding:8px';
  document.querySelector('.footer-legal p:last-child').append(settings);
  const panel = document.createElement('aside');
  panel.id = 'analytics-choice';
  panel.style.cssText = 'position:fixed;bottom:12px;left:12px;width:min(390px,calc(100vw - 24px));box-sizing:border-box;max-height:65vh;overflow:auto;padding:18px;background:#fffaf0;color:#25231e;border:1px solid #c7ae77;border-radius:14px;box-shadow:0 5px 24px #0003;z-index:210;font:16px/1.45 system-ui';
  panel.innerHTML = '<strong>Google Analytics</strong><div></div><a style="text-decoration:underline" href="/privacy.html#analytics"></a><div style="display:flex;gap:10px;margin-top:12px"><button type="button"></button><button type="button"></button></div>';
  const [deny, accept] = panel.querySelectorAll('button');
  for (const button of [deny,accept]) button.style.cssText = 'flex:1;background:#29261f;color:white;padding:12px;border-radius:8px;cursor:pointer;font:inherit';
  function translate() {
    const en = document.documentElement.lang === 'en';
    settings.textContent = en ? 'Cookie settings' : 'Setări cookie';
    panel.setAttribute('aria-label',settings.textContent);
    panel.querySelector('div').textContent = en
      ? 'May we use optional Google Analytics cookies to measure visits, traffic sources and link clicks? You can change your choice in the footer.'
      : 'Accepți cookie-uri opționale Google Analytics pentru a măsura vizitele, sursele de trafic și clickurile pe linkuri? Poți schimba alegerea în josul paginii.';
    panel.querySelector('a').textContent = en ? 'Privacy policy' : 'Confidențialitate';
    deny.textContent = en ? 'Decline' : 'Refuz';
    accept.textContent = en ? 'Accept' : 'Accept';
  }
  translate();
  document.addEventListener('agape:lang',translate);
  panel.hidden = choice() !== undefined || (location.pathname === '/privacy.html' && location.hash === '#analytics');
  document.body.append(panel);
  settings.onclick = () => { panel.hidden = false; deny.focus(); };
  let active = false;
  function tag() { window.dataLayer.push(arguments); }
  function start() {
    if (active) return;
    active = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    const page = new URL(location.pathname,location.origin);
    const query = new URLSearchParams(location.search);
    for (const field of ['utm_source','utm_medium','utm_campaign']) {
      const value = query.get(field);
      if (value && /^[a-z0-9_-]{1,60}$/i.test(value)) page.searchParams.set(field,value);
    }
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',id,{page_location:page.href,page_referrer:document.referrer ? new URL(document.referrer).origin : '',
      cookie_domain:'none',cookie_expires:lifetime,cookie_update:false,
      allow_google_signals:false,allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function stop() {
    window['ga-disable-' + id] = true;
    for (const name of ['_ga','_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
    }
    if (active) location.reload();
  }
  function save(allow) {
    try { localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+lifetime*1000})); }
    catch { if (!allow) { try { localStorage.removeItem(key); } catch {} } }
    panel.hidden = true;
    if (allow) start(); else stop();
  }
  deny.onclick = () => save(false);
  accept.onclick = () => save(true);
  window.addEventListener('storage',e => { if (!e.key || e.key === key) location.reload(); });
  window.addEventListener('pageshow',e => { if (e.persisted && active !== (choice() === true)) location.reload(); });
  document.addEventListener('click',e => {
    if (!active) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    let event;
    if (a.protocol === 'mailto:') event = 'email_click';
    else if (a.protocol === 'tel:') event = 'phone_click';
    else if (a.hostname === 'www.facebook.com') event = 'facebook_click';
    else if (a.hostname === 'www.youtube.com') event = 'youtube_click';
    else if (a.hostname === 'www.google.com' && a.pathname.startsWith('/maps/')) event = 'directions_click';
    if (event) tag('event',event,{send_to:id});
  },true);
  if (choice() === true) start();
})();
