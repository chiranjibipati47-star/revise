const STATE = { new: 0, learning: 1, review: 2, relearning: 3 };
const DAY = 864e5, SHIFT = 4 * 36e5;
const dayNum = (ms) => {
  const d = new Date(ms - SHIFT);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
};
const dayStart = (n) => {
  const d = new Date(n * DAY);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 4).getTime();
};
const today = () => dayNum(Date.now());
const OLD = [0, 1, 3, 7, 16, 35, 60];
function prog(p) {
  var _a;
  if (!p) return null;
  if (p.v === 2) return p;
  if (!p.n) return null;
  const iv = OLD[p.b] || 0, at = dayStart((_a = p.t) != null ? _a : p.d - iv);
  return { v: 2, due: dayStart(p.d), s: Math.max(0.5, iv), df: Math.min(9, 5 + (p.l || 0) * 0.7), r: p.n, l: p.l || 0, st: p.b ? STATE.review : STATE.relearning, k: 0, sd: iv, at, f: p.f };
}
let engine, engineKey = "";
function answers(p, { keep = 90, exam = null } = {}, now = Date.now()) {
  var _a;
  if (engineKey !== String(keep)) {
    engine = FSRS.fsrs({ request_retention: keep / 100, enable_fuzz: true, maximum_interval: 3650, learning_steps: ["1m", "10m"], relearning_steps: ["10m"] });
    engineKey = String(keep);
  }
  const at = new Date(now), c = p ? { due: new Date(p.due), stability: p.s, difficulty: p.df, elapsed_days: 0, scheduled_days: p.sd, reps: p.r, lapses: p.l, learning_steps: p.k, state: p.st, last_review: new Date(Math.min(p.at, now)) } : FSRS.createEmptyCard(at);
  const all = engine.repeat(c, at), out = {}, t = dayNum(now);
  for (const g of [1, 2, 3, 4]) {
    const x = all[g].card;
    let due = x.due.getTime();
    if (x.state === STATE.review) {
      const d = dayNum(due);
      due = dayStart(exam && exam - 1 > t && d >= exam ? exam - 1 : Math.max(d, t + 1));
    }
    out[g] = { v: 2, due, s: x.stability, df: x.difficulty, r: x.reps, l: x.lapses, st: x.state, k: x.learning_steps, sd: x.scheduled_days, at: now, f: (_a = p == null ? void 0 : p.f) != null ? _a : t };
  }
  return out;
}
const isLearning = (p) => p.st === STATE.learning || p.st === STATE.relearning;
const isDue = (p) => dayNum(p.due) <= today();
const isStrong = (p) => p.st === STATE.review && p.s >= 21;
function gapText(p, now = Date.now()) {
  const ms = p.due - now;
  if (p.st !== STATE.review) return ms < 36e5 ? Math.max(1, Math.round(ms / 6e4)) + " min" : Math.round(ms / 36e5) + " h";
  const d = dayNum(p.due) - dayNum(now);
  return d < 31 ? d + (d === 1 ? " day" : " days") : d < 365 ? (d / 30.4).toFixed(1).replace(".0", "") + " mo" : (d / 365).toFixed(1).replace(".0", "") + " yr";
}
if (typeof module !== "undefined") module.exports = { prog, answers, gapText, dayNum, dayStart, isDue, isStrong };
