/* 第四重门 · 雾隐村（民俗 · 找出画皮）
   机制：村中祭俗禁忌 +“画皮”识别。村里有一个东西披着人皮混在村民里；它有三个破绽（每局随机抽取哪三个），
   由前面的事件逐条透露（跨事件线索），中后段要靠这些破绽认出它。
   每局随机：画皮是谁、它的破绽、祭品颜色、守夜的时辰。 */
'use strict';
(function () {
  var VIL = ['阿婆', '货郎', '族长', '哑巴姑娘', '猎户', '小石头'];
  /* 破绽：key、描述、在某个村民身上的表现 */
  var TELL = {
    shadow: { h: '它没有影子', show: function (n) { return n + '站在灯笼底下，脚边空空的，什么影子都没有'; }, norm: function (n) { return n + '站在灯笼底下，脚边拖着一道歪歪斜斜的影子'; } },
    left: { h: '它只用左手', show: function (n) { return n + '端碗、递东西、指路，用的全是左手，右手一直缩在袖子里'; }, norm: function (n) { return n + '用右手接过东西，动作自然'; } },
    blink: { h: '它从不眨眼', show: function (n) { return n + '一直盯着你看，你数了很久，它的眼皮一次都没有眨过'; }, norm: function (n) { return n + '揉了揉眼睛，被烟熏得直眨眼'; } },
    salt: { h: '它不敢碰盐', show: function (n) { return n + '看见桌上的盐罐，脸色一变，把它推得远远的'; }, norm: function (n) { return n + '往汤里撒了一大把盐'; } },
    dog: { h: '狗见了它会夹着尾巴躲开', show: function (n) { return '村口的黄狗看见' + n + '，夹着尾巴呜咽着钻进了草垛'; }, norm: function (n) { return '村口的黄狗摇着尾巴往' + n + '腿上蹭'; } }
  };
  var TK = Object.keys(TELL);
  var CUSTOM = {
    name: '一、入夜后有人在背后叫你的名字，不要回头，也不要答应。',
    red: '二、村里办白事，不要穿红，也不要接别人递来的红色东西。',
    mirror: '三、出殡的队伍经过时，背过身去，不要看棺材。',
    door: '四、夜里有人敲门，要先问“你是哪家的”。答得出自家姓氏的才是人。（雾隐村只有三姓：陈、吴、秦。）',
    well: '五、村口那口老井是封着的。井里有人求救，不要掀开井盖。',
    rice: '六、吃饭时要先给灶王爷留一碗，筷子横放在碗上，不要竖插。'
  };
  function CU(k) { return '村俗' + CUSTOM[k]; }
  function tellNote(v, i) { return TELL[v.tells[i]].h; }
  function clueOf(v, i) { return '破绽' + '一二三'[i] + '：' + tellNote(v, i) + '。'; }

  GAME.world({
    id: 'village', no: 4, name: '雾隐村', genre: '民俗 · 识破画皮', accent: '#c9a45c', glyph: '村',
    blurb: '村里多了一个人。它有三处破绽，一处一处地显出来。',
    outro: '雾散了。你回头看，山坳里根本没有村子，只有一片长满野坟的荒坡。',
    draw: [2, 6, 1, 1],
    setup: function (R) {
      var tells = R.shuffle(TK).slice(0, 3);
      var vil = R.shuffle(VIL);
      return { tells: tells, pi: vil[0], others: vil.slice(1), surname: R.pick(['陈', '吴', '秦']), fake: R.pick(['王', '李', '张', '赵']), seat: R.int(2) };
    },
    intro: function (v) {
      return [
        '你背着一个旧帆布包，站在一座被浓雾裹住的山村口。石碑上刻着三个字：雾隐村。',
        '“副本【雾隐村】。村里混进了一张‘画皮’。存活至头七结束，并在送灵时认出它。”',
        '村口的老人塞给你一张黄纸，上面写着村里的老规矩。他压低声音：“那东西装得再像，也藏不住三处破绽。你留心看，一处一处会露出来的。”'
      ];
    },
    notes: function () {
      return [{ h: '雾隐村 · 村俗', li: Object.keys(CUSTOM).map(function (k) { return CUSTOM[k]; }) },
        { h: '老人的话', li: ['画皮装得再像，也藏不住三处破绽，会一处一处露出来。'] }];
    },
    events: [
      /* ── 开局：线索 1 ── */
      { id: 'funeral', L: 0, title: '出殡', place: '村道',
        gives: [{ k: 't0', h: '破绽一', t: function (v) { return [clueOf(v, 0) + '（出殡那天，你亲眼看见棺材里那东西露了相。）']; } }],
        text: function (v) {
          return ['唢呐声由远及近，一支白衣送殡的队伍从村道上走来，八个汉子抬着一口黑漆棺材。', '棺材盖没有钉严，你听见里面有指甲刮木头的声音。风掀开一角白布——你瞥见了一样东西，让你心头一凉：那东西' + tellNote(v, 0) + '。'];
        },
        ch: [
          { t: '背过身去，等队伍走过', r: '唢呐声从你背后经过，刮木头的声音也跟着远去了。' },
          { t: '转身面朝墙站好，闭上眼睛', r: '队伍过去了。你睁开眼，墙上多了一道指甲印。' },
          { t: '盯着棺材，看清里面到底是什么', bad: true, r: '你看着棺材，棺材盖慢慢滑开了。里面躺着的人，也在看着你。',
            why: function () { return CU('mirror'); } },
          { t: '跟上队伍，看看棺材抬去哪里', bad: true, r: '你跟着走了几步，抬棺的汉子们同时回头。他们都没有脸。',
            why: function () { return CU('mirror') + '跟着队伍走，就免不了看棺材。'; } }
        ] },
      { id: 'redthread', L: 0, first: true, title: '红绳', place: '村口',
        gives: [{ k: 't0', h: '破绽一', t: function (v) { return [clueOf(v, 0) + '（村口老人临死前告诉你的。）']; } }],
        text: function (v) {
          return ['村口的老人拉住你，往你手里塞了一根红绳：“系上，辟邪。”', '他咳了两声，又凑近你耳边：“记住，那东西头一处破绽是——' + tellNote(v, 0) + '。”', '远处正在办白事，哀乐隐约。'];
        },
        ch: [
          { t: '把红绳还给他，摇头说不要', r: '老人愣了愣，把红绳收了回去，叹了口气：“你倒是懂规矩。”' },
          { t: '不伸手接，道谢后走开', r: '红绳掉在地上，像一条死蛇。你没有捡。' },
          { t: '接过来系在手腕上', bad: true, r: '红绳一系上就勒紧了，越勒越紧，勒进肉里。老人在你身后咯咯地笑。',
            why: function () { return CU('red') + '村里正在办白事。'; } },
          { t: '接过来，揣进口袋里', bad: true, r: '口袋里的红绳整夜都在动。第二天早上，它缠住了你的脖子。',
            why: function () { return CU('red') + '揣进口袋也是接了。'; } }
        ] },
      { id: 'callname', L: 0, title: '雾里有人叫你', place: '村道',
        text: ['天黑了。你一个人走在回借宿人家的路上，雾浓得看不见脚下。', '身后有人喊你的名字，一声，两声，是你最熟悉的声音。'],
        ch: [
          { t: '不回头，不出声，加快脚步往前走', r: '那声音跟了你很远，在你推开院门的一刻，戛然而止。' },
          { t: '捂住耳朵，盯着脚下的路一直走', r: '声音越来越近，几乎贴在你后脑勺上——然后不见了。' },
          { t: '回头看看是谁', bad: true, r: '你回过头。雾里站着一个人，长着你的脸，正对着你张开嘴。',
            why: function () { return CU('name'); } },
          { t: '不回头，只应一声“谁？”', bad: true, r: '“是我呀，”那声音笑了，“你答应了。”一只手搭上了你的肩膀。',
            why: function () { return CU('name') + '回头和答应都不行。'; } }
        ] },
      { id: 'well', L: 0, title: '老井', place: '村口',
        text: ['村口有一口老井，井口压着一块刻满符文的石盖。', '井底传来一个孩子的哭声：“救命……我掉下来了……谁拉我一把……”'],
        ch: [
          { t: '绕开老井走', r: '哭声在你身后渐渐变成了笑声。' },
          { t: '去找村里人，告诉他们井里有声音', r: '村里人听了只是摇头：“那口井，封了三十年了。”' },
          { t: '推开石盖，把绳子放下去', bad: true, r: '石盖挪开一道缝，井底的哭声停了。一只湿漉漉的手抓住了你的绳子——然后是你的手。',
            why: function () { return CU('well'); } },
          { t: '挪开一点点石盖，看看井底是不是真有孩子', bad: true, r: '缝隙里涌出一股腥臭的黑水，水里浮起一张孩子的脸，咧开嘴对你笑。',
            why: function () { return CU('well') + '挪开一点也是掀开。'; } }
        ] },

      /* ── 中段：线索 2、3 + 村俗 ── */
      { id: 'dinner', L: 1, title: '晚饭', place: '借宿的人家',
        gives: [{ k: 't1', h: '破绽二', t: function (v) { return [clueOf(v, 1) + '（饭桌上灶王爷的碗被打翻那一刻，你看见的。）']; } }],
        text: function (v) {
          return ['借宿的人家摆了一桌饭。主人家给你盛了满满一碗，筷子递到你手上。', '灶台上方的灶王爷画像下，空着一只碗。', '饭吃到一半，屋外闪过一个影子。主人家的小孙子小声说：“奶奶说，村里那个东西——' + tellNote(v, 1) + '。”'];
        },
        ch: [
          { t: '先盛一碗供在灶王爷前，筷子横放在碗上', r: '主人家点了点头，脸色缓和下来：“是个懂事的后生。”' },
          { t: '学着主人家的样子，给灶王爷留碗、横放筷子，再吃', r: '灶台上的油灯跳了一下，像是有人在笑。' },
          { t: '饿坏了，端起碗就吃', bad: true, r: '你吃了一口，灶台上的灶王爷画像流下了两行黑水。屋里的灯全灭了。',
            why: function () { return CU('rice'); } },
          { t: '给灶王爷盛一碗，把筷子竖插在饭上', bad: true, r: '主人家脸色煞白：“竖插筷子……那是给死人上香！”门外，有什么东西闻着香味来了。',
            why: function () { return CU('rice') + '筷子要横放，不能竖插。'; } }
        ] },
      { id: 'knock', L: 1, title: '叩门', place: '借宿的人家',
        text: ['半夜，院门被敲响了：笃、笃、笃。', '“开开门，我是隔壁的，来借点盐。”'],
        ch: [
          { t: '隔着门问：“你是哪家的？”', r: function (v) { return '门外安静了一会儿：“' + v.fake + '家的。”你没有开门——雾隐村只有陈、吴、秦三姓。门外的东西挠了一夜门板。'; } },
          { t: '先问“你是哪家的”，听它怎么答', r: function (v) { return '“我……我是' + v.fake + '家的呀。”村里根本没有' + v.fake + '姓。你顶住了门，一直到鸡叫。'; } },
          { t: '邻居借盐而已，开门', bad: true, r: '门外站着一个没有脸的人，手里端着一只空碗：“盐不够，借你的血吧。”',
            why: function () { return CU('door') + '你没有先问它是哪家的。'; } },
          { t: '不出声，从门缝往外看', bad: true, r: '门缝外面，也有一只眼睛在往里看。',
            why: function () { return CU('door') + '要先开口问“你是哪家的”，答出三姓之一的才是人。'; } }
        ] },
      { id: 'knock2', L: 1, title: '又是叩门', place: '借宿的人家',
        text: ['又有人敲门，这回敲得又快又急：“快开门！族长让我来叫你去祠堂，出大事了！”', '门外的声音是个年轻男人，喘得很厉害。'],
        ch: [
          { t: '隔着门问：“你是哪家的？”答对了再开门', r: function (v) { return '“' + v.surname + '家的！' + v.surname + '家老三！”他答得又快又急。你开了门，他的影子好好地拖在地上。“快走吧，族长等着呢。”'; } },
          { t: '先问清“你是哪家的”，听他答完再跟他走', r: function (v) { return '“' + v.surname + '家的！”三姓之一。你打开门，跟着他走进了雾里，一路平安到了祠堂。'; } },
          { t: '听着挺急，不问了，直接开门', bad: true, r: '门外确实站着一个喘着粗气的年轻人。可你没问那句话——他身后的雾里，还跟着一个东西，也被你一并“请”进了门。',
            why: function () { return CU('door') + '不管门外是谁，规矩是先问“你是哪家的”，你没问就开了门。'; } },
          { t: '不出声，先从门缝里看看是谁', bad: true, r: '门缝外面，有一只眼睛也正贴着往里看。那不是年轻人的眼睛。',
            why: function () { return CU('door') + '要先开口问，而不是偷看。'; } }
        ] },
      { id: 'hall', L: 1, title: '祠堂', place: '陈氏祠堂',
        gives: [{ k: 't1', h: '破绽二', t: function (v) { return [clueOf(v, 1) + '（族长在祠堂里亲口说的。）']; } }],
        text: function (v) {
          return ['祠堂里点着一排白蜡烛。族长坐在供桌后面，面色阴沉：“村里进了画皮，已经害了两条人命。”', '“我只知道一样：那东西' + tellNote(v, 1) + '。”他说完，指了指供桌上的红布包：“这是镇物，你拿去。”'];
        },
        ch: [
          { t: '谢过族长，但不接红布包', r: '族长盯着你看了很久，把红布包收了回去：“好，你记得规矩。”' },
          { t: '请族长把镇物换个白布包着再给你', r: '族长一愣，随即笑了，扯下红布，换上一块白麻：“是我糊涂了。”' },
          { t: '双手接过红布包', bad: true, r: '红布包在你手里越来越沉，布里渗出了血。族长低着头笑了起来——他也是假的吗？已经来不及想了。',
            why: function () { return CU('red') + '红布包也是红色的东西。'; } },
          { t: '接过来，打开看看里面是什么', bad: true, r: '红布展开，里面是一张人皮，眉眼正是你。',
            why: function () { return CU('red'); } }
        ] },
      { id: 'night', L: 1, title: '守灵', place: '灵堂',
        gives: [{ k: 't2', h: '破绽三', t: function (v) { return [clueOf(v, 2) + '（守灵时，死者托梦告诉你的。）']; } }],
        text: function (v) {
          return ['你被安排守灵。灵堂里只有一盏长明灯，棺材停在正中。', '后半夜，你迷迷糊糊听见棺材里有人说话：“我是被它害死的……你记着，它' + tellNote(v, 2) + '……”', '然后，身后有人轻轻叫你的名字。'];
        },
        ch: [
          { t: '盯着长明灯，一动不动，不理身后', r: '叫声停了。长明灯的火苗晃了晃，又稳了下来。' },
          { t: '闭上眼，默念死者告诉你的话', r: '你把那句话念了三十遍，记得死死的。身后的声音不知何时消失了。' },
          { t: '回头看看是谁', bad: true, r: '你回头。长明灯灭了。',
            why: function () { return CU('name'); } },
          { t: '小声应了一句“在呢”', bad: true, r: '“在呢？”声音笑了，“那就一直在吧。”你再也站不起来了。',
            why: function () { return CU('name'); } }
        ] },
      { id: 'mute', L: 1, title: '哑巴姑娘', place: '溪边',
        gives: [{ k: 't2', h: '破绽三', t: function (v) { return [clueOf(v, 2) + '（哑巴姑娘在沙地上写给你的。）']; } }],
        text: function (v) {
          return ['溪边，哑巴姑娘拽住你的衣角，用树枝在沙地上写了几个字：', '“它' + tellNote(v, 2) + '。”', '写完，她把一朵红色的山茶花塞到你手里，转身跑了。'];
        },
        ch: [
          { t: '记住沙上的字，把山茶花放回溪边', r: '山茶花顺着溪水漂走了。你把沙地上的字抹平，记在了心里。' },
          { t: '记下那几个字，花不接，任它掉在地上', r: '红花落在沙上，花瓣一片片发黑。' },
          { t: '把花别在衣襟上，姑娘的心意不能辜负', bad: true, r: '那朵花在你胸口慢慢绽开，根须扎进了你的肉里。',
            why: function () { return CU('red') + '红色的山茶花也是红色的东西。'; } },
          { t: '握着花追上去，问她到底是谁', bad: true, r: '她停下来，回头——那不是哑巴姑娘。真正的哑巴姑娘，在你身后很远的地方哭。',
            why: function () { return CU('red') + '你接了红花，还攥着不放。'; } }
        ] },
      /* 识破：需要已知的破绽 */
      { id: 'meet1', L: 1, title: '两个人', place: '村道', needs: ['t0'],
        text: function (v) {
          return ['你在村道上遇到两个人，都说要带你去族长家。', TELL[v.tells[0]].show(v.pi) + '；', TELL[v.tells[0]].norm(v.others[0]) + '。'];
        },
        ch: [
          { t: function (v) { return '跟' + v.others[0] + '走'; }, r: function (v) { return v.others[0] + '领着你走了一段路，到了族长家门口。回头看时，' + v.pi + '已经不见了。'; } },
          { t: '谁也不跟，自己去', r: '你独自穿过浓雾，找到了族长家。' },
          { t: function (v) { return '跟' + v.pi + '走'; }, bad: true, r: function (v) { return v.pi + '领着你越走越偏，走进了一片坟地。它转过身，脸皮慢慢滑了下来。'; },
            why: function (v) { return clueOf(v, 0) + '而' + TELL[v.tells[0]].show(v.pi) + '。'; } },
          { t: '两个都跟着，人多安全', bad: true, r: function (v) { return '走着走着，' + v.others[0] + '不见了。只剩下' + v.pi + '，它的手越攥越紧。'; },
            why: function (v) { return clueOf(v, 0) + '而' + TELL[v.tells[0]].show(v.pi) + '，它就是画皮。'; } }
        ] },
      { id: 'meet2', L: 1, title: '借火', place: '晒谷场', needs: ['t1'],
        text: function (v) {
          return ['晒谷场上，' + v.others[1] + '和' + v.pi + '正坐着歇脚，都朝你招手，要你过去坐坐。', TELL[v.tells[1]].show(v.pi) + '；', TELL[v.tells[1]].norm(v.others[1]) + '。'];
        },
        ch: [
          { t: function (v) { return '坐到' + v.others[1] + '身边'; }, r: function (v) { return v.others[1] + '递给你一碗凉茶，絮絮叨叨地讲村里的事。' + v.pi + '坐在对面，一直看着你。'; } },
          { t: '推说有事，离开晒谷场', r: '你转身离开。身后有一道目光一直跟到你拐过墙角。' },
          { t: function (v) { return '坐到' + v.pi + '身边'; }, bad: true, r: function (v) { return v.pi + '挪过来，和你挨得很近，近得你能闻到它皮下面的腐臭味。'; },
            why: function (v) { return clueOf(v, 1) + '而' + TELL[v.tells[1]].show(v.pi) + '。'; } },
          { t: function (v) { return '跟' + v.pi + '单独去后面的草垛说话'; }, bad: true, r: '草垛后面没有人看得见。它终于不用再装了。',
            why: function (v) { return clueOf(v, 1) + '而' + TELL[v.tells[1]].show(v.pi) + '。'; } }
        ] },
      { id: 'meet3', L: 1, title: '送饭', place: '村道', needs: ['t2'],
        text: function (v) {
          return ['你帮主人家给地里的人送饭。路上碰见' + v.others[2] + '和' + v.pi + '，两人都说肚子饿了。', TELL[v.tells[2]].show(v.pi) + '；', TELL[v.tells[2]].norm(v.others[2]) + '。'];
        },
        ch: [
          { t: function (v) { return '把饭分给' + v.others[2]; }, r: function (v) { return v.others[2] + '狼吞虎咽地吃完，抹了抹嘴：“谢谢啊后生。”' + v.pi + '没说话，转身走了。'; } },
          { t: '谁都不给，饭要送到地里', r: '你护着饭篮绕开了他们。' },
          { t: function (v) { return '把饭分给' + v.pi; }, bad: true, r: '它接过饭篮，没有吃饭，只是一直盯着你的手腕，咽着口水。',
            why: function (v) { return clueOf(v, 2) + '而' + TELL[v.tells[2]].show(v.pi) + '。'; } },
          { t: function (v) { return '让' + v.pi + '帮你把饭送去地里'; }, bad: true, r: '它接过饭篮，笑着说：“地里的人？我早就吃过了。”',
            why: function (v) { return clueOf(v, 2) + '而' + TELL[v.tells[2]].show(v.pi) + '。'; } }
        ] },
      { id: 'procession', L: 1, title: '夜里的队伍', place: '借宿人家的窗边',
        text: ['半夜，窗外传来唢呐声。你从窗缝里看出去——一支送殡的队伍正经过院门，没有人举火把，抬棺的人脚不沾地。', '棺材经过窗前时，停住了。'],
        ch: [
          { t: '背过身，靠着墙坐下', r: '你背对着窗户坐了很久。唢呐声终于又响起来，慢慢远去。' },
          { t: '离开窗边，钻进被窝蒙住头', r: '被子外面有什么东西在窗纸上刮了一下，又一下，然后队伍走远了。' },
          { t: '继续从窗缝里盯着，看它要干什么', bad: true, r: '棺材盖慢慢推开了一道缝。缝里，一只眼睛和你对上了。',
            why: function () { return CU('mirror'); } },
          { t: '推开窗，看清楚抬棺的是谁', bad: true, r: '窗一开，所有抬棺的人同时转过头来。',
            why: function () { return CU('mirror'); } }
        ] },
      { id: 'redwed', L: 1, title: '红衣', place: '借宿的人家',
        text: ['主人家的媳妇捧着一件大红色的褂子进来：“你那件衣服都被雾打湿了，换上这件吧，是我出嫁时穿的。”', '村东头，白事的哀乐还没停。'],
        ch: [
          { t: '谢过她，说自己的衣服烤一烤就干', r: '媳妇“哦”了一声，把红褂子抱了回去，眼神有些失望。' },
          { t: '婉拒，借一件素色的旧衣裳', r: '她翻出一件灰布褂子给你。你换上，觉得暖和多了。' },
          { t: '恭敬不如从命，换上红褂子', bad: true, r: '红褂子贴着皮肤，越来越紧。你低头一看，袖口里伸出来的，不是你的手。',
            why: function () { return CU('red') + '村里正在办白事。'; } },
          { t: '收下红褂子，先挂起来不穿', bad: true, r: '半夜，那件红褂子自己从衣架上爬了下来，钻进了你的被窝。',
            why: function () { return CU('red') + '收下就是接了。'; } }
        ] },

      /* ── 头七夜 ── */
      { id: 'seventh', L: 2, title: '头七', place: '借宿的人家',
        text: ['头七夜。雾比哪一天都浓。', '院门被敲响了，门外的声音很熟悉：“是我啊，你开开门。”同一时刻，屋后传来一个孩子的声音，在叫你的名字。'],
        ch: [
          { t: '不回头看屋后，隔着院门问：“你是哪家的？”', r: '门外的声音迟疑了：“我……”它答不上来。你顶住门，一直到天亮。' },
          { t: '先捂住耳朵不理屋后，再对门外问“你是哪家的”', r: '门外的东西答不出姓氏，叹着气走了。屋后的声音也渐渐散了。' },
          { t: '听声音很熟，直接开门', bad: true, r: '门外站着的人，穿着你的衣服，长着你的脸。',
            why: function () { return CU('door'); } },
          { t: '回头应一声屋后的孩子', bad: true, r: '你回头。孩子就站在你身后，仰着头：“你答应了。”',
            why: function () { return CU('name'); } }
        ] },
      { id: 'seventh2', L: 2, title: '灵前', place: '灵堂',
        text: ['头七夜，你又一次守灵。供桌上摆着一碗饭，一双筷子竖插在饭里。', '棺材里传来轻轻的叩击声。'],
        ch: [
          { t: '把竖插的筷子拔出来，横放在碗上', r: '叩击声停了。长明灯的火苗高了一截。' },
          { t: '换一碗新饭，筷子横放，供在灵前', r: '你摆好新饭。棺材里传来一声长长的叹息，像是终于放下了什么。' },
          { t: '不去管那碗饭，盯着棺材看它会不会动', bad: true, r: '棺材盖动了。你一直看着它，看着它完全打开。',
            why: function () { return CU('mirror') + '不能看棺材；那碗饭的筷子竖插着，也不合规矩。'; } },
          { t: '再拿一双筷子竖插进去，凑成一对', bad: true, r: '两双筷子竖在饭上，像两炷香。棺材盖“砰”地弹开了。',
            why: function () { return CU('rice'); } }
        ] },

      /* ── 送灵：认出画皮 ── */
      { id: 'final', L: 3, title: '送灵', place: '村口', needs: ['t0', 't1'],
        text: function (v) {
          var a = v.others.slice(0, 2);
          return ['天亮了，雾淡了些。村里人聚在村口送灵，你得在出村前认出那张画皮。', '人群里，' + a[0] + '、' + a[1] + '和' + v.pi + '站在最前面。', TELL[v.tells[0]].show(v.pi) + '；' + TELL[v.tells[1]].show(v.pi) + '。'];
        },
        ch: [
          { t: function (v) { return '指着' + v.pi + '：“画皮是它。”'; }, r: function (v) { return '众人回头看向' + v.pi + '。它的脸皮一阵抽搐，从额头裂开一道缝，簌簌地往下掉。雾，散了。'; } },
          { t: function (v) { return '端起一碗盐水，泼向' + v.pi; }, r: function (v) { return v.pi + '惨叫一声，人皮像蜡一样化开，露出底下一团黑雾。黑雾被风一吹，散了。'; } },
          { t: function (v) { return '指着' + v.others[0] + '：“是它。”'; }, bad: true, r: function (v) { return v.others[0] + '愣住了，满脸委屈。你身后，' + v.pi + '轻轻贴了上来。'; },
            why: function (v) { return clueOf(v, 0) + clueOf(v, 1) + '这两处破绽都出现在' + v.pi + '身上。'; } },
          { t: function (v) { return '指着' + v.others[1] + '：“是它。”'; }, bad: true, r: function (v) { return '村里人把' + v.others[1] + '按倒在地。人群散开时，' + v.pi + '已经站在了你身边。'; },
            why: function (v) { return clueOf(v, 0) + clueOf(v, 1) + '这两处破绽都出现在' + v.pi + '身上。'; } }
        ] },
      { id: 'final2', L: 3, title: '出村', place: '村口石碑', needs: ['t2'],
        text: function (v) {
          return ['雾散了大半，村口的石碑露了出来。只要走过石碑，你就能离开。', '有人要送你一程——' + v.others[3] + '和' + v.pi + '都说认得出山的路。', TELL[v.tells[2]].show(v.pi) + '；' + TELL[v.tells[2]].norm(v.others[3]) + '。'];
        },
        ch: [
          { t: function (v) { return '跟' + v.others[3] + '出村'; }, r: function (v) { return v.others[3] + '把你送到石碑外，挥挥手：“走吧，别回头。”你没有回头。'; } },
          { t: '谢绝两人，自己走过石碑', r: '你一个人走过石碑。身后的雾里，有人叫了你一声，你没有答应。' },
          { t: function (v) { return '跟' + v.pi + '出村'; }, bad: true, r: function (v) { return v.pi + '领着你走过石碑，又走回了村口——石碑上的“雾隐村”三个字，变成了你的名字。'; },
            why: function (v) { return clueOf(v, 2) + '而' + TELL[v.tells[2]].show(v.pi) + '。'; } },
          { t: '两个人一起，互相照应', bad: true, r: function (v) { return '走到半路，' + v.others[3] + '掉队了。' + v.pi + '牵起你的手：“就剩我们俩了。”'; },
            why: function (v) { return clueOf(v, 2) + '而' + TELL[v.tells[2]].show(v.pi) + '，它就是画皮。'; } }
        ] }
    ]
  });
})();
