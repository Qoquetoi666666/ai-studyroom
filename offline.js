(() => {
  const badge=document.querySelector('.offline-pill');
  const status=message=>{if(badge){badge.textContent='';const dot=document.createElement('i');badge.append(dot,document.createTextNode(' '+message));}};
  if(!('serviceWorker' in navigator)){status('Học trực tuyến');return;}
  window.addEventListener('load',async()=>{
    try{
      await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
      status('Sẵn sàng học offline');
    }catch{status('Học trực tuyến');}
  });
})();
