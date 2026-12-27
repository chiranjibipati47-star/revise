// Only in the web version: works without internet, asks the browser to keep the cards, explains the Home Screen.
(function(){
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  var note=function(html,ms){var d=document.createElement('div');d.id='webnote';d.className='panel gy';d.setAttribute('role','status');d.style.cssText='position:relative;max-width:680px;margin:14px auto 0;width:calc(100% - 32px)';d.innerHTML=html;document.body.insertBefore(d,document.getElementById('app'));if(ms)setTimeout(function(){d.remove()},ms)};
  var app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(!app&&'standalone' in navigator)note('<b>Add Revise to your Home Screen first.</b> Tap the Share button, then \u201cAdd to Home Screen\u201d. Then open it from there and add your PDFs. Cards made here in Safari do not move to the Home Screen app.');
  if('serviceWorker' in navigator){var first=!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){if(first&&app)note('Revise is saved on this device and now works without internet.',7000)}).catch(function(){})}
})();
