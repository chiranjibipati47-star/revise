(function(root) {
  const TOPIC = [
    ["Odisha", /\b(odisha|odia|bhubaneswar|cuttack|puri|konark|chilika|rourkela|sambalpur|balasore|chandipur|paradip|berhampur|ganjam|koraput|kalahandi|mayurbhanj|similipal|keonjhar|jajpur|kendrapara|dhenkanal|angul|bolangir|balangir|sundargarh|hirakud|bhitarkanika|osdma|ouat)\b/i],
    ["Obituaries", /\b(passed away|passes away|died|dies|demise|obituary)\b/i],
    ["Sports", /\b(cup|trophy|olympics?|paralympics?|championships?|tournament|medals?|cricket|football|hockey|tennis|badminton|chess|athlete|grand slam|ipl|fifa|icc|bcci|grand prix|asian games|commonwealth games|kabaddi|wrestl\w+|boxing|shooting)\b/i],
    ["Awards", /\b(awards?|awarded|prize|honou?red|laureate|padma|bharat ratna|booker|nobel|oscars?|grammy|conferred|felicitated)\b/i],
    ["Appointments", /\b(appointed|appoints|elected|sworn|takes? charge|took charge|assume[ds]? (?:charge|office)|new (?:chairman|chairperson|chief|director|ceo|president)|managing director|nominated)\b/i],
    ["Days and events", /\b(world .{2,40} day|international day|national .{2,30} day|day is (?:observed|celebrated)|observed (?:on|every|annually)|celebrated (?:on|every|annually)|theme)\b/i],
    ["Reports and indices", /\b(index|report|ranked|ranks?|ranking|survey|rankings)\b/i],
    ["Books and authors", /\b(book|author(?:ed)?|autobiography|memoir|novel)\b/i],
    ["Government schemes", /\b(scheme|yojana|mission|abhiyan|pradhan mantri|beneficiar\w+|portal|campaign)\b/i],
    ["Defence", /\b(army|navy|naval|air force|missile|drdo|military|defence|defense|warship|submarine|exercise|frigate|coast guard|bsf|crpf)\b/i],
    ["Science and tech", /\b(isro|nasa|satellite|space|rocket|spacecraft|artificial intelligence|quantum|vaccine|telescope|launch vehicle|supercomputer|semiconductor|scientists?)\b/i],
    ["Environment", /\b(wildlife|tiger|ramsar|wetlands?|climate|forest|species|biosphere|national park|sanctuary|emissions?|pollution|cop\d+|conservation)\b/i],
    ["Economy", /\b(rbi|gdp|repo rate|inflation|bank|sebi|crore|economy|economic|fiscal|gst|imf|world bank|upi|exports?|imports?|stock|nabard|sidbi|insurance|budget)\b/i],
    ["State affairs", /\b(state government|chief minister|governor|andhra pradesh|arunachal|assam|bihar|chhattisgarh|goa|gujarat|haryana|himachal|jharkhand|karnataka|kerala|madhya pradesh|maharashtra|manipur|meghalaya|mizoram|nagaland|odisha|punjab|rajasthan|sikkim|tamil nadu|telangana|tripura|uttar pradesh|uttarakhand|west bengal)\b/i],
    ["International", /\b(united nations|unesco|summit|brics|g20|g7|nato|asean|european union|foreign|prime minister of (?!india)|president of (?!india)|usa|china|russia|japan|france|germany|united kingdom|australia|nepal|bangladesh|sri lanka|bilateral)\b/i],
    ["National", /\b(india|indian|union|parliament|lok sabha|rajya sabha|supreme court|ministry|minister|new delhi|cabinet)\b/i]
  ];
  const topicOf = (s, h) => (TOPIC.find((t) => t[1].test(s)) || TOPIC.find((t) => t[1].test(h || "")) || ["Other"])[0];
  const LABELS = [["Odisha", /odisha/i], ["Government schemes", /scheme/i], ["Economy", /econom|bank/i], ["International", /internation|summit/i], ["Reports and indices", /report|indic|rank/i], ["Defence", /defen[cs]e/i], ["Science and tech", /scien|tech/i], ["Environment", /environ|ecolog/i], ["Places in news", /place|map/i], ["Art and culture", /\bart|cultur|heritage/i], ["Sports", /sport/i], ["Awards", /award|honou?r/i], ["Appointments", /appoint|election/i], ["Days and events", /days?\b|theme/i], ["Books and authors", /book|author/i], ["State affairs", /state/i], ["National", /national|polity/i]];
  const topicFor = (s) => (LABELS.find((t) => t[1].test(s || "")) || [""])[0];
  const PROMO = /(https?:|www\.|\.com\b|telegram|whatsapp|subscribe|youtube|instagram|facebook|download|copyright|all rights reserved|coaching|test series|mock test|e-?book|click here|join us|follow us|toll free|call us|@\w+)/i;
  const MON = "(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)";
  const DATE = "(?:\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?" + MON + "\\b\\.?(?:,?\\s+\\d{4})?|" + MON + "\\b\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|" + MON + "\\b\\.?,?\\s+\\d{4})";
  const UNSURE = "\u25A1";
  const tidy = (s) => s.replace(/\s+/g, " ").replace(/\s+([,.;:?!।])/g, "$1").trim();
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  const END = /[.?!।॥:]["”’)]*$/;
  const BUL = /^\s*(?:[•●▪■◆◦➢➤►✓✔❖○*\uf0a7\uf0b7\uf0d8\uf0fc]|[-–—]\s|(?:\d{1,3}|[ivx]{1,4})[.)]\s)\s*/;
  function strip(lines) {
    const pages = /* @__PURE__ */ new Map();
    lines.forEach((l) => {
      if (!pages.has(l.p)) pages.set(l.p, []);
      pages.get(l.p).push(l);
    });
    const key = (l) => l.t.replace(/\d+/g, "#").trim(), n = /* @__PURE__ */ new Map(), edge = /* @__PURE__ */ new Set();
    for (const ls of pages.values()) {
      const e = /* @__PURE__ */ new Set([...ls.slice(0, 3), ...ls.slice(-3)]);
      const ks = /* @__PURE__ */ new Set();
      e.forEach((l) => {
        edge.add(l);
        ks.add(key(l));
      });
      ks.forEach((k) => n.set(k, (n.get(k) || 0) + 1));
    }
    const min = Math.max(3, pages.size * 0.2);
    return lines.filter((l) => l.t.trim() && !/^\s*(?:page\s*)?[|\-–]?\s*\d{1,4}\s*[|\-–]?\s*(?:of\s*\d+)?\s*$/i.test(l.t) && !(edge.has(l) && n.get(key(l)) >= min && !ANS.test(l.t) && !OPT.test(l.t) && !(l.t.length > 50 && /[.।]$/.test(l.t))));
  }
  const ANS = /^\s*(?:correct\s+)?(?:ans(?:wer)?|उत्तर|ଉତ୍ତର)(?![a-z])\s*(?:key|is)?\s*[.:\-–)]*\s*(.*)$/i;
  const OPT = /^\s*[(\[]?\s*[aA]\s*[)\].]\s*\S/;
  const QST = /^\s*(?:Q(?:ue(?:s(?:tion)?)?)?\s*[.:]?\s*)?(\d{1,3})\s*[.):]\s*(\S.*)$/i;
  const QQ = /^\s*(?:Q(?:ue(?:s(?:tion)?)?)?)\s*[.:)\-]\s*(\S.*)$/i;
  function options(s) {
    const o = {};
    const m = [...s.matchAll(/(?:^|\s)[(\[]?\s*([a-eA-E])\s*[)\].]\s*(?=\S)/g)];
    let want = "a";
    const use = [];
    for (const x of m) {
      if (x[1].toLowerCase() === want) {
        use.push(x);
        want = String.fromCharCode(want.charCodeAt(0) + 1);
      }
    }
    use.forEach((x, i) => {
      var _a, _b;
      return o[x[1].toLowerCase()] = tidy(s.slice(x.index + x[0].length, (_b = (_a = use[i + 1]) == null ? void 0 : _a.index) != null ? _b : s.length));
    });
    const ks = Object.keys(o);
    if (ks.length > 2 && ks.every((k) => o[k].toLowerCase().startsWith(k + ". "))) ks.forEach((k) => o[k] = o[k].slice(3));
    return o;
  }
  const flat = (s) => norm(s).replace(/ /g, "");
  function asks(lines, i, no) {
    const m = QST.exec(lines[i].t), qq = !m && QQ.exec(lines[i].t);
    if (!m && !qq) return false;
    if (m && no && !(+m[1] > no && +m[1] <= no + 3 || +m[1] === 1)) return false;
    for (let x = i + 1; x < lines.length && x < i + 18; x++) {
      if (OPT.test(lines[x].t) || ANS.test(lines[x].t)) return true;
      if (QST.test(lines[x].t) && !/following|statement|:\s*$/i.test(lines[i].t)) return false;
    }
    return false;
  }
  function wordAnswer(ans, o, lines, j) {
    const ks = Object.keys(o), is = (t2) => ks.find((k) => flat(o[k]) === flat(t2));
    let hit = is(ans), t = ans, x = j;
    while (!hit && x < lines.length && x < j + 4 && ks.some((k) => flat(o[k]).startsWith(flat(t + lines[x].t)))) {
      t += " " + lines[x++].t;
      hit = is(t);
    }
    if (hit) return { a: o[hit], j: x };
    const near = ks.map((k) => {
      const u = flat(o[k]), v = flat(ans);
      let n = 0;
      while (n < u.length && u[n] === v[n]) n++;
      return [n / Math.max(u.length, v.length, 1), k];
    }).sort((a, b) => b[0] - a[0])[0];
    return { a: near && near[0] > 0.7 ? o[near[1]] : tidy(ans), j };
  }
  function printed(lines) {
    const out = [], used = /* @__PURE__ */ new Set(), open = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].t, m = QST.exec(l), qq = !m && QQ.exec(l);
      if (!m && !qq) continue;
      let q = m ? m[2] : qq[1], j = i + 1, opt = "", ans = null;
      const no = m ? +m[1] : 0;
      while (j < lines.length && j < i + 24) {
        const t = lines[j].t;
        const a = ANS.exec(t);
        if (a) {
          ans = a[1];
          j++;
          break;
        }
        if (opt ? QST.test(t) && Object.keys(options(opt)).length >= 3 || !OPT.test(t) && Object.keys(options(opt)).length >= 4 && !/^\s*[(\[]?[a-eA-E]\s*[)\].]/.test(t) && !lines.slice(j + 1, j + 3).some((x) => ANS.test(x.t)) : QST.test(t) && !(/following|statement|:\s*$/i.test(q) && +QST.exec(t)[1] <= 6) || q.length > 700) break;
        if (opt || OPT.test(t)) opt += " " + t;
        else q += (QST.test(t) ? "\n" : " ") + t;
        j++;
      }
      const o = options(opt), many = Object.keys(o).length >= 3;
      q = q.split("\n").map(tidy).join("\n");
      if (q.length < 8) continue;
      const take = () => {
        for (let x = i; x < j; x++) used.add(x);
      };
      if (many) {
        const k = ans && /^[(\[]?\s*([a-eA-E])\s*(?:[)\].:\-–]|$)/.exec(ans);
        let a = "";
        if (k && o[k[1].toLowerCase()]) a = o[k[1].toLowerCase()];
        else if (ans) {
          const w = wordAnswer(ans, o, lines, j);
          a = w.a;
          j = w.j;
        }
        if (a) {
          take();
          const why = [];
          while (j < lines.length && why.length < 70 && !asks(lines, j, no) && !(SECTION.test(lines[j].t) && lines[j].gap)) {
            used.add(j);
            why.push(lines[j++]);
          }
          out.push({ q, a, o: Object.values(o), p: lines[i].p, why, l: lines[i] });
          i = j - 1;
        } else if (!ans) {
          open.push({ no, q, o, p: lines[i].p, at: i });
          take();
          i = j - 1;
        }
      } else if (ans && !opt && (/\?$/.test(q) || qq) && ans.trim()) {
        while (j < lines.length && !END.test(ans) && !lines[j].gap && lines[j - 1].t.length > 60 && !QST.test(lines[j].t) && !QQ.test(lines[j].t) && ans.length < 250) ans += " " + lines[j++].t;
        out.push({ q, a: tidy(ans), p: lines[i].p, why: [], l: lines[i] });
        take();
        i = j - 1;
      }
    }
    if (open.length) {
      let from = 0;
      for (let i = open[0].at; i < lines.length; i++) {
        if (used.has(i)) continue;
        const ks = [...lines[i].t.matchAll(/(\d{1,3})\s*[.)\-:–]?\s*[(\[]?\s*([a-eA-E])\b\s*[)\]]?/g)];
        if (ks.length < 2 || lines[i].t.replace(/[\d\sa-eA-E().\-:–,\[\]]/g, "").length > 4) continue;
        used.add(i);
        for (const k of ks) {
          const x = open.find((y, n) => n >= from && !y.done && y.at < i && y.no === +k[1]);
          if (x == null ? void 0 : x.o[k[2].toLowerCase()]) {
            x.done = 1;
            out.push({ q: x.q, a: x.o[k[2].toLowerCase()], o: Object.values(x.o), p: x.p, why: [] });
          }
        }
      }
    }
    return { out, rest: lines.filter((_, i) => !used.has(i)) };
  }
  function slides(lines) {
    const pages = /* @__PURE__ */ new Map();
    lines.forEach((l) => {
      if (!pages.has(l.p)) pages.set(l.p, []);
      pages.get(l.p).push(l);
    });
    const cellsOf = (l) => {
      var _a;
      return ((_a = l.cells) == null ? void 0 : _a.length) ? l.cells : [{ x: l.x0 || 0, t: l.t }];
    }, info = [];
    for (const [p, ls] of pages) {
      const h = ls.findIndex((l) => {
        const c2 = cellsOf(l);
        return c2.length > 1 && /^\d{1,3}$/.test(c2[0].t);
      });
      if (h < 0) continue;
      const c = cellsOf(ls[h]), label = c[1].t, body = ls.slice(h + 1);
      info.push({ p, no: +c[0].t, label, body, kind: /^answer$/i.test(label) ? "a" : /static|related|facts|did you know/i.test(label) ? "f" : body.some((l) => /^A[).]?\s+\S/.test(cellsOf(l)[0].t)) ? "q" : "" });
    }
    if (info.filter((x) => x.kind === "a").length < 3) return { out: [], rest: lines };
    const out = [], done = /* @__PURE__ */ new Set();
    let cur = null;
    for (const x of info) {
      if (x.kind === "q") {
        const i = x.body.findIndex((l, n) => /^A[).]?\s+\S/.test(cellsOf(l)[0].t) && [cellsOf(l)[1], x.body[n + 1]].some((y) => /^B[).]?\s+\S/.test((y == null ? void 0 : y.t) || ""))), o = [];
        if (i < 0) continue;
        for (const l of x.body.slice(i)) for (const c of cellsOf(l)) {
          const m = /^([A-E])[).]?\s+(\S.*)$/.exec(c.t);
          if (m) o.push({ x: c.x, k: m[1], t: m[2] });
          else {
            const up = o.filter((y) => c.x >= y.x - 8).sort((a, b) => b.x - a.x)[0];
            const col = up && o.filter((y) => y.x === up.x).pop();
            if (col) col.t += " " + c.t;
          }
        }
        cur = { no: x.no, q: tidy(x.body.slice(0, i).map((l) => l.t).join(" ")), o, topic: topicFor(x.label), p: x.p };
        done.add(x.p);
      } else if (x.kind === "a") {
        let i = -1;
        x.body.forEach((l, n) => {
          if (/^[A-E][).]?\s+\S/.test(l.t) && (i < 0 || l.s > x.body[i].s)) i = n;
        });
        if (i < 0) continue;
        const k = x.body[i].t[0], same = cur && cur.no === x.no ? cur : null;
        let j = i + 1, a = x.body[i].t.replace(/^[A-E][).]?\s+/, "");
        while (j < x.body.length && !/^[A-Z &]{6,}$/.test(x.body[j].t) && x.body[j].s > x.body[i].s * 0.9) a += " " + x.body[j++].t;
        if (j < x.body.length && /^[A-Z &]{4,}$/.test(x.body[j].t)) j++;
        const o = same == null ? void 0 : same.o.find((y) => y.k === k), q = tidy(x.body.slice(0, i).map((l) => l.t).join(" ")) || (same == null ? void 0 : same.q);
        done.add(x.p);
        cur = { no: x.no, q: (same == null ? void 0 : same.q) || q, a: tidy(o && flat(o.t).includes(flat(a)) ? o.t : a), o: same ? same.o.map((y) => tidy(y.t)) : void 0, topic: same == null ? void 0 : same.topic, p: x.p, why: x.body.slice(j), whole: true, facts: [] };
        out.push(cur);
      } else if (x.kind === "f" && (cur == null ? void 0 : cur.facts) && cur.no === x.no) {
        done.add(x.p);
        const b = x.body.filter((l) => !flat(cur.q).includes(flat(l.t))), t = b.findIndex((l) => !BUL.test(l.t));
        cur.facts.push({ title: t === 0 ? b[0].t : "", p: x.p, lines: b.slice(t === 0 ? 1 : 0) });
      }
    }
    return { out, rest: lines.filter((l) => !done.has(l.p)) };
  }
  const SECTION = /^(?:national|international|state|economy|economic|business|banking|sports?|awards?|appointments?|obituar(?:y|ies)|defen[cs]e|science|technology|environment|schemes?|important days|days|books|reports?|miscellaneous|summits?|(?:national|international|state|sports|economy|banking|defence|science)\s+(?:news|affairs|current affairs|and \w+|& \w+))\s*:?$/i;
  const PAIR = /^\S.{2,60}\s[-–—]\s.{0,30}\d/;
  const box = (l) => {
    var _a, _b, _c, _d;
    return { p: l.p, x0: (_a = l.x0) != null ? _a : 0, x1: (_b = l.x1) != null ? _b : 0, y0: (_c = l.y) != null ? _c : 0, y1: ((_d = l.y) != null ? _d : 0) + l.s };
  };
  function blocks(lines) {
    var _a;
    const w = /* @__PURE__ */ new Map();
    lines.forEach((l) => {
      const k = Math.round(l.s * 2) / 2;
      w.set(k, (w.get(k) || 0) + l.t.length);
    });
    const body = ((_a = [...w].sort((a, b) => b[1] - a[1])[0]) == null ? void 0 : _a[0]) || 10, out = [];
    let cur = null;
    const lens = lines.map((l) => l.t.length).sort((a, b) => a - b), wide = lens[Math.floor(lens.length * 0.8)] || 80;
    let prev = null;
    for (const l of lines) {
      const bul = BUL.test(l.t), t = tidy(l.t.replace(BUL, "")), big = l.s > body * 1.12;
      if (!t) {
        prev = l;
        continue;
      }
      const fresh = !cur || bul || l.gap || PAIR.test(t) || big !== cur.big || END.test(cur.t) && prev && prev.t.length < wide * 0.8 || /^[^:]{2,40}:\s/.test(t) && /^[^:]{2,40}:\s/.test(cur.t) || prev && prev.t.length < wide * 0.55 && !/[,;\-–]$/.test(cur.t) && /^[\p{Lu}"“‘\d]/u.test(t);
      if (fresh) {
        cur = { t, p: l.p, big, bul, at: box(l) };
        out.push(cur);
      } else {
        if (l.p === cur.at.p) {
          const b = box(l), a = cur.at;
          if (b.y0 <= a.y1) {
            a.x0 = Math.min(a.x0, b.x0);
            a.x1 = Math.max(a.x1, b.x1);
            a.y0 = Math.min(a.y0, b.y0);
          }
        }
        cur.t = /[a-z]-$/.test(cur.t) && /^[a-z]/.test(t) ? cur.t.slice(0, -1) + t : cur.t + " " + t;
      }
      prev = l;
    }
    for (const b of out) {
      const ws = b.t.split(" ");
      b.head = SECTION.test(b.t) || b.t.length < 130 && ws.length < 20 && !/[.।]$/.test(b.t) && !/^[^:]{2,40}:\s\S/.test(b.t) && !/\s[-–—]\s.*\d/.test(b.t) && (b.big || /^[^a-z]{6,}$/.test(b.t) && /[A-Z]/.test(b.t) || !b.bul && ws.length > 1 && ws.filter((x) => /^[\p{Lu}\d"“‘(&]/u.test(x) || /^(of|the|in|and|for|to|on|at|a|an|by|with|as|from|is|&)$/i.test(x)).length === ws.length);
    }
    let sec = 0, broad = true;
    for (const b of out) {
      if (b.head) {
        sec++;
        broad = SECTION.test(b.t);
      }
      b.at.sec = sec;
      b.at.broad = broad;
      b.at.id = out.indexOf(b);
    }
    return out;
  }
  function sentences(t) {
    const g = t.replace(/\b(Dr|Mr|Mrs|Ms|Shri|Smt|Prof|Lt|Gen|Col|Maj|Capt|Sgt|St|No|Nos|Rs|Jr|Sr|vs|viz|etc|approx|Adm|Hon|Govt|Ltd|Pvt|Co|Art|Sec|i\.e|e\.g)\./gi, "$1").replace(/\b(\p{Lu})\.(?=\s?\p{Lu})/gu, "$1").replace(/(\d)\.(\d)/g, "$1$2").replace(/([a-z]{2})\.(?=\p{Lu}\p{Ll})/gu, "$1. ");
    return (g.match(/[^.!?।]+(?:[.!?।]+["”’)]*|$)/g) || []).map((s) => tidy(s.replace(/\u0001/g, "."))).filter(Boolean);
  }
  const NAME = /^(?:the\s+)?["“‘]?[\p{Lu}\d][\p{L}\p{M}\d.'’&\/-]*(?:,?\s+(?:(?:of|the|and|for|de|bin|al|van|on|in|to|&)\s+)*[("“‘]?[\p{Lu}\d][\p{L}\p{M}\d.'’&)"”\/-]*)*$/u;
  const VAGUE = /^(?:the|a|an|both|each|such|another|one|two|three|some|many|other|its|earlier|previously|later)\s+(?!of\b)(?:[a-z][\w-]*\s+){1,4}?(?:is|was|were|are|has|have|had|will|can|also|aims?|seeks?|includes?|uses?|covers?|provides?|focus\w*|marks?|took|takes|began|became|won|scored)\b|^(?:it|he|she|they|this|these|that|those|there|we|you|i|here|his|her|their|its|which|who)\b|^(?:the (?:event|scheme|award|report|index|summit|move|decision|book|day|initiative|programme|program|project|company|bank|ministry|government|minister|theme|exercise|meeting|agreement|committee|team|tournament|state|portal|campaign|mission|conference|ceremony|index|list|country)\b(?!\s+(?:of|for|["“‘])))/i;
  const PEOPLE = /^(?:(?:former|renowned|veteran|noted|senior|eminent|famous|indian|acclaimed|legendary)\s+)/i;
  const okName = (s) => {
    const n = s.split(" ").length;
    return n <= 9 && s.length > 2 && NAME.test(s) && !VAGUE.test(s) && !/^(?:in|on|at|by|for|from|after|before|during|since|under|with|as|while|when|earlier|later|meanwhile|however|recently|also|both|around|about|over|nearly|total)\b/i.test(s) && !/^[\d\W]+$/.test(s);
  };
  const rest = (s) => s.replace(/[.।]\s*$/, "");
  const STATE = /^(?:the\s+)?(?:andhra pradesh|arunachal pradesh|assam|bihar|chhattisgarh|goa|gujarat|haryana|himachal pradesh|jharkhand|karnataka|kerala|madhya pradesh|maharashtra|manipur|meghalaya|mizoram|nagaland|odisha|punjab|rajasthan|sikkim|tamil nadu|telangana|tripura|uttar pradesh|uttarakhand|west bengal|delhi|ladakh|jammu and kashmir|puducherry|lakshadweep)(?:\s+(?:state\s+)?government)?$/i;
  const LAND = /^(?:the\s+)?(?:india|australia|china|japan|usa|us|united states|france|germany|england|russia|spain|italy|pakistan|bangladesh|nepal|sri lanka|bhutan|myanmar|maldives|afghanistan|iran|iraq|israel|uae|united arab emirates|qatar|saudi arabia|egypt|south africa|brazil|argentina|canada|mexico|united kingdom|uk|south korea|north korea|indonesia|malaysia|singapore|thailand|vietnam|philippines|new zealand|turkey|türkiye|ukraine|poland|norway|sweden|denmark|finland|netherlands|belgium|switzerland|austria|portugal|greece|kenya|nigeria|ethiopia|kazakhstan|uzbekistan|cambodia|mongolia)$/i;
  const TITLE = /\b(minister|president|governor|chairman|chairperson|justice|king|queen|emperor|sultan|dr|shri|smt|captain|general|admiral|marshal|scientist|author|actor|director|professor|ceo|secretary|commissioner|mp|mla|athlete|shooter|wrestler)\b\.?\s+(?:of\s+\p{Lu}\S+\s+)?\p{Lu}/iu;
  const ORG = /\b(university|institute|bank|limited|ltd|council|corporation|company|organi[sz]ation|committee|board|agency|railways?|isro|drdo|nasa|rbi|sebi|department|commission|authority|foundation|group|forum|nations|police|army|navy|force|association|federation|fund|office|services?|court|parliament|tribunal|union|society|technologies|industries|laborator\w+|airlines|motors|trust|bureau|academy|centre|center|network|survey|division|mission|government|college|consortium|alliance)\b/i;
  const THING = /\b(scheme|project|exercise|festival|film|book|award|prize|act|bill|policy|programme|program|index|report|day|park|reserve|sanctuary|temple|village|district|airport|river|lake|dam|port|bridge|treaty|battle|war|dynasty|empire|movement|operation|satellite|missile|ship|vessel|ins|portal|app|games|cup|railway|expressway|conference|summit|species|plant|house|dynasty|sultanate|city|fort|mosque|pact|agreement|rail|state|model|system|edition|series)\b/i;
  const who = (s) => / and /.test(s) && s.split(/,\s*|\s+and\s+/).every((x) => LAND.test(x)) ? "Which countries" : STATE.test(s) ? "Which state" : LAND.test(s) ? "Which country" : TITLE.test(s) ? "Who" : /\bministry\b/i.test(s) ? "Which ministry" : ORG.test(s) || /^[A-Z][A-Z\d-]+$/.test(s) ? "Which organisation" : THING.test(s) || /\d/.test(s) ? "What" : "Who";
  function trim(q) {
    if (q.length <= 150) return q;
    const m = [...q.matchAll(/,\s|\s(?=(?:in the presence of|to strengthen|to boost|to promote|to improve|to support|with an? (?:investment|outlay|aim|focus)|aimed|as part of|recogni[sz]ing|which|while|where|highlighting|focusing|including|along with|making|becoming|and (?:will|is|was|has))\b)/g)].filter((x) => x.index > 60 && x.index <= 170).pop();
    return m ? q.slice(0, m.index).replace(/[,;\s]+$/, "").replace(/[,\s]+(?:and|or|which|who|with|the|a|an|of|in|to)$/, "") + "?" : q;
  }
  function direct(s) {
    let m, r = rest(s).replace(/^(?:earlier|meanwhile|however|recently|later|notably|additionally|moreover|further(?:more)?),\s+/i, "").split(/;\s/)[0];
    if (m = /^((?:In|On|By|During)\s+[^,]{3,30}),\s+(\p{Lu}.+)$/u.exec(r)) r = m[2] + " " + m[1].charAt(0).toLowerCase() + m[1].slice(1);
    if (m = /^(.{3,70}?),?\s+((?:has|have) been|was|is|were|has)\s+(?:recently\s+)?(appointed|elected|named|selected|chosen|nominated|re-elected|reappointed|sworn in|crowned|conferred|awarded|honou?red|ranked)\s+(.+)$/i.exec(r)) {
      const n = m[1].replace(/,.*$/, "");
      if (okName(n) && !/^ranked/i.test(m[3]) && m[2] !== "has") return { q: `${who(n)} ${/^(have been|were)$/.test(m[2]) ? m[2].replace("have", "has").replace("were", "was") : m[2]} ${m[3]} ${m[4]}?`, a: n, w: 4 };
      if (/^ranked/i.test(m[3]) && okName(n)) {
        const k = /^(?:at\s+)?(?:the\s+)?(\d+(?:st|nd|rd|th)?|first|second|third|top)\b(?:\s+(?:position|place|rank))?\s*(.*)$/i.exec(m[4]);
        if (k) return { q: `What rank did ${n} get ${k[2] || ""}?`.replace(/\s+\?/, "?"), a: k[1], w: 4 };
      }
    }
    if (m = /^(.{3,70}?),?\s+(?:has\s+|have\s+)?ranked\s+(?:at\s+)?(?:the\s+)?(\d+(?:st|nd|rd|th)?|first|second|third)\b(?:\s+(?:position|place|rank))?\s*(.+)$/i.exec(r)) {
      if (okName(m[1]) && /^(?:in|among|on|at|globally|worldwide)\b/i.test(m[3])) return { q: `What rank did ${m[1]} get ${m[3]}?`, a: m[2], w: 4 };
    }
    if (m = /^(.{3,70}?),?\s+(?:has\s+|have\s+)?(won|wins|win|clinched|bagged|lifted|received|receives|secured|topped|tops)\s+(.+)$/i.exec(r)) {
      const v = { wins: "won", win: "won", receives: "received", tops: "topped" }[m[2].toLowerCase()] || m[2], n = m[1].replace(/,.*$/, "");
      if (okName(n) && /\s/.test(m[3])) return { q: `${who(n)} ${v} ${m[3]}?`, a: n, w: 4 };
    }
    if (m = new RegExp("^(.{5,90}?)\\s+(?:is|was)\\s+(?:observed|celebrated|marked)\\s+(?:(?:every year|annually|each year|across \\w+|globally|worldwide)\\s+)*on\\s+(?:the\\s+)?(" + DATE + ")", "i").exec(r)) {
      if (!VAGUE.test(m[1])) return { q: `On which date is ${m[1]} observed?`, a: m[2].replace(/,?\s+\d{4}$/, ""), w: 4 };
    }
    if (m = /^(?:the\s+)?(headquarters|capital|currency|chairman|chairperson|president|prime minister|governor|chief minister|ceo|director general|secretary[- ]general|founder|brand ambassador|captain|theme|motto|mascot|venue)\s+(of|for)\s+(.{3,110}?)\s+(is|was|are|were)\s+(?:located (?:in|at)\s+|in\s+)?(.{2,110})$/i.exec(r)) return { q: `${/headq|venue/i.test(m[1]) ? "Where" : /theme|motto|capital|currency|mascot/i.test(m[1]) ? "What" : "Who"} ${m[4]} the ${m[1].toLowerCase()} ${m[2]} ${m[3]}?`, a: m[5].replace(/^["“‘']|["”’']$/g, ""), w: 4 };
    if (m = /^(.{3,80}?)\s+(?:was|were|is)\s+(founded|established|written|authored|built|discovered|invented|composed|designed|started|signed|launched|inaugurated|led|headed|introduced|set up|constructed|coined)\s+(?:in\s+(\d{3,4})\s+)?by\s+(.{3,80}?)(?:\s+(in|on|at)\s+(.+))?$/i.exec(r)) {
      const n = m[4].replace(/^the\s+/i, "");
      if (okName(n) && !VAGUE.test(m[1])) return { q: `Who ${m[2].toLowerCase().replace("written", "wrote")} ${low(m[1])}${m[3] ? " in " + m[3] : ""}${m[5] ? ` ${m[5]} ${m[6]}` : ""}?`, a: n, w: 4 };
    }
    if (m = /^(.{3,80}?)\s+(?:was|were)\s+(founded|established|fought|signed|held|passed|enacted|formed|set up|started|launched|abolished|adopted|introduced|partitioned|crowned|born|assassinated|executed|annexed|built)\s+(?:in|on)\s+((?:.{0,14}\s)?\d{3,4}(?:\s*(?:AD|BC|BCE|CE))?)(\s+.+)?$/i.exec(r)) {
      if (m[1] = m[1].replace(/,.*$/, ""), !VAGUE.test(m[1]) && m[1].split(" ").length < 13) return { q: `When was ${low(m[1])} ${m[2].toLowerCase()}${m[4] || ""}?`, a: m[3], w: 4 };
    }
    if (m = /^(.{3,80}?)\s+(?:is|was|are|were)\s+(?:also\s+|popularly\s+|commonly\s+)?(?:known|called|referred to|regarded)\s+as\s+(.{3,80})$/i.exec(r)) {
      if (!VAGUE.test(m[1]) && m[2].split(" ").length < 11 && m[1].split(" ").length < 9 && !/,\s|\bis\b/.test(m[1])) return { q: `Who or what is known as ${m[2].replace(/^["“‘']|["”’']$/g, "")}?`, a: m[1], w: 4 };
    }
    if (m = /^(.{3,70}?),?\s+(?:has\s+|have\s+)?(launched|inaugurated|unveiled|released|flagged off|authored|written|developed|hosted|signed|approved|introduced|sanctioned|test-?fired|founded|established|defeated|discovered|invented|composed|abolished|annexed|succeeded|led|built|defeated|beat|presented|laid the foundation stone|became|become|assumed charge as|took charge as|took over as)\s+(.+)$/i.exec(r)) {
      const n = m[1].replace(/,.*$/, "");
      if (okName(n) && !/^(?:by|on|in|at|for|with|from|to|under|as)\b/i.test(m[3])) return { q: `${/^became?$/i.test(m[2]) && /\bcapital\b/i.test(m[3]) ? "Which city" : /^hosted$/i.test(m[2]) && !ORG.test(n) ? STATE.test(n) || LAND.test(n) ? who(n) : "Which place" : who(n)} ${m[2].toLowerCase() === "become" ? "became" : m[2].toLowerCase()} ${m[3]}?`, a: n, w: 3 };
    }
    return null;
  }
  const low = (s) => s.replace(/^The\b/, "the").replace(/^An?\b/, (x) => x.toLowerCase());
  const has = (hay, a) => (" " + norm(hay) + " ").includes(" " + norm(a) + " ");
  function blanks(s, skip, notes) {
    const c = [], add = (re, w, g = 0) => {
      for (const m of s.matchAll(re)) {
        const a = m[g];
        if (!a) continue;
        const i = m.index + m[0].indexOf(a);
        c.push({ a: a.trim(), i, w });
      }
    };
    add(/[“"‘]([^”"’]{4,110})[”"’]/g, /theme|title|book|motto|slogan|named/i.test(s) ? 6 : 3, 1);
    add(/(?:Article|Section|Schedule|Amendment)\s+\d+[A-Z]?(?:\(\d+\))?/g, 4.2);
    add(/(?:\bRs\.?|₹|INR|US\$|\$|€)\s?[\d,.]*\d(?:\s*(?:lakh|crore|million|billion|trillion|thousand))*(?:\s+crore)?/gi, 3.1);
    add(/\b[\d,.]*\d\s?(?:%|per ?cent\b|percent\b|crore\b|lakh\b|km\b|kg\b|MW\b|GW\b|million\b|billion\b|trillion\b|years\b|countries\b|medals\b)/gi, 3.1);
    add(/\b\d{1,3}(?:st|nd|rd|th)\b(?!\s*(?:of\s+)?(?:January|February|March|April|May|June|July|August|September|October|November|December))/g, 3);
    add(new RegExp("\\b" + DATE, "g"), notes ? 4 : 2);
    add(/\b(?:in|In|since|until|by|from|to|of)\s+((?:1[0-9]|20)\d{2}(?:\s*[-–]\s*\d{2,4})?|\d{1,4}\s*(?:BCE?|AD|CE))\b/g, notes ? 4 : 1, 1);
    {
      const m = /^((?:The\s+)?[\p{Lu}][\p{L}.'’-]*(?:\s+(?:(?:of|the|and)\s+)?[\p{Lu}][\p{L}.'’-]*){0,6})\s+(?:is|was|are|were|became)\s+(?:the|a|an)\s+(?=.*\b(?:first|last|only|largest|smallest|longest|highest|oldest|founder|capital|author|father|ruler|king|queen|dynasty|treaty|battle|movement|act|river|mountain|organ|unit|process)\b)/u.exec(s);
      if (m) c.push({ a: m[1], i: 0, w: 4.5 });
    }
    add(/\b(?:in|at)\s+((?:[A-Z][\p{L}.'-]+)(?:,?\s+[A-Z][\p{L}.'-]+){0,3})/gu, 3.4, 1);
    add(/\b(?:by|from|to|between|with|under|as)\s+(?:the\s+)?((?:[A-Z][\p{L}.'&-]*)(?:\s+(?:(?:of|the|and|for)\s+)?[A-Z][\p{L}.'&-]*){0,6})/gu, 3.3, 1);
    add(/[०-९୦-୯][०-९୦-୯,.]*\s*(?:%|प्रतिशत|करोड़|लाख|ଶତକଡ଼ା|କୋଟି|ଲକ୍ଷ)?/g, 4);
    if (/[\u0900-\u097f\u0b00-\u0b7f]/.test(s)) add(/\b\d[\d,.]*\d?\b\s*(?:%|प्रतिशत|करोड़|लाख|କୋଟି|ଲକ୍ଷ)?/g, 4);
    add(/\b(?:HQ|[Hh]eadquarter(?:s|ed))\s*(?::|in|at|is|are)?\s*(?:in|at)?\s*((?:[A-Z][\p{L}.'-]+)(?:\s+[A-Z][\p{L}.'-]+){0,3})/gu, 5, 1);
    const whole = (x) => {
      if (/^(?:Indian|British|French|German|Russian|Chinese|Japanese|American|African|European|Western|Eastern|Northern|Southern|Central|\p{Lu}\p{Ll}+(?:ian|ese|ish|ean))$/u.test(x.a)) return false;
      if (/[-–]$/.test(s.slice(0, x.i))) return false;
      const b = s.slice(x.i + x.a.length), n = /^\p{Lu}/u.test(x.a);
      return !n || !(/^(?:['’]s\b|\s+(?:and|of|&)\s+(?:the\s+)?\p{Lu}|\s+\p{Lu}|\s*\d|,\s+\p{Lu}[\p{L}\s]{1,30}(?:,|\sand\b)|[-–]\p{L})/u.test(b) || /['’]s$/.test(x.a) || /^(?:the\s+)?(?:article|section|battle|institute|state|states|union|centre|government|act|phase|chapter|schedule|rule|part|asian|indian|odisha|day|days|minister|ministry|district|games|world|international|national|north|south|east|west|january|february|march|april|may|june|july|august|september|october|november|december)$/i.test(x.a));
    };
    return c.filter((x) => whole(x)).filter((x) => x.a.length > 1 && x.a.length <= 110 && !new RegExp("^" + MON + "$", "i").test(x.a) && !/^(India|The|He|It|This)$/.test(x.a) && !(skip && (has(skip, x.a) || has(x.a, skip)))).sort((a, b) => b.w - a.w || b.a.length - a.a.length);
  }
  function cloze(s, skip, notes) {
    for (const b of blanks(s, skip, notes)) {
      const a = b.a.replace(/[,.]$/, "");
      const re = new RegExp("(^|[^\\p{L}\\p{N}])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "gu"), q = s.replace(re, (_, x) => x + "_____");
      if (!q.includes("_____") || q.split("_____").length > 2 && b.w < 4 || norm(q).split(" ").length < 4) continue;
      return { q, a, w: b.w };
    }
    return null;
  }
  function oddText(lines) {
    const all = lines.map((l) => l.t).join(" "), words = all.split(/\s+/).length;
    const indic = (all.match(/[\u0900-\u097f\u0b00-\u0b7f]/g) || []).length > all.length * 0.2;
    const common = (all.match(/\b(the|of|in|and|to|is|was|for|has|by|on)\b/gi) || []).length;
    return !indic && words > 150 && common / words < 0.04;
  }
  const LABEL = [
    [/^(?:headquarters?|hq|head office|location|venue)$/i, (k) => `Where is the ${/hq|head/i.test(k) ? "headquarters" : k.toLowerCase()} of`],
    [/^(?:founded|established|formed|formation|founded in|established in|inception)$/i, () => "When was", " founded"],
    [/^(?:launched|launched on|launch date|date of launch)$/i, () => "When was", " launched"],
    [/^(?:founders?|chairman|chairperson|president|vice president|ceo|md|managing director|director[- ]general|director|secretary[- ]general|governor|chief minister|prime minister|minister|captain|author|winner|runner[- ]up|coach|brand ambassador|chief justice|king|ruler|commander)$/i, (k) => `Who is the ${k.length < 4 ? k.toUpperCase() : k.toLowerCase()} of`],
    [/^(?:capital|currency|theme|motto|full form|aim|objective|purpose|members?|parent organi[sz]ation|nodal ministry|ministry|official language|national animal|tagline|mascot)$/i, (k) => `What is the ${k.toLowerCase()} of`]
  ];
  function labelled(k, ctx) {
    for (const [re, f, end] of LABEL) if (re.test(k)) return `${f(k)} ${ctx}${end || ""}?`;
    return "";
  }
  function tables(lines) {
    const out = [], used = /* @__PURE__ */ new Set();
    for (let i = 0; i < lines.length; i++) {
      const h = lines[i].cells;
      if (!h || h.length < 2 || h.length > 5) continue;
      const rows = [h.map((c) => c.t)], idx = [i];
      let j = i + 1, last = i;
      for (; j < lines.length && lines[j].p === lines[i].p; j++) {
        const c = lines[j].cells || [{ x: lines[j].x0, t: lines[j].t }];
        const col = c.map((z) => {
          let b = -1, bd = 26;
          h.forEach((w, k) => {
            const d = Math.abs(w.x - z.x);
            if (d < bd) {
              bd = d;
              b = k;
            }
          });
          return b;
        });
        if (col.includes(-1) || new Set(col).size < col.length) break;
        if (c.length === h.length) rows.push(c.map((z) => z.t));
        else if (rows.length > 1 || c.length > 1) {
          const row = rows[rows.length - 1];
          if (!lines[j].gap || c.length > 1) col.forEach((k, n) => row[k] = (row[k] + " " + c[n].t).trim());
          else break;
        } else break;
        idx.push(j);
        last = j;
      }
      if (rows.length < 4) continue;
      const lens = rows.flat().map((x) => x.length).sort((a, b) => a - b);
      if (lens[lens.length >> 1] > 44) continue;
      idx.forEach((x) => used.add(x));
      let head = rows[0].every((x) => !/\d/.test(x) && x.split(" ").length <= 4) ? rows.shift() : null, skip = 0;
      if (/^(?:s(?:r|l|\.)?\.?\s*no\.?|no\.?|#|rank)$/i.test((head == null ? void 0 : head[0]) || "") || rows.every((x, n) => parseInt(x[0]) === n + 1 && /^\d+\.?$/.test(x[0]))) skip = /rank/i.test((head == null ? void 0 : head[0]) || "") ? 0 : 1;
      if (head) {
        for (const x of rows) for (let k = skip + 1; k < x.length; k++) if (x[skip] && x[k]) out.push({ q: `${x[skip]}: ${head[k].toLowerCase() === head[k].toUpperCase() ? head[k] : head[k]}?`, a: x[k], l: lines[i], src: rows.length + " " + head.join(" ") + " " + x.join(" "), lab: [head[k], x[skip]] });
      }
      if (!head && h.length - skip === 2) for (const x of rows) out.push({ q: `${x[skip]}?`, a: x[skip + 1], l: lines[i], src: x.join(" "), ctx: true });
      i = last;
    }
    return { out, rest: lines.filter((_, i) => !used.has(i)) };
  }
  const STOP = new Set("the a an of in on at to for by is was were are has have been who what which when where did does with and as its it from".split(" "));
  const bag = (s) => new Set(norm(s).split(" ").filter((w) => w && !STOP.has(w)));
  function alike(a, b) {
    if (norm(a.a) !== norm(b.a)) return false;
    const x = a.bag || (a.bag = bag(a.q)), y = b.bag || (b.bag = bag(b.q));
    const nx = [...x].filter((w) => /\d/.test(w)), ny = [...y].filter((w) => /\d/.test(w));
    if (nx.length && ny.length && nx.some((w) => !y.has(w)) && ny.some((w) => !x.has(w))) return false;
    let n = 0;
    for (const w of x) if (y.has(w)) n++;
    return n / (x.size + y.size - n || 1) >= 0.6;
  }
  const neat = (s) => s.replace(/(\p{L})-\s(?=\p{L})(?!\S*\s(?:and|or)\b)/gu, "$1-").replace(/\bAl(?=-(?:enabled|powered|based|driven|generated)\b|\s+(?:tools?|models?|systems?|platforms?|technolog\w+|mission|summit|solutions?|chat\w*|agents?|and|for|in|governance|startups?|assistant)\b|[?.,)]|$)/g, "AI").replace(/\bGl(?=\s+(?:tag\w*|recognition|status|certif\w+|registr\w+)\b)/g, "GI");
  function joinUp(ls, words) {
    let t = "";
    for (const l of ls) {
      const bul = BUL.test(l.t), x = tidy(l.t.replace(BUL, ""));
      if (!x) continue;
      if (!t) t = x;
      else if (bul) t += (/[.!?।;:]$/.test(t) ? " " : ". ") + x;
      else if (/\p{L}-$/u.test(t) && /^\p{Ll}/u.test(x)) {
        const a = /(\p{L}+)-$/u.exec(t)[1], b = /^\p{L}+/u.exec(x)[0];
        t = words.has((a + b).toLowerCase()) ? t.slice(0, -1) + x : t + x;
      } else t += " " + x;
    }
    return t;
  }
  function shortFacts(s) {
    const out = [], KEY = /^(?:its\s+)?(capital|currency|headquarters?|hq|parliament|president|prime minister|chairman|chairperson|founder|motto|official language|national animal)\s*(?::|is|called|in|at)?\s*(?:the\s+|in\s+|at\s+)?([\p{Lu}₹'"“‘][^;,()]{1,60})$/iu;
    const parts = rest(s).split(/;\s+/);
    let who_ = "";
    const m = /^([^:]{2,60}):\s+(.+)$/.exec(parts[0]);
    if (m) {
      who_ = m[1];
      parts[0] = m[2];
    } else {
      const n = /^((?:The\s+)?.{3,80}?)\s+(?:is|was|were|has|began|lies|works)\b/.exec(parts[0]);
      who_ = n ? n[1].replace(/\s*\([^)]*\)$/, "") : "";
    }
    if (!who_ || !/^\p{Lu}/u.test(who_) || VAGUE.test(s)) return { out, left: s };
    const left = [];
    parts.forEach((x, i) => {
      const k = KEY.exec(x);
      if (k && (m || i)) {
        const n = k[1].toLowerCase().replace(/^(hq|headquarter)$/, "headquarters");
        out.push({ q: `${/headq/.test(n) ? "Where is" : /president|minister|chair|founder/.test(n) ? "Who is" : "What is"} the ${n} of ${low(who_)}?`, a: k[2].replace(/^['"“‘]|['"”’]$/g, ""), w: 4.5 });
      } else left.push(x);
    });
    return { out, left: left.length ? (m ? m[1] + ": " : "") + left.join("; ") + "." : "" };
  }
  const SEEOPT = /\b(?:following|which of (?:the|these)|which one|not|except|incorrect|correct(?:ly)?|statements?|matched|odd one|all of|none of)\b/i;
  function make(input, opt = {}) {
    const every = !!opt.every, notes = !!opt.notes, places = [], cards = [], seen = /* @__PURE__ */ new Set(), spare = [];
    let h = "", sent = 0;
    const scanned = /* @__PURE__ */ new Set(), mess = (x) => /[«»~¢¥|_=<>{}\\]|→|—|□/.test(x.replace(/_____/g, "")) || (x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length, half = (x) => /\b(?:in|the|of|to|and|by|where|at|was|is|be|which|that|he|from|with|for|a|an|as|on|but|took|visited|used|said|both)[.]?$/i.test(x.trim());
    const unmark = (t) => t.replace(/\s*[—–-]*=?>+\s*/g, " \u2192 ").replace(/^[\s«»+~°¢¥=|>_·•*\-–—.,;:]+(?=[\p{L}\p{N}(“"‘'])/u, "\u2022 ").replace(/\s[«+*•]\s?(?=[\p{Lu}‘])/gu, ". ").replace(/[‘'`](?=\p{Lu})(?![^‘'’]*[’'](?!\p{L}))/gu, "");
    const push = (q, a, o = {}) => {
      const { note = "", p, w = 3, src, at, main, opts, topic } = o;
      let ctx = o.ctx || "";
      if (!main && scanned.has(p) && (/\b(?:he|she|his|her|their|they|this|these|then|also)\b/i.test(q) || /^(?:won|died|after|where|when was of|who became popular|only|gave|of|in which year: (?:defeated|died|assassinated))\b/i.test(q) || mess(q) || mess(a) || mess(ctx) || half(a) || half(q.replace(/[.?]$/, "")) && !/_____[.?]?$/.test(q) || /^\p{Ll}/u.test(a) && !/\s/.test(a) || /\p{Ll}$/u.test(q) && q.includes("_____") && q.split(" ").length > 30)) return;
      if ((q + a).includes(UNSURE)) return;
      q = neat(q.split("\n").map(tidy).join("\n")).replace(/_____[.,](?=["”'’])/g, "_____").replace(/(["”’])\.\.$/, "$1.");
      a = neat(tidy(a));
      if (!main) a = a.replace(/^the\s+(?=\p{Lu})/iu, "").replace(/[,;]$/, "").replace(/^(.*[^.])\.$/, "$1");
      if (!a || a.length > (main ? 260 : 120) || q.length > (main ? 900 : 300) || has(q, a) && a.length > 2 && !/\bor\b|_____/.test(q) && !main) return;
      if (!main && (!/[\p{L}\p{N}]/u.test(a) || /^Q\s?\d+/.test(a) || norm(q).length < 9)) return;
      const k = norm(q);
      if (seen.has(k)) return;
      seen.add(k);
      if (ctx && (has(ctx, a) || has(q, ctx))) ctx = "";
      const c = { q: cap(q), a: cap(a), note, topic: topic || (notes ? h && h.length < 44 && h.length > 3 ? h : "Other" : topicOf(src || q + " " + a, ctx)), page: p };
      if (ctx) c.ctx = ctx;
      if (at) c.at = at;
      if (main) c.m = 1;
      if (opts && opts.length > 2 && opts.every((x) => x && x.length < 160)) {
        c.o = opts;
        if (SEEOPT.test(q)) c.so = 1;
      }
      if (!every && !main && w < 3) spare.push(c);
      else cards.push(c);
      return c;
    };
    const fromSentence = (s, before, ctx, since) => {
      const n = s.split(" ").length, out = [];
      if (s.includes(UNSURE) || n < (/\d/.test(s) ? 4 : 5) || n > 60 || s.length < (/\d/.test(s) ? 18 : 28) || PROMO.test(s) || /\?$/.test(s) || !/^[\p{L}\p{N}"'“‘(₹$]/u.test(s)) return out;
      const vague = VAGUE.test(s), cx = vague && before && before.length < 200 && !before.includes(UNSURE) && !VAGUE.test(before) ? before : vague || since < 4 ? ctx : "";
      if (vague && !cx) return out;
      const sf = shortFacts(s);
      for (const f of sf.out) out.push({ ...f, ctx: "" });
      s = sf.left;
      if (!s) return out;
      const d = vague ? null : direct(s);
      if (d) out.push({ q: trim(d.q), a: d.a, note: rest(s) + ".", ctx: cx, w: d.w - (d.q.length > 220 ? 1.5 : 0) - (STATE.test(d.a) ? 1.2 : 0) });
      if (!d || every) {
        const c = cloze(s, (d == null ? void 0 : d.a) || "", notes);
        if (c && (!d || c.w >= 3)) out.push({ q: c.q, a: c.a, ctx: cx, w: c.w - (vague ? 0.4 : 0) - (n > 45 ? 1.5 : n > 34 ? 0.6 : 0) });
      }
      return out;
    };
    input = input.flatMap((l) => {
      const m = /^(.*\S)\s*(Answer\s*:.*)$/.exec(l.t);
      return m ? [{ ...l, t: m[1], cells: [] }, { ...l, t: m[2], cells: [], gap: false }] : [l];
    });
    const book = slides(input.filter((l) => !/^\s*\d{1,4}\s*$/.test(l.t))), lines = strip(book.rest).map((l) => {
      if (l.x0 !== void 0) return l;
      scanned.add(l.p);
      return { ...l, t: unmark(l.t) };
    }), words = /* @__PURE__ */ new Set();
    input.forEach((l) => l.t.toLowerCase().split(/[^\p{L}]+/u).forEach((w) => words.add(w)));
    const toc = new Set(lines.filter((l) => /^(?:table of )?contents?$|^index$|^sections? in this/i.test(l.t)).map((l) => l.p));
    const pq = printed(lines.filter((l) => !toc.has(l.p))), tb = tables(pq.rest);
    pq.rest = tb.rest;
    const odd = oddText(pq.rest) && !book.out.length;
    let qn = 0;
    for (const c of [...book.out, ...pq.out]) {
      qn++;
      const sec = "q" + qn;
      let at = c.l ? { ...box(c.l), sec, id: sec } : void 0;
      if (c.whole) {
        at = { p: c.p, x0: 0, x1: 1e4, y0: 0, y1: 1e4, sec, id: sec };
        places.push(at);
      } else {
        let run = null;
        for (const l of c.why) {
          const b = box(l);
          if (run && run.p === l.p && l.y < run.last && Math.abs(b.x0 - run.x0) < 60) {
            run.last = l.y;
            run.y0 = l.y;
            run.x1 = Math.max(run.x1, b.x1);
          } else {
            run = { ...b, sec, id: sec, last: l.y };
            places.push(run);
          }
        }
      }
      const why = joinUp(c.why, words), ss = sentences(why).filter((x) => !PROMO.test(x));
      let note = "";
      for (const x of ss) {
        if (note && note.length + x.length > 420) break;
        note += (note ? " " : "") + x;
      }
      const topic = notes ? void 0 : c.topic || topicFor(/\b(?:odisha)\b/i.test(c.q + c.a) ? "odisha" : "") || ((t) => t === "Other" ? topicOf(why) : t)(topicOf(c.q + " " + c.a));
      const mainCard = push(c.q, c.a, { note: note.length > 600 ? note.slice(0, 600).replace(/\s\S*$/, "") + "\u2026" : note, p: c.p, at, main: true, opts: c.o, topic });
      if (!mainCard) continue;
      const about = bag(c.q + " " + c.a), same = (x) => {
        const b = bag(x);
        let n = 0;
        for (const w of b) if (about.has(w)) n++;
        return n / (b.size || 1) > 0.7;
      };
      const add = (text, ctx, max, p, min = 3) => {
        const got = [];
        let last = "";
        for (const s of sentences(text)) {
          for (const f of fromSentence(s, last, ctx, 9)) if (flat(f.a) !== flat(c.a) && !same(f.q + " " + f.a)) got.push(f);
          last = s;
        }
        got.filter((f) => every || f.w >= min).map((f, i) => [f, i]).sort((a, b) => b[0].w - a[0].w || a[1] - b[1]).slice(0, every ? 99 : max).sort((a, b) => a[1] - b[1]).forEach(([f]) => push(f.q, f.a, { note: f.note || "", ctx: f.ctx, p, w: f.w, topic, at: { ...at, s: ++sent } }));
      };
      add(why, "", 2, c.p, 3.2);
      for (const f of c.facts || []) {
        let n = 0;
        const t = [];
        for (const l of f.lines) BUL.test(l.t) || !t.length ? t.push([l]) : t[t.length - 1].push(l);
        for (const b of t) {
          const s = joinUp(b, words);
          const kv = pairOf(s, f.title, true);
          if (n >= (every ? 99 : 4)) break;
          const before = cards.length;
          if (kv) push(kv.q, kv.a, { ctx: kv.ctx, p: f.p, w: 4, topic, at: { ...at, s: ++sent } });
          else add(s, f.title, 2, f.p);
          if (cards.length > before) n++;
        }
      }
    }
    if (!odd) for (const c of tb.out) {
      const n = c.lab && labelled(c.lab[0], c.lab[1]);
      push(n || c.q, c.a, { p: c.l.p, w: 9, src: c.src, at: { ...box(c.l), sec: -1, broad: true, id: -1 } });
    }
    function pairOf(t, ctx, safe) {
      const kv = /^([\p{L}\p{M}\d][^:.?]{1,70}?)\s*(?::|\s[-–—]\s)\s*(\S.{0,140})$/u.exec(t);
      if (!kv || /["“”‘]/.test(kv[1]) || t.includes(UNSURE) || /^(note|answer|explanation|source|about|key points?|highlights?|example|reason|location)$/i.test(kv[1])) return null;
      const k = kv[1].trim(), v = rest(kv[2]).split(/;\s+/)[0], kw = k.split(" ").length;
      if (shortFacts(t).out.length) return null;
      if (v.length > 110 || v.split(" ").length > 18) return null;
      if (/^\d{3,4}(?:\s*(?:AD|BC|BCE|CE))?$/.test(k) && v.split(" ").length > 2) return { q: `In which year: ${v}?`, a: k, ctx: "" };
      if (kw > 1 && new RegExp("^" + DATE + "$", "i").test(v)) return { q: /\d{4}/.test(v) ? `${k}: on which date?` : `When is ${k}?`, a: v, ctx: "" };
      if (kw > 1 && /^\p{Lu}/u.test(k) && /^\d{3,4}\s*[-–]\s*\d{2,4}(?:\s*(?:AD|BC|BCE|CE))?$/.test(v)) return { q: `${k}: from when to when?`, a: v, ctx: "" };
      if (kw > 2 && /\b(?:is|was|were|are|known|called|named|wrote|built|said|by|as|of|at|in)$/i.test(k)) return VAGUE.test(k) && !ctx ? null : { q: `${k} _____.`, a: v, ctx: VAGUE.test(k) ? ctx : "" };
      if (kw > 7) return null;
      const lb = ctx && ctx.split(" ").length <= 5 && !/&| and /.test(ctx) && labelled(k, ctx);
      if (lb) return { q: lb, a: v, ctx: "" };
      if (kw === 1 && (!ctx || ctx.length < 5)) return null;
      return { q: /^(?:who|what|which|when|where)\b/i.test(k) ? k + "?" : ctx ? `${k}?` : kw > 1 && k.split(" ").every((x) => /^[\p{Lu}\d(]/u.test(x) || /^(?:of|the|and|in|for|to|on)$/.test(x)) ? `${k}: what is it?` : "", a: v, ctx };
    }
    if (!odd) {
      let hp = 0, since = 0;
      for (const b of blocks(pq.rest)) {
        places.push(b.at);
        if (PROMO.test(b.t) && b.t.length < 260) continue;
        since++;
        if (b.head && scanned.has(b.p) && (mess(b.t) || half(b.t) || !/^\p{Lu}/u.test(b.t) || b.t.length > 40 || /,/.test(b.t) || !/\b(?:dynasty|empire|kingdom|movement|architecture|administration|culture|period|sultanate|reforms?|policy|system|wars?|battles?|sikhism|mughals?|temples?|literature|religion|economy|society)\b/i.test(b.t))) {
          since = 9;
          h = "";
          continue;
        }
        if (b.head && /[\p{L}]{3}/u.test(b.t)) {
          h = b.t.replace(/[:\-–]$/, "").trim();
          hp = b.p;
          since = 0;
          continue;
        }
        const ctx = h && b.p - hp <= (scanned.has(b.p) ? 0 : 2) && !/^(current affairs|contents|index|national|international|economy|sports|awards|appointments|miscellaneous|important|january|february|march|april|may|june|july|august|september|october|november|december)\b.{0,25}$/i.test(h) ? h : "";
        const kv = pairOf(b.t, ctx);
        if (kv) {
          if (kv.q) push(kv.q, kv.a, { ctx: kv.ctx, p: b.p, w: 3, src: ctx + " " + b.t, at: b.at });
          continue;
        }
        let last = "";
        for (const s of sentences(b.t)) {
          const got = fromSentence(s, last, ctx, since);
          last = s;
          sent++;
          for (const f of got) push(f.q, f.a, { note: f.note || "", ctx: f.ctx, p: b.p, w: f.w, src: s, at: { ...b.at, s: sent } });
        }
      }
    }
    if (cards.length < 10) cards.push(...spare);
    const kept = [];
    for (const c of cards) if (!kept.some((k) => k.a.length === c.a.length && alike(k, c))) kept.push(c);
    kept.forEach((c) => delete c.bag);
    return { cards: kept.sort((a, b) => a.page - b.page), odd, places };
  }
  root.makeCards = make;
  root.alikeCards = alike;
  root.normText = norm;
  root.oddText = oddText;
  if (typeof module !== "undefined") module.exports = make;
})(typeof self !== "undefined" ? self : globalThis);
