/* 十重门 · 数据注册表（须最先加载） */
'use strict';
(function (root) {
  var G = root.GAME = { worlds: [], STEPS: 10 };

  /* 世界注册：按 no 排序 */
  G.world = function (w) {
    G.worlds.push(w);
    G.worlds.sort(function (a, b) { return a.no - b.no; });
  };

  /* 可复现随机数：mulberry32 */
  G.rng = function (seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var R = {
      f: next,
      int: function (n) { return Math.floor(next() * n); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      shuffle: function (arr) {
        var a2 = arr.slice();
        for (var i = a2.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)); var t = a2[i]; a2[i] = a2[j]; a2[j] = t; }
        return a2;
      },
      coin: function () { return next() < 0.5; }
    };
    return R;
  };

  /* 中文数字 */
  G.CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
})(typeof window !== 'undefined' ? window : globalThis);
