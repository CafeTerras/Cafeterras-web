(() => {
  'use strict';
  const STORAGE_KEY = 'cafeTerras.moduleSettings.v1';
  const modules = [
    {id:'customerMenu',title:'منوی مشتری',desc:'نمایش منو و ثبت سفارش مشتری',icon:'☕',status:'ready',url:'index_next.html'},
    {id:'adminMenu',title:'مدیریت منو',desc:'مدیریت محصولات، قیمت‌ها و دسته‌بندی‌ها',icon:'▤',status:'ready',url:'admin.html',tab:'menu'},
    {id:'inventory',title:'مدیریت موجودی',desc:'موجودی فعلی و لیست خرید؛ نسخه موجود پنل',icon:'▦',status:'ready',url:'admin.html',tab:'inventory'},
    {id:'ingredients',title:'مواد اولیه',desc:'تعریف و نگهداری مواد اولیه؛ نسخه موجود پنل',icon:'◈',status:'ready',url:'admin.html',tab:'stock'},
    {id:'costs',title:'هزینه‌ها',desc:'ثبت هزینه خرید و هزینه‌های دیگر',icon:'＄',status:'ready',url:'admin.html',tab:'costs'},
    {id:'orders',title:'مدیریت سفارش‌ها',desc:'مشاهده، ویرایش و تسویه سفارش‌ها',icon:'▣',status:'ready',url:'order-optimized.html'},
    {id:'reports',title:'گزارش فروش',desc:'گزارش فاکتورها و فروش ثبت‌شده',icon:'▥',status:'ready',url:'Statistics.html'},
    {id:'offlineMenu',title:'منوی آفلاین',desc:'نمایش نسخه ذخیره‌شده منو در شرایط قطع اینترنت',icon:'◉',status:'ready',url:'index_offline_next.html'},
    {id:'lounge',title:'Terras Lounge',desc:'محتوا، موسیقی و بازی‌های مشتریان',icon:'♫',status:'preview',url:'lounge.html'},
    {id:'intelligence',title:'Terras Intelligence',desc:'تحلیل و پیشنهاد هوشمند مبتنی بر داده‌های کافه',icon:'✧',status:'preview',url:'intelligence.html'},
    {id:'recipes',title:'رسپی و بهای تمام‌شده',desc:'مواد مصرفی، بازده، نسخه رسپی و هزینه هر محصول',icon:'♨',status:'planned'},
    {id:'purchasing',title:'خرید و تأمین‌کنندگان',desc:'تأمین‌کننده، فاکتور خرید و سفارش تأمین',icon:'⇧',status:'planned'},
    {id:'finance',title:'حسابداری عملیاتی',desc:'صندوق، درآمد، هزینه، گردش نقدی و سود',icon:'▧',status:'planned'},
    {id:'tables',title:'میز و آشپزخانه',desc:'مدیریت میزها و صف آماده‌سازی سفارش',icon:'▦',status:'planned'},
    {id:'crm',title:'مشتریان و وفاداری',desc:'پروفایل، امتیاز، بازخورد و پیشنهاد مشتری',icon:'♙',status:'planned'},
    {id:'staff',title:'کارکنان و دسترسی‌ها',desc:'کاربران، نقش‌ها و سطح مجوزها',icon:'♧',status:'planned'}
  ];
  const defaults = Object.fromEntries(modules.map(m => [m.id, ['customerMenu','adminMenu','inventory','ingredients','costs','orders','reports','offlineMenu','lounge'].includes(m.id)]));
  const $ = id => document.getElementById(id);
  let settings = loadSettings();
  let activeModule = null;

  function loadSettings(){
    try { return {...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')}; }
    catch { return {...defaults}; }
  }
  function saveSettings(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    $('settingsStatus').textContent = 'تنظیمات روی همین مرورگر ذخیره شد.';
    renderNav(); renderQuickGrid();
    if (activeModule && !settings[activeModule]) openSettings();
  }
  function statusLabel(status){ return status==='ready'?'فعال و موجود':status==='preview'?'نسخه اولیه':'در حال توسعه'; }
  function renderNav(){
    const nav = $('mainNav'); nav.innerHTML='';
    modules.filter(m=>settings[m.id]).forEach(m=>{
      const b=document.createElement('button'); b.className='nav-link'+(activeModule===m.id?' active':'');
      b.innerHTML=`<span class="nav-icon">${m.icon}</span><span>${m.title}</span>`;
      b.addEventListener('click',()=>openModule(m.id)); nav.appendChild(b);
    });
  }
  function renderQuickGrid(){
    const grid=$('quickGrid'); grid.innerHTML='';
    modules.filter(m=>settings[m.id]).forEach(m=>{
      const b=document.createElement('button'); b.className='quick-card';
      const statusClass=m.status==='ready'?'ready':m.status==='preview'?'preview':'';
      b.innerHTML=`<span class="q-icon">${m.icon}</span><strong>${m.title}</strong><small>${m.desc}</small><span class="status-tag ${statusClass}">${statusLabel(m.status)}</span>`;
      b.addEventListener('click',()=>openModule(m.id)); grid.appendChild(b);
    });
    if(!grid.children.length) grid.innerHTML='<div class="notice">هیچ ماژولی فعال نیست. از بخش مدیریت امکانات، ماژول‌های موردنیاز را روشن کنید.</div>';
  }
  function renderSettings(){
    const grid=$('moduleGrid'); grid.innerHTML='';
    modules.forEach(m=>{
      const card=document.createElement('div'); card.className='module-card';
      const copy=document.createElement('div'); copy.className='module-copy';
      const strong=document.createElement('strong'); strong.textContent=m.title;
      const small=document.createElement('small'); small.textContent=`${m.desc} · ${statusLabel(m.status)}`;
      copy.append(strong,small);
      const label=document.createElement('label'); label.className='module-switch'; label.setAttribute('aria-label',`فعال‌سازی ${m.title}`);
      const input=document.createElement('input'); input.type='checkbox'; input.checked=!!settings[m.id]; input.addEventListener('change',()=>{settings[m.id]=input.checked;saveSettings();});
      const track=document.createElement('span'); track.className='switch-track'; label.append(input,track);
      card.append(copy,label); grid.appendChild(card);
    });
  }
  function showHome(){
    activeModule=null; $('settingsPanel').hidden=true; $('homePanel').hidden=false; $('framePanel').hidden=true; $('welcomeStrip').hidden=false;
    $('pageTitle').textContent='داشبورد Café Terras'; $('pageSubtitle').textContent='مدیریت یکپارچه بخش‌های کافه'; renderNav();
  }
  function openSettings(){
    activeModule=null; $('homePanel').hidden=true; $('framePanel').hidden=true; $('welcomeStrip').hidden=true; $('settingsPanel').hidden=false;
    $('pageTitle').textContent='مدیریت امکانات'; $('pageSubtitle').textContent='کنترل نمایش ماژول‌ها در این دستگاه'; renderSettings(); renderNav(); closeMobileNav();
  }
  function openModule(id){
    const m=modules.find(x=>x.id===id); if(!m || !settings[id]) return;
    activeModule=id; $('settingsPanel').hidden=true; $('homePanel').hidden=true; $('welcomeStrip').hidden=true; $('framePanel').hidden=false;
    $('pageTitle').textContent=m.title; $('pageSubtitle').textContent=m.desc; $('frameLabel').textContent=m.title;
    const frame=$('moduleFrame'); const target=m.url || `module-placeholder.html?module=${encodeURIComponent(id)}`;
    if(frame.dataset.src!==target){ frame.dataset.src=target; frame.onload=()=>{
      if(m.tab){ setTimeout(()=>{ try{ if(frame.contentWindow && typeof frame.contentWindow.showTab==='function') frame.contentWindow.showTab(m.tab); }catch(e){ console.warn('Admin tab navigation unavailable',e); } },250); }
    }; frame.src=target; }
    else if(m.tab){ try{frame.contentWindow.showTab(m.tab);}catch{frame.src=target;} }
    $('openNewTab').onclick=()=>window.open(target,'_blank','noopener'); renderNav(); closeMobileNav();
  }
  function closeMobileNav(){ $('sidebar').classList.remove('open'); $('mobileScrim').classList.remove('show'); }
  $('closeSettings').addEventListener('click',showHome);
  $('resetSettings').addEventListener('click',()=>{if(confirm('تنظیمات ماژول‌ها به حالت اولیه برگردد؟')){settings={...defaults};saveSettings();renderSettings();}});
  document.querySelector('[data-open-settings]').addEventListener('click',openSettings);
  $('homeButton').addEventListener('click',showHome);
  $('mobileMenu').addEventListener('click',()=>{$('sidebar').classList.toggle('open');$('mobileScrim').classList.toggle('show');});
  $('mobileScrim').addEventListener('click',closeMobileNav);
  renderNav(); renderQuickGrid();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(err=>console.warn('SW registration failed',err));
})();
