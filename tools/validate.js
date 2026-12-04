/* 十重门 · 剧情校验
   引用完整 / 每世界事件池与分层抽取可行性 / 必死:生路 ≈ 1:1 / 每个必死选项有线索说明 / 每事件至少一条生路
   / 蒙特卡洛：随机多局只选生路必通关 / 全部事件可被抽到 / 文本无残留占位符
   用法：node tools/validate.js [每世界模拟局数=3000] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]).filter(s => !s.endsWith('js/ui.js'));
const ctx = { console, Math, JSON, Date };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const G = ctx.GAME, E = ctx.Eng;
const N = +process.argv[2] || 3000;

const errors = [], warns = [];
const err = m => { if (errors.length < 200) errors.push(m); };
const BADTXT = /\{\w*\}|undefined|NaN|\[object|function\s*\(|null(?![一-龥])/;
function chk(arr, where) {
  for (const t of arr) {
    if (typeof t !== 'string') { err(`${where}: 文本不是字符串 (${typeof t})`); continue; }
    if (!t.trim()) err(`${where}: 空文本`);
    const m = t.match(BADTXT); if (m) err(`${where}: 可疑残留「${m[0]}」 in ${t.slice(0, 40)}`);
  }
}
const lines = (x, v, run) => E.lines(x, v, run);

if (!G.finale || !G.finale.length) err('缺少终局文字 GAME.finale');
if (G.worlds.length !== 10) err(`世界数量应为 10，实际 ${G.worlds.length}`);

/* 一个“伪进度”，给依赖玩家历史的世界（第十重门）用 */
function fakeProf(R) {
  const wd = []; for (let i = 0; i < 10; i++) wd.push(R.int(4));
  return { wd, deaths: wd.reduce((a, b) => a + b, 0), cleared: wd.map((_, i) => i < 9), wc: wd.map(() => 1) };
}

