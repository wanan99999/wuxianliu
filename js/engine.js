/* 十重门 · 纯逻辑引擎（不碰 DOM，浏览器与校验脚本共用）
   一局（run）= 进入某个世界：生成随机变体 v，按层抽取 10 个事件串成序列，逐个作答。 */
'use strict';
(function (root) {
  var G = root.GAME;
  var E = {};

  function val(x, v, run) { return typeof x === 'function' ? x(v, run) : x; }
  E.val = val;
  function lines(x, v, run) {
    var t = val(x, v, run);
    if (t == null) return [];
    if (!Array.isArray(t)) t = [t];
    return t.filter(function (s) { return s !== '' && s != null && s !== false; });
  }
  E.lines = lines;

  E.world = function (wi) { return G.worlds[wi]; };
  E.evById = function (w, id) {
    if (!w._map) { w._map = {}; w.events.forEach(function (e) { w._map[e.id] = e; }); }
    return w._map[id];
  };

  /* 按层抽取事件：每层抽 draw[L] 个；needs 须已被前面抽到的事件 gives；when 为变体过滤 */
  E.draw = function (w, v, R) {
    var seq = [], got = {};
    (w.always || []).forEach(function (k) { got[k] = 1; });
    for (var L = 0; L < w.draw.length; L++) {
      var start = seq.length;
      for (var n = 0; n < w.draw[L]; n++) {
        var ok = w.events.filter(function (e) {
          if (e.L !== L || seq.indexOf(e.id) >= 0) return false;
          if (e.when && !e.when(v)) return false;
          return (e.needs || []).every(function (k) { return got[k]; });
        });
        if (!ok.length) return null;
        /* 有依赖的事件稍微加权，跨事件线索更常出现 */
        var bag = [];
        ok.forEach(function (e) { bag.push(e); if (e.needs && e.needs.length) bag.push(e, e); });
        var e = R.pick(bag);
        seq.push(e.id);
        (e.gives || []).forEach(function (g) { got[g.k] = 1; });
      }
      /* 标了 first 的开场事件（如“醒来”）抽中时排在本层最前 */
      var layer = seq.slice(start);
      var firsts = layer.filter(function (id) { return E.evById(w, id).first; });
      if (firsts.length) seq.splice.apply(seq, [start, layer.length].concat(firsts, layer.filter(function (id) { return firsts.indexOf(id) < 0; })));
    }
    return seq;
  };

  E.newRun = function (wi, seed, prof) {
    var w = G.worlds[wi];
    if (seed == null) seed = Math.floor(Math.random() * 4294967296);
    for (var tries = 0; tries < 50; tries++) {
      var R = G.rng(seed + tries * 7919);
      var v = w.setup ? w.setup(R, prof || {}) : {};
      var seq = E.draw(w, v, R);
      if (seq) {
        var run = { w: wi, seed: seed + tries * 7919, v: v, seq: seq, i: 0, got: {}, clues: [], log: [], perm: null, dead: null, clear: false };
        (w.always || []).forEach(function (k) { run.got[k] = 1; });
        E.enter(run);
        return run;
      }
    }
    throw new Error('世界 ' + w.name + ' 无法抽出 ' + G.STEPS + ' 个事件');
  };

  E.cur = function (run) { return E.evById(G.worlds[run.w], run.seq[run.i]); };

  /* 进入当前事件：收集线索、确定选项显示顺序 */
  E.enter = function (run) {
    var ev = E.cur(run);
    (ev.gives || []).forEach(function (g) {
      if (run.got[g.k] === 2) return;
      run.got[g.k] = 2;
      run.clues.push({ k: g.k, h: val(g.h, run.v, run), t: lines(g.t, run.v, run), from: run.i + 1 });
    });
    var R = G.rng(run.seed + 101 * (run.i + 1));
    var idx = ev.ch.map(function (c, i) { return i; });
    run.perm = ev.fixed ? idx : R.shuffle(idx);
  };

  E.view = function (run) {
    var w = G.worlds[run.w], ev = E.cur(run), v = run.v;
    return {
      world: w, ev: ev, step: run.i + 1, total: run.seq.length,
      title: val(ev.title, v, run), place: val(ev.place, v, run) || '',
      text: lines(ev.text, v, run),
      choices: run.perm.map(function (i) { return { i: i, t: val(ev.ch[i].t, v, run) }; })
    };
  };

  E.isBad = function (run, ev, c) { return !!val(c.bad, run.v, run); };

  E.choose = function (run, i) {
    if (run.dead || run.clear) throw new Error('本局已结束');
    var ev = E.cur(run), c = ev.ch[i], v = run.v;
    if (!c) throw new Error('无此选项');
    var bad = E.isBad(run, ev, c);
    var entry = {
      step: run.i + 1, title: val(ev.title, v, run), text: lines(ev.text, v, run),
      t: val(c.t, v, run), r: lines(c.r, v, run), bad: bad
    };
    run.log.push(entry);
    if (bad) {
      run.dead = { step: run.i + 1, title: entry.title, t: entry.t, r: entry.r, why: lines(c.why, v, run) };
      return { dead: true, r: entry.r };
    }
    run.i++;
    if (run.i >= run.seq.length) { run.clear = true; return { clear: true, r: entry.r }; }
    E.enter(run);
    return { r: entry.r };
  };

  /* 线索簿：世界常驻资料 + 本局已获线索 */
  E.notes = function (run) {
    var w = G.worlds[run.w];
    return { fixed: (w.notes ? val(w.notes, run.v, run) : []) || [], clues: run.clues };
  };

  root.Eng = E;
})(typeof window !== 'undefined' ? window : globalThis);
