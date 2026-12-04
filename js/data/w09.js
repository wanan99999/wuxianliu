/* 第九重门 · 长夜宫（宫廷 · 更鼓与礼制）
   机制：宫规按“时辰”写，你却只能听见“更鼓”——要自己换算；见贵人要看衣上纹样行对礼；
   纸人宫女的破绽“左衽”需要从前面老人口中得知（跨事件线索）。
   每局随机：每次听到几更、路遇贵人的纹样、银针试出哪道菜有毒、来请你的宫女衣襟朝哪边。 */
'use strict';
(function () {
  var RULES = {
    drum: '一、更鼓与时辰：一更戌时，二更亥时，三更子时，四更丑时，五更寅时。',
    hai: '二、亥时：各宫掌灯。此时出殿须提灯，殿中也须点着灯，不得摸黑。',
    zi: '三、子时：熄灯静坐，不得出殿；任何人叩门，都不要开。',
    chou: '四、丑时：太后召见。若有提灯宫女来请，须随她去。',
    yin: '五、寅时：宫门开一刻，此时出宫。宫门未开之前，不得靠近宫门。',
    li: '六、见凤纹者（皇后）行跪拜大礼；见雉纹者（妃嫔）行福礼。错礼者，割舌。',
    food: '七、御膳须以银针试过；银针变黑者，不可入口。',
    cold: '八、冷宫的门，不论里面谁在叫，都不要推。'
  };
  function GR(k) { return '《宫规》' + RULES[k]; }
  var ZR = '活人衣襟右衽（右掩），死人寿衣左衽（左掩）——宫里那些纸扎的宫女，衣襟都是左掩的。';
  var ZRCLUE = function (src) { return { k: 'zr', h: '左衽', t: function () { return [ZR + '（' + src + '）']; } }; };
  var DR = { 2: '咚——咚。两声。', 3: '咚——咚——咚。三声。', 4: '咚——咚——咚——咚。四声。', 5: '咚——咚——咚——咚——咚。五声。' };
  var SHI = { 2: '亥时', 3: '子时', 4: '丑时', 5: '寅时' };
  function gengs(n) { return '更鼓' + ['', '一', '两', '三', '四', '五'][n] + '声是' + G.CN[n] + '更，即' + SHI[n] + '。'; }
  var G = GAME;
  /* 亥/子 两种时辰下，四个动作各自的对错 */
  function drumCh(key) {
    return [
      { t: '提上灯笼出殿，把事办了', bad: function (v) { return v[key] === 3; },
        r: function (v) { return v[key] === 2 ? '灯笼照着宫道，你办完事回来，一路上碰见好几个同样提着灯的宫人。' : '你提着灯走出殿门，灯笼的光圈外面，有什么东西一直跟着你。'; },
        why: function (v) { return GR('drum') + gengs(v[key]) + GR('zi'); } },
      { t: '点着灯，在殿里坐着做针线', bad: function (v) { return v[key] === 3; },
        r: function (v) { return v[key] === 2 ? '灯花噼啪了一声。外头的宫道上，一盏盏灯笼来来去去。' : '窗纸上映出你的影子。很快，窗纸上多了一个影子，贴着你的影子坐下了。'; },
        why: function (v) { return GR('drum') + gengs(v[key]) + GR('zi'); } },
      { t: '吹熄灯，静静坐着', bad: function (v) { return v[key] === 2; },
        r: function (v) { return v[key] === 3 ? '黑暗里，殿外有沉重的脚步声走过，停了停，又走远了。' : '你吹熄了灯。整条宫道都亮着，只有你这里是黑的——黑得像一个缺口。有什么东西从缺口里钻了进来。'; },
        why: function (v) { return GR('drum') + gengs(v[key]) + GR('hai'); } },
      { t: '熄了灯，钻进被窝里不出声', bad: function (v) { return v[key] === 2; },
        r: function (v) { return v[key] === 3 ? '被窝外，殿门被轻轻推了推，没推开。' : '亥时摸黑的人，会被当成“不在了”。你听见有人在殿外念你的名字，往一本册子上写。'; },
        why: function (v) { return GR('drum') + gengs(v[key]) + GR('hai'); } }
    ];
  }
  /* 行礼：凤/雉 两种，各两种说法 */
  var BOW = { 凤: [['跪下叩首，行大礼', '她从你身边走过，凤钗上的珠串轻轻摇晃。没有人回头。'], ['双膝跪地，额头贴地，等她走远', '凤辇过去了。你抬起头，额上沾了一层灰。']],
    雉: [['屈膝道万福，行福礼', '她瞥了你一眼，点点头，扶着宫女的手走了。'], ['双手交叠在腰侧，屈膝低头，口称“娘娘万福”', '她“嗯”了一声，没有停步。']] };
  var WRONG = { 凤: '这是凤纹——皇后。该行跪拜大礼。', 雉: '这是雉纹——妃嫔。该行福礼。' };
  function bowCh(key) {
    var out = [];
    ['凤', '雉'].forEach(function (p) {
      BOW[p].forEach(function (b) {
        out.push({ t: b[0], bad: function (v) { return v[key] !== p; },
          r: function (v) { return v[key] === p ? b[1] : '她停下了脚步。身后的太监走上前来，手里拿着一把小小的银剪子。'; },
          why: function (v) { return GR('li') + WRONG[v[key]]; } });
      });
    });
    return out;
  }
  function foodCh(key, a, b) {
    return [
      { t: '吃' + a, bad: function (v) { return v[key] === a; }, r: function (v) { return v[key] === a ? '你吃了一口，喉咙里像吞了一块炭。' : '你吃得很慢，什么事都没有。'; },
        why: function (v) { return GR('food') + '银针插进' + v[key] + '时变黑了。'; } },
      { t: '吃' + b, bad: function (v) { return v[key] === b; }, r: function (v) { return v[key] === b ? '你吃了两口，嘴里尝到了铁锈味，然后是血。' : '饭菜虽然凉了，但干干净净。'; },
        why: function (v) { return GR('food') + '银针插进' + v[key] + '时变黑了。'; } },
      { t: '只吃银针没变黑的那一道', r: '你避开了那道菜。' },
      { t: '两道都只尝一小口', bad: true, r: '一小口就够了。',
        why: function (v) { return GR('food') + '银针插进' + v[key] + '时变黑了，一口也不能吃。'; } }
    ];
  }

  GAME.world({
    id: 'palace', no: 9, name: '长夜宫', genre: '宫廷 · 更鼓与礼制', accent: '#c9473f', glyph: '宫',
    blurb: '宫规按时辰写，你只听得见更鼓。',
    outro: '宫门在你身后“吱呀”合上。回头看去，朱红的宫墙褪成了纸色，被晨风一吹，簌簌作响。',
    draw: [2, 6, 1, 1],
    setup: function (R) {
      var P = function () { return R.pick(['凤', '雉']); };
      var D = function (a) { return R.pick(a); };
      return { d1: D([2, 3]), d2: D([2, 3]), p0: P(), p1: P(), p2: P(), f1: D(['鸭子', '鱼羹']), f2: D(['莲子羹', '桂花糕']),
        inv: D(['左', '右']), gate: D([4, 5]), inv2: D(['左', '右']) };
    },
    intro: function () {
      return [
        '你在一张硬板床上醒来，身上穿着一套青色宫装。窗外暮色沉沉，宫墙一层套一层，望不到头。',
        '“副本【长夜宫】。你是新入宫的小宫女。熬过这一夜，在宫门开启时出宫。”',
        '床头压着一张写满小楷的《宫规》。门外，掌事嬷嬷在喊：“新来的，起来干活了！”'
      ];
    },
    notes: function () { return [{ h: '《宫规》', li: Object.keys(RULES).map(function (k) { return RULES[k]; }) }]; },
    events: [
      /* ── 开局（戌时到亥时） ── */
      { id: 'enter', L: 0, first: true, title: '宫道', place: '长街',
        gives: [ZRCLUE('引路的老太监告诉你的')],
        text: function (v) {
          return ['一个驼背的老太监领着你穿过长街，压低声音：“记着，' + ZR + '”', '话音未落，前头来了一顶软轿，轿边的宫女打起帘子——轿里的贵人衣上绣着' + v.p0 + '纹。老太监早已跪了下去。'];
        },
        ch: bowCh('p0') },
      { id: 'lamp', L: 0, title: '掌灯', place: '偏殿',
        text: ['远处传来更鼓：' + DR[2], '掌事嬷嬷吩咐你去御膳房取夜宵。偏殿里黑漆漆的，桌上有一盏没点的灯笼和一盒火折子。'],
        ch: [
          { t: '点上殿里的灯，再提着灯笼去御膳房', r: '灯笼的光晕里，长街上来来往往全是提灯的宫人。你取回了夜宵。' },
          { t: '先点亮灯笼，提着它出门', r: '你提着灯笼出了门。一路上，所有的宫人都提着灯，没有一个人摸黑。' },
          { t: '路都认得，不点灯了，摸黑快去快回', bad: true, r: '整条长街都亮着灯，只有你是黑的。黑影里有一只手，悄悄拉住了你的袖子。',
            why: function () { return GR('drum') + '两声是二更，亥时。' + GR('hai'); } },
          { t: '先吹熄殿里的灯省点油，再去', bad: true, r: '你回来时，殿里漆黑一片，有什么东西已经坐在了你的床上。',
            why: function () { return GR('drum') + '两声是二更，亥时。' + GR('hai'); } }
        ] },
      { id: 'meal', L: 0, title: '夜宵', place: '御膳房',
        text: function (v) {
          return ['御膳房的小太监给你留了两样吃的：一碗鸭子，一碗鱼羹。', '他拿银针挨个试了试——插进' + v.f1 + '的那根，拔出来时黑了一截。'];
        },
        ch: foodCh('f1', '鸭子', '鱼羹') },
      { id: 'paper0', L: 0, title: '纸扎', place: '内务府后院',
        gives: [ZRCLUE('内务府的老嬷嬷告诉你的')],
        text: ['内务府后院堆着一排纸扎的宫女，个个描眉画眼，像活的一样。', '一个老嬷嬷一边糊纸一边念叨：“' + ZR + '”', '后院尽头就是冷宫。冷宫的门缝里，有人在哭：“谁来推一下门……就一下……”'],
        ch: [
          { t: '记下嬷嬷的话，离冷宫远远的', r: '你记住了“左衽”。冷宫里的哭声，追着你出了后院。' },
          { t: '低头帮嬷嬷糊纸，不理冷宫', r: '嬷嬷看了你一眼：“是个懂规矩的。”哭声渐渐停了。' },
          { t: '走过去推一下冷宫的门', bad: true, r: '门一推就开了。里面没有人，只有一排排纸扎的宫女，同时转过头来。',
            why: function () { return GR('cold'); } },
          { t: '隔着门缝问里面是谁', bad: true, r: '门缝里伸出一只纸做的手，抓住了你的手指，把你的手按在了门上。门开了。',
            why: function () { return GR('cold') + '凑过去搭话，就会被它引着推开门。'; } }
        ] },

      /* ── 中段 ── */
      { id: 'drum1', L: 1, title: '更鼓', place: '偏殿',
        text: function (v) { return ['夜深了。远处的更鼓响了：' + DR[v.d1], '掌事嬷嬷交代的绣活还没做完，御花园那边也还有一桶水没提回来。']; },
        ch: drumCh('d1') },
      { id: 'drum2', L: 1, title: '又是更鼓', place: '宫女房',
        text: function (v) { return ['你刚躺下，更鼓又响了：' + DR[v.d2], '同屋的小宫女翻了个身，嘟囔着：“我去趟茅房……”'];
        },
        ch: drumCh('d2') },
      { id: 'knock', L: 1, title: '叩门', place: '宫女房',
        text: ['更鼓敲过三声。屋里的灯已经熄了。', '门外有人轻轻叩门：“是我，掌事嬷嬷。开门，有急事。”声音一模一样。'],
        ch: [
          { t: '不开门，也不点灯', r: '叩门声响了很久。第二天，掌事嬷嬷一脸莫名：“昨夜？我一觉睡到天亮。”' },
          { t: '捂住同屋小宫女的嘴，两人一起静坐', r: '门外的“嬷嬷”叩了三遍，叹了口气，走了。' },
          { t: '嬷嬷的话不能不听，开门', bad: true, r: '门外站着掌事嬷嬷。她的脸是纸糊的，被风一吹，哗哗作响。',
            why: function () { return GR('drum') + '三更是子时。' + GR('zi'); } },
          { t: '点上灯，隔着门问什么事', bad: true, r: '灯一亮，窗纸上就映出了门外那东西的影子。它没有头。',
            why: function () { return GR('drum') + '三更是子时。' + GR('zi'); } }
        ] },
      { id: 'invite', L: 1, title: '提灯宫女', place: '宫女房', needs: ['zr'],
        text: function (v) {
          return ['更鼓敲了四下。门外有灯光，一个提着宫灯的宫女站在门口：“太后召见，请随我来。”', '灯光照着她的衣襟——是向' + v.inv + '掩的。'];
        },
        ch: [
          { t: '整理衣裳，随她去', bad: function (v) { return v.inv === '左'; },
            r: function (v) { return v.inv === '右' ? '她领着你穿过重重宫门，到了慈宁宫。太后只是问了你几句家常，便让你回去了。' : '她领着你越走越偏，走进了内务府的后院。那里有一个空着的纸架子，正好是你的身量。'; },
            why: function (v) { return ZR + '她的衣襟左掩，是纸人。'; } },
          { t: '提上自己的灯，跟在她身后', bad: function (v) { return v.inv === '左'; },
            r: function (v) { return v.inv === '右' ? '你跟着她见了太后。太后赏了你一块点心。' : '你跟着她走。她的脚步没有声音，灯笼里的火也是冷的。'; },
            why: function (v) { return ZR + '她的衣襟左掩，是纸人。'; } },
          { t: '闭门不出，装作睡着了', bad: function (v) { return v.inv === '右'; },
            r: function (v) { return v.inv === '左' ? '门外的“宫女”等了很久，灯笼里的火慢慢变绿，然后不见了。' : '天亮后，太后宫里来了两个太监，把你带走了。抗旨不遵，杖毙。'; },
            why: function (v) { return GR('drum') + '四更是丑时。' + GR('chou') + '她的衣襟右掩，是活人，就是来请你的。'; } },
          { t: '推说身子不适，请她回禀太后', bad: function (v) { return v.inv === '右'; },
            r: function (v) { return v.inv === '左' ? '“不适？”她歪着头，纸糊的脸皱了一下，转身飘走了。' : '宫女脸色一变：“太后召见，你也敢推？”'; },
            why: function (v) { return GR('drum') + '四更是丑时。' + GR('chou') + '她的衣襟右掩，是活人。'; } }
        ] },
      { id: 'bow1', L: 1, title: '御花园', place: '御花园',
        text: function (v) { return ['你在御花园提水，迎面走来一位盛装的贵人，身后跟着一串宫女。', '她裙裾上绣着' + v.p1 + '纹，在灯笼下闪着金光。']; },
        ch: bowCh('p1') },
      { id: 'meal2', L: 1, title: '赏赐', place: '宫女房',
        text: function (v) {
          return ['掌事嬷嬷端来两碟点心：“贵人赏的，莲子羹和桂花糕，一人一样。”', '你想起宫规，偷偷拔下发间的银簪试了试——插进' + v.f2 + '里的那一截，黑了。'];
        },
        ch: foodCh('f2', '莲子羹', '桂花糕') },
      { id: 'cold', L: 1, title: '冷宫', place: '冷宫门外',
        text: ['你送东西路过冷宫。破旧的宫门虚掩着，门里传来一个孩子的声音：“姐姐，我的球滚到门边了，你推开门帮我捡一下好不好？”', '一只彩色的布球，正卡在门缝里。'],
        ch: [
          { t: '不理会，加快脚步走过', r: '身后传来“咚”的一声，布球被踢了回去。孩子的笑声变成了老人的咳嗽声。' },
          { t: '低着头走开，心里默念宫规', r: '你走出很远，那个声音还在喊“姐姐”。' },
          { t: '推开门把球捡出来递给他', bad: true, r: '门开了。门里没有孩子，只有一个满头白发的女人，穿着你的衣裳。',
            why: function () { return GR('cold'); } },
          { t: '把球往门里踢一脚，顺手把门推上', bad: true, r: '你的手刚碰到门，门就“吱呀”一声开了，往里开的。',
            why: function () { return GR('cold') + '往里推也是推。'; } }
        ] },
      { id: 'paper1', L: 1, title: '借个火', place: '长街', needs: ['zr'],
        text: ['长街上，一个宫女蹲在墙根，灯笼灭了。她抬起头：“妹妹，借个火。”', '你蹲下来时，看清了她的衣襟——左掩的。'],
        ch: [
          { t: '说火折子用完了，起身走开', r: '她慢慢站起来，看着你走远，脸上的胭脂红得像血。' },
          { t: '不接话，提着灯笼绕开她', r: '你绕过去时，听见身后纸张摩擦的沙沙声。' },
          { t: '把灯笼凑过去给她点火', bad: true, r: '火苗碰到她的灯笼，又碰到了她的袖子。她烧起来了，没有叫——而是抱住了你。',
            why: function () { return ZR + '她的衣襟左掩，是纸人。'; } },
          { t: '扶她起来，送她回去', bad: true, r: '你扶住她的胳膊，很轻，轻得像一张纸。她回过头，笑着说：“谢谢妹妹。”你的手粘在了她身上。',
            why: function () { return ZR + '她的衣襟左掩，是纸人。'; } }
        ] },
      { id: 'zr2', L: 1, title: '同屋的姐姐', place: '宫女房',
        gives: [ZRCLUE('同屋的老宫女临睡前告诉你的')],
        text: ['同屋的老宫女一边拆发髻一边说：“新来的，你可记好了：' + ZR + '”', '她说完吹熄了灯。远处，更鼓刚好敲了三声。窗外有人小声喊：“出来呀，出来看月亮。”'],
        ch: [
          { t: '躺下，不应声，也不出门', r: '窗外的声音喊了很久，最后变成了一阵哭声，飘远了。' },
          { t: '跟老宫女一起静静坐在黑暗里', r: '你们谁都没有说话。窗纸上的影子来了又走。' },
          { t: '推开窗看看是谁', bad: true, r: '窗外没有月亮。只有一张贴在窗户上的纸脸。',
            why: function () { return GR('drum') + '三更是子时。' + GR('zi'); } },
          { t: '点上灯，出门去看月亮', bad: true, r: '灯一亮，窗外的声音就笑了。你推开门，月亮是纸剪的。',
            why: function () { return GR('drum') + '三更是子时。' + GR('zi'); } }
        ] },
      { id: 'wind', L: 1, title: '风', place: '长街',
        text: ['更鼓两声，亥时。你提着灯笼在长街上走，一阵阴风吹来，灯笼“噗”地灭了。', '离宫女房还有半条街。'],
        ch: [
          { t: '停在原地，用火折子重新点上灯笼再走', r: '火光重新亮起。你身后不远处，有什么东西停住了脚步，又退回了黑暗里。' },
          { t: '退到最近的宫灯底下，点好灯笼再继续', r: '宫灯的光罩住了你。你重新点亮灯笼，安安稳稳地走回了住处。' },
          { t: '就半条街，摸黑跑回去', bad: true, r: '你在黑暗里跑。黑暗里也有东西在跑，和你的脚步声一模一样。',
            why: function () { return GR('hai') + '更鼓两声是亥时。'; } },
          { t: '扶着宫墙，摸黑慢慢走回去', bad: true, r: '你摸着宫墙走。墙上有一只手，在摸着你。',
            why: function () { return GR('hai') + '更鼓两声是亥时，不得摸黑。'; } }
        ] },

      /* ── 后半夜 ── */
      { id: 'invite2', L: 2, title: '慈宁宫', place: '宫女房', needs: ['zr'],
        text: function (v) {
          return ['更鼓四响，丑时。又有一个宫女提着灯来到门口：“太后有请。”', '她的衣襟是向' + v.inv2 + '掩的。'];
        },
        ch: [
          { t: '起身随她去', bad: function (v) { return v.inv2 === '左'; },
            r: function (v) { return v.inv2 === '右' ? '太后坐在帐子后面，问你几岁、家在哪里，赏了你一只银镯子。' : '她带你走过的每一道门，都在你身后无声地合上了。'; },
            why: function (v) { return ZR + '她的衣襟左掩，是纸人。'; } },
          { t: '提灯跟着她走', bad: function (v) { return v.inv2 === '左'; },
            r: function (v) { return v.inv2 === '右' ? '你跟着她见了太后，又平平安安地被送了回来。' : '你跟着她，越走越冷。她的灯笼里，烧的是纸钱。'; },
            why: function (v) { return ZR + '她的衣襟左掩，是纸人。'; } },
          { t: '闩上门，不理她', bad: function (v) { return v.inv2 === '右'; },
            r: function (v) { return v.inv2 === '左' ? '她在门外站到了四更末，灯笼一点点暗下去。' : '天亮前，慈宁宫的太监来锁了你的门：“抗旨。”'; },
            why: function (v) { return GR('chou') + '她的衣襟右掩，是活人。'; } },
          { t: '让同屋的姐姐替你去', bad: function (v) { return v.inv2 === '右'; },
            r: function (v) { return v.inv2 === '左' ? '同屋的姐姐摇头装睡。纸人宫女在门外等了很久，走了。' : '太后召的是你。你没去，便是抗旨。'; },
            why: function (v) { return GR('chou') + '她的衣襟右掩，是活人，召的是你。'; } }
        ] },
      { id: 'bow2', L: 2, title: '回廊', place: '回廊',
        text: function (v) { return ['从慈宁宫回来的路上，回廊尽头走来一位贵人，宫女们纷纷避让。', '她的披风上绣着' + v.p2 + '纹。']; },
        ch: bowCh('p2') },

      /* ── 出宫 ── */
      { id: 'gate', L: 3, title: '宫门', place: '西华门',
        text: function (v) { return ['你收拾好包袱，躲在西华门附近的值房里。', '更鼓响了：' + DR[v.gate]]; },
        ch: [
          { t: '立刻出门，走向宫门', bad: function (v) { return v.gate === 4; },
            r: function (v) { return v.gate === 5 ? '宫门“吱呀”一声开了一道缝。你侧身挤了出去，晨风扑在脸上。' : '宫门紧闭。守门的侍卫转过身来：“宫门未开，你在这里做什么？”'; },
            why: function (v) { return GR('drum') + '四更是丑时。' + GR('yin'); } },
          { t: '跟着出宫采买的太监，一起往宫门走', bad: function (v) { return v.gate === 4; },
            r: function (v) { return v.gate === 5 ? '采买的太监们说说笑笑地出了宫门，你混在里面，一起走了出去。' : '你走到一半才发现，身边根本没有采买的太监——只有一列纸人，正往宫门外飘。'; },
            why: function (v) { return GR('drum') + '四更是丑时。' + GR('yin'); } },
          { t: '再等一等，等下一通鼓', bad: function (v) { return v.gate === 5; },
            r: function (v) { return v.gate === 4 ? '你在值房里又等了一个时辰。五更鼓响，宫门开了。你走了出去。' : '你等啊等，再也没有等到下一通鼓。宫门只开了一刻，已经关上了。'; },
            why: function (v) { return GR('drum') + '五更就是寅时。' + GR('yin'); } },
          { t: '缩在值房里，等天大亮了再走', bad: function (v) { return v.gate === 5; },
            r: function (v) { return v.gate === 4 ? '五更鼓响时，你听见宫门开了。你抓起包袱冲了出去。' : '天亮了，可这里的天永远不会亮。宫门开过的那一刻，你错过了。'; },
            why: function (v) { return GR('drum') + '五更就是寅时。' + GR('yin'); } }
        ] },
      { id: 'gate2', L: 3, title: '最后一礼', place: '午门',
        text: function (v) {
          return ['五更鼓响，宫门开了。你挎着包袱快步走向宫门。', '就在门洞前，一顶软辇从侧门转出来，辇上的贵人衣襟右掩，裙上绣着' + v.p0 + '纹。前后的宫人都已避到道旁。'];
        },
        ch: bowCh('p0') }
    ]
  });
})();
