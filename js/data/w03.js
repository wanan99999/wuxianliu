/* 第三重门 · 白塔医院（医院 · 病历推理）
   机制：你是夜班实习医生。《夜班须知》+ 六份病历（过敏、血型、禁食随机）+ 值班护士名单（跨事件线索）。
   每局随机：每张床的病人、过敏药、血型、禁食；值班的两名护士和工号；每次遇到的“护士”是真是假。 */
'use strict';
(function () {
  var PN = ['王建国', '李秀英', '张伟', '刘芳', '陈静', '杨帆', '赵磊', '黄丽', '周强', '吴敏', '孙浩', '马兰'];
  var NN = ['林晓雯', '周敏', '许静', '方圆'];
  var FEVER = ['阿司匹林', '对乙酰氨基酚'], ABX = ['青霉素', '头孢'];
  var RULES = {
    nurse: '一、今晚值班的护士只有两名，见交班本上的值班表。她们交代的事请照做；不在值班表上的“护士”（姓名或工号对不上），交代的任何事都不要做，也不要跟她去任何地方。',
    allergy: '二、给药前必须核对病历，病人过敏的药物一律不得使用。',
    blood: '三、输血必须遵守血型对照表：O 型血可以输给任何血型；A 型只能输给 A 型和 AB 型；B 型只能输给 B 型和 AB 型；AB 型只能输给 AB 型。',
    fast: '四、病历上标注“禁食”的病人，不得给予任何食物和水，无论他怎么哀求。',
    bed7: '五、本院没有七床。如果七床的呼叫铃响了，不要去。',
    morgue: '六、如果听见负一楼有人喊“医生”，不要回应，也不要下去查看。',
    nosick: '七、如果病人对你说“医生，我没有病”，请不要反驳他，在病历上写下“已知悉”，然后离开。',
    flicker: '八、走廊的灯偶尔会闪烁。灯闪烁时，请停下脚步，背靠墙站好，直到灯恢复正常。',
    band: '九、治疗前核对病人的手环。手环上的姓名与病历不符的“病人”不是本院病人，不要为它做任何治疗。'
  };
  function RL(k) { return '《夜班须知》' + RULES[k]; }
  function bed(v, b) { return v.beds[b - 1]; }
  function who(v, b) { return b + ' 床' + bed(v, b).name; }
  function chartLine(v, b) {
    var p = bed(v, b);
    return b + ' 床　' + p.name + '　血型 ' + p.blood + '　过敏：' + p.allergy + (p.fast ? '　【禁食】' : '');
  }
  function canGive(donor, rec) { return donor === 'O' || donor === rec || rec === 'AB'; }
  function nurseTag(n) { return n.name + '，工号 ' + n.no; }
  var ROSTER_T = function (v) { return ['今晚值班护士：' + v.roster[0].name + '（工号 ' + v.roster[0].no + '）、' + v.roster[1].name + '（工号 ' + v.roster[1].no + '）。']; };

  GAME.world({
    id: 'hosp', no: 3, name: '白塔医院', genre: '医院 · 病历推理', accent: '#5fb3a8', glyph: '医',
    blurb: '六份病历，两名护士。夜班到天亮为止。',
    outro: '白班医生推门进来时，你把病历夹交到他手上。走出住院楼，阳光刺得你睁不开眼。',
    draw: [2, 6, 1, 1],
    setup: function (R) {
      var names = R.shuffle(PN).slice(0, 6);
      var roles = R.shuffle([1, 2, 3, 4, 5, 6]);
      var beds = names.map(function (n) { return { name: n, blood: R.pick(['A', 'B', 'O', 'AB']), allergy: R.pick(['无', '磺胺', '花生']), fast: false }; });
      var v = { fv: roles[0], ab: roles[1], th1: roles[2], th2: roles[3], bl: roles[4], bl2: roles[5], beds: beds };
      beds[v.fv - 1].allergy = R.pick(FEVER);
      beds[v.ab - 1].allergy = R.pick(ABX);
      beds[v.th1 - 1].fast = true; beds[v.th2 - 1].fast = true;
      beds[v.bl - 1].blood = R.pick(['A', 'B']); beds[v.bl2 - 1].blood = R.pick(['A', 'B']);
      var nn = R.shuffle(NN);
      var n1 = ('0' + (10 + R.int(40))).slice(-2), n2 = ('0' + (50 + R.int(49))).slice(-2);
      v.roster = [{ name: nn[0], no: n1 }, { name: nn[1], no: n2 }];
      /* 真护士名字与工号必须对应 */
      function nurse() {
        var k = R.int(3);
        if (k === 0) { var r0 = v.roster[R.int(2)]; return { name: r0.name, no: r0.no, real: true }; }
        if (k === 1) { var r1 = v.roster[R.int(2)], o = v.roster[1 - v.roster.indexOf(r1)]; return { name: r1.name, no: o.no, real: false }; }
        return { name: nn[2 + R.int(2)], no: v.roster[R.int(2)].no, real: false };
      }
      v.n1 = nurse(); v.n2 = nurse(); v.n3 = nurse();
      v.fake4 = R.pick(PN.filter(function (x) { return names.indexOf(x) < 0; }));
      return v;
    },
    intro: function (v) {
      return [
        '消毒水的味道把你呛醒。你穿着一件不合身的白大褂，坐在住院部三楼的医生办公室里。墙上的钟指向晚上十一点。',
        '“副本【白塔医院】。完成今晚的夜班，活到早上七点交班。”',
        '桌上摊着六份病历和一张手写的《夜班须知》，字迹潦草，最后一行被人用红笔描了三遍：“照着做，别多想。”'
      ];
    },
    notes: function (v) {
      return [
        { h: '《夜班须知》', li: Object.keys(RULES).map(function (k) { return RULES[k]; }) },
        { h: '病历一览（三楼 1–6 床）', li: [1, 2, 3, 4, 5, 6].map(function (b) { return chartLine(v, b); }) }
      ];
    },
    events: [
      /* ── 开局 ── */
      { id: 'handover', L: 0, first: true, title: '交班', place: '医生办公室',
        gives: [{ k: 'roster', h: '交班本 · 值班表', t: ROSTER_T }],
        text: function (v) {
          return ['上一班的医生顶着两个黑眼圈，把交班本塞给你。本子第一页是值班表：' + ROSTER_T(v)[0],
            '“' + who(v, v.th1) + '一直喊渴，你去给他倒杯水吧，看着怪可怜的。”他说完就匆匆走了，没有回头。'];
        },
        ch: [
          { t: function (v) { return '先翻开 ' + v.th1 + ' 床的病历核对一下'; }, r: function (v) { return v.th1 + ' 床的病历上，用红笔写着两个字：禁食。你合上病历，没有去倒水。'; } },
          { t: '把值班表抄在手心，水的事不理会', r: '你记下了两位护士的名字和工号。那个病房里的喊渴声，一直持续到半夜。' },
          { t: '倒一杯温水送过去', bad: true, r: '病人捧着杯子一饮而尽，然后又要了一杯，再一杯。他的肚子越胀越大，最后裂开了一条缝，里面全是水，和一双手。',
            why: function (v) { return RL('fast') + '病历显示 ' + v.th1 + ' 床“禁食”。'; } },
          { t: '不给喝，用棉签蘸点水给他润润嘴唇', bad: true, r: '棉签刚碰到他的嘴唇，他就咬住了棉签，然后是你的手指。',
            why: function (v) { return RL('fast') + '润唇的水也是水，' + v.th1 + ' 床禁食。'; } }
        ] },
      { id: 'flicker', L: 0, title: '闪烁', place: '三楼走廊',
        text: ['你沿着走廊去病房巡视。头顶的灯管“滋滋”响了两声，开始一明一灭地闪烁。', '每一次灯灭，走廊尽头那个轮椅就离你近一点。'],
        ch: [
          { t: '停下脚步，背靠墙站好，等灯恢复', r: '灯灭了又亮，亮了又灭。轮椅停在你面前一米处，上面空无一人。灯稳定下来时，它已经回到了走廊尽头。' },
          { t: '原地站住，后背贴紧墙壁，闭上眼睛', r: '你听见轮子吱呀吱呀地滚过来，又吱呀吱呀地滚回去。灯不闪了。' },
          { t: '趁灯亮的间隙，快步跑回办公室', bad: true, r: '你跑了三步，灯灭了。再亮时，你坐在了轮椅上。',
            why: function () { return RL('flicker'); } },
          { t: '打开手机照明，继续往前走', bad: true, r: '手机的光照出了轮椅上的东西。它本来没想让你看见的。',
            why: function () { return RL('flicker') + '你没有停下脚步。'; } }
        ] },
      { id: 'bed7', L: 0, title: '七床', place: '护士站',
        text: ['护士站的呼叫面板上，一盏小灯亮了起来，伴着急促的铃声。', '灯下贴着的标签写着：7 床。整层楼只有六张病床。'],
        ch: [
          { t: '不理它，继续写交班记录', r: '铃声响了很久。最后，面板上 7 床的灯自己熄了，连带着标签也不见了。' },
          { t: '把呼叫面板的音量拧到最小', r: '铃声没了，那盏灯却一直亮到天亮。你一次也没有去看它。' },
          { t: '去看看，万一是加床的病人', bad: true, r: '走廊尽头多出了一扇门，门牌写着 7。门里的病床上躺着一个人，他掀开被子——躺着的是你。',
            why: function () { return RL('bed7'); } },
          { t: '走到七床门口，隔着门问一声', bad: true, r: '门里传来一声：“医生，你终于来了。”门开了。',
            why: function () { return RL('bed7') + '走到门口就已经是“去”了。'; } }
        ] },
      { id: 'morgue', L: 0, title: '楼下的声音', place: '医生办公室',
        text: ['半夜，你正低头写病历，脚下的通风口里传来一个声音，闷闷的，从很深的地方飘上来：', '“医生……医生……负一楼有病人……”'],
        ch: [
          { t: '装作没听见，继续写病历', r: '声音叫了你很久，叫你的职称，叫你的名字，最后哭了起来，渐渐远去。' },
          { t: '戴上耳机，把通风口用书堵上', r: '声音被闷住了。你抬头看了看钟，又低头写了起来。' },
          { t: '对着通风口问：“哪位病人？”', bad: true, r: '通风口里安静了一秒。然后一只惨白的手从栅格里伸了出来，抓住了你的脚踝。',
            why: function () { return RL('morgue') + '你回应了它。'; } },
          { t: '坐电梯下去看看', bad: true, r: '负一楼的电梯门打开，冷气扑面而来。太平间的门开着，每一张床上都坐着一个人，一起转头看你。',
            why: function () { return RL('morgue'); } }
        ] },

      /* ── 中段 ── */
      { id: 'locker', L: 1, title: '更衣室', place: '更衣室',
        gives: [{ k: 'roster', h: '更衣柜里的值班表', t: ROSTER_T }],
        text: function (v) {
          return ['你在医生更衣室找手电，打开柜子时，一张值班表飘了出来：' + ROSTER_T(v)[0],
            '柜子深处挂着一件白大褂，口袋鼓鼓的。更衣室的灯开始闪烁。'];
        },
        ch: [
          { t: '把值班表收好，背靠柜门站定，等灯稳定', r: '灯闪了十几下，稳住了。你把值班表折好放进胸前的口袋。' },
          { t: '原地贴墙站好，眼睛盯着门口', r: '有什么东西从门口飘了过去。灯恢复正常时，你还在原地。' },
          { t: '趁着灯还亮，赶紧翻那件白大褂的口袋', bad: true, r: '灯灭了。你的手还插在口袋里，口袋里有另一只手握住了你。',
            why: function () { return RL('flicker') + '灯闪烁时你还在动。'; } },
          { t: '抓起值班表就往外跑', bad: true, r: '门就在三步之外。可灯每灭一次，门就远一步。',
            why: function () { return RL('flicker'); } }
        ] },
      { id: 'fever', L: 1, title: '高烧', place: function (v) { return v.fv + ' 床'; },
        text: function (v) {
          return [who(v, v.fv) + '烧到了 40 度，浑身打摆子，嘴里说着胡话。', '药柜里能用的退烧药只有两种：阿司匹林，对乙酰氨基酚。'];
        },
        ch: [
          { t: '给他吃阿司匹林', bad: function (v) { return bed(v, v.fv).allergy === '阿司匹林'; },
            r: function (v) { return bed(v, v.fv).allergy === '阿司匹林' ? '药片刚咽下去，他的喉咙就肿了起来，脸憋成了紫色。他死死抓住你的手腕，不放了。' : '半小时后，他的烧退了些，沉沉睡去。'; },
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.fv) + '。'; } },
          { t: '给他吃对乙酰氨基酚', bad: function (v) { return bed(v, v.fv).allergy === '对乙酰氨基酚'; },
            r: function (v) { return bed(v, v.fv).allergy === '对乙酰氨基酚' ? '他浑身冒出一片片红疹，红疹连成一片，裂开，里面是眼睛。' : '他的呼吸渐渐平稳，额头的汗也少了。'; },
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.fv) + '。'; } },
          { t: '两种各吃半片，双管齐下', bad: true, r: '他吞下两个半片，没过多久，就开始抽搐。',
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.fv) + '。两种各半片，其中一种就是他过敏的药。'; } },
          { t: '先不用药，用冰袋和温水擦身物理降温', r: '你换了三次冰袋，他的体温慢慢降到了 38 度。' }
        ] },
      { id: 'abx', L: 1, title: '感染', place: function (v) { return v.ab + ' 床'; },
        text: function (v) {
          return [who(v, v.ab) + '的伤口红肿化脓，医嘱写着：“抗感染，药物自选。”', '治疗车上摆着两支针剂：青霉素，头孢。'];
        },
        ch: [
          { t: '注射青霉素', bad: function (v) { return bed(v, v.ab).allergy === '青霉素'; },
            r: function (v) { return bed(v, v.ab).allergy === '青霉素' ? '针头刚拔出来，他就开始喘不上气。他的皮肤一块一块变青，像一张被揉皱的纸。' : '注射完毕，他的伤口不再那么烫了。'; },
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.ab) + '。'; } },
          { t: '注射头孢', bad: function (v) { return bed(v, v.ab).allergy === '头孢'; },
            r: function (v) { return bed(v, v.ab).allergy === '头孢' ? '药液推进去不到一半，他就直挺挺地坐了起来，睁着眼睛看你，再也没有躺下。' : '他皱了皱眉，很快睡着了。'; },
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.ab) + '。'; } },
          { t: '翻出病历，用他不过敏的那一种', r: function (v) { return '病历上写着他对' + bed(v, v.ab).allergy + '过敏。你换了另一支，稳稳推了进去。'; } },
          { t: '两支混在一起打，效果更好', bad: true, r: '你把两支药抽进同一个针管。液体变成了黑色。',
            why: function (v) { return RL('allergy') + '病历：' + chartLine(v, v.ab) + '。混在一起就等于用了他过敏的药。'; } }
        ] },
      { id: 'blood', L: 1, title: '大出血', place: function (v) { return v.bl + ' 床'; },
        text: function (v) {
          return [who(v, v.bl) + '的引流管突然涌出大量鲜血，床单很快红透了。必须马上输血。', '血库冰箱里只剩四袋血：A 型、B 型、O 型、AB 型各一袋。'];
        },
        ch: ['A', 'B', 'O', 'AB'].map(function (t) {
          return { t: '取 ' + t + ' 型血给他输上',
            bad: function (v) { return !canGive(t, bed(v, v.bl).blood); },
            r: function (v) { return canGive(t, bed(v, v.bl).blood) ? '血袋一滴一滴地流空，他的脸色慢慢有了血色。' : '血刚流进他的身体，他就剧烈地抽搐起来。他的血管一根根凸起，像一张网，把你也网了进去。'; },
            why: function (v) { return RL('blood') + '病历：' + chartLine(v, v.bl) + '。' + t + ' 型血不能输给 ' + bed(v, v.bl).blood + ' 型。'; } };
        }) },
      { id: 'blood2', L: 1, title: '血袋', place: '护士站',
        text: function (v) {
          return ['护士站的电话响了，是血库：“' + who(v, v.bl2) + '要备血，我这儿 A 型、B 型、O 型、AB 型都有，你报一种，我送上去。”'];
        },
        ch: ['A', 'B', 'O', 'AB'].map(function (t) {
          return { t: '“送一袋 ' + t + ' 型。”',
            bad: function (v) { return !canGive(t, bed(v, v.bl2).blood); },
            r: function (v) { return canGive(t, bed(v, v.bl2).blood) ? '“好嘞。”十分钟后，血袋送到了，标签对得上。' : '血袋送来了。输上没几分钟，病人就开始抽搐，他的血从每一个毛孔里渗出来，朝你流过来。'; },
            why: function (v) { return RL('blood') + '病历：' + chartLine(v, v.bl2) + '。' + t + ' 型血不能输给 ' + bed(v, v.bl2).blood + ' 型。'; } };
        }) },
      { id: 'nurse1', L: 1, title: '护士的嘱托', place: '三楼走廊', needs: ['roster'],
        text: function (v) {
          return ['一个护士快步走来，把一袋盐水塞到你手里：“帮我把这袋挂到 ' + v.bl + ' 床的输液架上，我去配药。”', '她胸前的名牌上写着：' + nurseTag(v.n1) + '。'];
        },
        ch: [
          { t: '照她说的，去把盐水挂上', bad: function (v) { return !v.n1.real; },
            r: function (v) { return v.n1.real ? '你把盐水挂好，调好滴速。护士回来时朝你点了点头。' : '你挂上盐水。透明的袋子里，慢慢游出一缕黑色的头发。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌是“' + nurseTag(v.n1) + '”，对不上。'; } },
          { t: '答应下来，顺便问她要不要帮忙配药', bad: function (v) { return !v.n1.real; },
            r: function (v) { return v.n1.real ? '“不用，你挂好就行。”她匆匆走了。你把盐水挂好。' : '“好啊，”她笑了，“那你跟我来药房吧。”'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌是“' + nurseTag(v.n1) + '”，对不上。'; } },
          { t: '把盐水放回治疗车，不理她', bad: function (v) { return v.n1.real; },
            r: function (v) { return v.n1.real ? '“我让你挂上！”护士回来时脸都白了——' + v.bl + ' 床的液体早就输空了，回血已经顺着管子流到了地上。' : '“护士”站在走廊里看了你很久，然后慢慢地、慢慢地退进了墙里。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌“' + nurseTag(v.n1) + '”完全对得上，是真护士，交代的事要照做。'; } },
          { t: '推说太忙，让她自己去挂', bad: function (v) { return v.n1.real; },
            r: function (v) { return v.n1.real ? '她瞪了你一眼，自己去了。等她挂好回来，' + v.bl + ' 床已经出了事，她看你的眼神像在看一个死人。' : '她没有走，只是一直站在那里，盐水袋在她手里慢慢变红。你转身离开，她没有跟上来。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌“' + nurseTag(v.n1) + '”对得上，是真护士。'; } }
        ] },
      { id: 'nurse2', L: 1, title: '跟我来', place: '电梯口', needs: ['roster'],
        text: function (v) {
          return ['一个护士在电梯口朝你招手：“医生，药房缺人手，你跟我去二楼搬一箱药。”', '她的名牌写着：' + nurseTag(v.n2) + '。'];
        },
        ch: [
          { t: '跟她走楼梯下去搬药', bad: function (v) { return !v.n2.real; },
            r: function (v) { return v.n2.real ? '二楼药房里堆满了纸箱。你搬了一箱上来，她道了声谢。' : '楼梯一直往下，二楼、一楼、负一楼、负二楼……她走在前面，一直没有回头。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌是“' + nurseTag(v.n2) + '”，对不上，不能跟她去任何地方。'; } },
          { t: '跟她进电梯', bad: function (v) { return !v.n2.real; },
            r: function (v) { return v.n2.real ? '电梯老老实实停在了二楼。药房的灯亮着，你帮她把药搬完了。' : '电梯门合上，她按下了一个不存在的按钮。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌是“' + nurseTag(v.n2) + '”，对不上。'; } },
          { t: '说自己走不开，拒绝', bad: function (v) { return v.n2.real; },
            r: function (v) { return v.n2.real ? '她一个人去了。半小时后，楼下传来箱子砸地和一声惨叫——那箱药里有今晚急救要用的肾上腺素。' : '她的笑容一点点裂开，从嘴角一直裂到耳根，然后电梯门关上了。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌对得上，是真护士，交代的事要照做。'; } },
          { t: '假装没看见，转身回办公室', bad: function (v) { return v.n2.real; },
            r: function (v) { return v.n2.real ? '她叫了你两声，你没应。后半夜急救时，药不够了。' : '她没有追来。你回头看了一眼，电梯口空无一人。'; },
            why: function (v) { return RL('nurse') + '值班表：' + ROSTER_T(v)[0] + '她的名牌对得上，是真护士。'; } }
        ] },
      { id: 'thirst2', L: 1, title: '口渴', place: function (v) { return v.th2 + ' 床'; },
        text: function (v) {
          return [who(v, v.th2) + '抓住你的白大褂，嘴唇干裂得起了皮：“医生，就一口水，一口就好……我快渴死了……”', '床头柜上就放着一杯水。'];
        },
        ch: [
          { t: '轻轻掰开他的手，告诉他天亮后再说', r: '他的手松开了，眼睛却一直盯着那杯水，直到你离开病房。' },
          { t: '把床头那杯水拿出病房倒掉', r: '他看着你把水倒进水池，发出一声不像人的呜咽。' },
          { t: '给他喝一小口', bad: true, r: '他喝了一口，然后整个人扑向那只杯子。他喝得越多，身体就越干瘪。',
            why: function (v) { return RL('fast') + '病历：' + chartLine(v, v.th2) + '。'; } },
          { t: '给他含一块冰，冰不算水', bad: true, r: '冰在他嘴里化开。他笑了，嘴越张越大，越张越大。',
            why: function (v) { return RL('fast') + '病历：' + chartLine(v, v.th2) + '。冰化了就是水。'; } }
        ] },
      { id: 'nosick', L: 1, title: '我没有病', place: function (v) { return v.fv + ' 床'; },
        text: function (v) {
          return ['你查房到 ' + v.fv + ' 床时，' + bed(v, v.fv).name + '突然坐起来，直勾勾地盯着你：', '“医生，我没有病。”'];
        },
        ch: [
          { t: '不争辩，在病历上写下“已知悉”，转身离开', r: '你写完那三个字，合上病历。身后的人慢慢躺了回去。' },
          { t: '点点头，写下“已知悉”，然后出门', r: '他一直看着你的笔尖。看到“已知悉”三个字，他满意地闭上了眼。' },
          { t: '“你病历上写着呢，你就是有病。”', bad: true, r: '“我没有病，”他的声音变了，“有病的是你。”他从床上下来了。',
            why: function () { return RL('nosick'); } },
          { t: '翻开病历给他看诊断，让他安心治疗', bad: true, r: '他看着病历，一页一页撕下来，吃了下去。然后他看向你。',
            why: function () { return RL('nosick') + '给他看诊断就是在反驳他。'; } }
        ] },
      { id: 'band', L: 1, title: '手环', place: function (v) { return v.th1 + ' 床'; },
        text: function (v) {
          return ['你推着治疗车来给 ' + v.th1 + ' 床换药。床上的人背对着你，伸出一只手腕。', '手环上写的名字是：' + v.fake4 + '。病历上，' + v.th1 + ' 床是' + bed(v, v.th1).name + '。'];
        },
        ch: [
          { t: '不做任何处理，推着车离开', r: '你退了出去。病床上的人慢慢转过身，看着你的背影，没有说话。' },
          { t: '去护士站核对，找值班护士一起来', r: '等你和护士回来时，' + '床上躺着的是病历上的那个人，睡得正香。' },
          { t: '先把药换了，回头再核对名字', bad: true, r: '你揭开纱布。纱布底下没有伤口，是一张嘴，它咬住了你的手。',
            why: function (v) { return RL('band') + '手环写着“' + v.fake4 + '”，病历上 ' + v.th1 + ' 床是“' + bed(v, v.th1).name + '”。'; } },
          { t: '给它打一针止痛，看它疼得厉害', bad: true, r: '针头扎进去，抽回来的是黑色的血。它转过身，长着你的脸。',
            why: function (v) { return RL('band') + '姓名不符，就不能为它做任何治疗。'; } }
        ] },
      { id: 'lift', L: 1, title: '电梯', place: '电梯',
        text: ['你坐电梯去五楼取病历，按下了“5”。电梯却一路往下，停在了 -1。', '门开了。冷气涌进来，黑暗深处有人喊：“医生！这边！”'],
        ch: [
          { t: '一声不吭，按关门键，再按回三楼', r: '门合上了。喊声被关在外面，电梯晃了晃，开始往上走。' },
          { t: '屏住呼吸，退到电梯最里面等门自己关上', r: '门过了很久才合上。那声音一直喊到最后一秒。' },
          { t: '探出头喊：“谁在那儿？”', bad: true, r: '“我呀。”声音就在你耳边。',
            why: function () { return RL('morgue'); } },
          { t: '出去看看是不是有病人需要抢救', bad: true, r: '你走出电梯。身后的门关上了。太平间的冷柜一格一格地自己拉开。',
            why: function () { return RL('morgue'); } }
        ] },
      { id: 'pager', L: 1, title: '呼叫器', place: '医生办公室',
        text: ['你腰间的呼叫器“嘀嘀”响了起来。屏幕上是一行字：', '“7 床急呼。病人呼吸停止。速来。”'],
        ch: [
          { t: '关掉呼叫器，继续做手上的事', r: '呼叫器又响了几次，你都没理。天快亮时，它的屏幕上只剩下一行字：“你不来。”' },
          { t: '去护士站看一眼六张床的监护仪', r: '一到六床的监护仪都平稳地跳着。根本没有七床。' },
          { t: '人命关天，马上去七床', bad: true, r: '七床的门开着。病床上的“病人”坐了起来：“医生，你来晚了。现在换你躺下。”',
            why: function () { return RL('bed7'); } },
          { t: '回电问清楚是谁发的', bad: true, r: '电话通了。那头是你自己的声音：“我在七床，你快来。”你的腿自己走了出去。',
            why: function () { return RL('bed7') + '本院根本没有七床，任何关于七床的呼叫都不能理会。'; } }
        ] },

      /* ── 深夜 ── */
      { id: 'code', L: 2, title: '抢救', place: '三楼走廊',
        text: function (v) {
          return ['凌晨四点，' + who(v, v.bl2) + '心跳骤停。你推着抢救车冲向病房——头顶的灯管突然开始闪烁。', '病房就在十米外。'];
        },
        ch: [
          { t: '停下，背靠墙站好，等灯恢复再冲过去', r: '灯闪了不到半分钟就稳了。你冲进病房，按压、除颤，监护仪上重新跳出了波形。' },
          { t: '原地贴墙，等灯稳了再推车进去抢救', r: '灯恢复的一瞬间，你推开了病房门。病人还有救。' },
          { t: '救人要紧，推着车冲过去', bad: true, r: '灯灭的那一下，抢救车撞上了什么软的东西。灯亮时，躺在车上的是你。',
            why: function () { return RL('flicker') + '再急也要先停下。'; } },
          { t: '一边跑一边喊护士帮忙', bad: true, r: '你跑了两步，灯灭了。黑暗里应你的声音，不是护士。',
            why: function () { return RL('flicker'); } }
        ] },
      { id: 'lastnurse', L: 2, title: '最后一项医嘱', place: '护士站', needs: ['roster'],
        text: function (v) {
          return ['天快亮了。一个护士把一张医嘱单递给你签字：“' + who(v, v.th2) + '的早饭，签了我就送过去。”', '她的名牌：' + nurseTag(v.n3) + '。'];
        },
        ch: [
          { t: '指着病历上的“禁食”，拒绝签字', r: function (v) { return v.n3.real ? '护士一愣，拿过病历看了一眼：“哎呀，我看错了，幸好你记得。”' : '她的脸僵住了，像一张被雨淋湿的纸，一点一点皱起来，然后不见了。'; } },
          { t: '不签，告诉她这床病人禁食，早饭不能送', r: function (v) { return v.n3.real ? '“对对，禁食。”她把单子揉成一团，“熬了一夜，脑子都糊涂了。”' : '“禁食？”她咧开嘴，“那可太可惜了。”她转身消失在走廊尽头。'; } },
          { t: '签字，让她送过去', bad: true, r: '早饭送进了病房。过了一会儿，病房里传来咀嚼声，很响，很久，然后是你的名字。',
            why: function (v) { return RL('fast') + '病历：' + chartLine(v, v.th2) + '。不管护士是真是假，禁食病人都不能给吃的。'; } },
          { t: '签字，但嘱咐她只送稀饭', bad: true, r: '稀饭也是食物。病房里的人喝完稀饭，开始喊饿，喊声越来越近。',
            why: function (v) { return RL('fast') + '病历：' + chartLine(v, v.th2) + '。稀饭也是食物。'; } }
        ] },

      /* ── 交班 ── */
      { id: 'dawn', L: 3, title: '七点', place: '医生办公室',
        text: function (v) {
          return ['窗外泛起了鱼肚白，墙上的钟指向六点五十分。', '护士站的呼叫面板上，七床的灯又亮了。与此同时，' + who(v, v.fv) + '在病房门口探出头：“医生，我没有病，我可以出院了吗？”'];
        },
        ch: [
          { t: '不理七床的铃；在' + '病历上写“已知悉”，然后等交班', r: '七点整，白班医生推门而入。七床的灯熄灭了，再也没亮过。' },
          { t: '对病人说“好的，我知道了”，记下“已知悉”，回办公室', r: '病人满意地回了病房。钟敲了七下，你的夜班结束了。' },
          { t: '先跑去七床看一眼，再回来处理', bad: true, r: '七床就在走廊尽头，门开着。你踏进去，钟停在了六点五十九分。',
            why: function () { return RL('bed7'); } },
          { t: '告诉病人：“你还没好，不能出院。”', bad: true, r: '“我没有病！”他尖叫着扑了过来。',
            why: function () { return RL('nosick'); } }
        ] },
      { id: 'dawn2', L: 3, title: '下班路上', place: '电梯口',
        text: ['七点整，白班医生接过了你的病历夹。你脱下白大褂，走向电梯。', '电梯里已经站着一个护士，她的名牌被头发挡住了：“医生，搭把手，陪我去负一楼送个病人。”走廊尽头的楼梯间亮着绿色的“出口”标志。'],
        ch: [
          { t: '摇头，走楼梯下楼离开', r: '你推开楼梯间的门，一路走到一楼。大门外，清晨的风是暖的。' },
          { t: '不进电梯，等她走了再坐下一趟去一楼', r: '电梯门合上，数字一路往下，停在了 -1。下一趟电梯里空无一人，你按下了“1”。' },
          { t: '跟她一起去负一楼送病人', bad: true, r: '电梯在负一楼打开。她推着的担架上，盖着白布的人坐了起来：“医生，谢谢你送我。”',
            why: function () { return RL('nurse') + '你看不到她的名牌，无法确认她在值班表上；何况' + RULES.morgue; } },
          { t: '先帮她把病人推进电梯，再自己出来', bad: true, r: '你刚把担架推进去，电梯门就合上了，你在里面。',
            why: function () { return RL('nurse') + '名牌看不清，就不能照她说的做。'; } }
        ] }
    ]
  });
})();
