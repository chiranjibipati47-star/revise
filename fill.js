(function() {
  if (self.Blob && !Blob.prototype.arrayBuffer) Blob.prototype.arrayBuffer = function() {
    var b = this;
    return new Promise(function(ok, no) {
      var r = new FileReader();
      r.onload = function() {
        ok(r.result);
      };
      r.onerror = function() {
        no(r.error);
      };
      r.readAsArrayBuffer(b);
    });
  };
  if (!String.prototype.matchAll) String.prototype.matchAll = function(re) {
    var r = new RegExp(re.source, re.flags), s = String(this), a = [], m;
    while (m = r.exec(s)) {
      a.push(m);
      if (m[0] === "") r.lastIndex++;
    }
    return a[Symbol.iterator]();
  };
  if (!Object.fromEntries) Object.fromEntries = function(l) {
    var o = {};
    Array.from(l).forEach(function(e) {
      o[e[0]] = e[1];
    });
    return o;
  };
  if (!Promise.allSettled) Promise.allSettled = function(l) {
    return Promise.all(Array.from(l).map(function(p) {
      return Promise.resolve(p).then(function(v) {
        return { status: "fulfilled", value: v };
      }, function(e) {
        return { status: "rejected", reason: e };
      });
    }));
  };
  function at(n) {
    n = Math.trunc(n) || 0;
    if (n < 0) n += this.length;
    return this[n];
  }
  [Array, String, Object.getPrototypeOf(Uint8Array)].forEach(function(C) {
    if (!C.prototype.at) Object.defineProperty(C.prototype, "at", { value: at, writable: true, configurable: true });
  });
  if (!Object.hasOwn) Object.hasOwn = function(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  };
  if (!String.prototype.replaceAll) String.prototype.replaceAll = function(a, b) {
    return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === "function" ? b(a) : b);
  };
})();
