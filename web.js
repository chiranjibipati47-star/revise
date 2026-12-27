// Only in the web version: works without internet, asks the browser to keep the cards, explains the Home Screen.
(function(){
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  var note=function(html,ms){var d=document.createElement('div');d.id='webnote';d.className='panel';d.setAttribute('role','status');d.style.cssText='position:relative;max-width:680px;margin:14px auto 0;width:calc(100% - 32px)';d.innerHTML=html;document.body.insertBefore(d,document.getElementById('app'));if(ms)setTimeout(function(){d.remove()},ms)};
  var app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(!app&&'standalone' in navigator)note('<b>Add Revise to your Home Screen first.</b> Tap the Share button, then \u201cAdd to Home Screen\u201d. Then open it from there and add your PDFs. Cards made here in Safari do not move to the Home Screen app.');
  if(!('serviceWorker' in navigator))return;
  var sw=navigator.serviceWorker,first=!sw.controller,claimed=!first,last=Date.now();
  // the first change is the app being saved for the first time; every later one means a newer version has arrived
  sw.addEventListener('controllerchange',function(){if(!claimed){claimed=true;return}window.freshApp=true;if(window.newVersion)newVersion()});
  sw.register('sw.js').then(function(){return sw.ready}).then(function(r){
    // the parts for scanned PDFs come after the app itself
    var c=new MessageChannel();c.port1.onmessage=function(){if(first&&app)note('Revise is saved on this device and now works without internet.',7000)};r.active.postMessage('rest',[c.port2])}).catch(function(){});
  // an app left open for days looks for a newer version when it is opened again
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-last>216e5){last=Date.now();sw.getRegistration().then(function(r){return r&&r.update()}).catch(function(){})}});
  var restart=function(){try{sessionStorage.setItem('revise-updated','1')}catch(e){}location.reload();return new Promise(function(){})};
  // returns nothing when this is already the newest version, or a sentence that says what went wrong
  window.updateApp=function(say){
    if(window.freshApp)return restart();
    say('Looking for a newer version.');
    return sw.getRegistration().then(function(r){return r||sw.register('sw.js')}).then(function(r){
      var slow=new Promise(function(k,no){setTimeout(no,3e4)});return Promise.race([r.update(),slow]).then(function(){return new Promise(function(k){setTimeout(k,r.installing||r.waiting?0:800)})}).then(function(){
        if(window.freshApp)return restart();
        var w=r.installing||r.waiting;if(!w)return;
        say('Getting the new version. Keep Revise open.');
        return new Promise(function(done){
          var t=setTimeout(function(){done('This is taking long. Your internet may be slow. Close Revise fully, open it and tap Update again. It goes on where it stopped.')},18e4);
          var look=function(){if(w.state==='activated'){clearTimeout(t);restart()}else if(w.state==='redundant'){clearTimeout(t);done('The new version could not be saved. Check your internet and try again in a few minutes.')}};
          w.addEventListener('statechange',look);look()})})
    }).catch(function(){return 'Could not look for a newer version. Check your internet and try again.'})};
  var done;try{done=sessionStorage.getItem('revise-updated');sessionStorage.removeItem('revise-updated')}catch(e){}
  if(done)note('Revise is updated to version '+window.appVersion+'. Your cards are safe.',7000);
})();