let totalEv = 0, totalBad = 0, totalGood = 0;
const table = [];
G.worlds.forEach((w, wi) => {
  const tag = `【${w.no}·${w.name}】`;
  const ids = new Set();
  ['id', 'name', 'genre', 'accent', 'glyph', 'blurb', 'intro', 'draw', 'events'].forEach(k => { if (w[k] == null) err(`${tag} 缺字段 ${k}`); });
  if (w.no !== wi + 1) err(`${tag} 编号不连续`);
  const drawSum = w.draw.reduce((a, b) => a + b, 0);
  if (drawSum !== G.STEPS) err(`${tag} draw 之和 ${drawSum} ≠ ${G.STEPS}`);
  const perL = w.draw.map(() => 0);
  const givesAt = {};
  w.events.forEach(e => {
    if (ids.has(e.id)) err(`${tag} 事件 id 重复 ${e.id}`); ids.add(e.id);
    if (!(e.L >= 0 && e.L < w.draw.length)) err(`${tag} ${e.id} 层号非法`); else perL[e.L]++;
    if (!e.title || !e.text || !e.ch) err(`${tag} ${e.id} 缺 title/text/ch`);
    if (e.ch.length < 2 || e.ch.length % 2) err(`${tag} ${e.id} 选项数 ${e.ch.length} 不是偶数`);
    e.ch.forEach((c, i) => {
      if (c.t == null || c.r == null) err(`${tag} ${e.id}#${i} 缺 t/r`);
      if (c.bad && !c.why) err(`${tag} ${e.id}#${i} 必死选项缺 why`);
      if (typeof c.bad === 'function' && !c.why) err(`${tag} ${e.id}#${i} 可变选项缺 why`);
    });
    (e.gives || []).forEach(g => { (givesAt[g.k] = givesAt[g.k] || []).push(e.L); });
  });
  w.events.forEach(e => (e.needs || []).forEach(k => {
    if ((w.always || []).includes(k)) return;
    const at = givesAt[k];
    if (!at) err(`${tag} ${e.id} 依赖的线索 ${k} 没有任何事件给出`);
    else if (Math.min(...at) > e.L) err(`${tag} ${e.id} 依赖的线索 ${k} 只在更后的层给出`);
  }));
  w.draw.forEach((d, L) => { if (perL[L] < d) err(`${tag} 第 ${L} 层只有 ${perL[L]} 个事件，不够抽 ${d} 个`); });

  /* 静态比例（逐事件、按大量变体取平均） */
  const evSeen = {}, choiceSeenBad = {}, choiceSeenGood = {};
  let simBad = 0, simGood = 0, clears = 0, fails = 0;
  for (let n = 0; n < N; n++) {
    const R = G.rng(n * 2654435761 + wi * 97);
    const prof = fakeProf(R);
    let run;
    try { run = E.newRun(wi, (n * 7 + wi * 131071) >>> 0, prof); } catch (ex) { err(`${tag} newRun 失败：${ex.message}`); break; }
    if (run.seq.length !== G.STEPS) err(`${tag} 抽出 ${run.seq.length} 个事件`);
    if (new Set(run.seq).size !== run.seq.length) err(`${tag} 抽题重复`);
    if (n < 400) {
      chk(lines(w.intro, run.v, run), `${tag} 简报`);
      const notes = E.notes(run);
      notes.fixed.forEach(x => { chk([x.h], `${tag} 资料标题`); chk(x.li || [], `${tag} 资料「${x.h}」`); });
    }
    /* 依赖顺序 */
    const got = {}; (w.always || []).forEach(k => got[k] = 1);
    run.seq.forEach(id => { const e = E.evById(w, id); (e.needs || []).forEach(k => { if (!got[k]) err(`${tag} ${id} 在线索 ${k} 之前出现`); }); (e.gives || []).forEach(g => got[g.k] = 1); });
    /* 开场事件（first）须排在本层最前 */
    run.seq.forEach((id, i) => { const e = E.evById(w, id); if (e.first && i > 0) { const p = E.evById(w, run.seq[i - 1]); if (p.L === e.L && !p.first) err(`${tag} 开场事件 ${id} 没有排在本层最前`); } });
    /* 只选生路走完 */
    let guard = 0;
    while (!run.clear && !run.dead && guard++ < 30) {
      const ev = E.cur(run), vw = E.view(run);
      evSeen[ev.id] = (evSeen[ev.id] || 0) + 1;
      if (n < 600) {
        chk([vw.title, vw.place || '—'].concat(vw.text), `${tag} ${ev.id}`);
        vw.choices.forEach(c => chk([c.t], `${tag} ${ev.id} 选项`));
        if (new Set(vw.choices.map(c => c.t)).size !== vw.choices.length) err(`${tag} ${ev.id} 有重复的选项文字`);
      }
      const bads = [], goods = [];
      ev.ch.forEach((c, i) => (E.isBad(run, ev, c) ? bads : goods).push(i));
      if (!goods.length) err(`${tag} ${ev.id} 在某变体下没有生路`);
      if (bads.length !== goods.length) err(`${tag} ${ev.id} 在某变体下 必死${bads.length}:生路${goods.length} 不是 1:1`);
      simBad += bads.length; simGood += goods.length;
      if (n < 600) {
        bads.forEach(i => {
          const c = ev.ch[i];
          choiceSeenBad[ev.id + '#' + i] = 1;
          const why = lines(c.why, run.v, run), r = lines(c.r, run.v, run);
          chk(why, `${tag} ${ev.id}#${i} why`); chk(r, `${tag} ${ev.id}#${i} r`);
          if (why.join('').length < 20) err(`${tag} ${ev.id}#${i} 线索说明过短`);
        });
        goods.forEach(i => { choiceSeenGood[ev.id + '#' + i] = 1; chk(lines(ev.ch[i].r, run.v, run), `${tag} ${ev.id}#${i} r`); });
      }
      /* 偶尔试一下必死选项：必须判死，且复盘信息齐全 */
      if (n % 50 === 0 && guard === 1 + (n / 50 % G.STEPS) && bads.length) {
        const probe = JSON.parse(JSON.stringify(run));
        E.choose(probe, bads[0]);
        if (!probe.dead || !probe.dead.why.length) err(`${tag} ${ev.id} 必死选项未判死或缺复盘`);
      }
      const pick = goods[Math.floor(Math.random() * goods.length)];
      E.choose(run, pick);
      if (n < 50) { const s = JSON.stringify(run); if (s.length > 200000) warns.push(`${tag} 存档体积偏大 ${s.length}`); JSON.parse(s); }
    }
    if (run.clear) clears++; else fails++;
  }
  if (fails) err(`${tag} 只选生路却有 ${fails} 局未通关`);
  w.events.forEach(e => { if (!evSeen[e.id]) err(`${tag} 事件 ${e.id} 从未被抽到`); });
  w.events.forEach(e => e.ch.forEach((c, i) => {
    if (!choiceSeenBad[e.id + '#' + i] && !choiceSeenGood[e.id + '#' + i]) warns.push(`${tag} ${e.id}#${i} 未被检查到`);
  }));
  /* 静态池子统计（变体可变的选项按模拟中的实际比例计） */
  const opts = w.events.reduce((a, e) => a + e.ch.length, 0);
  const ratio = simBad / Math.max(1, simGood);
  totalEv += w.events.length; totalBad += simBad; totalGood += simGood;
  const dep = w.events.filter(e => e.needs && e.needs.length).length;
  table.push({ 世界: w.no + '·' + w.name, 事件池: w.events.length, 分层: w.events.reduce((a, e) => (a[e.L]++, a), w.draw.map(() => 0)).join('/') + ' 抽 ' + w.draw.join('/'), 选项: opts, 跨事件依赖: dep, '必死:生路': ratio.toFixed(2), 通关: clears + '/' + N });
});

console.table(table);
console.log(`合计：${totalEv} 个事件；模拟中出现的 必死:生路 = ${(totalBad / totalGood).toFixed(3)}`);
if (warns.length) { console.log('\n警告：'); [...new Set(warns)].slice(0, 30).forEach(x => console.log('  - ' + x)); }
if (errors.length) { console.log('\n错误：'); [...new Set(errors)].slice(0, 80).forEach(x => console.log('  ✗ ' + x)); process.exit(1); }
console.log('\n✓ 全部校验通过');
