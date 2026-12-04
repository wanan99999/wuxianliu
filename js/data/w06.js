/* 第六重门 · 深渊七号站（深海 · 数字推理）
   机制：《安全手册》里的减压时间、氧气用量、警报灯颜色都要现场计算/对照；舱门密码藏在站长日志里（跨事件线索）。
   每局随机：各舱深度、每瓶氧气可用时长、通道耗时、站长生日（密码）、每次警报的颜色。 */
'use strict';
(function () {
  function RU(v, k) {
    var r = {
      dec: '一、减压：从深处往浅处移动，每上升 10 米，必须在减压舱里停留至少 2 分钟。往深处走不需要减压。',
      o2: '二、每瓶便携氧气可用 ' + v.N + ' 分钟。进入进水区之前，带足够的氧气，宁多勿少。',
      alarm: '三、警报灯：黄灯＝渗水，关上身后的水密门，往高处撤；红灯＝失压，立刻戴上氧气面罩；蓝灯＝外面有东西在靠近，熄灭所有灯光，保持绝对安静，直到蓝灯熄灭。',
      win: '四、观察窗外出现任何东西，拉下防护板。不要敲玻璃，也不要用灯照它。',
      press: '五、开任何舱门前，先看门两侧的压力表。读数不一致时，先按压力平衡阀，等读数一致再开。',
      code: '六、主控舱和逃生舱的舱门密码由站长设定（四位数），输错一次，舱门永久锁死。'
    };
    return '《安全手册》' + r[k];
  }
  function depthLine(v) { return '实验舱 -' + v.lab + ' 米；主控舱 -' + v.ctl + ' 米；生活舱 -' + v.liv + ' 米；逃生舱 -' + v.esc + ' 米。'; }
  function need(from, to) { return (from - to) / 10 * 2; }
  function pad(n) { return ('0' + n).slice(-2); }
  function code(v) { return pad(v.mm) + pad(v.dd); }
  function rcode(v) { return pad(v.dd) + pad(v.mm); }
  function logText(v) { return '站长日志，第 41 天：“今天是我 ' + v.age + ' 岁生日，' + v.mm + ' 月 ' + v.dd + ' 日。我把主控舱和逃生舱的密码都改成了今天的日期，月在前，日在后，这样我总不会忘。”'; }
  function deadText() { return '站长日志，最后一页：“它学会了我的声音。如果我死了，它会用我的声音说话。”——日志的主人三天前就死了，尸体还在储藏室里。'; }
  /* 减压选项：两个不足、两个足够 */
  function decCh(from, to, place) {
    return [
      { t: function (v) { return '在减压舱停 ' + (need(v[from], v[to]) - 4) + ' 分钟'; }, bad: true, r: '你走出减压舱时，关节里像塞满了碎玻璃。你倒在地上，血从鼻子里涌出来。',
        why: function (v) { return RU(v, 'dec') + '从 -' + v[from] + ' 米到 -' + v[to] + ' 米上升了 ' + (v[from] - v[to]) + ' 米，至少要停 ' + need(v[from], v[to]) + ' 分钟。'; } },
      { t: function (v) { return '在减压舱停 ' + (need(v[from], v[to]) - 2) + ' 分钟'; }, bad: true, r: '差一点点。可深海从不讲“差一点”。你的血液里冒出了细小的气泡。',
        why: function (v) { return RU(v, 'dec') + '从 -' + v[from] + ' 米到 -' + v[to] + ' 米上升了 ' + (v[from] - v[to]) + ' 米，至少要停 ' + need(v[from], v[to]) + ' 分钟。'; } },
      { t: function (v) { return '在减压舱停 ' + need(v[from], v[to]) + ' 分钟'; }, r: '计时器归零，绿灯亮起。你活动了一下手脚，一切正常。' },
      { t: function (v) { return '在减压舱停 ' + (need(v[from], v[to]) + 4) + ' 分钟'; }, r: '你多等了一会儿。宁多勿少。走出减压舱时，你觉得浑身轻松。' }
    ];
  }
  function o2Ch(tKey, round) {
    function m(v) { var t = v[tKey] * (round ? 2 : 1); return Math.ceil(t / v.N); }
    function tt(v) { return v[tKey] * (round ? 2 : 1); }
    return [
      { t: function (v) { return '带 ' + (m(v) - 1) + ' 瓶氧气'; }, bad: true, r: '最后一段路，面罩里的空气越来越稀薄。你张大嘴，吸进来的是海水。',
        why: function (v) { return RU(v, 'o2') + '这一趟' + (round ? '往返' : '') + '共需 ' + tt(v) + ' 分钟，至少要 ' + m(v) + ' 瓶。'; } },
      { t: function (v) { return '带 ' + m(v) + ' 瓶氧气'; }, r: '你在最后一瓶见底之前，爬出了进水区。' },
      { t: function (v) { return '带 ' + (m(v) + 1) + ' 瓶氧气'; }, r: '多带的那瓶很沉，但出水时它还剩一半。宁多勿少。' },
      { t: '不带氧气，憋一口气冲过去', bad: true, r: '你憋着气冲进了黑暗的水里。通道比你想象的长得多。',
        why: function (v) { return RU(v, 'o2') + '这一趟' + (round ? '往返' : '') + '共需 ' + tt(v) + ' 分钟，没人能憋那么久。'; } }
    ];
  }
  /* 两色警报：pair 里两种颜色，各两个对应动作 */
  var ACT = {
    黄: [['关上身后的水密门，往上层撤', '水被挡在了门后。你爬上一层，脚下的积水退了。'], ['拉下水密门的手柄，顺着梯子往高处爬', '水密门“轰”地落下。你在上层喘着气，听着门后的水声。']],
    红: [['立刻戴上氧气面罩', '面罩扣上的一瞬间，舱里的空气被猛地抽走。你靠着面罩，熬到了警报解除。'], ['抓起最近的面罩扣在脸上，抱住扶手', '耳膜一阵剧痛，空气呼啸着往外泄。面罩里的氧气，让你活了下来。']],
    蓝: [['关掉所有灯光，屏住呼吸，一动不动', '黑暗里，有什么巨大的东西擦着舱壁缓缓游过。蓝灯熄灭了。'], ['熄灭头灯，捂住嘴蹲在角落里', '舱壁外传来缓慢的刮擦声，一圈，又一圈。最后，它游走了。']]
  };
  var BAD = {
    黄: '这是黄灯——渗水。正确的做法是关上身后的水密门、往高处撤。',
    红: '这是红灯——失压。正确的做法是立刻戴上氧气面罩。',
    蓝: '这是蓝灯——外面有东西。正确的做法是熄灭所有灯光、保持安静。'
  };
  var DIE = {
    黄: '你没有关上水密门。冰冷的海水灌进来，没过脚踝、胸口、头顶。',
    红: '你没有戴面罩。肺里的空气被一口抽空，你像一条被扔上岸的鱼。',
    蓝: '光和声音从舱壁透出去。外面那个东西停了下来，转过身，张开了嘴。'
  };
  function alarmCh(key, pair) {
    var out = [];
    pair.forEach(function (c) {
      ACT[c].forEach(function (a) {
        out.push({ t: a[0], bad: function (v) { return v[key] !== c; },
          r: function (v) { return v[key] === c ? a[1] : DIE[v[key]]; },
          why: function (v) { return RU(v, 'alarm') + BAD[v[key]]; } });
      });
    });
    return out;
  }

  GAME.world({
    id: 'abyss', no: 6, name: '深渊七号站', genre: '深海 · 数字推理', accent: '#2fb6c9', glyph: '渊',
    blurb: '海面下两百米。算错一个数字，就再也上不去了。',
    outro: '逃生舱冲出海面的一刻，舷窗外是刺眼的阳光。你哭了，又笑了。',
    draw: [2, 6, 1, 1],
    setup: function (R) {
      var lab = 220 + 10 * R.int(5), ctl = lab - 40 - 10 * R.int(3), liv = ctl - 30 - 10 * R.int(3), esc = liv - 30 - 10 * R.int(2);
      var N = R.pick([10, 15, 20]);
      var A = function (pair) { return R.pick(pair); };
      return {
        lab: lab, ctl: ctl, liv: liv, esc: esc, N: N,
        t1: N * (1 + R.int(2)) + 1 + R.int(N - 2), t2: Math.floor(N / 2) + 1 + R.int(Math.ceil(N / 2) - 1),
        mm: 1 + R.int(12), dd: 13 + R.int(16), age: 38 + R.int(20),
        a1: A(['黄', '红']), a2: A(['黄', '蓝']), a3: A(['红', '蓝']), a4: A(['黄', '红']),
        pl: R.pick([2.4, 3.1, 1.8]), pr: R.pick([1.2, 0.9, 1.5])
      };
    },
    intro: function (v) {
      return [
        '你在一阵刺耳的警报声中醒来。头顶的舷窗外是漆黑的海水，偶尔有发光的鱼群掠过。',
        '“副本【深渊七号站】。从海底站的最深处出发，抵达逃生舱，返回海面。”',
        '墙上贴着站内示意图和《安全手册》。示意图上标着：' + depthLine(v),
        '你所在的位置：实验舱。'
      ];
    },
    notes: function (v) {
      return [
        { h: '站内示意图', li: [depthLine(v), '路线：实验舱 → 主控舱 → 生活舱 → 逃生舱。'] },
        { h: '《安全手册》', li: ['dec', 'o2', 'alarm', 'win', 'press', 'code'].map(function (k) { return RU(v, k).replace('《安全手册》', ''); }) }
      ];
    },
    events: [
      /* ── 开局（实验舱） ── */
      { id: 'wake', L: 0, first: true, title: '警报', place: function (v) { return '实验舱 · -' + v.lab + ' 米'; },
        text: function (v) { return ['警报声撕扯着耳膜。实验舱顶上的警报灯亮了——' + v.a1 + '色的光，一圈一圈地转。']; },
        ch: alarmCh('a1', ['黄', '红']) },
      { id: 'log', L: 0, title: '站长日志', place: function (v) { return '实验舱 · -' + v.lab + ' 米'; },
        gives: [{ k: 'code', h: '站长日志（密码）', t: function (v) { return [logText(v)]; } }, { k: 'dead', h: '站长日志（最后一页）', t: function () { return [deadText()]; } }],
        text: function (v) {
          return ['控制台上摊着一本防水日志。你翻了翻：', logText(v), deadText(), '你正看着，舱顶的警报灯无声地变成了蓝色。舱壁外，传来什么东西缓缓游近的水声。'];
        },
        ch: [
          { t: '关掉台灯和头灯，屏住呼吸，一动不动', r: '黑暗里，舱壁“咚”地被撞了一下。很久之后，蓝灯熄灭了。你重新打开台灯，把日志里的日期记在了手背上。' },
          { t: '合上日志，熄灯，捂着嘴蹲到控制台下面', r: '水声绕着实验舱转了三圈，渐渐远了。' },
          { t: '打开手电，抓紧时间把日志看完', bad: true, r: '手电的光从舷窗透了出去。外面那东西停下了，一只比舷窗还大的眼睛贴了上来。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要熄灭所有灯光。'; } },
          { t: '小声把日期念出来，免得忘了', bad: true, r: '你只念了四个字。舱壁外的水声，停了。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要保持绝对安静。'; } }
        ] },
      { id: 'window', L: 0, title: '观察窗', place: function (v) { return '实验舱 · -' + v.lab + ' 米'; },
        text: ['实验舱的观察窗外，一张苍白的人脸慢慢浮了上来，贴在玻璃上。它穿着站里的潜水服，用手指轻轻敲着玻璃。', '它的嘴在动，好像在说：“放我进去。”'],
        ch: [
          { t: '拉下观察窗的防护板', r: '防护板“哐”地落下。敲击声持续了一会儿，停了。' },
          { t: '不看它，伸手拉下防护板，退到舱室另一头', r: '金属板挡住了那张脸。你退到墙角，再也没有掀开它。' },
          { t: '用手电照它，看清楚是不是站里的人', bad: true, r: '光照在它脸上。它的脸像蜡一样融化，下面是一排排细密的牙齿。',
            why: function (v) { return RU(v, 'win'); } },
          { t: '也敲敲玻璃，示意它去气闸那边', bad: true, r: '你敲了两下。它也敲了两下。第三下，玻璃上出现了一道裂纹。',
            why: function (v) { return RU(v, 'win'); } }
        ] },
      { id: 'flood', L: 0, title: '进水的通道', place: '实验舱外通道',
        text: function (v) {
          return ['通往主控舱的通道已经进水了，只能潜水过去。', '墙上的标牌写着：潜游通过本段约需 ' + v.t1 + ' 分钟。', '储物柜里有一排便携氧气瓶。'];
        },
        ch: o2Ch('t1', false) },

      /* ── 中段 ── */
      { id: 'dec1', L: 1, title: '减压舱 · 一', place: '实验舱 → 主控舱',
        text: function (v) { return ['你要从实验舱上到主控舱。中间隔着一间减压舱，计时器的旋钮可以自己设。', '示意图：' + depthLine(v)]; },
        ch: decCh('lab', 'ctl') },
      { id: 'dec2', L: 1, title: '减压舱 · 二', place: '主控舱 → 生活舱',
        text: function (v) { return ['主控舱和生活舱之间也有一间减压舱。舱壁上的油漆写着：“别偷懒。”', '示意图：' + depthLine(v)]; },
        ch: decCh('ctl', 'liv') },
      { id: 'door1', L: 1, title: '主控舱门', place: '主控舱门外', needs: ['code'],
        text: ['主控舱的舱门紧闭，门边是一块四位数密码键盘，屏幕上闪着：“输错一次，永久锁定。”', '舱门左侧还有一条狭窄的检修通道，也能爬进主控舱，只是要多绕十分钟。'],
        ch: [
          { t: function (v) { return '输入 ' + code(v); }, r: '“嘀——”舱门滑开了。' },
          { t: '不碰键盘，从检修通道爬进去', r: '检修通道又窄又黑，你爬得满身油污，但还是进了主控舱。' },
          { t: function (v) { return '输入 ' + rcode(v); }, bad: true, r: '屏幕变红：“锁定。”与此同时，你身后的通道开始进水，而前面的门再也不会开了。',
            why: function (v) { return RU(v, 'code') + logText(v) + '月在前、日在后，应是 ' + code(v) + '。'; } },
          { t: function (v) { return '输入 ' + pad(v.mm) + ('0' + v.age).slice(-2); }, bad: true, r: '屏幕变红：“锁定。”警报声里，你听见舱壁外有东西被惊动了。',
            why: function (v) { return RU(v, 'code') + logText(v) + '密码是日期，不是年龄，应是 ' + code(v) + '。'; } }
        ] },
      { id: 'radio', L: 1, title: '对讲机', place: '主控舱', needs: ['dead'],
        text: ['主控舱的对讲机“沙沙”响了两声，传出一个疲惫的男声：', '“我是站长。听着，你得马上去压载舱，把三号阀门打开，不然整个站都会沉下去。快！”'],
        ch: [
          { t: '关掉对讲机', r: '声音戛然而止。过了很久，对讲机自己又亮了一下，传出一声长长的、不像人的叹息。' },
          { t: '不理它，继续往生活舱走', r: '那声音在你身后一遍遍重复着同一句话，越来越不像站长了。' },
          { t: '照做，去压载舱开阀门', bad: true, r: '阀门打开了。外面的海水，和外面的那个东西，一起涌了进来。',
            why: function () { return deadText() + '会用站长的声音说话的，只有“它”。'; } },
          { t: '回话问它：“站长，你在哪个舱？我去找你。”', bad: true, r: '“我就在你身后呀。”',
            why: function () { return deadText() + '站长早就死了，这个声音只会把你引向它。'; } }
        ] },
      { id: 'alarm2', L: 1, title: '又一次警报', place: '主控舱',
        text: function (v) { return ['你正检查主控台，警报灯又亮了——' + v.a2 + '色。']; },
        ch: alarmCh('a2', ['黄', '蓝']) },
      { id: 'alarm3', L: 1, title: '走廊警报', place: '中层走廊',
        text: function (v) { return ['你走在中层走廊里，头顶的警报灯突然亮起，是' + v.a3 + '色。']; },
        ch: alarmCh('a3', ['红', '蓝']) },
      { id: 'storage', L: 1, title: '储藏室', place: '中层储藏室',
        text: function (v) {
          return ['你需要去储藏室取一套潜水服。储藏室在进水区另一头，单程潜游约 ' + v.t2 + ' 分钟，取完还得游回来。', '柜子里只剩几瓶便携氧气。'];
        },
        ch: o2Ch('t2', true) },
      { id: 'press', L: 1, title: '压力表', place: '气闸门前',
        text: function (v) { return ['你要穿过一道气闸门。门左侧的压力表读数：' + v.pl + ' 兆帕；门右侧：' + v.pr + ' 兆帕。', '门边有一个红色的平衡阀按钮。'];
        },
        ch: [
          { t: '先按平衡阀，等两边读数一致再开门', r: '管道里嘶嘶作响，两块表的指针慢慢靠拢，停在同一个数上。门开了。' },
          { t: '不走这道门，绕另一条路', r: '你多走了二十分钟，没有碰那道门。' },
          { t: '直接拉开气闸门', bad: true, r: '门开了一条缝，压差把门板猛地拍开，也把你拍在了舱壁上。',
            why: function (v) { return RU(v, 'press') + '两侧读数 ' + v.pl + ' 和 ' + v.pr + '，不一致。'; } },
          { t: '用撬棍把门撬开一条缝，慢慢放压', bad: true, r: '撬棍刚卡进去，门缝里就喷出一股高压水柱，像刀一样。',
            why: function (v) { return RU(v, 'press') + '读数不一致时只能用平衡阀，不能开门。'; } }
        ] },
      { id: 'mate', L: 1, title: '幸存者', place: '中层走廊',
        text: function (v) {
          return ['你遇到了一个浑身湿透的研究员，他抓住你的胳膊：“我刚从主控舱跑出来！我们直接从这里坐货梯上生活舱，别管什么减压了，那东西就在后面！”', '示意图：' + depthLine(v)];
        },
        ch: [
          { t: '拉住他：“必须减压，不然上去也是死。”然后去减压舱', r: '他挣扎了一下，最终跟着你进了减压舱。计时器开始倒数。' },
          { t: '让他走，自己去减压舱，按手册把时间算够', r: '你一个人进了减压舱。很久之后，你在货梯口发现了他——蜷成一团，再也没动过。' },
          { t: '跟他坐货梯直接上去', bad: true, r: '货梯门打开的时候，你们俩都没能站着走出来。',
            why: function (v) { return RU(v, 'dec') + '从 -' + v.ctl + ' 米上到 -' + v.liv + ' 米，必须先减压 ' + need(v.ctl, v.liv) + ' 分钟。'; } },
          { t: '先上去，到了生活舱再补减压', bad: true, r: '“补”不了。气泡已经在你的血管里了。',
            why: function (v) { return RU(v, 'dec') + '减压必须在上升之前完成，上去了再补没有用。'; } }
        ] },
      { id: 'sample', L: 1, title: '标本罐', place: '实验舱',
        text: ['实验舱的标本罐里泡着一团灰白色的东西。你经过时，它在罐子里转过身，贴着玻璃看你。', '舱顶的警报灯无声地亮了，蓝色。'],
        ch: [
          { t: '关掉头灯，捂住嘴，一动不动', r: '黑暗里，你听见罐子里的东西也在屏着呼吸。外面有什么游走了。蓝灯熄灭了。' },
          { t: '熄掉所有灯，蹲在罐子后面等蓝灯熄灭', r: '很久很久以后，蓝灯灭了。你打开头灯，标本罐里的东西已经转过去了。' },
          { t: '用头灯照着标本罐，看清它是什么', bad: true, r: '光透过罐子、透过舷窗照了出去。外面那东西看见了。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要熄灭所有灯光。'; } },
          { t: '敲敲罐子，看它有没有反应', bad: true, r: '“叮。”罐子里的东西没有反应。舱壁外的东西有。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要保持绝对安静。'; } }
        ] },

      /* ── 生活舱 ── */
      { id: 'alarm4', L: 2, title: '生活舱', place: function (v) { return '生活舱 · -' + v.liv + ' 米'; },
        text: function (v) { return ['你终于到了生活舱。还没来得及喘口气，墙上的警报灯又亮了：' + v.a4 + '色。']; },
        ch: alarmCh('a4', ['黄', '红']) },
      { id: 'window2', L: 2, title: '舷窗外的手', place: function (v) { return '生活舱 · -' + v.liv + ' 米'; },
        text: ['生活舱的舷窗外，一只戴着潜水手套的手在拍打玻璃。手套上写着你的名字。', '舷窗边就是防护板的拉杆，旁边还挂着一支强光手电。'],
        ch: [
          { t: '拉下防护板', r: '拍打声停了。你靠着防护板坐了很久，心跳才慢下来。' },
          { t: '别过脸，摸到拉杆，拉下防护板', r: '金属板合上了。那只手的影子在板子外面停了一会儿，消失了。' },
          { t: '用强光手电照过去', bad: true, r: '光照亮了那只手——和手后面那个比整座站还大的东西。',
            why: function (v) { return RU(v, 'win'); } },
          { t: '隔着玻璃拍回去，看是不是同伴', bad: true, r: '玻璃那头的手停住了，然后慢慢握成了拳。',
            why: function (v) { return RU(v, 'win'); } }
        ] },

      /* ── 逃生舱 ── */
      { id: 'escape', L: 3, title: '逃生舱', place: '生活舱 → 逃生舱', needs: ['code'],
        text: function (v) {
          return ['逃生舱在生活舱上方。中间是最后一间减压舱，出口门上又是一块四位数密码键盘。', '示意图：' + depthLine(v)];
        },
        ch: [
          { t: function (v) { return '减压 ' + need(v.liv, v.esc) + ' 分钟，再输入 ' + code(v); }, r: '计时器归零，舱门滑开。你钻进逃生舱，拉下了发射手柄。' },
          { t: function (v) { return '减压 ' + (need(v.liv, v.esc) + 2) + ' 分钟，再输入 ' + code(v); }, r: '你多等了两分钟。舱门开了，逃生舱的座椅还带着余温。' },
          { t: function (v) { return '减压 ' + (need(v.liv, v.esc) - 2) + ' 分钟，再输入 ' + code(v); }, bad: true, r: '你输对了密码，也坐进了逃生舱。可浮上海面的那一刻，你的血沸腾了。',
            why: function (v) { return RU(v, 'dec') + '从 -' + v.liv + ' 米到 -' + v.esc + ' 米，至少要停 ' + need(v.liv, v.esc) + ' 分钟。'; } },
          { t: function (v) { return '减压 ' + need(v.liv, v.esc) + ' 分钟，再输入 ' + rcode(v); }, bad: true, r: '屏幕变红：“锁定。”你被困在了最后一道门前。',
            why: function (v) { return RU(v, 'code') + logText(v) + '月在前、日在后，应是 ' + code(v) + '。'; } }
        ] },
      { id: 'escape2', L: 3, title: '发射', place: '逃生舱',
        text: ['你钻进逃生舱，关上舱门。发射前的自检开始了。', '就在这时，舱外的警报灯变成了蓝色。逃生舱的发射程序会发出巨大的轰鸣声。仪表盘上显示：“可手动延迟发射。”'],
        ch: [
          { t: '按下延迟键，关掉舱内所有灯，等蓝灯熄灭再发射', r: '你在黑暗中屏息等待。一个巨大的阴影从舷窗外缓缓滑过。蓝灯熄灭了。你按下了发射键。' },
          { t: '延迟发射，捂住嘴一动不动，直到蓝灯灭了', r: '外面的东西围着逃生舱转了一圈，嗅了嗅，游走了。轰鸣声中，你冲向了海面。' },
          { t: '马上发射，它追不上', bad: true, r: '轰鸣声响起的一瞬间，黑暗里张开了一张比逃生舱还大的嘴。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要保持绝对安静，发射的轰鸣声正是它要找的。'; } },
          { t: '打开舱外探照灯，看清它在哪儿再发射', bad: true, r: '探照灯亮起，正照在一只巨大的眼睛上。',
            why: function (v) { return RU(v, 'alarm') + '蓝灯亮时要熄灭所有灯光。'; } }
        ] }
    ]
  });
})();
