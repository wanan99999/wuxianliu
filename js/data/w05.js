/* 第五重门 · 黑鸦古堡（古堡 · 真话与谎话）
   机制：管家与女仆一个永远说真话、一个永远说谎（每局随机）。开局用可验证的事实测出谁在说谎（跨事件线索），
   之后每次问路、选酒、选钥匙都要据此推理；另有古堡规矩若干。 */
'use strict';
(function () {
  var RULES = {
    two: '一、古堡的两名仆人——管家与女仆——一个永远说真话，一个永远说谎。',
    candle: '二、蜡烛突然熄灭时，请留在原地不要走动，直到有人重新点亮它。',
    red: '三、不要打开任何漆成红色的门。',
    wine: '四、宴席上，只喝杯身刻着你名字的那一杯。',
    eyes: '五、走廊里的画像若对你眨眼，向它鞠一躬，然后离开那条走廊。',
    host: '六、主人向你提问时，你必须回答，而且只能说真话。'
  };
  function RL(k) { return '《古堡守则》' + RULES[k]; }
  function honest(v) { return v.liar === '管家' ? '女仆' : '管家'; }
  function tells(v, who) { return who !== v.liar; }   // 此人说真话？
  function liarNote(v) { return '你早先验证过：' + v.liar + '说谎，' + honest(v) + '说真话。'; }
  function opp(x, a, b) { return x === a ? b : a; }
  /* 某人对二选一事实的说法 */
  function claim(v, who, truth, a, b) { return tells(v, who) ? truth : opp(truth, a, b); }

  GAME.world({
    id: 'castle', no: 5, name: '黑鸦古堡', genre: '古堡 · 真话与谎话', accent: '#9a7bd1', glyph: '堡',
    blurb: '两名仆人，一个只说真话，一个只说谎。',
    outro: '吊桥在你身后缓缓升起。回头望去，古堡的每一扇窗里，都站着一只乌鸦。',
    draw: [2, 6, 1, 1],
    setup: function (R) {
      var S = function () { return R.pick(['管家', '女仆']); };
      return {
        liar: S(), candles: 5 + R.int(4), clock: 7 + R.int(3),
        d1: R.pick(['左', '右']), sp1: S(),
        bottle: R.pick(['红', '白']), sp2: S(),
        key: R.pick(['铜', '银']), sp3: S(),
        d4: R.pick(['东', '西']),
        stair: R.pick(['上', '下']), sp5: S(),
        gate: R.pick(['正门', '侧门']), sp6: S(),
        guestName: R.pick(['沈默', '顾言', '唐棠', '苏屿'])
      };
    },
    intro: function () {
      return [
        '马车把你丢在吊桥前就飞也似的跑了。黑色的古堡蹲在悬崖上，屋顶站满了乌鸦。',
        '“副本【黑鸦古堡】。参加主人的晚宴，活到天亮，离开古堡。”',
        '你手里的请柬背面印着一份《古堡守则》。管家和女仆已经在门厅等你了。'
      ];
    },
    notes: function () { return [{ h: '《古堡守则》', li: Object.keys(RULES).map(function (k) { return RULES[k]; }) }]; },
    events: [
      /* ── 开局：测出谁在说谎 ── */
      { id: 'hall', L: 0, first: true, title: '门厅的烛台', place: '门厅',
        gives: [{ k: 'liar', h: '谁在说谎', t: function (v) { return ['门厅烛台上点着 ' + v.candles + ' 支蜡烛（你亲手数过）。' + v.liar + '说有 ' + (v.candles + 2) + ' 支，' + honest(v) + '说有 ' + v.candles + ' 支。', '→ ' + v.liar + '说谎，' + honest(v) + '说真话。']; } }],
        text: function (v) {
          return ['门厅正中立着一座铁烛台。你数了数，上面点着 ' + v.candles + ' 支蜡烛。',
            '“门厅里点了几支蜡烛？”你随口问。',
            v.liar + '答：“' + (v.candles + 2) + ' 支。”' + honest(v) + '答：“' + v.candles + ' 支。”',
            '话音刚落，一阵阴风吹过，蜡烛齐齐熄灭了。'];
        },
        ch: [
          { t: '站在原地不动，等有人重新点亮蜡烛', r: function (v) { return '黑暗里有东西擦着你的衣角走过。片刻后，' + honest(v) + '划亮火柴，重新点上了蜡烛。'; } },
          { t: '原地站定，在心里记下：谁报错了蜡烛数', r: function (v) { return '你一动不动地站着，把“' + v.liar + '说谎”这几个字刻在了心里。蜡烛重新亮起来了。'; } },
          { t: '摸黑往门口退，先离开这里', bad: true, r: '你退了三步，背后撞上了一个冰冷的东西。它不是门。',
            why: function () { return RL('candle'); } },
          { t: '朝说对了数的那个人走过去', bad: true, r: '你在黑暗中走了几步，伸手去抓，抓住的是一只湿漉漉的、没有骨头的手。',
            why: function () { return RL('candle') + '不管走向谁，在蜡烛重新亮起前走动都是违规。'; } }
        ] },
      { id: 'clock', L: 0, title: '几点了', place: '走廊',
        gives: [{ k: 'liar', h: '谁在说谎', t: function (v) { return ['走廊的落地钟指着 ' + v.clock + ' 点整。' + v.liar + '说是 ' + (v.clock + 3) + ' 点，' + honest(v) + '说是 ' + v.clock + ' 点。', '→ ' + v.liar + '说谎，' + honest(v) + '说真话。']; } }],
        text: function (v) {
          return ['两名仆人领你去客房。走廊里有一座落地钟，指针清清楚楚指着 ' + v.clock + ' 点整。',
            '你问：“现在几点？”' + v.liar + '答：“' + (v.clock + 3) + ' 点。”' + honest(v) + '答：“' + v.clock + ' 点。”',
            '路过一扇漆成红色的门时，门里传来敲击声，有人在里面哭：“救救我，门从外面锁上了……”'];
        },
        ch: [
          { t: '不碰红门，跟着仆人继续走', r: function (v) { return '哭声在背后越来越尖。你记下了：' + v.liar + '在说谎。'; } },
          { t: '记住是谁报错了时间，加快脚步走过红门', r: function (v) { return '你没有回头。' + v.liar + '在你身后笑了笑，什么都没说。'; } },
          { t: '拧开红门的把手，放里面的人出来', bad: true, r: '门开了。里面没有人，只有一面镜子。镜子里的你还被锁在里面——现在换你了。',
            why: function () { return RL('red'); } },
          { t: '把红门推开一条缝，看看里面', bad: true, r: '一条缝就够了。一只手从缝里伸出来，把你拽了进去。',
            why: function () { return RL('red') + '推开一条缝也是打开。'; } }
        ] },
      { id: 'portrait', L: 0, title: '画像', place: '长廊',
        text: ['长廊两侧挂满了历代主人的画像。你走过其中一幅时，画里那个穿黑礼服的男人，朝你眨了一下眼。'],
        ch: [
          { t: '对画像鞠一躬，然后离开这条长廊', r: '你鞠躬起身时，画里的男人已经恢复了原样。你快步走出了长廊。' },
          { t: '停下，郑重地鞠躬，再从来路退出去', r: '画像里的人微微颔首。你退出长廊，身后的画框轻轻晃了一下。' },
          { t: '假装没看见，继续往前走', bad: true, r: '你走过去了。身后的画框“咔嗒”一声空了。',
            why: function () { return RL('eyes'); } },
          { t: '凑近画像，看清楚它是不是真的在动', bad: true, r: '你凑近了。画里的手从画框里伸出来，扶住了你的脸。',
            why: function () { return RL('eyes') + '你没有鞠躬，也没有离开。'; } }
        ] },
      { id: 'welcome', L: 0, title: '迎宾酒', place: '门厅',
        text: function (v) {
          return ['女仆端来一个银盘，盘上两杯葡萄酒，杯身都刻着字：一杯刻着你的名字，另一杯刻着“' + v.guestName + '”。', '“请用迎宾酒。”另一位客人' + v.guestName + '还没到。'];
        },
        ch: [
          { t: '端起刻着自己名字的那杯', r: '酒很醇，带着一点铁锈味。没有什么事发生。' },
          { t: '婉拒：“我不喝酒。”', r: '女仆把银盘收了回去，没有勉强。' },
          { t: function (v) { return '端起刻着“' + v.guestName + '”的那杯'; }, bad: true, r: function (v) { return '你喝下去，觉得自己的名字慢慢从嘴边溜走了。有人在门外喊“' + v.guestName + '”，你下意识地答应了。'; },
            why: function () { return RL('wine'); } },
          { t: '两杯倒在一起，喝掉一半', bad: true, r: '两杯酒混在一起，变成了黑色。',
            why: function () { return RL('wine') + '混在一起的酒里，有一半不是你的。'; } }
        ] },

      /* ── 中段 ── */
      { id: 'diary', L: 1, title: '主人的日记', place: '书房',
        gives: [{ k: 'liar', h: '谁在说谎', t: function (v) { return ['主人日记：“' + v.liar + '是我从地狱里雇来的，它嘴里没有一句真话。' + honest(v) + '倒是从不撒谎。”', '→ ' + v.liar + '说谎，' + honest(v) + '说真话。']; } }],
        text: function (v) {
          return ['书房桌上摊着一本皮面日记。最新一页写着：“' + v.liar + '是我从地狱里雇来的，它嘴里没有一句真话。' + honest(v) + '倒是从不撒谎。”',
            '你正要合上日记，桌上的烛火“噗”地灭了。书房陷入一片漆黑。'];
        },
        ch: [
          { t: '原地站着，等人来点灯', r: function (v) { return '过了好一会儿，' + honest(v) + '提着灯找了过来。“您不该一个人来这里。”'; } },
          { t: '把日记按在胸口，一动不动', r: '黑暗中，有一只手在桌面上摸索，摸到你按着的日记，停了停，缩了回去。烛火重新亮了。' },
          { t: '摸着书架往门口走', bad: true, r: '你的手摸到的不是书脊，是一排冰凉的手指。',
            why: function () { return RL('candle'); } },
          { t: '凭记忆冲向门口', bad: true, r: '门口在三步之外。你走了三十步，还在书房里。',
            why: function () { return RL('candle'); } }
        ] },
      { id: 'doors', L: 1, title: '左门还是右门', place: '西翼', needs: ['liar'],
        text: function (v) {
          var said = claim(v, v.sp1, v.d1, '左', '右');
          return ['西翼尽头有两扇门，一左一右。一扇门后是客房，另一扇门后是那东西的巢。', v.sp1 + '告诉你：“' + said + '边那扇门后面是客房。”'];
        },
        ch: [
          { t: '推开左边的门', bad: function (v) { return v.d1 !== '左'; },
            r: function (v) { return v.d1 === '左' ? '门后是一间干净的客房，壁炉烧得正旺。' : '门后黑洞洞的，有什么东西在天花板上倒挂着，慢慢睁开了眼。'; },
            why: function (v) { return liarNote(v) + v.sp1 + '说“' + claim(v, v.sp1, v.d1, '左', '右') + '边是客房”，所以客房在' + v.d1 + '边。'; } },
          { t: '推开右边的门', bad: function (v) { return v.d1 !== '右'; },
            r: function (v) { return v.d1 === '右' ? '门后是一间干净的客房，床铺得整整齐齐。' : '门后是一条往下的石阶，下面传来咀嚼的声音。门在你身后关上了。'; },
            why: function (v) { return liarNote(v) + v.sp1 + '说“' + claim(v, v.sp1, v.d1, '左', '右') + '边是客房”，所以客房在' + v.d1 + '边。'; } },
          { t: function (v) { return '照' + v.sp1 + '说的走'; }, bad: function (v) { return !tells(v, v.sp1); },
            r: function (v) { return tells(v, v.sp1) ? '客房里亮着灯，桌上还摆着一壶热茶。' : '你推开门，门后的东西已经等你很久了。'; },
            why: function (v) { return liarNote(v) + '这句话出自' + v.sp1 + '之口，得反着听。'; } },
          { t: function (v) { return '和' + v.sp1 + '说的反着走'; }, bad: function (v) { return tells(v, v.sp1); },
            r: function (v) { return tells(v, v.sp1) ? '你推开了另一扇门。门后的东西，等你很久了。' : '你推开了另一扇门。客房里炉火正旺。'; },
            why: function (v) { return liarNote(v) + '这句话出自' + v.sp1 + '之口，' + v.sp1 + '说的是真话，不该反着走。'; } }
        ] },
      { id: 'bottle', L: 1, title: '两瓶酒', place: '酒窖', needs: ['liar'],
        text: function (v) {
          var said = claim(v, v.sp2, v.bottle, '红', '白');
          return ['主人要你从酒窖取一瓶酒上去。架子上只剩两瓶：一瓶红封蜡，一瓶白封蜡。其中一瓶里泡着毒蛇。', v.sp2 + '站在楼梯口说：“' + said + '封蜡那瓶有毒，千万别拿。”'];
        },
        ch: [
          { t: '拿红封蜡的那瓶上去', bad: function (v) { return v.bottle === '红'; },
            r: function (v) { return v.bottle === '红' ? '你刚走上楼梯，瓶子里传来“嘶嘶”声。瓶塞顶开了。' : '主人接过酒，满意地点了点头。'; },
            why: function (v) { return liarNote(v) + v.sp2 + '说“' + claim(v, v.sp2, v.bottle, '红', '白') + '封蜡有毒”，所以有毒的是' + v.bottle + '封蜡。'; } },
          { t: '拿白封蜡的那瓶上去', bad: function (v) { return v.bottle === '白'; },
            r: function (v) { return v.bottle === '白' ? '瓶身越来越冷，越来越滑——瓶子里的东西在往外钻。' : '酒送上去了，主人亲自给你斟了一杯。'; },
            why: function (v) { return liarNote(v) + v.sp2 + '说“' + claim(v, v.sp2, v.bottle, '红', '白') + '封蜡有毒”，所以有毒的是' + v.bottle + '封蜡。'; } },
          { t: function (v) { return '拿' + v.sp2 + '说有毒的那瓶'; }, bad: function (v) { return tells(v, v.sp2); },
            r: function (v) { return tells(v, v.sp2) ? '瓶塞自己弹开了。' : '你拿的那瓶安安静静。主人很满意。'; },
            why: function (v) { return liarNote(v) + v.sp2 + '说的是真话，他说有毒就是有毒。'; } },
          { t: function (v) { return '拿' + v.sp2 + '没说有毒的那瓶'; }, bad: function (v) { return !tells(v, v.sp2); },
            r: function (v) { return tells(v, v.sp2) ? '那瓶酒安安静静地躺在你怀里。' : '瓶身越来越冷。' + v.sp2 + '在楼梯口笑出了声。'; },
            why: function (v) { return liarNote(v) + v.sp2 + '在说谎，他说有毒的那瓶反而是安全的。'; } }
        ] },
      { id: 'key', L: 1, title: '钥匙', place: '书房门外', needs: ['liar'],
        text: function (v) {
          var said = claim(v, v.sp3, v.key, '铜', '银');
          return ['书房的门锁着。钥匙串上有一把铜钥匙、一把银钥匙。插错钥匙，锁里的机关会射出毒针。', v.sp3 + '说：“开书房的是' + said + '钥匙。”'];
        },
        ch: [
          { t: '用铜钥匙开门', bad: function (v) { return v.key !== '铜'; },
            r: function (v) { return v.key === '铜' ? '“咔哒”一声，门开了。' : '钥匙转到一半卡住了。锁孔里传来机括声，一根细针射进了你的手腕。'; },
            why: function (v) { var s = tells(v, v.sp3) ? v.key : (v.key === '铜' ? '银' : '铜'); return liarNote(v) + v.sp3 + '说开门的是' + s + '钥匙，所以真正的是' + v.key + '钥匙。'; } },
          { t: '用银钥匙开门', bad: function (v) { return v.key !== '银'; },
            r: function (v) { return v.key === '银' ? '锁芯顺滑地转开了。' : '锁孔里“嗖”地一声。你的手很快就没了知觉。'; },
            why: function (v) { var s = tells(v, v.sp3) ? v.key : (v.key === '铜' ? '银' : '铜'); return liarNote(v) + v.sp3 + '说开门的是' + s + '钥匙，所以真正的是' + v.key + '钥匙。'; } },
          { t: function (v) { return '用' + v.sp3 + '说的那把'; }, bad: function (v) { return !tells(v, v.sp3); },
            r: function (v) { return tells(v, v.sp3) ? '门开了。' : '毒针射进了你的掌心。'; },
            why: function (v) { return liarNote(v) + v.sp3 + '说的是谎话。'; } },
          { t: function (v) { return '用' + v.sp3 + '没说的那把'; }, bad: function (v) { return tells(v, v.sp3); },
            r: function (v) { return tells(v, v.sp3) ? '锁里“嗖”的一声。' : '门开了。' + v.sp3 + '在你身后啐了一口。'; },
            why: function (v) { return liarNote(v) + v.sp3 + '说的是真话。'; } }
        ] },
      { id: 'dark', L: 1, title: '分不清是谁', place: '东西两道楼梯前',
        text: function (v) {
          var safe = v.d4, wrong = opp(v.d4, '东', '西');
          return ['停电了，你只看得见一个仆人的剪影，分不清是管家还是女仆。面前有东、西两道楼梯，只有一道通往宴会厅。',
            '你想了想，问它：“如果我问另一个仆人哪道楼梯通宴会厅，他会怎么说？”',
            '它答：“他会说' + wrong + '边。”'];
        },
        ch: [
          { t: function (v) { return '走' + opp(v.d4, '东', '西') + '边的楼梯'; }, bad: true, r: '楼梯一直往下转，转了很多圈，转进了一片潮湿的黑暗。',
            why: function (v) { return RULES.two + '不管它是谁，问“另一个人会怎么说”，得到的答案一定是错的（真话转述谎话，或谎话歪曲真话），所以要走它说的反方向：' + v.d4 + '边。'; } },
          { t: function (v) { return '走' + v.d4 + '边的楼梯'; }, r: '楼梯尽头的门缝里透出温暖的光，还有刀叉碰撞的声音。' },
          { t: '再问一遍同样的问题，按第二次的回答走', bad: true, r: '它给出了一模一样的回答。你照着走了下去，楼梯越来越窄。',
            why: function (v) { return RULES.two + '同一个人对同一个问题只会给同样的答案；这种“转述另一人”的回答永远是错的，正确的是' + v.d4 + '边。'; } },
          { t: '它说的哪边就不走哪边', r: function (v) { return '你走上了' + v.d4 + '边的楼梯。宴会厅的灯光就在前面。'; } }
        ] },
      { id: 'stairs', L: 1, title: '塔楼', place: '塔楼楼梯', needs: ['liar'],
        text: function (v) {
          var said = tells(v, v.sp5) ? v.stair : opp(v.stair, '上', '下');
          return ['你要去塔楼找主人的怀表。塔楼的楼梯同时通往上下两层，怀表在其中一层，另一层是那东西的窝。', v.sp5 + '说：“怀表在' + said + '面一层。”'];
        },
        ch: [
          { t: '往上走', bad: function (v) { return v.stair !== '上'; },
            r: function (v) { return v.stair === '上' ? '顶层的窗台上，一块金怀表正嘀嗒作响。' : '楼梯越往上越黏，到顶时，你的鞋已经被什么东西粘住了。'; },
            why: function (v) { var s = tells(v, v.sp5) ? v.stair : opp(v.stair, '上', '下'); return liarNote(v) + v.sp5 + '说在' + s + '面，所以怀表在' + v.stair + '面。'; } },
          { t: '往下走', bad: function (v) { return v.stair !== '下'; },
            r: function (v) { return v.stair === '下' ? '底层的石桌上放着怀表，表盖上刻着一只乌鸦。' : '楼下的黑暗里有东西在等你，它已经饿了很久。'; },
            why: function (v) { var s = tells(v, v.sp5) ? v.stair : opp(v.stair, '上', '下'); return liarNote(v) + v.sp5 + '说在' + s + '面，所以怀表在' + v.stair + '面。'; } },
          { t: function (v) { return '照' + v.sp5 + '说的方向走'; }, bad: function (v) { return !tells(v, v.sp5); },
            r: function (v) { return tells(v, v.sp5) ? '你找到了怀表。' : '那一层里，有东西发出了满足的叹息。'; },
            why: function (v) { return liarNote(v) + v.sp5 + '说的是谎话。'; } },
          { t: function (v) { return '往' + v.sp5 + '说的反方向走'; }, bad: function (v) { return tells(v, v.sp5); },
            r: function (v) { return tells(v, v.sp5) ? '那一层里，有东西发出了满足的叹息。' : '你找到了怀表，表针刚好指向午夜前一刻。'; },
            why: function (v) { return liarNote(v) + v.sp5 + '说的是真话。'; } }
        ] },
      { id: 'reddoor', L: 1, title: '储藏室', place: '厨房',
        text: ['女仆在厨房里忙得团团转：“客人，能帮我个忙吗？去走廊尽头那间储藏室拿一袋面粉。”', '走廊尽头只有一扇门，门漆成了暗红色。'],
        ch: [
          { t: '找个借口推辞，留在厨房', r: '女仆没有勉强，只是盯着你看了很久。' },
          { t: '说自己帮不上忙，离开厨房', r: '你走出厨房，背后传来菜刀剁在砧板上的声音，一下比一下重。' },
          { t: '去储藏室拿面粉', bad: true, r: '红门后面没有面粉。只有一口大锅，水已经烧开了。',
            why: function () { return RL('red') + '不管是谁让你去，都不能打开红色的门。'; } },
          { t: '走到红门前，敲敲门问里面有没有人', bad: true, r: '“有啊，”门里的声音说，“进来吧。”门自己开了。',
            why: function () { return RL('red'); } }
        ] },
      { id: 'portrait2', L: 1, title: '画像又眨眼了', place: '二楼走廊',
        text: ['二楼走廊里只挂着一幅画像，画的是一位穿白裙的夫人。你经过时，她对你眨了一下眼，嘴角似乎还动了动。'],
        ch: [
          { t: '向画像鞠一躬，然后转身离开这条走廊', r: '你鞠躬，转身。身后传来一声轻笑，然后是长长的寂静。' },
          { t: '恭敬地鞠躬，从楼梯下到一楼', r: '画框里的夫人似乎点了点头。你下了楼。' },
          { t: '鞠一躬，然后继续往走廊深处走', bad: true, r: '你鞠了躬，却没有离开。走廊两侧，更多的画框亮了起来。',
            why: function () { return RL('eyes') + '鞠躬之后还要离开那条走廊。'; } },
          { t: '对她眨眼回应', bad: true, r: '你眨了一下眼。再睁开时，你在画框里面，白裙夫人站在走廊上，整理着你的衣领。',
            why: function () { return RL('eyes'); } }
        ] },
      { id: 'guest', L: 1, title: '另一位客人', place: '客厅',
        text: function (v) {
          return [v.guestName + '终于到了，脸色苍白。他拉住你：“我的那杯酒刻错了名字，刻成了你的。我们换一下杯子吧，反正都一样。”', '他手里那只杯子，刻的确实是你的名字。'];
        },
        ch: [
          { t: '把他手里刻着你名字的那杯拿回来，把他的那杯还给他', r: '你们各自拿回了刻着自己名字的酒杯。他尴尬地笑了笑。' },
          { t: '告诉他：“守则说只喝刻着自己名字的那杯。”', r: '他愣了愣，把杯子还给了你：“对……对，是我糊涂了。”' },
          { t: function (v) { return '答应，喝刻着“' + v.guestName + '”的那杯'; }, bad: true, r: '你喝了一口。他也喝了一口你的。你们同时觉得哪里不对——你的脸开始变成他的脸。',
            why: function () { return RL('wine'); } },
          { t: '各喝一半，再交换着喝剩下的', bad: true, r: '你们交换了杯子。喝完时，你已经想不起自己叫什么了。',
            why: function () { return RL('wine'); } }
        ] },

      /* ── 午夜 ── */
      { id: 'midnight', L: 2, title: '午夜钟声', place: '宴会厅',
        text: function (v) {
          return ['晚宴开始了。长桌上摆满了菜，每个座位前都有一只刻名的酒杯。主人坐在长桌尽头，戴着乌鸦面具。', '钟敲十二下。所有蜡烛同时熄灭。黑暗中，主人的声音响起：“现在，请换到我身边的座位来。”'];
        },
        ch: [
          { t: '坐着不动，等有人重新点亮蜡烛', r: '你听见椅子拖动的声音，有人在黑暗中换了座位。蜡烛亮起时，那几把椅子空了。' },
          { t: '握住刻着自己名字的酒杯，一动不动', r: '黑暗里有一只手想拿走你的杯子，你没松手。蜡烛重新亮了。' },
          { t: '主人的话要听，摸黑换过去', bad: true, r: '你摸到了主人身边的椅子。坐下时，椅子是湿的。',
            why: function () { return RL('candle') + '主人没有提问，只是让你走动；蜡烛没亮之前不能动。'; } },
          { t: '趁黑把旁边那杯酒喝了壮胆', bad: true, r: '那不是你的杯子。黑暗里，杯子的主人在你耳边轻声问：“好喝吗？”',
            why: function () { return RL('wine'); } }
        ] },
      { id: 'host', L: 2, title: '主人的问题', place: '宴会厅', needs: ['liar'],
        text: ['蜡烛重新亮起。主人摘下了乌鸦面具，面具下面还是一张乌鸦的脸。', '“我的两名仆人，一个从不说谎，一个从不说真话。”它歪着头看你，“告诉我，哪一个是说谎的？”'],
        ch: [
          { t: function (v) { return '“' + v.liar + '。”'; }, r: '主人沉默了一会儿，发出一阵沙哑的笑声：“诚实的客人。很好。”' },
          { t: function (v) { return '“说谎的是' + v.liar + '，说真话的是' + honest(v) + '。”'; }, r: '“完全正确。”主人举起杯，“敬诚实。”' },
          { t: function (v) { return '“' + honest(v) + '。”'; }, bad: true, r: '“你说谎了。”主人的喙张开了。',
            why: function (v) { return RL('host') + liarNote(v); } },
          { t: '“我不知道。”', bad: true, r: '“你知道。”主人慢慢站起来，“你只是不肯说真话。”',
            why: function (v) { return RL('host') + liarNote(v) + '你明明知道，却说“不知道”，这就是假话。'; } }
        ] },

      /* ── 黎明 ── */
      { id: 'gate', L: 3, title: '离开', place: '庭院', needs: ['liar'],
        text: function (v) {
          var said = tells(v, v.sp6) ? v.gate : opp(v.gate, '正门', '侧门');
          return ['天快亮了。古堡有两道出口，正门和侧门，只有一道能走到吊桥。', v.sp6 + '送你到庭院：“' + said + '能出去。一路顺风。”'];
        },
        ch: [
          { t: '走正门', bad: function (v) { return v.gate !== '正门'; },
            r: function (v) { return v.gate === '正门' ? '正门外，吊桥已经放下。晨光把护城河照成了金色。' : '正门外没有吊桥，只有一道深不见底的悬崖。门在身后关上了。'; },
            why: function (v) { var s = tells(v, v.sp6) ? v.gate : opp(v.gate, '正门', '侧门'); return liarNote(v) + v.sp6 + '说“' + s + '能出去”，所以真正的出口是' + v.gate + '。'; } },
          { t: '走侧门', bad: function (v) { return v.gate !== '侧门'; },
            r: function (v) { return v.gate === '侧门' ? '侧门外是一条小路，一直通到吊桥边。' : '侧门外是乌鸦的巢。成百上千只乌鸦同时转过头来。'; },
            why: function (v) { var s = tells(v, v.sp6) ? v.gate : opp(v.gate, '正门', '侧门'); return liarNote(v) + v.sp6 + '说“' + s + '能出去”，所以真正的出口是' + v.gate + '。'; } },
          { t: function (v) { return '照' + v.sp6 + '说的走'; }, bad: function (v) { return !tells(v, v.sp6); },
            r: function (v) { return tells(v, v.sp6) ? '你走出了古堡，吊桥就在眼前。' : '你走出那道门，门外什么都没有。'; },
            why: function (v) { return liarNote(v) + v.sp6 + '说的是谎话。'; } },
          { t: function (v) { return '和' + v.sp6 + '说的反着走'; }, bad: function (v) { return tells(v, v.sp6); },
            r: function (v) { return tells(v, v.sp6) ? '你走出那道门，门外什么都没有。' : '吊桥就在眼前。' + v.sp6 + '在你身后冷冷地看着。'; },
            why: function (v) { return liarNote(v) + v.sp6 + '说的是真话。'; } }
        ] },
      { id: 'gate2', L: 3, title: '吊桥前', place: '吊桥',
        text: ['吊桥已经放下了一半，晨光从桥那头照过来。', '你身后，城堡大厅的蜡烛忽然全部熄灭；吊桥边的一盏风灯也灭了。黑暗里，有人在你身后轻轻说：“客人，您的大衣忘了拿。”'],
        ch: [
          { t: '站在原地不动，等那盏风灯重新亮起', r: '你一动不动。过了好一会儿，有人在桥头划亮火柴，风灯重新燃起。你身后，再也没有声音。你踏上了吊桥。' },
          { t: '不回头，不接话，站定等灯', r: '片刻后，风灯“噗”地重新燃起，你身后空无一人。你走过了吊桥。' },
          { t: '趁着天还没全亮，摸黑冲过吊桥', bad: true, r: '吊桥没有放到底。你冲到桥尽头，脚下踩空了。',
            why: function () { return RL('candle') + '灯灭时不能走动，哪怕出口就在眼前。'; } },
          { t: '转身去拿大衣', bad: true, r: '你转身，走了两步。黑暗里递给你大衣的那只手，冰冷而柔软。',
            why: function () { return RL('candle'); } }
        ] }
    ]
  });
})();
