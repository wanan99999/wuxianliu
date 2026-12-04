/* 十重门 · 界面层 */
'use strict';
(function () {
  var G = window.GAME, E = window.Eng;
  var $ = function (q) { return document.querySelector(q); };
  var KEY = { auto: 'scm_auto', slot: function (i) { return 'scm_slot' + i; }, set: 'scm_set' };
  var SPEEDS = [{ n: '瞬显', ms: 0 }, { n: '慢', ms: 48 }, { n: '中', ms: 24 }, { n: '快', ms: 10 }];
  var NW = G.worlds.length;

  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var settings = Object.assign({ speed: 2 }, load(KEY.set) || {});

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function cn(n) { return G.CN[n] || String(n); }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    window.scrollTo(0, 0);
  }
  function setAccent(w) { document.documentElement.style.setProperty('--acc', w ? w.accent : '#d2453b'); }
  function fmtTime(ms) {
    var m = Math.round(ms / 60000);
    return m < 60 ? m + ' 分钟' : Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分';
  }

  /* ───────── 存档 ───────── */
  var P = null;   // 进度
  function blank() {
    var z = []; for (var i = 0; i < NW; i++) z.push(0);
    return { v: 1, cleared: z.map(function () { return false; }), deaths: 0, wd: z.slice(), wc: z.slice(), run: null, t0: Date.now(), play: 0, tEnd: 0, ended: false };
  }
  function fix(p) {
    if (!p || p.v !== 1 || !Array.isArray(p.cleared)) return null;
    while (p.cleared.length < NW) { p.cleared.push(false); p.wd.push(0); p.wc.push(0); }
    if (p.run && (!G.worlds[p.run.w] || !E.evById(G.worlds[p.run.w], p.run.seq[p.run.i] || p.run.seq[0]))) p.run = null;
    return p;
  }
  var tick = Date.now();
  function autosave() {
    var now = Date.now(); P.play += Math.min(now - tick, 10 * 60000); tick = now;
    store(KEY.auto, P);
  }
  function clearedN() { return P.cleared.filter(Boolean).length; }
  function unlocked(wi) { return wi === 0 || P.cleared[wi - 1] || P.cleared[wi]; }

  /* ───────── 打字机 ───────── */
  var typer = null;
  function stopTyping() { if (typer) { typer.finish(); typer = null; } }
  function typeInto(box, paras, done) {
    box.innerHTML = '';
    var ms = SPEEDS[settings.speed].ms;
    var ps = paras.map(function (t) { var p = el('p'); box.appendChild(p); return { p: p, t: t }; });
    if (!ms) { ps.forEach(function (x) { x.p.textContent = x.t; }); done && done(); return; }
    var pi = 0, ci = 0, h = null, fin = false;
    function finish() {
      if (fin) return; fin = true; clearTimeout(h);
      ps.forEach(function (x) { x.p.textContent = x.t; x.p.classList.remove('typing'); });
      typer = null; done && done();
    }
    function step() {
      if (pi >= ps.length) return finish();
      var x = ps[pi];
      x.p.classList.add('typing');
      ci++;
      x.p.textContent = x.t.slice(0, ci);
      if (ci >= x.t.length) { x.p.classList.remove('typing'); pi++; ci = 0; h = setTimeout(step, ms * 8); }
      else h = setTimeout(step, ms);
    }
    typer = { finish: finish };
    step();
  }

  /* ───────── 标题 ───────── */
  function toTitle() {
    stopTyping(); setAccent(null);
    var has = !!load(KEY.auto);
    $('#btn-start').textContent = has ? '继续 · 主神空间' : '进入主神空间';
    $('#btn-reset').hidden = !has;
    show('scr-title');
  }

  /* ───────── 主神空间 ───────── */
  function toHub() {
    stopTyping(); setAccent(null);
    if (!P) P = fix(load(KEY.auto)) || blank();
    autosave();
    var n = clearedN();
    $('#hub-sub').textContent = n === 0 ? '十扇门依次排开。推开第一扇，活下来，下一扇才会亮起。'
      : n < NW ? '已有 ' + n + ' 扇门在你身后关上。继续。' : '十扇门都已关上。你活下来了。';
    $('#hub-stats').innerHTML = '<span><b>' + n + '</b>/' + NW + '<small>通关</small></span><span><b>' + P.deaths + '</b><small>死亡</small></span>';
    var grid = $('#door-grid'); grid.innerHTML = '';
    G.worlds.forEach(function (w, i) {
      var st = P.cleared[i] ? 'done' : unlocked(i) ? 'open' : 'lock';
      var d = el('button', 'door ' + st);
      d.type = 'button';
      d.style.setProperty('--acc', w.accent);
      var inRun = P.run && P.run.w === i && !P.run.dead && !P.run.clear;
      var tag = st === 'done' ? '已通关' + (P.wd[i] ? ' · 死亡 ' + P.wd[i] : '') : st === 'open' ? (inRun ? '进行中 · 第 ' + (P.run.i + 1) + '/10 步' : '可进入' + (P.wd[i] ? ' · 死亡 ' + P.wd[i] : '')) : '未解锁';
      d.innerHTML = '<span class="d-no">第' + cn(w.no) + '重门</span><span class="d-glyph">' + (st === 'lock' ? '?' : w.glyph) + '</span>' +
        '<span class="d-name">' + (st === 'lock' ? '？？？' : w.name) + '</span><span class="d-genre">' + (st === 'lock' ? '' : w.genre) + '</span>' +
        '<span class="d-blurb">' + (st === 'lock' ? '通关上一扇门后开启' : esc(w.blurb)) + '</span><span class="d-tag">' + tag + '</span>';
      if (st === 'lock') d.disabled = true;
      d.addEventListener('click', function () { openWorld(i); });
      grid.appendChild(d);
    });
    if (n === NW) {
      var b = el('button', 'btn primary wide end-btn', '回看终局');
      b.addEventListener('click', toEnding);
      grid.appendChild(b);
    }
    show('scr-hub');
  }

  function openWorld(wi) {
    if (P.run && P.run.w === wi && !P.run.dead && !P.run.clear) { resumeRun(); return; }
    if (P.run && !P.run.dead && !P.run.clear) {
      var cw = G.worlds[P.run.w];
      confirmBox('放弃当前副本？', '你在【' + cw.name + '】的进度（第 ' + (P.run.i + 1) + ' 步）会作废，下次进入将重新抽题。', function () { P.run = null; showIntro(wi); });
      return;
    }
    showIntro(wi);
  }

  /* ───────── 简报 ───────── */
  var introW = -1, introRun = null;
  function showIntro(wi) {
    stopTyping();
    introW = wi;
    var w = G.worlds[wi];
    setAccent(w);
    introRun = E.newRun(wi, null, P);     // 先抽好本局（简报里的守则/资料随本局变体而定）
    $('#intro-no').textContent = '第' + cn(w.no) + '重门';
    $('#intro-name').textContent = w.name;
    $('#intro-genre').textContent = w.genre + (P.cleared[wi] ? ' · 已通关（重玩不影响进度）' : '');
    var notes = E.notes(introRun).fixed;
    $('#intro-notes').innerHTML = notesHtml(notes);
    $('#intro-notes').hidden = true;
    $('#btn-enter').hidden = true;
    $('.intro-hint').hidden = !SPEEDS[settings.speed].ms;
    show('scr-intro');
    typeInto($('#intro-text'), E.lines(w.intro, introRun.v, introRun), function () { $('#intro-notes').hidden = false; $('#btn-enter').hidden = false; $('.intro-hint').hidden = true; });
  }
  function notesHtml(notes) {
    return notes.map(function (n) {
      return '<section class="note"><h4>' + esc(n.h) + '</h4>' + (n.li || []).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>';
    }).join('');
  }
  function enterWorld() {
    stopTyping();
    P.run = introRun; introRun = null;
    autosave();
    renderEvent();
    show('scr-game');
  }

  /* ───────── 事件 ───────── */
  var busy = false;
  function renderHud(vw) {
    var w = vw.world;
    $('#h-glyph').textContent = w.glyph;
    $('#h-name').textContent = w.name;
    $('#h-genre').textContent = '第' + cn(w.no) + '重门 · ' + w.genre;
    $('#h-step').innerHTML = '<b>' + vw.step + '</b>/' + vw.total;
    var pips = $('#pips'); pips.innerHTML = '';
    for (var i = 1; i <= vw.total; i++) pips.appendChild(el('i', i < vw.step ? 'on' : i === vw.step ? 'cur' : ''));
  }
  function resumeRun() {
    var r = P.run;
    setAccent(G.worlds[r.w]);
    if (r.dead) return showDeath();
    if (r.clear) return showClear();
    renderEvent();
    show('scr-game');
  }
  function renderEvent() {
    stopTyping();
    var r = P.run, vw = E.view(r);
    setAccent(vw.world);
    renderHud(vw);
    var card = $('#card');
    card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip');
    $('#place').textContent = vw.place;
    $('#ev-title').textContent = vw.title;
    $('#result').hidden = true;
    var box = $('#choices'); box.innerHTML = ''; box.hidden = true;
    $('#tap-hint').hidden = !SPEEDS[settings.speed].ms;
    busy = false;
    if (r.res) {   // 读档时停在结果页
      $('#text').innerHTML = vw.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
      showResult(r.res.t, r.res.r);
      return;
    }
    typeInto($('#text'), vw.text, function () {
      $('#tap-hint').hidden = true;
      vw.choices.forEach(function (c, k) {
        var b = el('button', 'choice', '<span class="k">' + 'ABCDEF'[k] + '</span><span class="t">' + esc(c.t) + '</span>');
        b.type = 'button';
        b.style.animationDelay = (k * 60) + 'ms';
        b.addEventListener('click', function () { pick(c.i, c.t); });
        box.appendChild(b);
      });
      box.hidden = false;
    });
  }
  function pick(i, label) {
    if (busy) return; busy = true;
    var r = P.run;
    var out = E.choose(r, i);
    if (out.dead) {
      P.deaths++; P.wd[r.w]++;
      autosave();
      var card = $('#card'); card.classList.add('dying');
      setTimeout(function () { card.classList.remove('dying'); showDeath(); }, 650);
      return;
    }
    r.res = { t: label, r: out.r };
    if (out.clear) {
      if (!P.cleared[r.w]) P.cleared[r.w] = true;
      P.wc[r.w]++;
      if (clearedN() === NW && !P.ended) { P.ended = true; P.tEnd = Date.now(); }
    }
    autosave();
    showResult(label, out.r);
  }
  function showResult(label, rr) {
    $('#choices').hidden = true;
    $('#tap-hint').hidden = true;
    $('#r-pick').textContent = '你选择：' + label;
    $('#btn-next').textContent = P.run.clear ? '离开副本' : '继续';
    $('#result').hidden = false;
    typeInto($('#r-text'), rr, function () {});
    setTimeout(function () { $('#result').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30);
  }
  function next() {
    stopTyping();
    var r = P.run;
    if (!r) return toHub();
    r.res = null;
    autosave();
    if (r.clear) return showClear();
    renderEvent();
    window.scrollTo(0, 0);
  }

  /* ───────── 死亡复盘 ───────── */
  function logHtml(log, upto) {
    return '<ol class="trail">' + log.map(function (x) {
      return '<li class="' + (x.bad ? 'bad' : '') + '"><span class="s">' + x.step + '</span><div><b>' + esc(x.title) + '</b><p>' + esc(x.t) + '</p></div></li>';
    }).join('') + '</ol>';
  }
  function showDeath() {
    stopTyping();
    var r = P.run, w = G.worlds[r.w], d = r.dead;
    setAccent(w);
    var notes = E.notes(r);
    $('#death-wrap').innerHTML =
      '<div class="over-head death"><div class="over-k">死 亡</div><h2>' + esc(w.name) + ' · 第 ' + d.step + ' / 10 步</h2><p class="over-sub">【' + esc(d.title) + '】</p></div>' +
      '<section class="block"><h4>你的选择</h4><p class="pick-bad">' + esc(d.t) + '</p>' + d.r.map(function (x) { return '<p class="dim">' + esc(x) + '</p>'; }).join('') + '</section>' +
      '<section class="block why"><h4>死因复盘 · 线索在哪</h4>' + d.why.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>' +
      '<details class="block"><summary>本局经过（' + r.log.length + ' 次抉择）</summary>' + logHtml(r.log) + '</details>' +
      (notes.fixed.length || notes.clues.length ? '<details class="block"><summary>本局线索簿</summary>' + notesHtml(notes.fixed) + cluesHtml(notes.clues) + '</details>' : '') +
      '<div class="over-act"><button class="btn primary wide" id="d-retry">重入本副本（重新抽题）</button><button class="btn wide" id="d-hub">返回主神空间</button></div>' +
      '<p class="over-foot">累计死亡 ' + P.deaths + ' 次 · 本副本死亡 ' + P.wd[r.w] + ' 次</p>';
    $('#d-retry').addEventListener('click', function () { var wi = r.w; P.run = null; showIntro(wi); });
    $('#d-hub').addEventListener('click', function () { P.run = null; autosave(); toHub(); });
    show('scr-death');
  }
  function cluesHtml(clues) {
    if (!clues.length) return '';
    return '<section class="note"><h4>本局获得的线索</h4>' + clues.map(function (c) {
      return '<div class="clue"><b>' + esc(c.h) + '</b><small>第 ' + c.from + ' 步获得</small>' + c.t.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div>';
    }).join('') + '</section>';
  }

  /* ───────── 通关 ───────── */
  function showClear() {
    stopTyping();
    var r = P.run, w = G.worlds[r.w], n = clearedN();
    setAccent(w);
    var nextW = r.w + 1 < NW ? r.w + 1 : -1;
    $('#clear-wrap').innerHTML =
      '<div class="over-head clear"><div class="over-k">生 还</div><h2>' + esc(w.name) + ' · 通关</h2><p class="over-sub">' + esc(w.outro || '门在你身后关上了。') + '</p></div>' +
      '<section class="block"><h4>本局十次抉择</h4>' + logHtml(r.log) + '</section>' +
      '<p class="over-foot">已通关 ' + n + ' / ' + NW + ' · 本副本累计死亡 ' + P.wd[r.w] + ' 次</p>' +
      '<div class="over-act">' +
      (n === NW && P.ended && !P.seenEnd ? '<button class="btn primary wide" id="c-end">走出最后一扇门</button>' :
        nextW >= 0 && !P.cleared[nextW] ? '<button class="btn primary wide" id="c-next">推开第' + cn(nextW + 1) + '重门</button>' : '') +
      '<button class="btn wide" id="c-hub">返回主神空间</button></div>';
    var b1 = $('#c-next'), b2 = $('#c-end');
    if (b1) b1.addEventListener('click', function () { P.run = null; autosave(); showIntro(nextW); });
    if (b2) b2.addEventListener('click', function () { P.run = null; autosave(); toEnding(); });
    $('#c-hub').addEventListener('click', function () { P.run = null; autosave(); toHub(); });
    show('scr-clear');
  }

  /* ───────── 终局 ───────── */
  function toEnding() {
    stopTyping(); setAccent(null);
    P.seenEnd = true; autosave();
    var rows = G.worlds.map(function (w, i) { return '<tr><td>第' + cn(w.no) + '重门</td><td>' + esc(w.name) + '</td><td>' + P.wd[i] + '</td></tr>'; }).join('');
    $('#end-wrap').innerHTML =
      '<div class="over-head final"><div class="over-k">终 局</div><h2>存 活 通 关</h2></div>' +
      '<section class="block final-text">' + G.finale.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>' +
      '<section class="block"><h4>你的旅程</h4><table class="tbl"><thead><tr><th>门</th><th>副本</th><th>死亡</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="dim">累计死亡 ' + P.deaths + ' 次 · 游玩约 ' + fmtTime(P.play) + '</p></section>' +
      '<div class="over-act"><button class="btn primary wide" id="e-hub">返回主神空间</button></div>' +
      '<p class="over-foot">每个副本仍可重玩，每次题目与答案都会重新抽取。</p>';
    $('#e-hub').addEventListener('click', toHub);
    show('scr-end');
  }

  /* ───────── 弹窗 ───────── */
  function modal(title, html) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    $('#modal').hidden = false;
    document.body.classList.add('modal-open');
    $('#modal-body').scrollTop = 0;
  }
  function closeModal() { $('#modal').hidden = true; document.body.classList.remove('modal-open'); }
  function confirmBox(title, msg, yes) {
    modal(title, '<p>' + esc(msg) + '</p><div class="m-act"><button class="btn primary" id="m-yes">确定</button><button class="btn" id="m-no">取消</button></div>');
    $('#m-yes').addEventListener('click', function () { closeModal(); yes(); });
    $('#m-no').addEventListener('click', closeModal);
  }

  function openNotes() {
    var r = P.run; if (!r) return;
    var n = E.notes(r), w = G.worlds[r.w];
    var past = r.log.map(function (x) {
      return '<div class="clue past"><b>' + x.step + '. ' + esc(x.title) + '</b>' + x.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
        '<p class="mine">→ ' + esc(x.t) + '</p>' + x.r.map(function (t) { return '<p class="dim">' + esc(t) + '</p>'; }).join('') + '</div>';
    }).join('');
    modal('线索簿 · ' + w.name,
      '<section class="note"><h4>副本简报</h4>' + E.lines(w.intro, r.v, r).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>' +
      notesHtml(n.fixed) + cluesHtml(n.clues) +
      (past ? '<section class="note"><h4>本局已经历（可回看前文细节）</h4>' + past + '</section>' : ''));
  }

  function slotInfo(i) {
    var s = load(KEY.slot(i));
    if (!s || !s.P) return { empty: true, txt: '空' };
    var p = s.P, where = p.run && !p.run.dead && !p.run.clear ? '【' + G.worlds[p.run.w].name + '】第 ' + (p.run.i + 1) + ' 步' : '主神空间';
    return { empty: false, txt: '通关 ' + p.cleared.filter(Boolean).length + '/' + NW + ' · ' + where + ' · 死亡 ' + p.deaths + '<br><small>' + new Date(s.at).toLocaleString('zh-CN', { hour12: false }) + '</small>' };
  }
  function openSaveLoad(mode) {
    var canSave = mode === 'save';
    var html = '<p class="dim">进度每一步都会自动保存在本浏览器里。手动存档可以多留几个备份。</p><div class="slots">';
    for (var i = 1; i <= 3; i++) {
      var s = slotInfo(i);
      html += '<div class="slot"><div class="slot-t"><b>存档 ' + i + '</b><span>' + s.txt + '</span></div>' +
        (canSave ? '<button class="btn small" data-slot-save="' + i + '">存入</button>' : '<button class="btn small" data-slot-load="' + i + '"' + (s.empty ? ' disabled' : '') + '>读取</button>') + '</div>';
    }
    html += '</div>';
    if (canSave && P.run && P.run.res) html += '<p class="dim">提示：当前停在结果页，读档后会回到这一页。</p>';
    modal(canSave ? '存档' : '读档', html);
    document.querySelectorAll('[data-slot-save]').forEach(function (b) {
      b.addEventListener('click', function () {
        autosave();
        if (store(KEY.slot(b.dataset.slotSave), { P: P, at: Date.now() })) { toast('已存入存档 ' + b.dataset.slotSave); openSaveLoad('save'); }
        else toast('存档失败：浏览器存储不可用');
      });
    });
    document.querySelectorAll('[data-slot-load]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = load(KEY.slot(b.dataset.slotLoad));
        var p = s && fix(JSON.parse(JSON.stringify(s.P)));
        if (!p) { toast('存档已损坏'); return; }
        P = p; tick = Date.now(); store(KEY.auto, P);
        closeModal(); toast('已读取存档 ' + b.dataset.slotLoad);
        if (P.run && !P.run.dead && !P.run.clear) resumeRun();
        else { P.run = null; toHub(); }
      });
    });
  }

  function openSettings() {
    var html = '<h4 class="m-h">文字速度</h4><div class="seg">' + SPEEDS.map(function (s, i) {
      return '<button class="' + (i === settings.speed ? 'on' : '') + '" data-speed="' + i + '">' + s.n + '</button>';
    }).join('') + '</div>';
    modal('设置', html);
    document.querySelectorAll('[data-speed]').forEach(function (b) {
      b.addEventListener('click', function () { settings.speed = +b.dataset.speed; store(KEY.set, settings); openSettings(); });
    });
  }

  function openHelp() {
    modal('玩法说明',
      '<p>你被拉进了一个由十个副本组成的无限世界。每个副本里有 <b>10 次抉择</b>，选对才能走到下一步；任何一次选错，当场死亡。</p>' +
      '<p><b>每一个必死选项都能被推理出来。</b>线索可能在副本简报的规则里，也可能藏在 NPC 的一句话、环境里的一个细节，或者前面某一步捡到的纸条上。每个事件里，必死选项与生路大约各占一半。</p>' +
      '<p><b>每局不重复：</b>每个副本有约二十个事件的题池，每次进入按“开局—中段—收尾”分层随机抽取 10 个；规则的真假、密码、身份等也会随机变化，同一个事件，这一局的正解未必是上一局的。</p>' +
      '<p><b>线索簿</b>（游戏中左下）随时可看：副本规则、已获得的线索，以及本局已经历的每一段原文。</p>' +
      '<p><b>死亡后</b>会显示“死因复盘”：你选了什么、哪条线索早已告诉过你。然后可以重入本副本——题目会重新抽取。</p>' +
      '<p><b>进度</b>每一步自动保存；另有三个手动存档位。通关一扇门，下一扇才会开启。十扇门全部通关，便是唯一的结局。</p>');
  }

  /* ───────── 事件绑定 ───────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var a = t.dataset.act;
    switch (a) {
      case 'start': P = fix(load(KEY.auto)) || blank(); tick = Date.now(); if (P.run && !P.run.dead && !P.run.clear) resumeRun(); else { if (P.run) P.run = null; toHub(); } break;
      case 'reset': confirmBox('清空进度？', '自动进度将被清除（手动存档保留），从第一重门重新开始。', function () { drop(KEY.auto); P = blank(); tick = Date.now(); toHub(); }); break;
      case 'title': if (P) autosave(); toTitle(); break;
      case 'hub': if (P && P.run && (P.run.dead || P.run.clear)) P.run = null; toHub(); break;
      case 'enter': enterWorld(); break;
      case 'next': next(); break;
      case 'notes': openNotes(); break;
      case 'save': if (!P) P = blank(); openSaveLoad('save'); break;
      case 'load': if (!P) { P = fix(load(KEY.auto)) || blank(); tick = Date.now(); } openSaveLoad('load'); break;
      case 'settings': openSettings(); break;
      case 'help': openHelp(); break;
      case 'close': closeModal(); break;
    }
  });
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
    if (!$('#scr-game').classList.contains('active') || !$('#modal').hidden) return;
    if ((e.key === ' ' || e.key === 'Enter') && typer) { e.preventDefault(); stopTyping(); return; }
    var k = 'abcdef'.indexOf(e.key.toLowerCase());
    if (k >= 0 && !$('#choices').hidden) { var bs = document.querySelectorAll('#choices .choice'); if (bs[k]) bs[k].click(); }
    if (e.key === 'Enter' && !$('#result').hidden) next();
  });
  ['#text', '#r-text', '#intro-text'].forEach(function (q) { $(q).addEventListener('click', stopTyping); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && P) autosave(); });

  toTitle();
})();
