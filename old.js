(function() {
  var d = document.createElement("div");
  d.style.cssText = "display:flex;flex-direction:column;gap:1px;position:absolute;visibility:hidden";
  d.appendChild(document.createElement("i"));
  d.appendChild(document.createElement("i"));
  document.body.appendChild(d);
  if (d.scrollHeight !== 1) document.documentElement.className += " nogap";
  document.body.removeChild(d);
  window.addEventListener("error", function(e) {
    var a = document.getElementById("app");
    if (a && /Opening your cards/.test(a.textContent)) a.innerHTML = "<h1>The app could not start</h1><p>Update \u201CAndroid System WebView\u201D and \u201CChrome\u201D in the Play Store, then open the app again.</p><p>" + String(e.message).replace(/[<&]/g, "") + "</p>";
  });
})();
