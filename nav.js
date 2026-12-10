(() => {
  'use strict';

  const MENU_ITEMS = [
    {id:'kalkulyator', label:'To‘lov kontrakt', hash:'#kalkulyator', status:'active'},
    {id:'kredit-modul', label:'Kredit modul', hash:'#kredit-modul', status:'active'},
    {id:'tolov-kuzatuvchisi', label:'To‘lov kuzatuvchisi', hash:'#tolov-kuzatuvchisi', status:'active'},
    {id:'talim-krediti', label:'Ta’lim krediti', hash:'#talim-krediti', status:'active'},
    {id:'super-kontrakt', label:'Super-kontrakt', hash:'#super-kontrakt', status:'active'},
    {id:'soliq-imtiyozi', label:'12% soliq imtiyozi', hash:'#soliq-imtiyozi', status:'active'},
    {id:'statistika', label:'Statistika', hash:'#statistika', status:'active'},
    {id:'bosqichma-bosqich', label:'Bosqichma-bosqich tanlash', hash:'#bosqichma-bosqich', status:'active'},
    {id:'muddatlar-va-eslatma', label:'Muddatlar va eslatma', hash:'#muddatlar-va-eslatma', status:'disabled'},
    {id:'imtiyoz-va-chegirma', label:'Imtiyoz va chegirma hisobi', hash:'#imtiyoz-va-chegirma', status:'disabled'},
    {id:'yonalishlarni-taqqoslash', label:'Yo‘nalishlarni taqqoslash', hash:'#yonalishlarni-taqqoslash', status:'disabled'},
    {id:'oqish-davri-xarajati', label:'O‘qish davri uchun jami xarajat', hash:'#oqish-davri-xarajati', status:'disabled'},
    {id:'valyuta-konvertori', label:'Valyuta konvertori', hash:'#valyuta-konvertori', status:'disabled'},
  ];
  const drawer=document.getElementById('sectionDrawer');
  const menuButton=document.getElementById('sectionMenuButton');
  const rail=document.createElement('aside');
  rail.className='navigation-rail';
  const railMenu=document.createElement('nav');
  railMenu.setAttribute('aria-label','Bo‘limlar');
  railMenu.dataset.sectionMenu='';
  rail.append(railMenu);
  drawer.before(rail);
  const icons=['⌂','⌖','▥','▤','×','÷','◷','%'];
  let currentHash;

  for(const container of document.querySelectorAll('[data-section-menu]')){
    for(const item of MENU_ITEMS){
      const node=document.createElement(item.status==='active'?'a':'span');
      node.className='section-menu-item';
      node.textContent=item.label;
      if(item.status==='active'){
        node.href=item.hash;
        node.addEventListener('click',()=>{if(drawer.open)drawer.close();});
      }else{
        node.setAttribute('aria-disabled','true');
        const badge=document.createElement('small');
        badge.textContent='Tez orada';
        node.append(badge);
      }
      if(container===railMenu && item.status==='active'){
        const glyph=document.createElement('span');
        glyph.className='rail-icon';
        glyph.setAttribute('aria-hidden','true');
        glyph.textContent=icons[MENU_ITEMS.indexOf(item)];
        const label=document.createElement('span');
        label.className='rail-label';
        label.textContent=item.label;
        node.replaceChildren(glyph,label);
        node.title=item.label;
        node.setAttribute('aria-label',item.label);
      }
      container.append(node);
    }
  }

  function updateRoute(announce=false){
    const hash=MENU_ITEMS.find(item=>item.status==='active'&&item.hash===location.hash)?.hash||MENU_ITEMS[0].hash;
    if(hash===currentHash)return;
    currentHash=hash;
    document.body.dataset.section=hash.slice(1);
    for(const view of document.querySelectorAll('[data-section-view]'))view.hidden=view.dataset.sectionView!==hash.slice(1);
    for(const link of document.querySelectorAll('[data-section-menu] a')){
      if(link.getAttribute('href')===hash)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    if(location.hash==='#paymentDetails'){
      requestAnimationFrame(()=>document.getElementById('paymentDetails').scrollIntoView());
    }else if(announce){
      const heading=document.getElementById('section-'+hash.slice(1)).querySelector('h2');
      heading?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }

  menuButton.addEventListener('click',()=>{drawer.showModal();menuButton.setAttribute('aria-expanded','true');});
  document.getElementById('sectionMenuClose').addEventListener('click',()=>drawer.close());
  drawer.addEventListener('close',()=>menuButton.setAttribute('aria-expanded','false'));
  drawer.addEventListener('click',event=>{if(event.target===drawer)drawer.close();});
  window.addEventListener('hashchange',()=>updateRoute(true));
  window.addEventListener('popstate',()=>updateRoute(true));
  const group=document.getElementById('group');
  const search=document.createElement('div');
  search.className='primary-group-search';
  const label=group.labels[0];
  label.before(search);
  for(const element of [label,group,...['groupHint','groupSuggestions','groupStatus','lastSelection'].map(id=>document.getElementById(id))]){
    search.append(element);
  }
  updateRoute();
})();
