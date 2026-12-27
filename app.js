{
  let warmNow2 = function() {
    const w = S.prefs.warm, h = (/* @__PURE__ */ new Date()).getHours();
    return w === "on" || w === "evening" && (h >= 19 || h < 6) ? S.prefs.warmth / 100 : 0;
  }, dress2 = function() {
    var _a, _b;
    const t = S.prefs.theme === "auto" ? dark.matches ? "night" : "light" : S.prefs.theme, k = warmNow2(), R = document.documentElement.style;
    const warm = (h) => "#" + [1, 3, 5].map((i, n) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - [0, 0.2, 0.62][n] * k)).toString(16).padStart(2, "0")).join("");
    for (const c in LOOK[t]) R.setProperty("--" + c, warm(LOOK[t][c]));
    R.setProperty("--read", SIZES[S.prefs.size] + "px");
    R.setProperty("--face", S.prefs.face === "book" ? "Literata,serif" : "Schibsted,system-ui,sans-serif");
    R.setProperty("--pic", `sepia(${k * 0.7})${t === "night" ? " brightness(.85)" : ""}`);
    R.colorScheme = t === "night" ? "dark" : "light";
    const m = $('meta[name="theme-color"]');
    if (m) m.content = warm(LOOK[t].bg);
    (_b = (_a = window.phone) == null ? void 0 : _a.bars) == null ? void 0 : _b.call(_a, warm(LOOK[t].bg), t !== "night");
  }, lockUp2 = function() {
    var _a;
    if (!L.row || L.on) return;
    L.on = true;
    L.erase = false;
    $("#pin").value = "";
    $("#pinMsg").textContent = "";
    $("#pinHelp").innerHTML = "";
    $("#lock").hidden = false;
    freeze(true);
    toastEl.hidden = true;
    (_a = document.activeElement) == null ? void 0 : _a.blur();
  }, unlock2 = function() {
    L.on = false;
    $("#lock").hidden = true;
    $("#pin").value = "";
    freeze(false);
  }, eraseHelp2 = function() {
    $("#pinHelp").innerHTML = `<p style="margin-top:16px">Without the PIN, the only way back in is to erase all your cards and progress. This cannot be undone. You can then add your PDFs again.</p><button type="button" data-act="wipe">${L.erase ? "Tap again to erase everything" : "Erase my cards"}</button>`;
  }, stats2 = function(cs) {
    let due = 0, fresh = 0, strong = 0, learn = 0;
    for (const c of cs) {
      const p = pr(c);
      if (!p) fresh++;
      else {
        if (isDue(p)) isLearning(p) ? learn++ : due++;
        if (isStrong(p)) strong++;
      }
    }
    return { n: cs.length, due, learn, fresh, strong, going: cs.length - fresh - strong };
  }, plan2 = function(cs, extra = 0) {
    const learn = [], due = [], fresh = [], t = today(), seen = /* @__PURE__ */ new Set();
    let begun = 0;
    for (const d in S.prog) for (const k in S.prog[d]) {
      const p = S.prog[d][k];
      if (p && p.f === t && (p.v === 2 || p.n)) begun++;
    }
    for (const c of cs) {
      const p = pr(c);
      if (!p) fresh.push(c);
      else if (isDue(p)) (isLearning(p) ? learn : due).push([c, p]);
      if (p && (isDue(p) || dayNum(p.at) === t) && sibling(c)) seen.add(sibling(c));
    }
    fresh.sort((a, b) => (b.m || 0) - (a.m || 0));
    const room = extra || Math.max(0, (+S.prefs.perDay || 20) - begun), add = [];
    for (const c of fresh) {
      if (add.length >= room) break;
      const g = sibling(c);
      if (g && seen.has(g)) continue;
      if (g) seen.add(g);
      add.push(c);
    }
    due.sort((a, b) => dayNum(a[1].due) - dayNum(b[1].due) || a[1].s - b[1].s);
    const q = due.map((x) => x[0]), gap = (q.length + add.length) / (add.length || 1);
    add.forEach((c, i) => q.splice(Math.min(q.length, Math.floor(i * gap)), 0, c));
    return { q, learn, due: due.length, fresh: add.length, total: q.length + learn.length, waiting: fresh.length };
  }, toast2 = function(m) {
    toastEl.textContent = m;
    toastEl.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.hidden = true, 7e3);
  }, show2 = function(v, o = {}) {
    toastEl.hidden = true;
    Object.assign(S, { view: v }, o);
    render2();
    scrollTo(0, 0);
  }, refresh2 = function() {
    if (S.view === "home" || S.view === "library") render2();
    else if (S.view === "set") {
      if (!decksIn(S.scope).length) show2("library");
      else {
        setTop2();
        setList2();
      }
    }
  }, render2 = function() {
    if (!S.ready) return;
    const starred = S.view === "set" && S.topic === "*" && !S.scope.subject && !S.scope.deck, tab = ["home", "library", "settings"].includes(S.view) ? S.view : S.view === "set" ? starred ? "star" : "library" : "";
    tabs.hidden = !tab;
    app.className = "v-" + S.view;
    if (tab) tabs.innerHTML = TABS.map(([v, t]) => v === "plus" ? `<button class="plus" data-act="pick">${ic(v)}<span>${t}</span></button>` : `<button data-act="tab" data-id="${v}" ${v === tab ? 'aria-current="page"' : ""}>${ic(v)}<span>${t}</span></button>`).join("");
    ({ home: home2, library: library2, set: set2, setup: setup2, study: study2, test: test2, run: run2, runset: runset2, settings: settings2, edit: edit2, details: details2, del: del2 }[S.view] || home2)();
  }, stars2 = function(n, cols, kind) {
    var _a, _b;
    const by = {};
    for (let i = 0; i < n; i++) ((_b = by[_a = kind(i)]) != null ? _b : by[_a] = []).push(starAt(i % cols * 20 + 10, Math.floor(i / cols) * 20 + 10, 8));
    return `<svg class="stars" viewBox="0 0 ${cols * 20} ${Math.ceil(n / cols) * 20}" aria-hidden="true">${Object.keys(by).map((k) => `<path class="${k}" d="${by[k].join("")}"/>`).join("")}</svg>`;
  }, hero2 = function(p, scope) {
    const id = esc(JSON.stringify(scope)), act2 = p.total ? "study" : p.waiting ? "more" : "";
    const in_ = `<span class="hr">${disc("cards")}<b>${p.total ? "Study" : "Done for today"}</b>${act2 ? `<i class="disc w">${ic("go")}</i>` : ""}</span><span class="hn">${p.total || (p.waiting ? "+10" : "0")}<small>${p.total ? p.total === 1 ? "card" : "cards" : p.waiting ? "more to learn" : "cards left"}</small></span>
    <span class="hp"><i><b class="new">${p.fresh}</b>new</i><i><b class="learn">${p.learn.length}</b>learning</i><i><b class="due">${p.due}</b>to revise</i></span>`;
    return act2 ? `<button class="hero" data-act="${act2}" data-id="${id}">${in_}</button>` : `<div class="hero">${in_}</div>`;
  }, cardsRow2 = function(cs, s, home3) {
    const id = JSON.stringify(s), n = Math.min(20, testable(cs).length), k = runKey(s), r = S.runs[k], a = S.runAt[k] || { i: 0 }, on = r && (a.i || r.round > 1), st = stats2(cs), hard = cs.filter(isHard).length, l = [];
    l.push(stat("all", "Revise all", on ? a.i : cs.length, on ? "of " + r.q.length : cs.length === 1 ? "card" : "cards", `<span class="ring" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="v" cx="20" cy="20" r="16" stroke-dasharray="${on ? a.i / r.q.length * 100.5 : 0} 101" transform="rotate(-90 20 20)"/></svg></span>`, "runset", id));
    if (n >= 4) l.push(stat("test", "Quick test", n, "MCQs", '<span class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i></span>', "test", id));
    if (home3) {
      const t = today(), d = [6, 5, 4, 3, 2, 1, 0].map((i) => S.log[t - i] || { n: 0, ok: 0 }), N = d.reduce((x, y) => x + y.n, 0), K = d.reduce((x, y) => x + y.ok, 0);
      l.push(stat("done", "Last 7 days", N ? Math.round(K / N * 100) + "%" : "0", N ? "right" : "cards", bars(d.map((x) => x.n))));
    }
    l.push(hard ? stat("again", "Often forgotten", hard, hard === 1 ? "card" : "cards", "", "only", JSON.stringify([s, "!"])) : stat("star", "Known well", st.strong, "of " + cs.length, `<span class="meter" aria-hidden="true"><i style="width:${cs.length ? st.strong / cs.length * 100 : 0}%"></i></span>`));
    return `<div class="stats n${l.length}">${l.join("")}</div>`;
  }, skyOf2 = function(cs) {
    const s = stats2(cs), n = Math.min(120, Math.max(cs.length, 1)), per = cs.length / n, a = Math.round(s.strong / per), b = Math.round((s.strong + s.going) / per);
    return `<div class="panel sky"><p class="facts"><span><b>${s.strong}</b> known well</span><span><b>${s.going}</b> learning</span><span><b>${s.fresh}</b> not started</span></p>${stars2(n, 20, (i) => i < a ? "k" : i < b ? "l" : "z")}${per > 1 ? `<p class="small soft" style="margin:10px 0 0">One star is about ${Math.round(per)} cards.</p>` : ""}</div>`;
  }, sky2 = function() {
    const t = today(), ds = Object.keys(S.log).map(Number).filter((d) => S.log[d].n && d <= t), first = ds.length ? Math.min(...ds) : t, all = t - first + 1, n = ds.length;
    return `<div class="panel sky"><p class="facts"><span><b>${all}</b> ${all === 1 ? "day" : "days"} since you started</span><span><b>${n}</b> ${n === 1 ? "day" : "days"} studied</span><span><b>${Math.round(n / all * 100)}%</b> of your days</span></p>${stars2(84, 14, (i) => (S.log[t - 83 + i] || {}).n ? "k" : i === 83 ? "l" : "z")}<p class="small soft" style="margin:10px 0 0">The last 12 weeks. The last star is today.</p></div>`;
  }, dayLine2 = function(n, t, due) {
    const l = S.log[n], date = dayText(n, { day: "numeric", month: "long" }), x = examDay() === n ? ` ${esc(S.prefs.exam || "Your exam")} is on this day.` : "";
    if (n === t) {
      let run3 = 0;
      while ((S.log[t - run3] || {}).n) run3++;
      return ((l == null ? void 0 : l.n) ? `Today you answered ${pl(l.n, "card")} and remembered ${Math.round(l.ok / l.n * 100)}%.${run3 > 1 ? ` ${run3} days in a row.` : ""}` : `Today is ${dayText(n, { weekday: "long", day: "numeric", month: "long" })}.`) + x;
    }
    if (n < t) return ((l == null ? void 0 : l.n) ? `${date}: you answered ${pl(l.n, "card")} and remembered ${Math.round(l.ok / l.n * 100)}%.` : `${date}: no cards answered.`) + x;
    return (due[n] ? `${date}: ${pl(due[n], "card")} to revise.` : `${date}: nothing to revise yet.`) + x;
  }, calendar2 = function(cs) {
    var _a, _b;
    const t = today(), now = utc(t), first = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + S.cal, 1) / 864e5, f = utc(first), len = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate(), lead = (f.getUTCDay() + 6) % 7, due = {}, ex = examDay(), at = (_a = S.day) != null ? _a : t;
    for (const c of cs) {
      const p = pr(c);
      if (p) {
        const d = Math.max(t, dayNum(p.due));
        due[d] = (due[d] || 0) + 1;
      }
    }
    let h = "";
    for (let i = 0; i < lead; i++) h += '<div class="d out"></div>';
    for (let i = 0; i < len; i++) {
      const n = first + i, k = n === t ? "now" : n < t ? ((_b = S.log[n]) == null ? void 0 : _b.n) ? "did" : "off" : due[n] ? "has" : "off";
      h += `<button class="d ${k}${n === ex ? " exam1" : ""}" data-act="day" data-id="${n}" aria-pressed="${n === at && n !== t}" aria-label="${dayText(n, { day: "numeric", month: "long" })}"><span>${i + 1}</span></button>`;
    }
    return `<section class="cal t${f.getUTCMonth() % 6}" aria-label="Study calendar"><div class="calh">${disc("cal")}<b>${MONTHS[f.getUTCMonth()]} ${f.getUTCFullYear()}</b>${round("prev", "month", "Month before", "-1")}${round("next", "month", "Next month", "1")}</div>
  <div class="calg">${[..."MTWTFSS"].map((x) => `<span aria-hidden="true">${x}</span>`).join("")}${h}</div>
  <p class="calp" role="status">${dayLine2(at, t, due)}</p><div class="key"><span><i class="k1"></i>Studied</span><span><i class="k2"></i>Today</span><span><i></i>Cards to revise</span></div></section>`;
  }, home2 = function() {
    var _a, _b;
    const all = subjects();
    if (!all.length) {
      app.innerHTML = `<div class="first"><div><p class="soft" style="font-size:19px;margin:0 0 6px">Welcome to Revise</p><h1>Turn your PDFs into flashcards</h1><p class="soft" style="margin:14px 0 22px">The app reads them on this device and makes the cards. Then you revise a few each day.</p>${addBtn("main wide")}</div>
    <div><div class="panel t0"><p class="small">This is how a card looks</p><p class="big">Which article of the Constitution deals with the Finance Commission?</p></div><div class="panel big" style="margin-top:8px">Article 280</div></div></div>`;
      return;
    }
    if (!all.includes(S.sub)) S.sub = "";
    const sc = S.sub ? { subject: S.sub } : {}, cs = cardsIn(sc), p = plan2(cs), t = today(), x = examDay(), left = x === null ? null : x - t, d = utc(t), old = ((_a = $(".subs")) == null ? void 0 : _a.scrollLeft) || 0;
    let run3 = 0;
    while ((S.log[t - run3] || {}).n) run3++;
    app.innerHTML = `<div class="home"><div class="ha">${window.freshApp ? '<div class="panel t3 newv"><p class="grow" id="upMsg" role="status">A new version of Revise is ready.</p><button class="main" data-act="update">Update</button></div>' : ""}<div class="bar0"><div class="chips subs grow">${[["", "Today"], ...all.length > 1 ? all.map((s) => [s, s]) : []].map(([v, n]) => `<button data-act="sub" data-id="${esc(v)}" aria-pressed="${S.sub === v}">${esc(n)}</button>`).join("")}</div>
  ${((_b = window.phone) == null ? void 0 : _b.remind) ? `<button class="o" data-act="bell" aria-label="Daily reminder, ${S.prefs.remind ? "on" : "off"}">${ic("bell")}${S.prefs.remind ? '<i class="dot"></i>' : ""}</button>` : ""}${round("find", "findall", "Search all cards")}</div>
  <div class="date"><div><span class="dw">${dayText(t, { weekday: "long" })}</span><h1>${d.getUTCDate()}<br> ${MONTHS[d.getUTCMonth()].slice(0, 3).toUpperCase()}</h1></div>
   <div class="side"><button class="plain exam" data-act="exam">${left !== null && left >= 0 ? `<b>${left ? pl(left, "day") : "Today"}</b><span>${left ? "to " : ""}${esc(S.prefs.exam || "your exam")}</span>` : `<b>Set date</b><span>of your exam</span>`}</button><div><b>${pl(run3, "day")}</b><span>in a row</span></div></div></div>
  ${hero2(p, sc)}${otherRuns(sc)}</div><div class="hc">${cardsRow2(cs, sc, 1)}</div><div class="hb">${calendar2(cs)}${sky2()}</div></div>`;
    $(".subs").scrollLeft = old;
    syncReminder2();
  }, library2 = function() {
    const n = Object.keys(S.decks).length;
    if (!n) return app.innerHTML = `<h1 style="margin:22px 0 14px">Library</h1><p class="soft">Your PDFs will be kept here by subject and month.</p>${addBtn("main")}`;
    const js = (x) => esc(JSON.stringify(x));
    let k = 2;
    app.innerHTML = `<div class="bar0"><h1 class="grow">Library <sup>${n}</sup></h1>${round("find", "findall", "Search all cards")}${round("plus", "pick", "Add PDFs", "", "ink")}</div>${subjects().map((s) => {
      const ds = decksIn({ subject: s }), ms = [...new Set(ds.map((d) => monthOf(S.decks[d])))].sort((a, b) => !a - !b || b.localeCompare(a));
      return `<div class="row" style="margin:22px 0 10px"><h2 class="grow" style="margin:0">${esc(s)}</h2><button class="plain" data-act="open" data-id="${js({ subject: s })}">Open all</button></div><div class="mons">${ms.map((m) => {
        const sc = { subject: s, month: m }, inM = decksIn(sc);
        return `<div class="mon t${m ? (+m.slice(5) - 1) % 6 : k++ % 6}"><button class="line month" data-act="open" data-id="${js(m ? sc : { subject: s })}"><small>${m ? m.slice(0, 4) : s === CA ? "No month" : "All"}</small><b>${m ? MONTHS[+m.slice(5) - 1].slice(0, 3).toUpperCase() : cardsIn(sc).length}</b><small>${m ? pl(cardsIn(sc).length, "card") : "cards"}</small></button>
       <div class="pdfs">${inM.map((d) => {
          const p = plan2(cardsOf(d)).total;
          return `<button class="line" data-act="open" data-id="${js({ deck: d })}"><span class="grow"><b>${esc(S.decks[d].name)}</b><span class="small">${pl(cardsOf(d).length, "card")}</span></span>${p ? `<span class="n" aria-label="${p} to study today">${p}</span>` : ""}</button>`;
        }).join("")}</div></div>`;
      }).join("")}</div>`;
    }).join("")}`;
  }, set2 = function() {
    if (!decksIn(S.scope).length) return show2("library");
    app.innerHTML = `<div class="bar0">${round("prev", "tab", "Back to library", "library", "line1")}</div><div class="set"><div id="top"></div><div><h2>Cards</h2><input id="find" type="search" placeholder="Search these cards" aria-label="Search these cards"><div id="list" style="margin-top:10px"></div></div></div>`;
    $("#find").oninput = () => {
      shown = 60;
      setList2();
    };
    shown = 60;
    setTop2();
    setList2();
  }, setTop2 = function() {
    const s = S.scope, cs = cardsIn(s), d = S.decks[s.deck], pics = cs.filter((c) => c.pic).length;
    $("#top").innerHTML = `<h1 class="name"><span>${d ? esc(subjectOf(d)) + (monthOf(d) ? ", " + monthName(monthOf(d)) : "") : s.month !== void 0 ? esc(s.subject) : pl(decksIn(s).length, "PDF")}</span>${esc(scopeName(s))}</h1><p class="soft" style="margin:8px 0 18px">${pl(cs.length, "card")}${pics ? ", " + pics + " with pictures" : ""}</p>
  ${d && !d.mk && cs.some((c) => c.page) ? '<div class="panel t0" style="margin-bottom:10px"><p><b>Better cards are possible.</b> An older version of the app read this PDF. Choose the same PDF again to replace the cards you have not started. Cards you have answered stay.</p><button class="main" data-act="again">Choose the PDF again</button></div>' : ""}
  ${hero2(plan2(cs), s)}${cardsRow2(cs, s)}${skyOf2(cs)}
  ${d ? `<div class="row"><button data-act="details">Edit name, subject or month</button><button data-act="again">Make the cards again</button><button data-act="add">Write a card</button><button class="plain" data-act="rm">Delete PDF</button></div>` : ""}`;
  }, matches2 = function() {
    var _a;
    const f = (((_a = $("#find")) == null ? void 0 : _a.value) || "").trim().toLowerCase();
    return cardsIn(S.scope).filter((c) => (!S.topic || (S.topic === "*" ? c.star : S.topic === "!" ? isHard(c) : c.topic === S.topic)) && (!f || [c.ctx, c.q, c.a, c.note].join(" ").toLowerCase().includes(f)));
  }, batch2 = function(m) {
    const at = (c) => {
      const p = pr(c);
      return !p ? c.m ? 1 : 2 : isDue(p) ? 0 : 3;
    };
    const l = m.map((c, i) => [c, at(c), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]), k = l.filter((x) => x[1] < 3);
    return (k.length ? k : l).slice(0, 50).map((x) => x[0]);
  }, setList2 = function() {
    var _a;
    const cs = cardsIn(S.scope), m = matches2(), n = {};
    cs.forEach((c) => n[c.topic] = (n[c.topic] || 0) + 1);
    const st = cs.filter((c) => c.star).length, hd = cs.filter(isHard).length, go = m.length ? batch2(m) : [];
    const old = ((_a = $(".chips")) == null ? void 0 : _a.scrollLeft) || 0, chip = (v, t) => `<button data-act="topic" data-id="${esc(v)}" aria-pressed="${S.topic === v}">${esc(t)}</button>`;
    $("#list").innerHTML = `<div class="chips">${chip("", "All " + cs.length)}${st || S.topic === "*" ? chip("*", "Starred " + st) : ""}${hd || S.topic === "!" ? chip("!", "Often forgotten " + hd) : ""}${[...TOPICS.filter((t) => n[t]), ...Object.keys(n).filter((t) => !TOPICS.includes(t))].map((t) => chip(t, t + " " + n[t])).join("")}</div>
   ${m.length ? `<p><button class="main" data-act="practise">${m.length === 1 ? "Study this card" : go.length < m.length ? `Study ${go.length} of these ${m.length}` : "Study these " + m.length}</button></p><div class="list">` : S.topic === "*" ? "<p>No starred cards yet. While you study, tap Star under a card to keep it here.</p>" : "<p>No cards here.</p>"}
   ${m.slice(0, shown).map((c) => `<div class="item">${c.ctx && c.ctx !== c.topic ? `<span class="small soft">${esc(c.ctx)}</span><br>` : ""}${esc(c.q)}<p>${esc(c.a)}</p><div class="row"><span class="grow">${esc(c.topic)}${c.page ? ", page " + esc(c.page) : ""}${c.pic ? ", picture" : ""}</span><button data-act="star" data-id="${key(c)}">${c.star ? "Remove star" : "Star"}</button><button data-act="edit" data-id="${key(c)}">Edit</button></div></div>`).join("")}${m.length ? "</div>" : ""}
   ${m.length > shown ? `<p style="margin-top:14px"><button data-act="showmore">Show more</button></p>` : ""}`;
    $(".chips").scrollLeft = old;
  }, setup2 = function() {
    const u = S.setup, one = u.files.length === 1, f = u.files[0], pic = u.files.some((x) => x.why);
    app.innerHTML = `<div class="bar0">${round("shut", "tab", "Cancel", "library", "line1")}</div><h1><span>${one ? pl(f.total, "page") : pl(u.files.length, "PDF")}</span>Ready</h1>
  <p class="soft" style="margin-top:12px">${pic ? (one ? f.why : "Some of these PDFs have no readable text.") + " Those pages are read as pictures, which takes longer. Keep the app open while it works." : u.again ? "Cards you have answered, starred, edited or written stay, with your progress." : "The cards are made on this device."}</p>
  <form id="fSetup" class="panel" style="margin-top:16px">
  ${u.again ? "" : u.files.map((x, i) => `<label>${one ? "Name" : "PDF " + (i + 1) + `<small>${pl(x.total, "page")}</small>`}<input id="sName${i}" required maxlength="80" value="${esc(x.name)}"></label>`).join("") + subjectField(u.subject) + monthField(u.month, u.subject)}
  ${u.again ? '<label class="tick"><input type="checkbox" id="sSwap" checked><span>Replace the cards I have not started<small>Turn this off to only add new cards.</small></span></label>' : ""}
  ${one ? `<div class="two"><label>From page<input id="sFrom" type="number" inputmode="numeric" min="1" max="${f.total}" value="1"></label><label>To page<input id="sTo" type="number" inputmode="numeric" min="1" max="${f.total}" value="${f.total}"></label></div>` : ""}
  <details class="more" ${pic ? "open" : ""}><summary>More options</summary>
  <label class="tick"><input type="checkbox" id="sPics" ${S.prefs.pics ? "checked" : ""}><span>Put pictures from the PDF on the cards<small>Not possible for scanned pages.</small></span></label>
  <label>How many cards<select id="sEvery"><option value="">Main facts</option><option value="1" ${S.prefs.every ? "selected" : ""}>As many as possible</option></select></label>
  <label>How to read the pages<select id="sRead"><option value="auto">Text, and scanned pages where there is none</option><option value="pic" ${one && f.why ? "selected" : ""}>Every page as a picture</option></select></label>
  <label>Language of scanned pages<select id="sScan">${[["eng", "English"], ["hin+eng", "Hindi and English"], ["ori+eng", "Odia and English"]].map(([v, t]) => `<option value="${v}" ${v === S.prefs.scanLang ? "selected" : ""}>${t}</option>`).join("")}</select></label></details>
  <button class="main wide">Make flashcards</button></form>`;
  }, details2 = function() {
    const d = S.decks[S.scope.deck];
    app.innerHTML = `<div class="bar0">${round("prev", "back", "Back", "", "line1")}</div><h1>Edit PDF</h1><form id="fDeck" class="panel" style="margin-top:14px"><label>Name<input id="dName" required maxlength="80" value="${esc(d.name)}"></label>${subjectField(subjectOf(d))}${monthField(monthOf(d), subjectOf(d))}<button class="main">Save</button></form>`;
  }, settings2 = function() {
    const p = S.prefs;
    app.innerHTML = `<h1 style="margin-top:14px">Settings</h1><div class="sets"><section>${updatePanel()}<h2>Reading</h2><div class="panel">
  <div class="lab" style="margin:0">Colours</div>${seg("theme", p.theme, [["light", "Light"], ["paper", "Paper"], ["night", "Dark"], ["auto", "Auto"]])}
  <div class="lab" style="margin:0">Letter size on cards</div>${seg("size", p.size, [[0, "XS"], [1, "S"], [2, "M"], [3, "L"], [4, "XL"]])}
  <div class="lab" style="margin:0">Style of letters on cards</div>${seg("face", p.face, [["clean", "Clean"], ["book", "Book"]])}
  <p style="font:500 var(--read)/1.5 var(--face)">Who was the first Viceroy of India?</p>
  <div class="lab" style="margin:0">Blue light filter</div>${seg("warm", p.warm, [["off", "Off"], ["evening", "7 pm to 6 am"], ["on", "Always"]])}
  ${p.warm === "off" ? "" : `<label style="margin:0">Strength<input id="pWarm" type="range" min="10" max="100" step="5" value="${p.warmth}"></label>`}</div>
  </section><section><h2>Exam and revision</h2><form id="fSet" class="panel">
  <label>Exam name<input id="pExam" maxlength="80" value="${esc(p.exam)}"></label>
  <label>Exam date<small>Cards you are learning come back at least once before this day.</small><input id="pDate" type="date" value="${esc(p.date)}"></label>
  <label>New cards each day<small>The questions printed in your PDFs come first.</small><input id="pDay" type="number" inputmode="numeric" min="1" max="300" value="${+p.perDay || 20}"></label>
  <label>How much to remember<small>A higher number brings cards back sooner, so you have more to revise each day.</small><select id="pKeep">${[80, 85, 90, 93, 95].map((k) => `<option value="${k}" ${k === +p.keep ? "selected" : ""}>${k}%${k === 90 ? " (recommended)" : ""}</option>`).join("")}</select></label>
  <button class="main">Save</button><p class="small soft" style="margin:16px 0 0">The app uses FSRS, the spaced repetition method in Anki. It works out how well you know each card from your answers, and shows it again just before you would forget it.</p></form>
  </section><section>${remindPanel()}
  <h2>PIN lock</h2>${L.row ? `<div class="panel"><p>The app asks for your PIN when it opens, and when you come back after a minute away.</p><button data-act="pinoff">Turn off the PIN</button></div>` : `<form id="fNew" class="panel"><p>Stops someone who picks up your device from opening your cards.</p><label>New PIN<small>4 to 6 digits</small><input id="n1" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></label><label>Same PIN again<input id="n2" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></label><p class="small soft">${window.phone ? "If you forget it, you can reset it with your phone\u2019s own screen lock. If your phone has no screen lock, the only way back in is to erase your cards." : "If you forget it, the only way back in is to erase your cards."}</p><button>Turn on the PIN</button></form>`}</section></div>`;
    const w = $("#pWarm");
    if (w) {
      w.oninput = () => {
        S.prefs.warmth = +w.value;
        const k = S.prefs.warm;
        S.prefs.warm = "on";
        dress2();
        S.prefs.warm = k;
      };
      w.onchange = () => {
        savePrefs({ warmth: +w.value }).then(dress2);
      };
    }
  }, edit2 = function() {
    const c = S.edit;
    app.innerHTML = `<div class="bar0">${round("prev", "back", "Back", "", "line1")}</div><h1><span>${c.id ? "Edit" : "Write a"}</span>Card</h1><form id="fEdit" class="panel" style="margin-top:14px">
  <label>Question<textarea id="eQ" rows="3" required>${esc(c.q)}</textarea></label><label>Answer<textarea id="eA" rows="2" required>${esc(c.a)}</textarea></label><label>Extra detail<textarea id="eN" rows="3">${esc(c.note)}</textarea></label>
  <label>Topic<select id="eT">${[.../* @__PURE__ */ new Set([...TOPICS, ...cardsIn(S.scope || {}).map((x) => x.topic), c.topic])].map((t) => `<option ${t === c.topic ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
  ${c.pic ? '<label class="tick"><input type="checkbox" id="ePic" checked><span>Keep the picture</span></label>' : ""}
  <div class="row"><button class="main">Save card</button>${c.id ? '<button type="button" class="plain" data-act="delcard">Delete card</button>' : ""}</div></form>`;
  }, del2 = function() {
    const d = S.decks[S.scope.deck];
    app.innerHTML = `<h1 class="name" style="margin-top:22px"><span>Delete this PDF?</span>${esc(d == null ? void 0 : d.name)}</h1><div class="panel" style="margin-top:14px"><p>This deletes its ${pl(cardsOf(S.scope.deck).length, "card")} and your progress on them. It cannot be undone.</p><div class="row"><button class="main" data-act="rmyes">Delete</button><button data-act="back">Keep it</button></div></div>`;
  }, begin2 = function(p, from) {
    S.ses = { q: p.q.map(kc), learn: p.learn.map(([c, x]) => ({ k: kc(c), due: x.due })), now: null, open: false, from, n: 0, ok: 0, undo: null };
    next2();
    show2("study");
  }, next2 = function() {
    const z = S.ses;
    z.open = z.sure = z.opts = false;
    z.next = null;
    z.learn = z.learn.filter((x) => find(x.k)).sort((a, b) => a.due - b.due);
    while (z.q.length && !find(z.q[0])) z.q.shift();
    if (z.learn.length && (z.learn[0].due <= Date.now() || !z.q.length && z.learn[0].due < Date.now() + 12e5)) {
      z.now = z.learn.shift().k;
      z.src = "l";
    } else if (z.q.length) {
      z.now = z.q.shift();
      z.src = "q";
    } else z.now = null;
  }, seat2 = function() {
    const f = $(".face.open"), q = f && f.querySelector(".fq"), a = f && f.querySelector(".ans"), i = $("#pic"), x = $(".picbox");
    if (!a || !i || x.classList.contains("big")) return;
    f.classList.remove("pr");
    f.style.fontSize = i.style.maxHeight = "";
    if (innerWidth < 700 || innerHeight < 600) return;
    const full = parseFloat(getComputedStyle(f).fontSize), top = $(".dock").getBoundingClientRect().top, at = (e) => e.getBoundingClientRect(), side = at(a).left > at(q).left + 40;
    const place2 = (n2) => {
      f.style.fontSize = n2 + "px";
      if (!side) {
        const r = top - at(x).top - scrollY - 28;
        i.style.maxHeight = Math.max(150, r) + "px";
        return r >= 150;
      }
      for (const pr2 of [false, true]) {
        f.classList.toggle("pr", pr2);
        if (at(x).bottom + scrollY <= top + 2 && at(a).bottom + scrollY <= top + 2) return true;
      }
      return false;
    };
    let n = full;
    while (!place2(n) && n > 16.5) n = Math.max(16, n - 1);
    if (n <= 16.5 && !place2(n)) {
      f.classList.remove("pr");
      place2(Math.min(full, 20));
    }
  }, face2 = function(c, z, flip) {
    const cloze = c.q.includes("_____"), fill = (x) => esc(c.q).replace(/_{5,}/g, x);
    return `<div class="face ${z.open ? "open" : ""}" ${z.open ? "" : `data-act="${flip}"`}><div class="fq ${TONE(c.topic)}"><div class="meta"><span class="grow">${esc(c.topic)}</span><span>${c.page ? "Page " + esc(c.page) : ""}</span></div>
  ${c.ctx && c.ctx !== c.topic ? `<div class="ctx">${esc(c.ctx)}</div>` : ""}<p class="q">${cloze ? fill(z.open ? `<mark>${esc(c.a)}</mark>` : '<span class="blank" role="img" aria-label="blank"></span>') : esc(c.q).replace(/\n/g, "<br>")}</p>
  ${c.o && (c.so || z.opts) ? `<ol class="opts" type="A">${c.o.map((x) => `<li${z.open && x.toLowerCase() === c.a.toLowerCase() ? ' class="right"' : ""}>${esc(x)}</li>`).join("")}</ol>` : ""}</div>
  ${z.open ? `<div class="ans"><span class="lab2">Answer</span><strong>${esc(c.a)}</strong>${c.note ? `<p>${esc(c.note)}</p>` : ""}${c.scan ? `<p>Read from a scan. Check numbers on page ${esc(c.page)}.</p>` : ""}</div>${c.pic ? '<div class="picbox" hidden><img class="pic" id="pic" data-act="zoom" alt="Picture printed near this fact in the PDF" hidden></div>' : ""}` : ""}</div>`;
  }, study2 = function() {
    var _a;
    const z = S.ses;
    if (!z) return show2("home");
    if (z.now && !find(z.now)) next2();
    if (!z.now) {
      app.innerHTML = `<h1 style="margin:22px 0 18px">Well done</h1><div class="panel t4"><p style="font-size:20px;font-weight:500">${z.n ? `${pl(z.n, "answer")}, ${Math.round(z.ok / z.n * 100)}% remembered.` : "Nothing left here."}${z.learn.length ? ` ${pl(z.learn.length, "card")} will be ready again soon.` : ""}</p><div class="row"><button class="main" data-act="leave">Finish</button>${z.undo ? '<button data-act="undo">Undo last answer</button>' : ""}</div></div>`;
      return;
    }
    const c = find(z.now), p = pr(c);
    if (z.open) (_a = z.next) != null ? _a : z.next = answers(p, opts());
    let nw = 0, rv = 0;
    for (const k of z.q) {
      const x = find(k);
      if (x) pr(x) ? rv++ : nw++;
    }
    const lr = z.learn.length, mine = z.src === "l" || p && isLearning(p) ? "learn" : p ? "due" : "new";
    const cnt = (v, n) => `<span class="cnt ${v}${mine === v ? " on" : ""}" aria-label="${n + (mine === v ? 1 : 0)} ${{ new: "new", learn: "learning", due: "to revise" }[v]}">${n + (mine === v ? 1 : 0)}</span>`;
    app.innerHTML = `<div class="top">${round("shut", "leave", "Close")}<span class="grow" style="text-align:center">${cnt("new", nw) + cnt("learn", lr) + cnt("due", rv)}</span><button class="o" data-act="undo" aria-label="Undo last answer" ${z.undo ? "" : "disabled"}>${ic("undo")}</button></div>
  ${face2(c, z, "flip")}
  ${z.open ? `<div class="row" style="justify-content:center;gap:4px 18px;margin-top:6px"><button class="plain small" data-act="sstar">${c.star ? "Remove star" : "Star"}</button><button class="plain small" data-act="sedit">Edit</button><button class="plain small" data-act="${z.sure ? "sdel" : "ssure"}">${z.sure ? "Tap again to delete" : "Delete"}</button></div>` : ""}
  <div class="dock">${z.open ? "<p>How well did you remember it?</p>" : ""}<div class="${z.open ? "grades" : ""}">${!z.open ? `${c.o && !c.so && !z.opts ? '<button data-act="opts">Show options</button>' : ""}<button class="main" data-act="flip">Show answer</button>` : [["g1", "Again"], ["g2", "Hard"], ["g3", "Good"], ["g4", "Easy"]].map(([g, t], i) => `<button class="${g}" data-act="${g}">${t}<small>${gapText(z.next[i + 1])}</small></button>`).join("")}</div></div>`;
    if (z.open && c.pic) hydrate(c);
  }, beginTest2 = function(s) {
    const all = mix(testable(cardsIn(s))), met = all.filter((c) => pr(c)), l = [...met.slice(0, 12), ...all.filter((c) => !pr(c))], q = mix([...l, ...met.slice(12)].slice(0, 20));
    S.test = { q: q.map((c) => ({ k: kc(c), o: c.o.some((x) => /\babove\b|\bboth\b|\bonly\b|^[A-D1-4] and/i.test(x)) ? c.o : mix(c.o) })), i: 0, ok: 0, miss: [], pick: null, from: S.view };
    show2("test");
  }, pickOpt2 = function(i) {
    const t = S.test, x = t.q[t.i], c = find(x.k);
    if (t.pick !== null || !c) return;
    t.pick = i;
    if (x.o[i].toLowerCase() === c.a.toLowerCase()) t.ok++;
    else t.miss.push(x.k);
    render2();
  }, testNext2 = function() {
    const t = S.test;
    t.i++;
    t.pick = null;
    render2();
    scrollTo(0, 0);
  }, test2 = function() {
    const t = S.test;
    if (!t) return show2("home");
    while (t.q[t.i] && !find(t.q[t.i].k)) t.q.splice(t.i, 1);
    const x = t.q[t.i];
    if (!x) {
      app.innerHTML = `<h1 style="margin:22px 0 18px">Quick test</h1><div class="panel t0"><p class="score">${t.ok} of ${t.q.length}</p><p style="font-weight:500">${t.miss.length ? `You missed ${pl(t.miss.length, "question")}. Study them now, while they are fresh.` : "Every answer was right."}</p><div class="row">${t.miss.length ? '<button class="main" data-act="missed">Study what I missed</button>' : ""}<button class="${t.miss.length ? "" : "main"}" data-act="tleave">Finish</button></div></div>
    ${t.miss.length ? `<h2>Right answers</h2><div class="list">${t.miss.map(find).filter(Boolean).map((c2) => `<div class="item">${esc(c2.q)}<p>${esc(c2.a)}</p></div>`).join("")}</div>` : ""}`;
      return;
    }
    const c = find(x.k), done = t.pick !== null;
    app.innerHTML = `<div class="top">${round("shut", "tleave", "Close")}<span class="grow" style="text-align:center">Question ${t.i + 1} of ${t.q.length}</span><span class="cnt due">${t.ok} right</span></div>
  <div class="face quiz"><div class="fq ${TONE(c.topic)}"><div class="meta"><span class="grow">${esc(c.topic)}</span></div><p class="q">${esc(c.q).replace(/\n/g, "<br>")}</p></div>
  <div class="ans"><div class="picks">${x.o.map((o, i) => {
      const r = o.toLowerCase() === c.a.toLowerCase();
      return `<button data-act="pickopt" data-id="${i}" ${done ? "disabled" : ""} class="${done ? r ? "right" : i === t.pick ? "wrong" : "" : ""}">${esc(o)}${done && r ? "<small>Right answer</small>" : done && i === t.pick ? "<small>Your answer</small>" : ""}</button>`;
    }).join("")}</div>
  ${done && c.note ? `<p>${esc(c.note)}</p>` : ""}</div></div>
  ${done ? `<div class="dock"><div><button class="main" data-act="tnext">${t.i + 1 < t.q.length ? "Next question" : "See my score"}</button></div></div>` : ""}`;
  }, openRun2 = function(k) {
    const r = S.runs[k], a = S.runAt[k] || { i: 0, miss: [] };
    if (!r) return null;
    const cs = cardsIn(r.scope), id = (x) => x[0] + " " + x[1], have = new Set(cs.map((c) => id(kc(c)))), q = [], miss = [], bad = new Set(a.miss);
    let i = 0;
    r.q.forEach((x, n) => {
      if (!have.has(id(x))) return;
      if (n < a.i) {
        i++;
        if (bad.has(n)) miss.push(q.length);
      }
      q.push(x);
    });
    if (r.round === 1) {
      const known = new Set(q.map(id));
      for (const c of ofKind(cs, r.kind)) if (!known.has(id(kc(c)))) q.push(kc(c));
    }
    return { k, scope: r.scope, kind: r.kind, round: r.round, q, i, miss, open: false, undo: null };
  }, startRun2 = function(r) {
    S.run = r;
    show2("run");
    saveRun();
  }, runset2 = function() {
    const s = S.runScope, cs = cardsIn(s), mcq = ofKind(cs, "mcq").length, r = S.runs[runKey(s)] && openRun2(runKey(s)), n = S.kind === "mcq" ? mcq : cs.length, left = examDay() === null ? 0 : examDay() - today();
    if (!cs.length) return show2("home");
    app.innerHTML = `<div class="bar0">${round("prev", "runback", "Back", "", "line1")}</div><h1 class="name"><span>${esc(scopeName(s))}</span>Revise all</h1><p class="soft" style="margin:10px 0 18px">You see every card once, also the ones that are not due. You can stop at any card and go on later. Your normal revision dates do not change.</p>
  ${r && (r.i || r.round > 1) ? `<div class="panel t0" style="margin-bottom:10px"><p class="score">${r.i} of ${r.q.length}</p><p style="font-weight:500">${r.i < r.q.length ? `${r.round > 1 ? "Cards you forgot. " : ""}You stopped here${r.miss.length ? `, with ${r.miss.length} forgotten` : ""}.` : "You reached the end."}</p><button class="main" data-act="rungo">${r.i < r.q.length ? "Go on from here" : "See the result"}</button></div>` : ""}
  <div class="panel">${mcq && mcq < cs.length ? `<div class="lab" style="margin:0">Which cards</div><div class="seg" role="group" aria-label="Which cards">${[["all", "All " + cs.length], ["mcq", `PDF questions ${mcq}`]].map(([v, x]) => `<button data-act="kind" data-id="${v}" aria-pressed="${S.kind === v}">${x}</button>`).join("")}</div>` : ""}
  <div class="lab" style="margin:0">Order</div><div class="seg" role="group" aria-label="Order">${[["pdf", "As in the PDF"], ["mix", "Mixed"]].map(([v, x]) => `<button data-act="order" data-id="${v}" aria-pressed="${S.order === v}">${x}</button>`).join("")}</div>
  ${left > 1 ? `<p class="soft">${pl(left, "day")} left. About ${pl(Math.ceil(n / left), "card")} a day will finish all of them once.</p>` : ""}
  <button class="${r && r.i ? "" : "main "}wide" data-act="${r && r.i && !S.runSure ? "runsure" : "runnew"}">${r && r.i ? S.runSure ? "Tap again to lose your place and start over" : "Start again from the first card" : `Start, ${pl(n, "card")}`}</button></div>`;
  }, run2 = function() {
    const r = S.run;
    if (!r) return show2("home");
    while (r.i < r.q.length && !find(r.q[r.i])) {
      r.q.splice(r.i, 1);
      r.undo = null;
    }
    const n = r.q.length, c = r.i < n && find(r.q[r.i]);
    if (!c) {
      const m = r.miss.length;
      app.innerHTML = `<h1 style="margin:22px 0 18px"><span>${r.round > 1 ? "Cards you forgot" : "Revise all"}</span>All done</h1><div class="panel t4"><p class="score">${n - m} of ${n}</p><p style="font-size:19px;font-weight:500">${m ? `You remembered these. You forgot ${pl(m, "card")}. Go through them once more.` : "You remembered every card."}</p><div class="row">${m ? `<button class="main" data-act="runmiss">Revise the ${m} I forgot</button>` : ""}<button class="${m ? "" : "main"}" data-act="runend">Finish</button></div></div>${r.undo ? '<p style="margin-top:12px"><button data-act="runundo">Undo last answer</button></p>' : ""}`;
      return;
    }
    app.innerHTML = `<div class="top">${round("shut", "runleave", "Stop here")}<span class="grow" style="text-align:center">${r.i + 1} of ${n}</span><button class="o" data-act="runundo" aria-label="Undo last answer" ${r.undo ? "" : "disabled"}>${ic("undo")}</button></div>
  <div class="bar thin" aria-hidden="true"><i style="width:${r.i / n * 100}%"></i></div>${face2(c, r, "runflip")}
  ${r.open ? `<div class="row" style="justify-content:center;margin-top:6px"><button class="plain small" data-act="runstar">${c.star ? "Remove star" : "Star"}</button></div>` : ""}
  <div class="dock">${r.open ? "<p>Did you remember it?</p>" : ""}<div class="${r.open ? "grades" : ""}">${r.open ? '<button class="g1" data-act="runno">Forgot</button><button class="g3" data-act="runyes">Remembered</button>' : `${c.o && !c.so && !r.opts ? '<button data-act="runopts">Show options</button>' : ""}<button class="main" data-act="runflip">Show answer</button>`}</div></div>`;
    if (r.open && c.pic) hydrate(c);
  }, runAnswer2 = function(ok) {
    const r = S.run;
    if (!(r == null ? void 0 : r.open)) return;
    r.undo = { ok };
    if (!ok) r.miss.push(r.i);
    r.i++;
    r.open = r.opts = false;
    tally2(1, ok ? 1 : 0);
    savePlace();
    render2();
    scrollTo(0, 0);
  }, syncReminder2 = function() {
    var _a;
    if (!((_a = window.phone) == null ? void 0 : _a.remind)) return;
    clearTimeout(rt);
    rt = setTimeout(() => {
      var _a2;
      const m = /^(\d\d):(\d\d)$/.exec(S.prefs.remind || "");
      if (!m) return phone.remind("");
      const cs = cardsIn(), t = today(), per = +S.prefs.perDay || 20, now = plan2(cs).total, due = new Array(30).fill(0);
      let fresh = 0;
      for (const c of cs) {
        const p = pr(c);
        if (!p) fresh++;
        else {
          const k = Math.max(0, dayNum(p.due) - t);
          if (k < 30) due[k]++;
        }
      }
      let sum = 0;
      const days = due.map((n, i) => {
        sum += n;
        return i ? sum + Math.min(per, fresh) : now;
      });
      phone.remind(JSON.stringify({ h: +m[1], m: +m[2], day: t, days, exam: (_a2 = examDay()) != null ? _a2 : 0, name: S.prefs.exam || "your exam" }));
    }, 400);
  }, tally2 = function(n, ok) {
    const t = today(), l = S.log[t] || { n: 0, ok: 0 };
    S.log[t] = { n: Math.max(0, l.n + n), ok: Math.max(0, l.ok + ok) };
    tallies++;
    act(() => store.set("log", String(t), S.log[t])).then(() => tallies--);
  }, grade2 = function(g) {
    var _a;
    const z = S.ses;
    if (!(z == null ? void 0 : z.open) || !z.now) return;
    const k = z.now, raw = (_a = S.prog[k[0]]) == null ? void 0 : _a[k[1]];
    z.undo = { k, raw: raw ? copy(raw) : null, q: [...z.q], learn: [...z.learn], src: z.src, n: z.n, ok: z.ok, g };
    z.n++;
    if (g > 1) z.ok++;
    const p = z.next[g];
    saveProg(k[0], k[1], p);
    tally2(1, g > 1 ? 1 : 0);
    if (isLearning(p)) z.learn.push({ k, due: p.due });
    next2();
    render2();
    scrollTo(0, 0);
  }, undo2 = function() {
    const z = S.ses, u = z == null ? void 0 : z.undo;
    if (!u) return;
    saveProg(u.k[0], u.k[1], u.raw);
    tally2(-1, u.g > 1 ? -1 : 0);
    Object.assign(z, { now: u.k, q: u.q, learn: u.learn, src: u.src, n: u.n, ok: u.ok, open: true, sure: false, next: null, undo: null });
    render2();
  }, genBar2 = function() {
    gen.hidden = !G.busy;
    if (G.busy) gen.innerHTML = `<div>${esc(G.msg)}</div>${G.canStop ? '<button data-act="stop">Stop here</button>' : ""}`;
  }, choose2 = function(again) {
    if (G.busy) return toast2("Wait for the present PDF to finish.");
    G.picking = true;
    G.again = again || null;
    pick.multiple = !again;
    pick.click();
  };
  var warmNow = warmNow2, dress = dress2, lockUp = lockUp2, unlock = unlock2, eraseHelp = eraseHelp2, stats = stats2, plan = plan2, toast = toast2, show = show2, refresh = refresh2, render = render2, stars = stars2, hero = hero2, cardsRow = cardsRow2, skyOf = skyOf2, sky = sky2, dayLine = dayLine2, calendar = calendar2, home = home2, library = library2, set = set2, setTop = setTop2, matches = matches2, batch = batch2, setList = setList2, setup = setup2, details = details2, settings = settings2, edit = edit2, del = del2, begin = begin2, next = next2, seat = seat2, face = face2, study = study2, beginTest = beginTest2, pickOpt = pickOpt2, testNext = testNext2, test = test2, openRun = openRun2, startRun = startRun2, runset = runset2, run = run2, runAnswer = runAnswer2, syncReminder = syncReminder2, tally = tally2, grade = grade2, undo = undo2, genBar = genBar2, choose = choose2;
  const DB = "revise-cards";
  const $ = (s) => document.querySelector(s), app = $("#app"), gen = $("#gen"), toastEl = $("#toast"), pick = $("#pdf"), tabs = $("#tabs");
  const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const dateNum = (s) => {
    const m = /^(\d+)-(\d+)-(\d+)$/.exec(s || "");
    return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : null;
  };
  const pl = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const copy = (o) => o === void 0 ? o : JSON.parse(JSON.stringify(o));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const TOPICS = ["Odisha", "National", "International", "State affairs", "Economy", "Government schemes", "Appointments", "Awards", "Sports", "Science and tech", "Defence", "Environment", "Days and events", "Places in news", "Art and culture", "Books and authors", "Reports and indices", "Obituaries", "Other"];
  const CA = "Current affairs", MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthName = (m) => m ? MONTHS[+m.slice(5) - 1] + " " + m.slice(0, 4) : "No month set";
  const SIZES = [16, 18, 20, 23, 27];
  const S = {
    view: "home",
    sub: "",
    cal: 0,
    day: null,
    scope: null,
    topic: "",
    ses: null,
    setup: null,
    edit: null,
    decks: {},
    parts: {},
    prog: {},
    log: {},
    runs: {},
    runAt: {},
    run: null,
    kind: "all",
    order: "pdf",
    ready: false,
    prefs: { exam: "", date: "", perDay: 20, every: false, scanLang: "eng", keep: 90, theme: "light", face: "clean", ui: 2, warm: "off", warmth: 50, size: 1, pics: true, remind: "", mk: 0 }
  };
  let store;
  async function openStore() {
    const db = await new Promise((ok, no) => {
      const q = indexedDB.open(DB, 2);
      q.onupgradeneeded = () => {
        for (const n of ["rows", "pics"]) if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n);
      };
      q.onsuccess = () => ok(q.result);
      q.onerror = () => no(q.error);
    });
    const run3 = (on, mode, f) => new Promise((ok, no) => {
      const t = db.transaction(on, mode), q = f(t.objectStore(on));
      t.oncomplete = () => ok(q == null ? void 0 : q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
    const mem = {}, subs = [], keys = await run3("rows", "readonly", (s) => s.getAllKeys()), vals = await run3("rows", "readonly", (s) => s.getAll());
    keys.forEach((k, i) => {
      var _a;
      const [c, id] = k.split("/");
      ((_a = mem[c]) != null ? _a : mem[c] = {})[id] = vals[i];
    });
    const fire = (c) => subs.filter((s) => s.c === c).forEach((s) => s.f({ ...mem[c] }));
    const put = async (c, id, v) => {
      var _a, _b;
      await run3("rows", "readwrite", (s) => v === void 0 ? s.delete(c + "/" + id) : s.put(v, c + "/" + id));
      if (v === void 0) (_a = mem[c]) == null ? true : delete _a[id];
      else ((_b = mem[c]) != null ? _b : mem[c] = {})[id] = v;
      fire(c);
    };
    const all = (d) => IDBKeyRange.bound(d + "/", d + "/\uFFFF");
    return {
      watch(c, f) {
        subs.push({ c, f });
        f({ ...mem[c] });
      },
      set: put,
      del: (c, id) => put(c, id),
      merge: (c, id, v) => {
        var _a, _b;
        return put(c, id, { p: { ...(_b = (_a = mem[c]) == null ? void 0 : _a[id]) == null ? void 0 : _b.p, ...v.p } });
      },
      pic: (k) => run3("pics", "readonly", (s) => s.get(k)),
      putPic: (k, b) => run3("pics", "readwrite", (s) => s.put(b, k)),
      dropPics: (d) => run3("pics", "readwrite", (s) => s.delete(all(d)))
    };
  }
  async function open() {
    try {
      store = await openStore();
    } catch (e) {
      app.innerHTML = "<h1>Your cards could not be opened</h1><p>Your device may be out of space. Free some space and open the app again. Your cards have not been deleted.</p>";
      return;
    }
    const on = (c, f) => store.watch(c, (rows) => {
      f(rows);
      if (S.ready) refresh2();
    });
    on("decks", (r) => S.decks = r);
    on("parts", (r) => {
      S.parts = r;
      cache = {};
    });
    on("log", (r) => {
      const t = today();
      S.log = tallies > 1 && S.log[t] ? { ...r, [t]: S.log[t] } : r;
    });
    on("runs", (r) => S.runs = r);
    on("runat", (r) => S.runAt = r);
    on("prog", (r) => {
      var _a, _b;
      S.prog = {};
      for (const k in r) S.prog[k] = { ...r[k].p };
      for (const k in pend) Object.assign((_b = (_a = S.prog)[k]) != null ? _b : _a[k] = {}, pend[k]);
    });
    on("prefs", (r) => {
      Object.assign(S.prefs, r.me || {});
      if (r.me && !r.me.ui) {
        S.prefs.theme = "light";
        S.prefs.ui = 2;
      }
      L.row = r.lock || null;
    });
    dress2();
    lockUp2();
    S.ready = true;
    render2();
    syncReminder2();
  }
  const pend = {}, busy = {};
  async function saveProg(deck, cid, v) {
    var _a, _b, _c;
    ((_b = (_a = S.prog)[deck]) != null ? _b : _a[deck] = {})[cid] = v;
    ((_c = pend[deck]) != null ? _c : pend[deck] = {})[cid] = v;
    if (busy[deck]) return;
    busy[deck] = 1;
    try {
      while (pend[deck] && Object.keys(pend[deck]).length) {
        const b = { ...pend[deck] };
        await store.merge("prog", deck, { p: b });
        for (const k in b) if (pend[deck][k] === b[k]) delete pend[deck][k];
      }
    } catch (e) {
      toast2("Your last answers are not saved yet. They will be tried again with your next answer.");
    } finally {
      busy[deck] = 0;
    }
  }
  const act = async (f) => {
    try {
      await f();
      return true;
    } catch (e) {
      toast2((e == null ? void 0 : e.name) === "QuotaExceededError" ? "Your device is out of space. Delete an old PDF to make room." : "That could not be saved. Try again.");
      return false;
    }
  };
  const savePrefs = (o) => {
    Object.assign(S.prefs, o);
    return act(() => store.set("prefs", "me", { ...S.prefs }));
  };
  const LOOK = {
    // c0 to c5 with i0 to i5: coloured cards and the letters on them; h1 to h3: the study card
    light: { bg: "#e6e6df", card: "#ffffff", in: "#f3f3ee", ink: "#17171a", soft: "#62625e", line: "#e2e2db", edge: "#8b8b85", deep: "#17171a", ondeep: "#ffffff", link: "#0d5a73", good: "#0f6a62", again: "#b23c20", new: "#8a5a0c", pale: "#d9d9d2", did: "#ffffff", ondid: "#17171a", now: "#17171a", onnow: "#ffffff", h1: "#2f8db8", h2: "#0c556f", h3: "#b8560f", onh: "#ffffff", g1: "#e58a70", onc: "#17171a", dot: "#dc6a1a", c0: "#e4b673", i0: "#4a300a", c1: "#b0bdbd", i1: "#243334", c2: "#bcb4ce", i2: "#372c52", c3: "#d3a3aa", i3: "#4a1a23", c4: "#9dcbc9", i4: "#0a4240", c5: "#c0ce9d", i5: "#323d0e" },
    paper: { bg: "#e9dec6", card: "#faf3e3", in: "#efe5cf", ink: "#33291c", soft: "#685a45", line: "#e0d4ba", edge: "#8d7b5d", deep: "#33291c", ondeep: "#faf3e3", link: "#2f5f45", good: "#2c6245", again: "#a1371f", new: "#7c5200", pale: "#d9ccb0", did: "#fffaf0", ondid: "#33291c", now: "#33291c", onnow: "#faf3e3", h1: "#6f8f86", h2: "#33574f", h3: "#a5521a", onh: "#fff8ea", g1: "#dd8f72", onc: "#231d14", dot: "#c4611c", c0: "#e3b97e", i0: "#4a300a", c1: "#bcbfae", i1: "#2e3528", c2: "#c6b7bd", i2: "#41293a", c3: "#d9a998", i3: "#4d2116", c4: "#abc7b3", i4: "#173f30", c5: "#c9cc95", i5: "#373b0d" },
    night: { bg: "#121314", card: "#1f2123", in: "#2b2e30", ink: "#f1f1ec", soft: "#a5a7a4", line: "#33363a", edge: "#777a79", deep: "#f1f1ec", ondeep: "#17171a", link: "#8fcbe0", good: "#8ed6c8", again: "#ff9d84", new: "#f0c67e", pale: "#3b3e41", did: "#e6e6df", ondid: "#17171a", now: "#f08a3c", onnow: "#17171a", h1: "#1f6f93", h2: "#0a3e52", h3: "#a34a0c", onh: "#ffffff", g1: "#d97a60", onc: "#17171a", dot: "#f08a3c", c0: "#4d3a1b", i0: "#f6dcab", c1: "#2f3d3f", i1: "#d3e1e1", c2: "#3b3452", i2: "#ddd4f1", c3: "#4c2a31", i3: "#f3cfd5", c4: "#1e4543", i4: "#c2e8e5", c5: "#3a4420", i5: "#dee9bf" }
  };
  const dark = matchMedia("(prefers-color-scheme:dark)");
  dark.addEventListener("change", dress2);
  setInterval(() => S.ready && S.prefs.warm === "evening" && dress2(), 6e4);
  const L = { row: null, on: false, away: 0, erase: false };
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  async function pinHash(pin, salt) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(pin), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode(salt), iterations: 15e4 }, k, 256));
  }
  const freeze = (v) => {
    for (const e of [app, gen, tabs]) {
      e.inert = v;
      e.style.visibility = v ? "hidden" : "";
    }
  };
  async function tryPin(v) {
    const r = L.row, hold = (r.until || 0) - Date.now();
    if (hold > 0) return $("#pinMsg").textContent = `Too many tries. Wait ${Math.ceil(hold / 1e3)} seconds.`;
    if (await pinHash(v, r.salt) === r.hash) {
      if (r.bad) await act(() => store.set("prefs", "lock", { ...r, bad: 0, until: 0 }));
      return unlock2();
    }
    const bad = (r.bad || 0) + 1;
    await act(() => store.set("prefs", "lock", { ...r, bad, until: bad % 5 ? 0 : Date.now() + 3e4 * bad / 5 }));
    $("#pin").value = "";
    $("#pinMsg").textContent = bad % 5 ? "That PIN is not right." : `Too many tries. Wait ${30 * bad / 5} seconds.`;
  }
  async function dropPin() {
    if (await act(() => store.del("prefs", "lock"))) unlock2();
  }
  window.phoneUnlocked = (ok) => {
    if (!L.on) return;
    if (ok) dropPin().then(() => toast2("The PIN is off. You can set a new one in Settings."));
    else eraseHelp2();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      L.away = Date.now();
      if (S.ready) syncReminder2();
    } else {
      if (L.away && Date.now() - L.away > 6e4 && !G.picking) lockUp2();
      G.picking = false;
      if (S.ready) {
        dress2();
        refresh2();
      }
    }
  });
  let cache = {};
  const subjectOf = (d) => d.subject || CA;
  const guessMonth = (s) => {
    var _a;
    const m = new RegExp("(" + MONTHS.map((x) => x.slice(0, 3) + "(?:" + x.slice(3) + ")?").join("|") + ")[^a-z\\d]{0,3}(20\\d{2}|\\d{2}(?!\\d))?", "i").exec(s || "");
    if (!m) return "";
    const y = m[2] ? m[2].length === 2 ? "20" + m[2] : m[2] : (_a = /20\d{2}/.exec(s)) == null ? void 0 : _a[0];
    return y ? y + "-" + String(MONTHS.findIndex((x) => x.slice(0, 3).toLowerCase() === m[1].slice(0, 3).toLowerCase()) + 1).padStart(2, "0") : "";
  };
  const monthOf = (d) => {
    var _a;
    return (_a = d.month) != null ? _a : subjectOf(d) === CA ? guessMonth(d.name) : "";
  };
  const partsOf = (d) => Object.entries(S.parts).filter(([, p]) => p.deck === d).map(([id, p]) => ({ id, ...p })).sort((a, b) => a.i - b.i);
  const cardsOf = (d) => {
    var _a;
    return (_a = cache[d]) != null ? _a : cache[d] = partsOf(d).flatMap((p) => (p.cards || []).map((c) => ({ ...c, deck: d, part: p.id })));
  };
  const find = ([d, id]) => cardsOf(d).find((c) => c.id === id);
  const decksIn = (s = {}) => Object.entries(S.decks).filter(([id, d]) => (!s.deck || id === s.deck) && (!s.subject || subjectOf(d) === s.subject) && (s.month === void 0 || monthOf(d) === s.month)).sort((a, b) => a[1].made - b[1].made).map((x) => x[0]);
  const cardsIn = (s) => decksIn(s).flatMap(cardsOf);
  const scopeName = (s) => {
    var _a;
    return s.deck ? (_a = S.decks[s.deck]) == null ? void 0 : _a.name : s.month !== void 0 ? monthName(s.month) : s.subject || "All cards";
  };
  const subjects = () => {
    const n = [...new Set(Object.values(S.decks).map(subjectOf))];
    return n.sort((a, b) => (b === CA) - (a === CA) || a.localeCompare(b));
  };
  const pr = (c) => {
    var _a;
    return prog((_a = S.prog[c.deck]) == null ? void 0 : _a[c.id]);
  };
  const examDay = () => dateNum(S.prefs.date);
  const opts = () => ({ keep: +S.prefs.keep || 90, exam: examDay() });
  const sibling = (c) => c.g ? c.deck + c.g : null;
  let tt;
  const I = {
    home: '<path class="f" d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    library: '<path class="f" d="M3.500 7a2 2 0 0 1 2-2h4l2.500 2.500h6.500a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    plus: '<path d="M12 4.500v15M4.500 12h15"/>',
    star: '<path class="f" d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle class="f" cx="15" cy="7" r="2"/><circle class="f" cx="9" cy="17" r="2"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
    all: '<path d="M4 6.500l8-3 8 3-8 3zM4 12l8 3 8-3M4 17l8 3 8-3"/>',
    find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    cal: '<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',
    go: '<path d="M7 17L17 7M9 7h8v8"/>',
    prev: '<path d="M14 7l-5 5 5 5"/>',
    next: '<path d="M10 7l5 5-5 5"/>',
    cards: '<rect x="4" y="7.500" width="11.500" height="13" rx="2"/><path d="M8.500 7.500V5.500a2 2 0 0 1 2-2H18a2 2 0 0 1 2 2v9.500a2 2 0 0 1-2 2h-2.500"/>',
    test: '<path d="M4 6.500l1.500 1.500L8 5M4 16.500L5.500 18 8 15M12 7h8M12 17h8"/>',
    shut: '<path d="M6 6l12 12M18 6L6 18"/>',
    undo: '<path d="M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>',
    again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M17.500 3v4h-4"/>',
    done: '<path d="M5 12.500l4.500 4.500L19 7.500"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`, disc = (n) => `<i class="disc">${ic(n)}</i>`;
  const round = (n, act2, name, id = "", cls = "") => `<button class="o ${cls}" data-act="${act2}" ${id ? `data-id="${esc(id)}"` : ""} aria-label="${name}">${ic(n)}</button>`;
  const TONE = (x) => "t" + Math.max(0, TOPICS.indexOf(x)) % 6;
  const TABS = [["home", "Today"], ["library", "Library"], ["plus", "Add PDFs"], ["star", "Starred cards"], ["settings", "Settings"]];
  const addBtn = (c = "") => `<button class="${c}" data-act="pick">Add PDFs</button>`;
  const starAt = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}`;
  const stat = (i, name, n, unit, draw, act2, id) => {
    const x = `<span class="sr">${disc(i)}<b>${name}</b>${act2 ? ic("next") : ""}</span><span class="sn"><span>${n}<small>${unit}</small></span>${draw || ""}</span>`;
    return act2 ? `<button class="stat" data-act="${act2}" data-id="${esc(id)}">${x}</button>` : `<div class="stat">${x}</div>`;
  };
  const bars = (l) => {
    const m = Math.max(1, ...l);
    return `<span class="bars" aria-hidden="true">${l.map((n) => `<i class="${n ? "" : "z"}" style="height:${n ? Math.round(8 + n / m * 30) : 6}px"></i>`).join("")}</span>`;
  };
  const utc = (n) => new Date(n * 864e5), dayText = (n, o) => utc(n).toLocaleDateString("en-IN", { timeZone: "UTC", ...o });
  const VERSION = "2.1", canUpdate = () => window.phone ? !!phone.newest : !!window.updateApp;
  const updatePanel = () => canUpdate() ? `<h2>Update</h2><div class="panel"><p id="upMsg" role="status">You have Revise ${VERSION}.${window.phone ? " The button opens a page in your browser that shows if there is a newer one." : ""} Your cards stay when you update.</p><button class="main" data-act="update">${window.phone ? "Check for an update" : "Update Revise"}</button></div>` : "";
  async function update() {
    if (window.phone) return phone.newest();
    if (!gen.hidden) return toast2("Cards are being made. Update when that is finished.");
    const all = (on) => document.querySelectorAll("[data-act=update]").forEach((b) => b.disabled = on), say2 = (m) => {
      const e = $("#upMsg");
      if (e) e.textContent = m;
      else toast2(m);
    };
    all(true);
    try {
      say2(await updateApp(say2) || `You have the newest version, ${VERSION}.`);
    } finally {
      all(false);
    }
  }
  window.appVersion = VERSION;
  window.newVersion = () => {
    if (S.ready && S.view === "home") render2();
  };
  let shown = 60;
  const isHard = (c) => {
    var _a;
    return (((_a = pr(c)) == null ? void 0 : _a.l) || 0) >= 3;
  };
  const key = (c) => esc(JSON.stringify([c.deck, c.id]));
  const subjectField = (v) => `<label>Subject<select id="sSub">${[.../* @__PURE__ */ new Set([CA, ...subjects(), "History", "Geography", "Polity", "Economy", "Science", v])].map((s) => `<option ${s === v ? "selected" : ""}>${esc(s)}</option>`).join("")}<option value="+">New subject\u2026</option></select></label><label id="newSub" hidden>Name of the new subject<input id="sNew" maxlength="40"></label>`;
  const monthField = (v, sub) => {
    const n = /* @__PURE__ */ new Date(), o = [];
    for (let i = -1; i < 30; i++) {
      const d = new Date(n.getFullYear(), n.getMonth() - i, 1);
      o.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"));
    }
    if (v && !o.includes(v)) o.push(v);
    return `<label id="monthBox" ${sub === CA ? "" : "hidden"}>Month<select id="sMonth"><option value="">No month</option>${o.map((m) => `<option value="${m}" ${m === v ? "selected" : ""}>${monthName(m)}</option>`).join("")}</select></label>`;
  };
  const place = () => {
    const v = $("#sSub").value, s = v === "+" ? $("#sNew").value.trim() : v;
    if (!s) {
      toast2("Type a name for the new subject.");
      return null;
    }
    return { subject: s, month: s === CA ? $("#sMonth").value : "" };
  };
  app.addEventListener("change", (e) => {
    if (e.target.id === "sSub") {
      $("#newSub").hidden = e.target.value !== "+";
      $("#monthBox").hidden = e.target.value !== CA;
      if (e.target.value === "+") $("#sNew").focus();
    }
  });
  const seg = (id, v, o) => `<div class="seg" role="group" aria-label="${id}">${o.map(([k, t]) => `<button type="button" data-act="pref" data-id="${id}:${k}" aria-pressed="${String(v) === String(k)}">${t}</button>`).join("")}</div>`;
  const kc = (c) => [c.deck, c.id];
  let url = "";
  addEventListener("resize", seat2);
  async function hydrate(c) {
    const i = $("#pic");
    if (!i) return;
    try {
      const b = await store.pic(c.pic);
      if (!b || !i.isConnected) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(b);
      i.onload = seat2;
      i.src = url;
      i.hidden = false;
      i.parentNode.hidden = false;
    } catch (e) {
    }
  }
  const mix = (l) => {
    l = [...l];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const testable = (cs) => cs.filter((c) => c.o && c.o.some((x) => x.toLowerCase() === c.a.toLowerCase()));
  const runKey = (s) => {
    var _a;
    return encodeURIComponent(JSON.stringify([s.subject || "", (_a = s.month) != null ? _a : null, s.deck || ""]));
  };
  const ofKind = (cs, kind) => kind === "mcq" ? cs.filter((c) => c.m) : cs;
  const otherRuns = (s) => Object.entries(S.runs).filter(([k, r]) => {
    var _a, _b;
    return k !== runKey(s) && (((_a = S.runAt[k]) == null ? void 0 : _a.i) || r.round > 1) && ((_b = S.runAt[k]) == null ? void 0 : _b.i) < r.q.length && cardsIn(r.scope).length;
  }).slice(0, 3).map(([k, r]) => `<button class="strip" data-act="runset" data-id="${esc(JSON.stringify(r.scope))}">${disc("all")}<span class="grow"><b>Go on with ${esc(scopeName(r.scope))}</b>Stopped at ${S.runAt[k].i} of ${r.q.length}</span>${ic("next")}</button>`).join("");
  const saveRun = () => {
    const r = S.run;
    return act(async () => {
      await Promise.all([store.set("runat", r.k, { i: r.i, miss: [...r.miss] }), store.set("runs", r.k, { scope: r.scope, kind: r.kind, round: r.round, q: [...r.q] })]);
    });
  };
  const savePlace = () => {
    const r = S.run;
    act(() => store.set("runat", r.k, { i: r.i, miss: [...r.miss] }));
  };
  let rt;
  window.notesAllowed = (ok) => {
    if (S.view === "settings") render2();
    toast2(ok ? `You will be reminded every day at ${clock(S.prefs.remind)}.` : "Notifications are off for this app. Tap \u201CAllow notifications\u201D to turn them on.");
  };
  const clock = (v) => {
    const [h, m] = v.split(":").map(Number);
    return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " am" : " pm");
  };
  const remindPanel = () => {
    var _a;
    if (!((_a = window.phone) == null ? void 0 : _a.remind)) return "";
    const v = S.prefs.remind, off = v && !phone.canNote();
    return `<h2 id="remind">Daily reminder</h2><form id="fRem" class="panel"><label>Remind me at<input id="rTime" type="time" required value="${esc(v || "19:00")}"></label>
  ${off ? '<p>Notifications are off for this app on your phone.</p><p><button type="button" data-act="nosettings">Allow notifications</button></p>' : ""}
  <div class="row"><button class="main">${v ? "Change the time" : "Turn on the reminder"}</button>${v ? '<button type="button" data-act="remoff">Turn off</button>' : ""}</div>
  ${v && !off ? `<p class="small soft" style="margin:14px 0 0">On, every day at ${clock(v)}. It stays quiet on a day when you have finished your cards. <button type="button" class="plain small" data-act="notest">Show a test reminder</button></p>` : ""}</form>`;
  };
  let tallies = 0;
  let G = {};
  const say = (m) => {
    G.msg = m;
    genBar2();
  };
  pick.onchange = async () => {
    const fs = [...pick.files], again = G.again;
    pick.value = "";
    if (!fs.length || G.busy) return;
    const from = S.view === "set" ? S.scope : {}, files = [], bad = [];
    G = { busy: 1 };
    try {
      for (const f of fs) {
        say(`Opening ${f.name}`);
        try {
          const doc = await openPdf(f), some = [];
          let k = 0;
          const step = Math.max(1, Math.floor(doc.numPages / 8));
          for (let i = 1; i <= doc.numPages && k < 8; i += step, k++) some.push(...await pageLines(doc, i));
          const why = letters(some) / k < 120 ? "This PDF is made of scanned pages." : oddText(some) ? "This PDF uses an old style of font." : "", total = doc.numPages;
          doc.destroy();
          files.push({ file: f, name: f.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim().slice(0, 80), total, why });
        } catch (e) {
          bad.push((e == null ? void 0 : e.say) || `\u201C${f.name}\u201D could not be opened.`);
        }
      }
    } finally {
      G = {};
      genBar2();
    }
    if (files.length) {
      const d = S.decks[from.deck], subject = d ? subjectOf(d) : from.subject || S.prefs.lastSub || CA;
      show2("setup", { setup: { files, again, subject, month: files.map((x) => guessMonth(x.name)).find(Boolean) || (d ? monthOf(d) : from.month) || (/* @__PURE__ */ new Date()).getFullYear() + "-" + String((/* @__PURE__ */ new Date()).getMonth() + 1).padStart(2, "0") } });
    }
    if (bad.length) toast2(bad.join(" "));
  };
  const swappable = (c) => {
    var _a;
    return !c.star && !c.e && c.scan !== false && !!c.page && (!((_a = S.prog[c.deck]) == null ? void 0 : _a[c.id]) || /^Q\s?\d+\s*[–-]\s*\d+$/.test(c.a));
  };
  async function makeAll(u, o) {
    var _a, _b, _c;
    let made = 0, twice = 0, pics = 0, scanned = 0, failed = 0, last = null;
    const errs = [], mine = G = { busy: 1, msg: "Reading the PDF" };
    let reader = null;
    genBar2();
    (_a = window.phone) == null ? void 0 : _a.awake(true);
    for (const [i, f] of u.files.entries()) {
      const tag = u.files.length > 1 ? `PDF ${i + 1} of ${u.files.length}: ` : "";
      let doc = null;
      try {
        doc = await openPdf(f.file);
        const lines = [], boxes = [], scans = /* @__PURE__ */ new Set(), from = o.from || 1, to = o.to || f.total;
        for (let n = from; n <= to; n++) {
          say(`${tag}reading page ${n} of ${to}`);
          let got = o.pic ? [] : await pageLines(doc, n);
          if (letters(got) < 60 || tangled(got)) {
            if (!reader) {
              say("Starting the scan reader");
              reader = await openReader(o.scanLang);
            }
            G.canStop = true;
            say(`${tag}reading page ${n} of ${to} as a picture`);
            try {
              const seen = await pageScan(doc, n, reader);
              if (letters(seen) > letters(got) * 0.4) {
                got = seen;
                scans.add(n);
              }
              scanned++;
            } catch (e) {
              failed++;
            }
          }
          if (o.pics && !scans.has(n)) try {
            boxes.push(...await pageBoxes(doc, n));
          } catch (e) {
          }
          lines.push(...got);
          if (mine.stop) break;
        }
        G.canStop = false;
        say(tag + "making cards");
        await new Promise((r) => setTimeout(r, 30));
        const { cards, odd, places } = makeCards(lines, { every: o.every, notes: o.subject !== CA });
        if (!lines.length) throw { say: `No readable text in \u201C${f.name}\u201D. If the scan is faint or tilted, try a clearer copy.` };
        if (!cards.length) throw { say: odd ? `The text in \u201C${f.name}\u201D came out jumbled. Add it again and choose \u201CEvery page as a picture\u201D, with the right language.` : `No clear facts were found in \u201C${f.name}\u201D. Try \u201CAs many as possible\u201D in More options.` };
        const used = o.pics ? matchPictures(boxes, cards, places, lines) : [];
        if (used.length) await cutPictures(doc, used, (a, b) => say(`${tag}adding pictures, page ${a} of ${b}`));
        say(tag + "saving");
        const id = u.again || uid(), run3 = u.again ? uid() : "";
        const near = [...decksIn({ subject: o.subject, ...o.subject === CA ? { month: o.month } : {} }), ...u.again ? [id] : []].filter((d, n, l) => l.indexOf(d) === n).flatMap(cardsOf).filter((c) => !(o.swap && c.deck === id && swappable(c))), known = /* @__PURE__ */ new Map();
        const byAns = (a) => known.get(normText(a)) || [];
        for (const c of near) {
          const k = normText(c.a);
          known.has(k) ? known.get(k).push(c) : known.set(k, [c]);
        }
        let pn = 0;
        for (const b of used) if (b.blob) {
          b.key = id + "/" + run3 + pn++;
          await store.putPic(b.key, b.blob);
        }
        pics += pn;
        const fresh = [], give = /* @__PURE__ */ new Map();
        for (const c of cards) {
          const pic = (_b = c.pic) == null ? void 0 : _b.key, same = byAns(c.a).find((x) => normText(x.q) === normText(c.q) || alikeCards(x, c) || x.deck === id && x.page === c.page && x.a.length > 5);
          if (same) {
            twice++;
            if (same.deck === id) {
              const x = {};
              if (pic && !same.pic) x.pic = pic;
              for (const k of ["o", "so", "m", "note"]) if (c[k] && !same[k]) x[k] = c[k];
              if (Object.keys(x).length) give.set(same.id, x);
            }
            continue;
          }
          const { at, bag, pic: _, ...keep } = c;
          if (at == null ? void 0 : at.s) keep.g = "s" + run3 + at.s;
          if (pic) keep.pic = pic;
          if (scans.has(c.page)) keep.scan = true;
          fresh.push(keep);
        }
        if (u.again && !fresh.length && o.swap) throw { say: `No new cards were found in \u201C${f.name}\u201D, so nothing was replaced.` };
        if (!u.again && !fresh.length) {
          await store.dropPics(id);
          throw { say: `Every card from \u201C${f.name}\u201D is already in your library, so it was not added again.` };
        }
        if (!u.again) await store.set("prog", id, { p: {} });
        const base = u.again ? Math.max(0, ...partsOf(id).filter((p) => p.i < 1e6).map((p) => p.i + 1)) : 0;
        for (let k = 0; k * 100 < fresh.length; k++) await store.set("parts", id + "-" + (base + k), { deck: id, i: base + k, cards: fresh.slice(k * 100, k * 100 + 100).map((c, z) => ({ ...c, id: base + k + "_" + z })) });
        if (u.again) for (const p of partsOf(id)) {
          const { id: pid, ...v } = p;
          if (p.i >= base && p.i < 1e6) continue;
          const cs = (v.cards || []).filter((c) => !(o.swap && swappable({ ...c, deck: id }))).map((c) => give.has(c.id) ? { ...c, ...give.get(c.id) } : c);
          if (!cs.length && p.i < 1e6) await store.del("parts", pid);
          else if (cs.length !== v.cards.length || give.size) await store.set("parts", pid, { ...v, cards: cs });
        }
        await store.set("decks", id, u.again ? { ...S.decks[id], mk: 2 } : { name: o.names[i], subject: o.subject, month: o.month, pages: f.total, made: Date.now(), mk: 2 });
        made += fresh.length;
        last = id;
      } catch (e) {
        errs.push((e == null ? void 0 : e.say) || ((e == null ? void 0 : e.name) === "QuotaExceededError" ? "Your device is out of space. Delete an old PDF to make room." : `Cards could not be made from \u201C${f.name}\u201D. Try fewer pages.`));
      } finally {
        doc == null ? void 0 : doc.destroy();
      }
      if (mine.stop) break;
    }
    closeReader(reader);
    (_c = window.phone) == null ? void 0 : _c.awake(false);
    G = {};
    genBar2();
    if (last) show2("set", { scope: u.files.length > 1 ? { subject: o.subject, ...o.subject === CA ? { month: o.month } : {} } : { deck: last }, topic: "" });
    toast2([last ? `${pl(made, "new card")} made${pics ? `, ${pl(pics, "picture")} added` : ""}.` : "", twice && last ? `${pl(twice, "repeated card")} left out.` : "", failed ? `${pl(failed, "page")} could not be read.` : "", scanned && last ? "Check cards from scanned pages against the PDF." : "", ...errs].filter(Boolean).join(" "));
  }
  const partSet = (pid, f) => {
    const p = copy(S.parts[pid]);
    p.cards = f(p.cards || []);
    return act(() => store.set("parts", pid, p));
  };
  const star = (c) => partSet(c.part, (cs) => cs.map((x) => x.id === c.id ? { ...x, star: !x.star } : x));
  const A = {
    tab: (v) => v === "star" ? show2("set", { scope: {}, topic: "*" }) : show2(v),
    sub: (v) => {
      S.sub = v;
      render2();
    },
    month: (v) => {
      S.cal = Math.max(-24, Math.min(24, S.cal + +v));
      S.day = null;
      render2();
    },
    day: (v) => {
      S.day = +v === today() ? null : +v;
      render2();
    },
    only: (v) => {
      const [scope, topic] = JSON.parse(v);
      show2("set", { scope, topic });
    },
    findall: () => {
      var _a;
      show2("set", { scope: {}, topic: "" });
      (_a = $("#find")) == null ? void 0 : _a.focus();
    },
    runset: (s) => {
      const v = S.view;
      show2("runset", { runScope: JSON.parse(s), runFrom: v, runSure: false });
    },
    runsure: () => {
      S.runSure = true;
      render2();
    },
    runback: () => show2(S.runFrom === "set" && decksIn(S.scope).length ? "set" : "home"),
    kind: (v) => {
      S.kind = v;
      render2();
    },
    order: (v) => {
      S.order = v;
      render2();
    },
    runnew: () => {
      const s = S.runScope, cs = cardsIn(s), l = ofKind(cs, ofKind(cs, S.kind).length ? S.kind : "all");
      startRun2({ k: runKey(s), scope: s, kind: S.kind, round: 1, q: (S.order === "mix" ? mix(l) : l).map(kc), i: 0, miss: [], open: false, undo: null });
    },
    rungo: () => startRun2(openRun2(runKey(S.runScope))),
    runflip: () => {
      S.run.open = true;
      render2();
    },
    runopts: () => {
      S.run.opts = true;
      render2();
    },
    runyes: () => runAnswer2(1),
    runno: () => runAnswer2(0),
    runstar: async () => {
      await star(find(S.run.q[S.run.i]));
      render2();
    },
    runundo: () => {
      const r = S.run;
      if (!(r == null ? void 0 : r.undo)) return;
      r.i--;
      if (!r.undo.ok) r.miss.pop();
      tally2(-1, r.undo.ok ? -1 : 0);
      r.undo = null;
      r.open = true;
      savePlace();
      render2();
    },
    runleave: () => {
      S.run = null;
      A.runback();
    },
    runmiss: () => {
      const r = S.run;
      startRun2({ ...r, round: r.round + 1, q: r.miss.map((i) => r.q[i]), i: 0, miss: [], open: false, opts: false, undo: null });
    },
    runend: async () => {
      const k = S.run.k;
      S.run = null;
      await act(async () => {
        await store.del("runs", k);
        await store.del("runat", k);
      });
      A.runback();
    },
    bell: () => {
      var _a;
      show2("settings");
      (_a = $("#remind")) == null ? void 0 : _a.scrollIntoView();
    },
    exam: () => {
      show2("settings");
      $("#fSet").scrollIntoView();
    },
    pick: () => choose2(),
    again: () => choose2(S.scope.deck),
    open: (s) => show2("set", { scope: JSON.parse(s), topic: "" }),
    back: () => {
      var _a;
      if ((_a = S.edit) == null ? void 0 : _a.ses) {
        S.edit = null;
        show2("study");
      } else show2("set");
    },
    study: (s) => begin2(plan2(cardsIn(JSON.parse(s))), S.view),
    more: (s) => begin2(plan2(cardsIn(JSON.parse(s)), 10), S.view),
    practise: () => begin2({ q: batch2(matches2()), learn: [] }, "set"),
    opts: () => {
      S.ses.opts = true;
      render2();
    },
    test: (s) => beginTest2(JSON.parse(s)),
    pickopt: (i) => pickOpt2(+i),
    tnext: () => testNext2(),
    missed: () => {
      const t = S.test;
      S.test = null;
      begin2({ q: t.miss.map((k) => find(k)).filter(Boolean), learn: [] }, t.from);
    },
    tleave: () => {
      var _a;
      const f = (_a = S.test) == null ? void 0 : _a.from;
      S.test = null;
      show2(f === "set" && decksIn(S.scope).length ? "set" : "home");
    },
    update,
    notest: () => phone.testNote(),
    nosettings: () => phone.noteSettings(),
    stop: () => {
      G.stop = true;
      G.canStop = false;
      say("Finishing this page");
    },
    topic: (t) => {
      S.topic = t;
      shown = 60;
      setList2();
    },
    showmore: () => {
      shown += 60;
      setList2();
    },
    star: (k) => star(find(JSON.parse(k))),
    edit: (k) => show2("edit", { edit: find(JSON.parse(k)) }),
    add: () => show2("edit", { edit: { q: "", a: "", note: "", topic: "Other" } }),
    details: () => show2("details"),
    delcard: async () => {
      const c = S.edit;
      if (await partSet(c.part, (cs) => cs.filter((x) => x.id !== c.id))) A.back();
    },
    rm: () => show2("del"),
    rmyes: async () => {
      const id = S.scope.deck;
      if (await act(async () => {
        await store.del("decks", id);
        for (const p of partsOf(id)) await store.del("parts", p.id);
        await store.del("prog", id);
        await store.dropPics(id);
      })) show2("library");
    },
    pref: (v) => {
      const i = v.indexOf(":"), k = v.slice(0, i), x = v.slice(i + 1), y = scrollY;
      savePrefs({ [k]: k === "size" ? +x : x }).then(() => {
        dress2();
        if (S.view === "settings") {
          const ex = ["pExam", "pDate", "pDay", "pKeep"].map((q) => [q, $("#" + q).value]);
          render2();
          ex.forEach(([q, w]) => $("#" + q).value = w);
          scrollTo(0, y);
        }
      });
    },
    pinoff: async () => {
      if (await act(() => store.del("prefs", "lock"))) {
        render2();
        toast2("The PIN is off.");
      }
    },
    remoff: async () => {
      if (await savePrefs({ remind: "" })) {
        syncReminder2();
        render2();
        toast2("The reminder is off.");
      }
    },
    forgot: () => {
      var _a;
      if ((_a = window.phone) == null ? void 0 : _a.confirmOwner) phone.confirmOwner();
      else eraseHelp2();
    },
    wipe: async () => {
      if (!L.erase) {
        L.erase = true;
        return eraseHelp2();
      }
      if (await act(async () => {
        for (const id in S.decks) {
          await store.dropPics(id);
          await store.del("decks", id);
        }
        for (const id in S.parts) await store.del("parts", id);
        for (const id in S.prog) await store.del("prog", id);
        for (const k in S.runs) {
          await store.del("runs", k);
          await store.del("runat", k);
        }
        S.run = null;
        await store.del("prefs", "lock");
      })) {
        S.ses = null;
        unlock2();
        show2("home");
      }
    },
    flip: () => {
      S.ses.open = true;
      render2();
    },
    g1: () => grade2(1),
    g2: () => grade2(2),
    g3: () => grade2(3),
    g4: () => grade2(4),
    undo: undo2,
    zoom: () => $("#pic").parentNode.classList.toggle("big"),
    sstar: async () => {
      await star(find(S.ses.now));
      render2();
    },
    sedit: () => show2("edit", { edit: { ...find(S.ses.now), ses: true } }),
    ssure: () => {
      S.ses.sure = true;
      render2();
    },
    sdel: async () => {
      const z = S.ses, c = find(z.now);
      z.undo = null;
      if (await partSet(c.part, (cs) => cs.filter((x) => x.id !== c.id))) {
        next2();
        render2();
      }
    },
    leave: () => {
      var _a;
      const f = (_a = S.ses) == null ? void 0 : _a.from;
      S.ses = null;
      show2(f === "set" && decksIn(S.scope).length ? "set" : f === "library" ? "library" : "home");
    }
  };
  document.addEventListener("click", (e) => {
    var _a;
    const b = e.target.closest("[data-act]");
    if (b && !b.disabled) (_a = A[b.dataset.act]) == null ? void 0 : _a.call(A, b.dataset.id);
  });
  document.addEventListener("keydown", (e) => {
    var _a;
    if (L.on || S.view !== "study" || !((_a = S.ses) == null ? void 0 : _a.now) || e.target.closest("button,input")) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!S.ses.open) A.flip();
      else grade2(3);
    } else if ("1234".includes(e.key) && S.ses.open) grade2(+e.key);
  });
  document.addEventListener("keydown", (e) => {
    if (L.on || S.view !== "run" || !S.run || e.target.closest("button,input")) return;
    if (e.key === " " && !S.run.open) {
      e.preventDefault();
      A.runflip();
    } else if (e.key === "1") A.runno();
    else if (e.key === "2") A.runyes();
  });
  document.addEventListener("submit", async (e) => {
    var _a;
    e.preventDefault();
    const v = (i) => $("#" + i).value.trim(), id = e.target.id;
    if (id === "fPin") return tryPin(v("pin"));
    if (id === "fNew") {
      if (!/^\d{4,6}$/.test(v("n1"))) return toast2("Use 4 to 6 digits.");
      if (v("n1") !== v("n2")) return toast2("The two PINs do not match.");
      const salt = uid() + uid(), hash = await pinHash(v("n1"), salt);
      if (await act(() => store.set("prefs", "lock", { salt, hash, bad: 0 }))) {
        render2();
        toast2("The PIN is on.");
      }
      return;
    }
    if (id === "fSetup") {
      if (G.busy) return;
      const u = S.setup, o = { every: !!v("sEvery"), pic: v("sRead") === "pic", scanLang: v("sScan"), pics: $("#sPics").checked, swap: !!((_a = $("#sSwap")) == null ? void 0 : _a.checked) };
      if (u.files.length === 1) {
        const T = u.files[0].total;
        o.from = Math.min(T, Math.max(1, +v("sFrom") || 1));
        o.to = Math.min(T, Math.max(1, +v("sTo") || T));
        if (o.from > o.to) return toast2("\u201CFrom page\u201D must come before \u201CTo page\u201D.");
      }
      if (u.again) {
        const d = S.decks[u.again];
        Object.assign(o, { subject: subjectOf(d), month: monthOf(d) });
      } else {
        const w = place();
        if (!w) return;
        Object.assign(o, w, { names: u.files.map((f, i) => v("sName" + i) || f.name) });
      }
      savePrefs({ every: o.every, scanLang: o.scanLang, pics: o.pics, lastSub: o.subject });
      e.target.inert = true;
      makeAll(u, o);
    }
    if (id === "fDeck") {
      const w = place(), k = S.scope.deck;
      if (w && v("dName") && await act(() => store.set("decks", k, { ...S.decks[k], name: v("dName"), ...w }))) show2("set");
    }
    if (id === "fSet" && await savePrefs({ exam: v("pExam"), date: v("pDate"), perDay: Math.min(300, Math.max(1, +v("pDay") || 20)), keep: +v("pKeep") })) toast2("Saved.");
    if (id === "fRem") {
      if (await savePrefs({ remind: v("rTime") })) {
        syncReminder2();
        render2();
        phone.askNote();
      }
    }
    if (id === "fEdit") {
      const c = S.edit, n = { q: v("eQ"), a: v("eA"), note: v("eN"), topic: v("eT") };
      if (!n.q || !n.a) return;
      let ok;
      if (c.id) ok = await partSet(c.part, (cs) => cs.map((x) => {
        if (x.id !== c.id) return x;
        const y = { ...x, ...n, scan: false, e: 1 };
        if (n.q !== x.q || n.a !== x.a) {
          delete y.o;
          delete y.so;
        }
        if (c.pic && !$("#ePic").checked) delete y.pic;
        return y;
      }));
      else {
        const d = S.scope.deck, k = d + "-own", p = copy(S.parts[k] || { deck: d, i: 1e6, cards: [] });
        p.cards.push({ id: "own_" + uid(), page: 0, ...n });
        ok = await act(() => store.set("parts", k, p));
      }
      if (ok) A.back();
    }
  });
  window.goBack = () => {
    if (L.on || !S.ready || S.view === "home") return false;
    if (G.busy) return true;
    if (S.view === "study") A.leave();
    else if (S.view === "test") A.tleave();
    else if (S.view === "run") A.runleave();
    else if (S.view === "runset") A.runback();
    else if (["edit", "details", "del"].includes(S.view)) A.back();
    else if (S.view === "set" || S.view === "setup") show2("library");
    else show2("home");
    return true;
  };
  dress2();
  open();
}
