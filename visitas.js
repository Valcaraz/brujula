(() => {
  const account = 'brujulamaestrovictor';
  if (!/^[a-z0-9][a-z0-9-]*$/.test(account) || location.hostname !== 'valcaraz.github.io' || window.top !== window || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const {resources,areas,groups}=window.Brujula;
  const p=new URLSearchParams(location.search);
  let page=location.pathname.split('/').pop()||'index.html';
  let path='/brujula/'+page, title='Brújula';
  if(page==='actividad.html'){
    const item=resources.find(x=>x.id===p.get('id'));
    if(!item)return;
    path+='?id='+encodeURIComponent(item.id);
    title=item.title;
  }else if(page==='recursos.html'){
    title='Catálogo';
    for(const [key,dict] of [['area',areas],['group',groups],['areaFilter',areas]]){
      const k=p.get(key);
      if(k && Object.hasOwn(dict,k)){path+='?'+key+'='+encodeURIComponent(k);title=dict[k][0];break}
    }
  }else if(page!=='index.html')return;
  let ref='';
  try{
    const origin=new URL(document.referrer).origin;
    if(origin!==location.origin && origin.startsWith('https://'))ref=origin;
  }catch{}
  if(p.get('utm_source')==='instagram')ref='https://www.instagram.com';
  const query=new URLSearchParams({p:path,t:title,r:ref,rnd:String(Date.now())});
  const pixel=new Image();
  pixel.referrerPolicy='no-referrer';
  pixel.src='https://'+account+'.goatcounter.com/count?'+query;
})();