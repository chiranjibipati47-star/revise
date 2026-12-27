const UNSURE = "\u25A1";
const letters = (ls) => ls.reduce((a, l) => a + l.t.length, 0);
async function openPdf(file) {
  if (!window.pdfjsLib) throw { say: "The PDF reader did not load. Close the app and open it again." };
  pdfjsLib.GlobalWorkerOptions.workerSrc = "pdf.worker.min.js";
  try {
    return await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, cMapUrl: "cmaps/", cMapPacked: true }).promise;
  } catch (e) {
    throw { say: (e == null ? void 0 : e.name) === "PasswordException" ? `\u201C${file.name}\u201D has a password. Remove the password and add it again.` : `\u201C${file.name}\u201D could not be read as a PDF.` };
  }
}
async function pageLines(doc, n) {
  const p = await doc.getPage(n), t = await p.getTextContent(), out = [];
  let l = null, py = null, ph = 0;
  for (const i of t.items) {
    if (Math.abs(i.transform[1]) > Math.abs(i.transform[0]) * 0.2) continue;
    if (/^(?:[\p{Lu}&] ){2,}[\p{Lu}&]$/u.test(i.str)) i.str = i.str.replace(/ /g, "");
    const x = i.transform[4], y = i.transform[5], h = Math.hypot(i.transform[2], i.transform[3]) || 10;
    if (i.str.trim()) {
      if (!l || Math.abs(y - l.y) > h * 0.5) {
        if (l) out.push(l);
        l = { t: "", s: h, p: n, y, x0: x, x1: x, gap: py === null || y > py || py - y > Math.max(h, ph) * 1.75, cells: [{ x, t: "" }] };
        py = y;
        ph = h;
      } else if (x - l.x1 > h * 1.6) {
        l.t += " ";
        l.cells.push({ x, t: "" });
      } else if (x - l.x1 > h * 0.15 && !/\s$/.test(l.t)) {
        l.t += " ";
        l.cells[l.cells.length - 1].t += " ";
      }
      l.t += i.str;
      l.cells[l.cells.length - 1].t += i.str;
      l.s = Math.max(l.s, h);
      l.x0 = Math.min(l.x0, x);
      l.x1 = Math.max(l.x1, x + i.width);
    } else if (l && i.str && i.width < h * 1.6 && !/\s$/.test(l.t)) {
      l.t += " ";
      l.cells[l.cells.length - 1].t += " ";
    }
  }
  if (l) out.push(l);
  p.cleanup();
  for (const o of out) {
    o.t = o.t.replace(/\s+/g, " ").trim();
    o.cells = o.cells.map((c) => ({ x: c.x, t: c.t.replace(/\s+/g, " ").trim() })).filter((c) => c.t);
  }
  return out.filter((o) => o.t);
}
function tangled(ls) {
  let n = 0;
  for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
    const a = ls[i], b = ls[j], w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
    if (Math.abs(a.y - b.y) < Math.min(a.s, b.s) * 0.6 && w > Math.min(a.x1 - a.x0, b.x1 - b.x0) * 0.3 && w > 20) {
      n++;
      break;
    }
  }
  return n > 2;
}
const SIMD = (() => {
  try {
    return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
  } catch (e) {
    return false;
  }
})();
async function startReader(lang) {
  const at = (f) => new URL("ocr/" + f, location.href).href;
  const w = await new Promise((ok, no) => Tesseract.createWorker(lang, 1, { workerPath: at("worker.min.js"), corePath: at(SIMD ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"), langPath: at("").replace(/\/$/, ""), gzip: false, cacheMethod: "none", workerBlobURL: false, errorHandler: no }).then(ok, no));
  await w.setParameters({ tessedit_pageseg_mode: "3" });
  if (lang !== "eng") {
    w.numbers = await startReader("eng");
    await w.numbers.setParameters({ tessedit_pageseg_mode: "7" });
  }
  return w;
}
function openReader(lang) {
  return new Promise((ok, no) => {
    const fail = () => no({ say: "The scan reader could not start on this device. PDFs with real text still work." }), late = setTimeout(fail, 6e4);
    startReader(lang).then(ok, fail).then(() => clearTimeout(late));
  });
}
const closeReader = (r) => {
  var _a;
  (_a = r == null ? void 0 : r.numbers) == null ? void 0 : _a.terminate();
  r == null ? void 0 : r.terminate();
};
async function checkNumbers(c, words, eng) {
  for (let i = 0; i < words.length; i++) {
    const w = words[i], digit = /\d/.test(w.text);
    if (!digit && w.confidence >= 50) continue;
    const h = w.bbox.y1 - w.bbox.y0, pad = Math.round(h * 0.25), a = Math.max(words[i - 1] ? words[i - 1].bbox.x1 + 1 : w.bbox.x0 - h, w.bbox.x0 - h), b = Math.min(words[i + 1] ? words[i + 1].bbox.x0 - 1 : w.bbox.x1 + h, w.bbox.x1 + h);
    const top = Math.max(0, w.bbox.y0 - pad);
    if (b - a < 4) continue;
    const { data } = await eng.recognize(c, { rectangle: { left: Math.max(0, a), top, width: Math.min(c.width, b) - Math.max(0, a), height: Math.min(c.height, w.bbox.y1 + pad) - top } }, { text: true });
    const t = data.text.trim(), num = /^[₹$]?\d[\d,.:/-]*%?$/.test(t);
    if (num && data.confidence > 70) {
      w.text = t;
      w.confidence = data.confidence;
    } else if (digit && /^[\d,.]+$/.test(w.text)) w.confidence = 0;
  }
}
function gutter(g, w, h) {
  const y0 = Math.round(h * 0.1), H = Math.round(h * 0.8), d = g.getImageData(0, y0, w, H).data, x0 = Math.round(w * 0.35), x1 = Math.round(w * 0.65), ink = [];
  for (let x = x0; x < x1; x++) {
    let n = 0;
    for (let y = 0; y < H; y += 2) if (d[(y * w + x) * 4 + 1] < 120) n++;
    ink.push(n / (H / 2));
  }
  let best = 0, at = 0, run = 0;
  ink.forEach((v, i) => {
    run = v < 0.012 ? run + 1 : 0;
    if (run > best) {
      best = run;
      at = x0 + i - run / 2;
    }
  });
  const side = (a, b) => {
    let n = 0, m = 0;
    for (let y = 0; y < H; y += 4) for (let x = a; x < b; x += 4) {
      m++;
      if (d[(y * w + x) * 4 + 1] < 120) n++;
    }
    return n / m;
  };
  return best > w * 0.012 && Math.min(side(Math.round(w * 0.08), Math.round(w * 0.4)), side(Math.round(w * 0.6), Math.round(w * 0.92))) > 1e-3 ? Math.round(at) : 0;
}
async function draw(doc, n, scale) {
  const p = await doc.getPage(n), v = p.getViewport({ scale: 1 }), w = p.getViewport({ scale: Math.min(scale, Math.sqrt(39e5 / (v.width * v.height))) });
  const c = document.createElement("canvas");
  c.width = Math.round(w.width);
  c.height = Math.round(w.height);
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  await p.render({ canvasContext: g, viewport: w }).promise;
  p.cleanup();
  return { c, g, w };
}
async function pageScan(doc, n, reader) {
  const { c, g } = await draw(doc, n, 4), mid0 = gutter(g, c.width, c.height), out = [];
  for (const [a, z] of mid0 ? [[0, mid0], [mid0, c.width]] : [[0, c.width]]) {
    const { data } = await reader.recognize(c, { rectangle: { left: a, top: 0, width: z - a, height: c.height } }, { blocks: true, text: false });
    if (reader.numbers) for (const b of data.blocks || []) for (const q of b.paragraphs) for (const l of q.lines) await checkNumbers(c, l.words, reader.numbers);
    for (const b of data.blocks || []) for (const q of b.paragraphs) q.lines.forEach((l, i) => {
      const h = l.bbox.y1 - l.bbox.y0, runs = [[]];
      l.words.forEach((x, k) => {
        if (k && x.bbox.x0 - l.words[k - 1].bbox.x1 > h * 1.6) runs.push([]);
        runs[runs.length - 1].push(x);
      });
      runs.forEach((ws, k) => {
        if (!ws.length) return;
        const t = ws.map((x) => x.confidence < 50 && /[\p{L}\p{N}]/u.test(x.text) ? UNSURE : x.text).join(" ").trim().replace(/([\u0900-\u097f\u0b00-\u0b7f])\s*\|(?=\s|$)/g, "$1\u0964");
        if (t && l.confidence > 30) out.push({ t, h, p: n, gap: i === 0 || runs.length > 1 || k > 0 });
      });
    });
  }
  c.width = c.height = 0;
  const hs = out.map((l) => l.h).sort((a, b) => a - b), mid = hs[hs.length >> 1] || 1;
  return out.map(({ t, h, p, gap }) => ({ t, p, gap, s: h > mid * 1.4 ? 14 : 10 }));
}
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
async function pageBoxes(doc, n) {
  const p = await doc.getPage(n), ops = await p.getOperatorList(), O = pdfjsLib.OPS, [vx0, vy0, vx1, vy1] = p.view, area = (vx1 - vx0) * (vy1 - vy0);
  let m = [1, 0, 0, 1, 0, 0];
  const st = [], raw = [];
  ops.fnArray.forEach((f, i) => {
    const a = ops.argsArray[i];
    if (f === O.save) st.push(m);
    else if (f === O.restore) m = st.pop() || m;
    else if (f === O.transform) m = mul(m, a);
    else if (f === O.paintFormXObjectBegin) {
      st.push(m);
      if (a[0]) m = mul(m, a[0]);
    } else if (f === O.paintFormXObjectEnd) m = st.pop() || m;
    else if (f === O.paintImageXObject || f === O.paintInlineImageXObject || f === O.paintJpegXObject) {
      const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]];
      raw.push({ x0: Math.max(vx0, Math.min(...xs)), x1: Math.min(vx1, Math.max(...xs)), y0: Math.max(vy0, Math.min(...ys)), y1: Math.min(vy1, Math.max(...ys)) });
    }
  });
  for (let i = 0; i < raw.length; i++) for (let j = raw.length - 1; j > i; j--) {
    const a = raw[i], b = raw[j];
    if (Math.abs(a.x0 - b.x0) < 3 && Math.abs(a.x1 - b.x1) < 3 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > -2) {
      a.y0 = Math.min(a.y0, b.y0);
      a.y1 = Math.max(a.y1, b.y1);
      raw.splice(j, 1);
      j = raw.length;
    }
  }
  p.cleanup();
  return raw.filter((b) => {
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    return w >= 65 && h >= 45 && w * h > 3800 && w * h < area * 0.55 && w / h < 4.5 && h / w < 3.5;
  }).map((b) => {
    const mid = ((b.y0 + b.y1) / 2 - vy0) / (vy1 - vy0);
    return { ...b, p: n, edge: mid < 0.12 || mid > 0.88 };
  });
}
function matchPictures(boxes, cards, places, lines) {
  const seen = /* @__PURE__ */ new Map(), key = (b) => [b.x0, b.x1, b.y0, b.y1].map((v) => Math.round(v / 4)).join();
  boxes.forEach((b) => seen.set(key(b), (seen.get(key(b)) || 0) + 1));
  const used = [];
  for (const b of boxes) {
    if (seen.get(key(b)) > 2) {
      if (b.edge) continue;
      b.rep = true;
    }
    if (lines.filter((l) => l.p === b.p && l.x0 >= b.x0 - 2 && l.x1 <= b.x1 + 2 && l.y >= b.y0 && l.y <= b.y1).length > 3) continue;
    let best = null, bd = 70;
    for (const q of places) {
      if (q.p !== b.p) continue;
      const dx = Math.max(0, q.x0 - b.x1, b.x0 - q.x1), dy = Math.max(0, q.y0 - b.y1, b.y0 - q.y1);
      const d = Math.hypot(dx, dy) + (dx > 0 && dy > 0 ? 25 : 0) - (q.y0 >= b.y1 - 4 ? 6 : 0);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    if (!best) continue;
    let mine = cards.filter((c) => c.at && !c.pic && c.at.sec === best.sec && !best.broad && (typeof best.sec === "string" ? c.page <= b.p && c.page >= b.p - 1 : c.page >= b.p && c.page <= b.p + 1));
    if (!mine.length || mine.length > 12) mine = cards.filter((c) => c.at && !c.pic && c.at.id === best.id);
    if (mine.length) {
      mine.forEach((c) => c.pic = b);
      used.push(b);
    }
  }
  return used;
}
async function cutPictures(doc, used, step) {
  const pages = [...new Set(used.map((b) => b.p))], small = document.createElement("canvas");
  small.width = small.height = 8;
  let i = 0;
  for (const n of pages) {
    step(++i, pages.length);
    try {
      const mine = used.filter((b) => b.p === n), { c, w } = await draw(doc, n, Math.min(3, Math.max(1.5, ...mine.map((b) => 800 / (b.x1 - b.x0)))));
      for (const b of mine) {
        const [ax, ay, bx, by] = w.convertToViewportRectangle([b.x0, b.y0, b.x1, b.y1]), x = Math.max(0, Math.min(ax, bx)), y = Math.max(0, Math.min(ay, by)), W = Math.min(c.width - x, Math.abs(bx - ax)), H = Math.min(c.height - y, Math.abs(by - ay));
        const k = Math.min(1, 900 / Math.max(W, H)), o = document.createElement("canvas");
        o.width = Math.max(1, Math.round(W * k));
        o.height = Math.max(1, Math.round(H * k));
        const g = o.getContext("2d");
        g.drawImage(c, x, y, W, H, 0, 0, o.width, o.height);
        const d = g.getImageData(0, 0, o.width, o.height).data;
        let lo = 255, hi = 0;
        for (let z = 1; z < d.length; z += 164) {
          lo = Math.min(lo, d[z]);
          hi = Math.max(hi, d[z]);
        }
        if (b.rep) {
          const t = small.getContext("2d", { willReadFrequently: true });
          t.drawImage(o, 0, 0, 8, 8);
          b.look = [...t.getImageData(0, 0, 8, 8).data].filter((_, z) => z % 4 === 1);
        }
        if (hi - lo > 40) b.blob = await new Promise((r) => o.toBlob(r, "image/jpeg", 0.8));
        o.width = o.height = 0;
      }
      c.width = c.height = 0;
    } catch (e) {
    }
  }
  const reps = used.filter((b) => b.look), near = (a, b) => a.look.reduce((n, v, z) => n + Math.abs(v - b.look[z]), 0) < 64 * 6;
  for (const b of reps.filter((b2) => reps.filter((x) => near(b2, x)).length > 2)) b.blob = null;
}
