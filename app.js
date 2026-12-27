/* ============================================================
   دفتر هاجر — التطبيق
   مسارات بالهاش، كل حاجة بتتحفظ على الجهاز نفسه.
   ============================================================ */
(function () {
  var S = window.SITE, MCQ = window.MCQ, TF = window.TF, CASES = window.CASES,
      SUMMARY = window.SUMMARY, LESSONS = window.LESSONS || [], ENTRIES = window.ENTRIES || [];
  var KEY = 'hagar-daftar-v1';
  var ST = load();
  var app = document.getElementById('app');

  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); d.mcq = d.mcq || {}; d.tf = d.tf || {}; d.entries = d.entries || {}; return d; }
    catch (e) { return { mcq: {}, tf: {}, entries: {} }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function num(v) { return v.toLocaleString('en-US'); }
  var ICONS = {
    home: '<path d="M3 10.6 12 3.2l9 7.4V20a1 1 0 0 1-1 1h-5.2v-6.6H9.2V21H4a1 1 0 0 1-1-1z"/>',
    quiz: '<path d="M4 5.5h9M4 12h6.5M4 18.5h5"/><path d="m14.6 16.4 2.4 2.4 4.2-4.6"/>',
    list: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><path d="M3.5 9.6h17M9.4 9.6v9.9"/>',
    book: '<path d="M12 6.4C10.6 5 8.4 4.3 4.6 4.3v13.1c3.8 0 6 .7 7.4 2.1 1.4-1.4 3.6-2.1 7.4-2.1V4.3c-3.8 0-6 .7-7.4 2.1z"/><path d="M12 6.4v13.1"/>',
    star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z"/>',
    moon: '<path d="M20.4 14.6A8.6 8.6 0 1 1 9.4 3.6a7 7 0 0 0 11 11z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>',
    back: '<path d="M15 5.5 8.5 12 15 18.5"/>',
    pen: '<path d="M4 20h4.2L19 9.2a2.2 2.2 0 0 0 0-3.1l-1.1-1.1a2.2 2.2 0 0 0-3.1 0L4 15.8z"/><path d="m14.6 6.2 3.2 3.2"/>'
  };
  function ic(n, s) {
    s = s || 18;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="display:block">' + (ICONS[n] || '') + '</svg>';
  }

  var TOTALQ = MCQ.length + TF.length;
  function answered() { return Object.keys(ST.mcq).length + Object.keys(ST.tf).length; }
  function correctCount() {
    var c = 0;
    MCQ.forEach(function (q) { if (ST.mcq[q.id] === q.a) c++; });
    TF.forEach(function (q) { if (ST.tf[q.id] === (q.a ? 1 : 0)) c++; });
    return c;
  }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }

  /* ---------------- chrome ---------------- */
  function topbar(o) {
    o = o || {};
    var p = o.pct || 0;
    return '<div class="top"><div class="row"><div>' +
      (o.back ? '<button class="back" data-go="' + o.back + '">' + ic('back', 13) + 'رجوع</button>' : '') +
      '</div><div style="text-align:left"><div class="brand">' + esc(o.title || S.name) + '</div>' +
      '<div class="who">' + esc(o.sub || S.tagline) + '</div></div>' +
      '<button class="ico-btn" id="themebtn" aria-label="الوضع الليلي">' + ic('moon', 17) + '</button></div>' +
      (o.bar === false ? '' : '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<div class="meta"><span>' + esc(o.left || '') + '</span><span>' + esc(o.right || '') + '</span></div>') +
      '</div>';
  }
  function tabs(active) {
    var t = [['#/', 'الرئيسية', 'home', 'home'], ['#/entries', 'القيود', 'pen', 'entries'],
             ['#/lessons', 'الدروس', 'book', 'lessons'], ['#/q', 'الأسئلة', 'quiz', 'q'],
             ['#/cases', 'الحالات', 'list', 'cases'], ['#/summary', 'التلخيص', 'star', 'summary']];
    return '<nav class="tabs">' + t.map(function (x) {
      return '<button class="tab ' + (active === x[3] ? 'on' : '') + '" data-go="' + x[0] + '"><i>' + ic(x[2], 19) + '</i>' + x[1] + '</button>';
    }).join('') + '</nav>';
  }
  function sitefoot() {
    return '<div class="sitefoot">' + esc(S.dev) + '<br>ملزمة المحاسبة · الموقع بيحفظ تقدمك على جهازك</div>';
  }
  function paint(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var b = document.getElementById('themebtn');
    if (b) b.onclick = toggleTheme;
  }
  function toggleTheme() {
    var d = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', d ? 'light' : 'dark');
    try { localStorage.setItem(KEY + '-theme', d ? 'light' : 'dark'); } catch (e) {}
  }
  (function initTheme() {
    try { var t = localStorage.getItem(KEY + '-theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}
  })();

  /* ---------------- router ---------------- */
  function route() {
    var raw = location.hash.replace(/^#\/?/, '');
    var p = raw.split('/').filter(Boolean);
    if (!p.length) return home();
    if (p[0] === 'q') return p[1] ? question(p[1], parseInt(p[2], 10) || 1) : qhub();
    if (p[0] === 'cases') return cases();
    if (p[0] === 'case') return caseView(p[1]);
    if (p[0] === 'summary') return summary();
    if (p[0] === 'lessons') return lessons();
    if (p[0] === 'entries') return entries();
    if (p[0] === 'entry') return entryView(p[1]);
    if (p[0] === 'lesson') return lessonView(p[1]);
    if (p[0] === 'exam') return p[1] === 'q' ? examQ() : p[1] === 'r' ? examResult() : examStart();
    return home();
  }
  window.addEventListener('hashchange', route);

  /* ---------------- 01 home ---------------- */
  function nextStep() {
    for (var i = 0; i < MCQ.length; i++) if (!(MCQ[i].id in ST.mcq)) return { go: '#/q/mcq/' + (i + 1), label: 'سؤال ' + (i + 1) + ' اختيار من متعدد' };
    for (var j = 0; j < TF.length; j++) if (!(TF[j].id in ST.tf)) return { go: '#/q/tf/' + (j + 1), label: 'عبارة ' + (j + 1) + ' صح أو خطأ' };
    return { go: '#/cases', label: 'الحالات العملية' };
  }
  function home() {
    var ans = answered(), cor = correctCount(), nx = nextStep(), p = pct(cor, TOTALQ);
    var fresh = ans === 0;
    var body = '' +
      '<div class="hero rise">' +
        '<div class="ring" style="background:conic-gradient(var(--accent) ' + p + '%, var(--line) 0)"><div>' + p + '%<small>إجابة صح من ' + TOTALQ + '</small></div></div>' +
        '<div><h1>' + (fresh ? 'ابدئي من أول سؤال' : 'كمّلي من مكانك') + '</h1>' +
        '<p>' + (fresh ? 'المنهج كله هنا: ' + MCQ.length + ' اختيار من متعدد، ' + TF.length + ' صح أو خطأ، و' + CASES.length + ' حالات محلولة، و' + LESSONS.length + ' دروس خطوة بخطوة.' : 'جاوبتي ' + ans + ' من ' + TOTALQ + '، وصح ' + cor + '.') + '</p>' +
        '<div class="nx">◈ ' + esc(nx.label) + '</div></div></div>' +

      '<div class="tiles rise" style="--d:1">' +
        tile('q', 'الأسئلة', 'مجاوب ' + ans + ' من ' + TOTALQ, pct(ans, TOTALQ), 'quiz', 'i3') +
        tile('cases', 'الحالات العملية', '3 حالات محلولة', -1, 'list', 'i2') +
        tile('summary', 'التلخيص', SUMMARY.length + ' أقسام', -1, 'star', 'i5') +
        tile('exam', 'امتحان', 'سريع أو كامل', -1, 'quiz', 'i4') +
      '</div>' +

      '<div class="card rise" style="--d:2" data-go="#/lessons"><div class="ic i1">' + ic('book', 18) + '</div><div><b>الدروس خطوة بخطوة</b><span>من القيد في اليومية لحد الميزانية، بخطوات مرقّمة وأمثلة محلولة بجداول.</span></div><div class="go">' + ic('back', 16) + '</div></div>' +
      '<div class="card rise" style="--d:3" data-go="#/entries"><div class="ic i2">' + ic('pen', 18) + '</div><div><b>اكتبي القيد بنفسك</b><span>' + ENTRIES.length + ' عملية، تكتبي القيد والموقع يصحح ويقولك الطرف الغلط فين.</span></div><div class="go">' + ic('back', 16) + '</div></div>' +
      sitefoot();

    paint(topbar({ pct: p, right: 'جاوبتي ' + ans + ' من ' + TOTALQ, left: fresh ? 'لسه ما بدأتيش' : 'آخر وقفة: ' + esc(nx.label) }) +
      '<main class="body">' + body + '</main>' + tabs('home') +
      '<div class="foot"><button class="primary" data-go="' + nx.go + '">' + (fresh ? 'ابدئي' : 'كمّلي') + ' — ' + esc(nx.label) + '</button>' +
      '<button class="ghost" data-go="#/exam">امتحان</button></div>');
  }
  function tile(route, name, sub, prog, glyph, cls) {
    return '<button class="tile" data-go="#/' + route + '"><div class="ic ' + cls + '">' + ic(glyph, 17) + '</div>' +
      '<b>' + name + '</b><span>' + sub + '</span>' +
      (prog >= 0 ? '<div class="sb"><i style="width:' + prog + '%"></i></div>' : '') + '</button>';
  }

  /* ---------------- 02 questions ---------------- */
  function qhub() {
    var mAns = Object.keys(ST.mcq).length, tAns = Object.keys(ST.tf).length;
    var mCor = 0, tCor = 0;
    MCQ.forEach(function (q) { if (ST.mcq[q.id] === q.a) mCor++; });
    TF.forEach(function (q) { if (ST.tf[q.id] === (q.a ? 1 : 0)) tCor++; });
    var body = '<h1 class="pt rise">الأسئلة</h1><p class="lead rise">أسئلة المنهج كاملة بالترتيب. كل إجابة بيطلع معاها السبب، والموقع بيحفظ اللي جاوبتيه.</p>' +
      '<button class="card rise" style="--d:1" data-go="#/exam"><div class="ic i4">' + ic('list', 17) + '</div><div><b>امتحان</b><span>10 أسئلة سريعة أو المنهج كله · النتيجة في الآخر</span></div><div class="go">' + ic('back', 16) + '</div></button>' +
      '<button class="card rise" style="--d:1" data-go="#/q/mcq/1"><div class="ic i3">' + ic('quiz',17) + '</div><div><b>اختيار من متعدد</b>' +
        '<span>' + mAns + ' من ' + MCQ.length + ' مجاوب · صح ' + mCor + '</span><div class="chips"><span class="chip">' + MCQ.length + ' سؤالًا</span>' +
        (mAns === MCQ.length ? '<span class="chip ok">خلصتيه</span>' : '') + '</div></div><div class="go">‹</div></button>' +
      '<button class="card rise" style="--d:2" data-go="#/q/tf/1"><div class="ic i1">' + ic('list',17) + '</div><div><b>صح أو خطأ</b>' +
        '<span>' + tAns + ' من ' + TF.length + ' مجاوب · صح ' + tCor + '</span><div class="chips"><span class="chip">' + TF.length + ' عبارة</span>' +
        (tAns === TF.length ? '<span class="chip ok">خلصتيه</span>' : '') + '</div></div><div class="go">‹</div></button>' +
      '<div class="why rise" style="--d:3"><b>ملاحظة</b>الإجابات كلها محلولة من قواعد المنهج نفسه، وكل واحدة مكتوب جنبها السبب عشان تراجعيها بنفسك.</div>' +
      sitefoot();
    paint(topbar({ title: 'الأسئلة', sub: S.name, back: '#/', pct: pct(answered(), TOTALQ), left: 'مجاوب ' + answered() + ' من ' + TOTALQ, right: 'صح ' + correctCount() }) +
      '<main class="body">' + body + '</main>' + tabs('q') +
      '<div class="foot"><button class="primary" data-go="#/q/mcq/1">ابدئي الاختيار من متعدد</button></div>');
  }

  function question(kind, n) {
    var list = kind === 'tf' ? TF : MCQ, q = list[n - 1];
    if (!q) return qhub();
    var prevGo = n > 1 ? '#/q/' + kind + '/' + (n - 1) : '#/q';
    var nextGo = n < list.length ? '#/q/' + kind + '/' + (n + 1) : '#/q';
    var stored = kind === 'tf' ? ST.tf[q.id] : ST.mcq[q.id];
    var has = stored !== undefined;
    var html = '<div class="qhead"><span>' + (kind === 'tf' ? 'صح أو خطأ' : 'اختيار من متعدد') + ' · ' + n + ' / ' + list.length + '</span>' +
      (q.topic ? '<span class="chip">' + esc(q.topic) + '</span>' : '') + '</div>';

    if (kind === 'tf') {
      var picked = has ? stored : null;
      var right = q.a ? 1 : 0;
      html += '<div class="qbox"><div class="qn">عبارة ' + q.n + '</div><div class="qt">' + esc(q.q) + '</div></div>' +
        '<div class="opts">' +
        tfOpt(q, 1, 'صح', picked, right) + tfOpt(q, 0, 'خطأ', picked, right) + '</div>';
    } else {
      html += '<div class="qbox"><div class="qn">سؤال ' + q.n + '</div><div class="qt">' + esc(q.q) + '</div></div>' +
        '<div class="opts">' + q.o.map(function (o, i) { return mcOpt(q, i, o, has ? stored : null); }).join('') + '</div>';
    }

    if (has) {
      var ok = kind === 'tf' ? (stored === (q.a ? 1 : 0)) : (stored === q.a);
      html += '<div class="verdict ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ إجابة صح' : '✕ الإجابة الصح: ' +
        (kind === 'tf' ? (q.a ? 'صح' : 'خطأ') : q.o[q.a])) + '</div>' +
        '<div class="why"><b>ليه؟</b>' + esc(q.why) + '</div>' +
        (kind !== 'tf' && window.WHYNOT && window.WHYNOT[q.id] ? '<div class="why" style="background:var(--surface);border-color:var(--line);color:var(--ink2)"><b style="color:var(--ink)">وليه الباقي غلط؟</b>' + esc(window.WHYNOT[q.id]) + '</div>' : '');
    }

    paint(topbar({ title: kind === 'tf' ? 'صح أو خطأ' : 'اختيار من متعدد', sub: S.name, back: '#/q', bar: true,
      pct: pct(n, list.length), left: 'سؤال ' + n, right: 'من ' + list.length }) +
      '<main class="body">' + html + '</main>' + tabs('q') +
      '<div class="foot">' +
      (has ? '<button class="primary" data-go="' + nextGo + '">' + (n < list.length ? 'اللي بعده' : 'خلصتي — ارجعي للأسئلة') + '</button>' : '') +
      '<button class="ghost" data-go="' + prevGo + '">السابق</button></div>');

    Array.prototype.forEach.call(document.querySelectorAll('[data-pick]'), function (b) {
      b.onclick = function () {
        var v = parseInt(b.getAttribute('data-pick'), 10);
        if (kind === 'tf') { if (ST.tf[q.id] === undefined) { ST.tf[q.id] = v; save(); } }
        else { if (ST.mcq[q.id] === undefined) { ST.mcq[q.id] = v; save(); } }
        route();
      };
    });
  }
  function mcOpt(q, i, text, picked) {
    var cls = 'opt';
    if (picked !== null && picked !== undefined) {
      if (i === q.a) cls += ' right';
      else if (i === picked) cls += ' wrong';
    }
    var dis = (picked !== null && picked !== undefined) ? ' disabled' : '';
    return '<button class="' + cls + '" data-pick="' + i + '"' + dis + '><span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(text) + '</span></button>';
  }
  function tfOpt(q, val, label, picked, right) {
    var cls = 'opt';
    if (picked !== null && picked !== undefined) {
      if (val === right) cls += ' right';
      else if (val === picked) cls += ' wrong';
    }
    var dis = (picked !== null && picked !== undefined) ? ' disabled' : '';
    return '<button class="' + cls + '" data-pick="' + val + '"' + dis + '><span class="k">' + (val ? '✓' : '✕') + '</span><span>' + label + '</span></button>';
  }

  /* ---------------- 03 cases ---------------- */
  function cases() {
    var body = '<h1 class="pt rise">الحالات العملية</h1><p class="lead rise">' + CASES.length + ' حالات عملية محلولة بالنص: القيود، والأستاذ، وميزان المراجعة، والقوائم.</p>' +
      CASES.map(function (c, i) {
        return '<button class="card rise" style="--d:' + (i + 1) + '" data-go="#/case/' + c.id + '"><div class="ic i2">' + (i + 1) + '</div><div><b>' + esc(c.title) + '</b>' +
          '<span>' + esc(c.lead.slice(0, 78)) + '…</span></div><div class="go">‹</div></button>';
      }).join('') + sitefoot();
    paint(topbar({ title: 'الحالات العملية', sub: S.name, back: '#/', pct: 0, bar: false }) +
      '<main class="body">' + body + '</main>' + tabs('cases'));
  }

  function caseView(id) {
    var c = CASES.filter(function (x) { return x.id === id; })[0];
    if (!c) return cases();
    var h = '<h1 class="pt">' + esc(c.title) + '</h1><p class="lead">' + esc(c.lead) + '</p>';

    if (c.ops && c.ops.length) {
      h += '<div class="step"><div class="sh"><span class="n">1</span><h2>' + (c.journal ? 'العمليات' : 'الأرصدة والعمليات') + '</h2></div>' +
        '<div class="ops">' + c.ops.map(function (o) {
          return '<div class="op"><span class="d">' + esc(o.d) + '</span><span>' + esc(o.t) + '</span></div>';
        }).join('') + '</div></div>';
    }

    if (c.journal) {
      h += '<div class="tbl"><div class="cap">دفتر اليومية</div><table><thead><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' +
        c.journal.map(function (j) {
          return '<tr><td class="num">' + esc(j.d) + '</td><td>من ح/ ' + esc(j.dr) + '<br><span style="color:var(--mute)">إلى ح/ ' + esc(j.cr) + '</span>' +
            (j.note ? '<br><span style="font-size:10.5px;color:var(--mute)">(' + esc(j.note) + ')</span>' : '') + '</td>' +
            '<td class="num">' + num(j.v) + '</td><td class="num">' + num(j.v) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    if (c.ledger) {
      var dl = c.ledger.dr.reduce(function (a, r) { return a + r[1]; }, 0);
      var cl = c.ledger.cr.reduce(function (a, r) { return a + r[1]; }, 0);
      h += '<div class="tbl"><div class="cap">' + esc(c.ledger.name) + '</div><table><thead><tr><th>مدين</th><th></th><th>دائن</th><th></th></tr></thead><tbody>' +
        c.ledger.dr.map(function (r, i) {
          var cr = c.ledger.cr[i] || ['', ''];
          return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + num(r[1]) + '</td><td>' + esc(cr[0]) + '</td><td class="num">' + (cr[1] === '' ? '' : num(cr[1])) + '</td></tr>';
        }).join('') +
        '<tr class="tot"><td>الإجمالي</td><td class="num">' + num(dl) + '</td><td>الإجمالي</td><td class="num">' + num(cl) + '</td></tr>' +
        '<tr class="tot"><td>الرصيد</td><td class="num">' + num(Math.max(0, dl - cl)) + '</td><td colspan="2"></td></tr>' +
        '</tbody></table></div>';
    }

    if (c.tb) {
      var td = c.tb.reduce(function (a, r) { return a + r.d; }, 0);
      var tc = c.tb.reduce(function (a, r) { return a + r.c; }, 0);
      h += '<div class="tbl"><div class="cap">ميزان المراجعة</div><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' +
        c.tb.map(function (r) {
          return '<tr><td>' + esc(r.name) + '</td><td class="num">' + (r.d ? num(r.d) : '—') + '</td><td class="num">' + (r.c ? num(r.c) : '—') + '</td></tr>';
        }).join('') +
        '<tr class="tot"><td>الإجمالي</td><td class="num">' + num(td) + '</td><td class="num">' + num(tc) + '</td></tr></tbody></table>' +
        '<div class="hint">مجموع المدين = مجموع الدائن = ' + num(td) + ' جنيه.</div></div>';
    }

    [['trading', '2'], ['pl', '3']].forEach(function (pair) {
      var t = c[pair[0]];
      if (!t) return;
      var d = t.dr.reduce(function (a, r) { return a + r[1]; }, 0);
      var cr = t.cr.reduce(function (a, r) { return a + r[1]; }, 0);
      h += '<div class="tbl"><div class="cap">' + esc(t.title) + '</div><table><thead><tr><th>مدين</th><th></th><th>دائن</th><th></th></tr></thead><tbody>' +
        t.dr.map(function (r, i) {
          var q = t.cr[i] || ['', ''];
          return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + num(r[1]) + '</td><td>' + esc(q[0]) + '</td><td class="num">' + (q[1] === '' ? '' : num(q[1])) + '</td></tr>';
        }).join('') +
        '<tr class="tot"><td>الإجمالي</td><td class="num">' + num(d) + '</td><td>الإجمالي</td><td class="num">' + num(cr) + '</td></tr></tbody></table>' +
        (d === cr ? '<div class="hint">الطرفين متساويين: ' + num(d) + ' جنيه.</div>' : '<div class="hint">الطرفين مش متساويين — راجعي الأرقام.</div>') + '</div>';
    });

    if (c.bs) {
      var ta = c.bs.assets.reduce(function (a, g) { return a + g.total; }, 0);
      var tl = c.bs.liab.reduce(function (a, g) { return a + g.total; }, 0);
      var side = function (groups) {
        return groups.map(function (g) {
          return '<tr class="grp"><td colspan="2"><b>' + esc(g.g) + '</b></td></tr>' +
            g.items.map(function (it) { return '<tr><td>' + esc(it[0]) + '</td><td class="num">' + num(it[1]) + '</td></tr>'; }).join('') +
            '<tr class="sub"><td>إجمالي ' + esc(g.g) + '</td><td class="num">' + num(g.total) + '</td></tr>';
        }).join('');
      };
      h += '<div class="tbl"><div class="cap">' + esc(c.bs.title) + '</div><table><thead><tr><th>الأصول</th><th></th><th>الخصوم وحقوق الملكية</th><th></th></tr></thead><tbody>' +
        '<tr><td colspan="2" style="padding:0;border:0;vertical-align:top"><table style="border:0">' + side(c.bs.assets) +
        '<tr class="tot"><td>إجمالي الأصول</td><td class="num">' + num(ta) + '</td></tr></table></td>' +
        '<td colspan="2" style="padding:0;border:0;vertical-align:top"><table style="border:0">' + side(c.bs.liab) +
        '<tr class="tot"><td>الإجمالي</td><td class="num">' + num(tl) + '</td></tr></table></td></tr>' +
        '</tbody></table>' +
        (ta === tl ? '<div class="hint">إجمالي الأصول = إجمالي الخصوم وحقوق الملكية = ' + num(ta) + ' جنيه.</div>' : '<div class="hint">الطرفين مش متساويين — راجعي الأرقام.</div>') + '</div>';
    }

    if (c.rules) {
      h += '<div class="step"><div class="sh"><span class="n">★</span><h2>القواعد اللي الحالة بتلف حولها</h2></div>' +
        c.rules.map(function (r) {
          return '<div style="padding:7px 0;border-bottom:1px dashed var(--line)"><b style="font-size:12.5px">' + esc(r.h) + '</b>' +
            '<p style="font-size:12px;color:var(--ink2);line-height:1.8;margin-top:3px">' + esc(r.p) + '</p></div>';
        }).join('') + '</div>';
    }

    if (c.notes) {
      h += c.notes.map(function (n) { return '<div class="why"><b>خدي بالك</b>' + esc(n) + '</div>'; }).join('');
    }

    h += sitefoot();

    paint(topbar({ title: c.title.split('—')[0].trim(), sub: S.name, back: '#/cases', pct: 0, bar: false }) +
      '<main class="body">' + h + '</main>' + tabs('cases'));
  }

  /* ---------------- 05 lessons ---------------- */
  function numCell(t, i) { return t.num && t.num.indexOf(i) >= 0; }
  function tbl(t) {
    var head = '<tr>' + t.cols.map(function (c, i) {
      return '<th' + (numCell(t, i) ? ' class="num"' : '') + '>' + esc(c) + '</th>';
    }).join('') + '</tr>';
    var body = t.rows.map(function (row) {
      var cells = row.r || row, tot = row.tot ? ' class="tot"' : '';
      return '<tr' + tot + '>' + cells.map(function (c, i) {
        return '<td' + (numCell(t, i) ? ' class="num"' : '') + '>' + esc(c) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="tbl ltbl"><div class="cap">' + esc(t.title) + '</div>' +
      '<div class="tw"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' +
      (t.hint ? '<div class="hint">' + esc(t.hint) + '</div>' : '') + '</div>';
  }
  function ta(t) {
    var rows = Math.max(t.dr.length, t.cr.length), h = '';
    for (var i = 0; i < rows; i++) {
      var d = t.dr[i] || ['', '', ''], c = t.cr[i] || ['', '', ''];
      h += '<tr><td class="dt">' + esc(d[0]) + '</td><td>' + esc(d[1]) + '</td><td class="num">' + esc(d[2]) + '</td>' +
        '<td class="dt">' + esc(c[0]) + '</td><td>' + esc(c[1]) + '</td><td class="num">' + esc(c[2]) + '</td></tr>';
    }
    return '<div class="tbl ltbl"><div class="cap">' + esc(t.title) + '</div>' +
      '<div class="tw"><table class="tacct"><thead><tr><th colspan="3">مدين</th><th colspan="3">دائن</th></tr></thead><tbody>' + h + '</tbody></table></div>' +
      '<div class="hint">' + esc(t.bal) + '</div></div>';
  }
  var ACCOUNTS = ['الخزينة','المدينون','الدائنون','المبيعات','المشتريات','مردودات المبيعات','مردودات المشتريات','رأس المال','الأثاث','المرتبات','الإيجار'];
  function parseNum(v) {
    var map = { '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9' };
    var t = String(v == null ? '' : v).replace(/[٠-٩۰-۹]/g, function (c) { return map[c] || c; })
      .replace(/[,\u060C\s]/g, '').replace(/جنيه|جنية|ج\.م/g, '');
    if (t === '') return null;
    var n = Number(t);
    return isFinite(n) ? n : NaN;
  }
  function tryBox(l) {
    if (!l.tryx && l.trylink) {
      return '<div class="bgroup">تمارين القيود</div>' +
        '<div class="step trybox"><div class="sh"><span class="n">✎</span><h2>اكتبي القيود بنفسك</h2></div>' +
        '<div class="ans">' + esc(l.trylink) + '</div>' +
        '<button class="primary" style="margin-top:12px" data-go="#/entries">روحي لقسم القيود</button></div>';
    }
    var x = l.tryx || { groups: [] }, h = '<div class="bgroup">جرّب بنفسك</div>' +
      '<div class="step trybox"><div class="sh"><span class="n">✎</span><h2>حلّي بنفسك</h2></div>' +
      '<div class="ans">' + esc(l.tryq) + '</div>';
    if (x.table) h += tbl(x.table);
    x.groups.forEach(function (g, gi) {
      h += '<div class="tfgroup"><div class="tft">' + esc(g.title) + '</div>';
      g.fields.forEach(function (f, fi) {
        var id = 'tf-' + gi + '-' + fi;
        if (f.type === 'sel') {
          h += '<label class="tfrow"><span>' + esc(f.label) + '</span><select id="' + id + '" class="tfin">' +
            '<option value="">اختاري</option>' +
            (f.opts || ACCOUNTS).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') +
            '</select></label>';
        } else {
          h += '<label class="tfrow"><span>' + esc(f.label) + '</span><input id="' + id + '" class="tfin" type="text" inputmode="numeric" placeholder="الرقم" autocomplete="off"></label>';
        }
      });
      h += '</div>';
    });
    h += '<button class="primary" id="trybtn" style="margin-top:12px">صحّحي إجاباتي</button>' +
      '<div id="tryres" class="tryres" hidden></div></div>';
    return h;
  }
  function gradeTry(l) {
    var x = l.tryx, total = 0, right = 0, wrong = [], res = document.getElementById('tryres');
    x.groups.forEach(function (g, gi) {
      g.fields.forEach(function (f, fi) {
        total++;
        var el = document.getElementById('tf-' + gi + '-' + fi), raw = (el.value || '').trim();
        el.classList.remove('good', 'bad', 'miss');
        var good = false;
        if (f.type === 'sel') good = raw === f.a;
        else { var n = parseNum(raw); good = n !== null && !isNaN(n) && Math.abs(n - f.a) < 0.5; }
        if (raw === '') { el.classList.add('miss'); wrong.push({ f: f, miss: true }); }
        else if (!good) { el.classList.add('bad'); wrong.push({ f: f, miss: false }); }
        else { el.classList.add('good'); right++; }
      });
    });
    var html;
    if (right === total) {
      html = '<div class="trok"><b>صح، كل حاجة مظبوطة ✓</b>' +
        '<div class="ans" style="margin-top:5px">' + (l.trya || []).map(esc).join('<br>') + '</div></div>';
    } else {
      var left = total - right;
      html = '<div class="trbad"><b>لسه ' + left + ' ' + (left === 1 ? 'حاجة محتاجة تعديل' : 'حاجات محتاجة تعديل') + '</b>' +
        '<ul class="trlist">' + wrong.map(function (w) {
          var val = w.f.type === 'sel' ? w.f.a : num(w.f.a);
          return '<li><span>' + esc(w.f.label) + '</span> ' + (w.miss ? 'لسه ما كتبتيهاش' : 'غلط') +
            ' — الصح: <b>' + esc(String(val)) + '</b></li>';
        }).join('') + '</ul>' +
        '<div class="ans" style="margin-top:7px">' + (l.trya || []).map(esc).join('<br>') + '</div></div>';
    }
    res.innerHTML = html;
    res.removeAttribute('hidden');
  }

  function lessons() {
    var body = '<h1 class="pt rise">الدروس</h1>' +
      '<p class="lead rise">من القيد في اليومية لحد المركز المالي، خطوة خطوة، وبنفس الأرقام في كل درس.</p>' +
      '<div class="card rise" style="--d:1" data-go="#/lesson/' + LESSONS[0].id + '"><div class="ic i1">' + ic('book', 18) + '</div><div><b>مثال واحد طول الطريق</b><span>منشأة النور: 12 عملية، وبنمشي بيها من اليومية للأستاذ لميزان المراجعة للقوائم.</span></div><div class="go">' + ic('back', 16) + '</div></div>' +
      '<div class="bgroup">الدروس</div>' +
      LESSONS.map(function (l, i) {
        return '<button class="card rise" style="--d:' + (i + 2) + '" data-go="#/lesson/' + l.id + '">' +
          '<div class="ic lnum">' + (i + 1) + '</div><div><b>' + esc(l.title) + '</b><span>' + esc(l.sub) + '</span></div>' +
          '<div class="go">' + ic('back', 16) + '</div></button>';
      }).join('') + sitefoot();
    paint(topbar({ title: 'الدروس', sub: S.name, back: '#/', pct: 0, bar: false }) +
      '<main class="body">' + body + '</main>' + tabs('lessons'));
  }
  function lessonView(id) {
    var i = -1;
    LESSONS.forEach(function (l, k) { if (l.id === id) i = k; });
    if (i < 0) return lessons();
    var l = LESSONS[i], ex = l.example;
    var h = '<div class="qhead"><button class="chip" data-go="#/lessons">كل الدروس</button><span>درس ' + (i + 1) + ' من ' + LESSONS.length + '</span></div>' +
      '<h1 class="pt rise">' + esc(l.title) + '</h1>' +
      '<div class="why rise"><b>الفكرة في سطرين</b>' + esc(l.idea) + '</div>' +
      '<div class="step rise"><div class="sh"><span class="n">١</span><h2>الخطوات</h2></div>' +
        '<ol class="steps">' + l.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
      '<div class="bgroup">مثال محلول</div>' +
      '<p class="lead2">' + esc(ex.intro) + '</p>' +
      (ex.tas ? ex.tas.map(ta).join('') : '') +
      (ex.tables ? ex.tables.map(tbl).join('') : '') +
      (ex.walk ? ex.walk.map(function (w) {
        return '<div class="step"><div class="sh"><span class="n">؟</span><h2>' + esc(w.t) + '</h2></div><div class="ans">' + esc(w.d) + '</div></div>';
      }).join('') : '') +
      (ex.notes ? '<div class="why" style="margin-top:2px"><b>خدي بالك</b>' + ex.notes.map(esc).join('<br>') + '</div>' : '') +
      tryBox(l) +
      (i + 1 < LESSONS.length ? '<button class="card" data-go="#/lesson/' + LESSONS[i + 1].id + '"><div class="ic i2">' + ic('back', 17) + '</div><div><b>الدرس اللي بعده</b><span>' + esc(LESSONS[i + 1].title) + '</span></div><div class="go">' + ic('back', 16) + '</div></button>' : '') +
      sitefoot();
    paint(topbar({ title: l.title, sub: S.name, back: '#/lessons', pct: 0, bar: false }) +
      '<main class="body">' + h + '</main>' + tabs('lessons'));
    var tb = document.getElementById('trybtn');
    if (tb) tb.onclick = function () { gradeTry(l); };
  }

  /* ---------------- 07 entries ---------------- */
  function normAcc(v) {
    return String(v == null ? '' : v)
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/ح\s*\/|ح\s*\.|\//g, ' ')
      .replace(/[^\u0621-\u064A\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function accMatch(v, list) {
    var n = normAcc(v);
    if (!n) return false;
    for (var i = 0; i < list.length; i++) if (normAcc(list[i]) === n) return true;
    return false;
  }
  function expMissing(v, e) {
    var n = normAcc(v), miss = [];
    (e.need || []).forEach(function (g) {
      var hit = false;
      g.t.forEach(function (t) { if (normAcc(t) && n.indexOf(normAcc(t)) >= 0) hit = true; });
      if (!hit) miss.push(g.l);
    });
    return miss;
  }
  function entriesDone() { var c = 0; ENTRIES.forEach(function (e) { if (ST.entries[e.id]) c++; }); return c; }
  function sideLabel(list, dr) {
    if (list.length > 1) return dr ? 'من مذكورين' : 'إلى مذكورين';
    return dr ? 'من ح/' : 'إلى ح/';
  }
  function entLine(list, dr) {
    return sideLabel(list, dr) + ' ' + list.map(function (x) { return esc(x.a[0]) + ' ' + num(x.v); }).join(' + ');
  }
  function entries() {
    var done = entriesDone();
    var body = '<h1 class="pt rise">القيود</h1>' +
      '<p class="lead rise">العملية قدامك، واكتبي القيد بنفسك: مين المدين ومين الدائن وبكام، وسطر الشرح اللي بيتكتب تحت القيد. الموقع يصحح ويقولك الغلط فين.</p>' +
      '<div class="step rise" style="--d:1"><div class="sh"><span class="n">' + done + '</span><h2>حليتي ' + done + ' من ' + ENTRIES.length + ' قيد صح</h2></div>' +
        '<div class="sb"><i style="width:' + pct(done, ENTRIES.length) + '%"></i></div>' +
        '<p class="enthint" style="margin-top:9px">لو العملية فيها أكتر من حساب في طرف واحد، دوسي «+ حساب» واكتبي كل حساب بمبلغه — والطرف بيتحول لوحده لـ «من مذكورين» أو «إلى مذكورين».</p></div>' +
      ENTRIES.map(function (e, i) {
        return '<button class="card rise" style="--d:' + Math.min(i + 2, 6) + '" data-go="#/entry/' + e.id + '">' +
          '<div class="ic lnum">' + (i + 1) + '</div><div><b style="line-height:1.6">' + esc(e.op.length > 78 ? e.op.slice(0, 76) + '…' : e.op) + '</b>' +
          '<span>' + (ST.entries[e.id] ? '✓ حليتيه صح' : 'اكتبي القيد' + (e.drL.length > 1 || e.crL.length > 1 ? ' · ' + (e.drL.length > 1 ? 'من' : 'إلى') + ' مذكورين' : '')) + '</span></div>' +
          '<div class="go">' + ic('back', 16) + '</div></button>';
      }).join('') + sitefoot();
    paint(topbar({ title: 'القيود', sub: S.name, back: '#/', pct: pct(done, ENTRIES.length), left: 'حليتي ' + done, right: 'من ' + ENTRIES.length }) +
      '<main class="body">' + body + '</main>' + tabs('entries'));
  }
  function entryView(id) {
    var i = -1;
    ENTRIES.forEach(function (e, k) { if (e.id === id) i = k; });
    if (i < 0) return entries();
    var e = ENTRIES[i], ES = { dr: [{ a: '', v: '' }], cr: [{ a: '', v: '' }] };
    function sideHtml(side) {
      var dr = side === 'dr';
      return '<div class="sidegrp"><div class="sidehd"><b id="ent-' + side + '-hd">' + (dr ? 'من ح/ (مدين)' : 'إلى ح/ (دائن)') + '</b>' +
        '<button class="addrow" data-add="' + side + '">+ حساب</button></div>' +
        '<div id="ent-' + side + '-rows"></div>' +
        '<div class="enttot" id="ent-' + side + '-tot"></div></div>';
    }
    var h = '<div class="qhead"><button class="chip" data-go="#/entries">كل القيود</button><span style="border:0;background:none;padding:0">قيد ' + (i + 1) + ' من ' + ENTRIES.length + '</span></div>' +
      '<div class="qbox rise"><div class="qn">العملية</div><div class="qt">' + esc(e.op) + '</div></div>' +
      '<div class="step rise" style="--d:1"><div class="sh"><span class="n">✎</span><h2>اكتبي القيد</h2></div>' +
        sideHtml('dr') + sideHtml('cr') +
        '<div class="entbal" id="ent-bal"></div>' +
        '<label class="tfrow tfcol" style="margin-top:10px"><span>سطر الشرح (تحت القيد)</span><textarea id="ent-exp" class="tfin" rows="2" placeholder="ليه عملتي القيد ده؟ سطر واحد بكلامك" spellcheck="false"></textarea></label>' +
        '<datalist id="acclist">' + (window.ACCN || []).map(function (a) { return '<option value="' + esc(a) + '"></option>'; }).join('') + '</datalist>' +
        '<div class="enthint">أسماء الحسابات: الخزينة · المشتريات · المبيعات · المدينون · الدائنون · رأس المال · الأثاث · المرتبات · الإيجار · مردودات المبيعات · مردودات المشتريات</div>' +
        '<button class="primary" id="entbtn" style="margin-top:12px">صحّحي القيد</button>' +
        '<div id="entres" class="tryres" hidden></div>' +
      '</div>' +
      (i + 1 < ENTRIES.length ? '<button class="card" data-go="#/entry/' + ENTRIES[i + 1].id + '"><div class="ic i2">' + ic('back', 17) + '</div><div><b>القيد اللي بعده</b><span>قيد ' + (i + 2) + ' من ' + ENTRIES.length + '</span></div><div class="go">' + ic('back', 16) + '</div></button>' : '') +
      sitefoot();
    paint(topbar({ title: 'قيد', sub: S.name, back: '#/entries', pct: pct(entriesDone(), ENTRIES.length), left: 'حليتي ' + entriesDone(), right: 'من ' + ENTRIES.length }) +
      '<main class="body">' + h + '</main>' + tabs('entries'));

    function tot(side) {
      var t = 0, any = false;
      ES[side].forEach(function (r) { var n = parseNum(r.v); if (n !== null && !isNaN(n)) { t += n; any = true; } });
      return any ? t : null;
    }
    function paintTot(side) {
      var el = document.getElementById('ent-' + side + '-tot'), t = tot(side);
      if (el) el.textContent = t === null ? '' : 'المجموع: ' + num(t);
      var b = document.getElementById('ent-bal'), d = tot('dr'), c = tot('cr');
      if (!b) return;
      if (d === null || c === null) { b.textContent = ''; b.className = 'entbal'; return; }
      if (Math.abs(d - c) < 0.5) { b.textContent = 'المدين ' + num(d) + ' = الدائن ' + num(c) + ' ✓'; b.className = 'entbal ok'; }
      else { b.textContent = 'المدين ' + num(d) + ' ≠ الدائن ' + num(c) + ' — الطرفين لازم يتساووا'; b.className = 'entbal bad'; }
    }
    function renderSide(side) {
      var box = document.getElementById('ent-' + side + '-rows');
      box.innerHTML = ES[side].map(function (r, k) {
        return '<div class="entrow">' +
          '<input class="tfin acc" list="acclist" data-side="' + side + '" data-k="' + k + '" data-f="a" value="' + esc(r.a) + '" placeholder="اسم الحساب" autocomplete="off" spellcheck="false">' +
          '<input class="tfin val" data-side="' + side + '" data-k="' + k + '" data-f="v" value="' + esc(r.v) + '" placeholder="المبلغ" inputmode="numeric" autocomplete="off">' +
          (ES[side].length > 1 ? '<button class="rowdel" data-del="' + side + ':' + k + '">×</button>' : '') +
          '</div>';
      }).join('');
      var hd = document.getElementById('ent-' + side + '-hd');
      hd.textContent = ES[side].length > 1 ? (side === 'dr' ? 'من مذكورين (مدين)' : 'إلى مذكورين (دائن)') : (side === 'dr' ? 'من ح/ (مدين)' : 'إلى ح/ (دائن)');
      paintTot(side);
    }
    renderSide('dr'); renderSide('cr');
    var main = document.querySelector('main.body');
    main.addEventListener('input', function (ev) {
      var t = ev.target;
      if (!t.dataset || !t.dataset.side) return;
      ES[t.dataset.side][+t.dataset.k][t.dataset.f] = t.value;
      t.classList.remove('good', 'bad', 'miss');
      paintTot(t.dataset.side);
    });
    main.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-add]');
      if (a) {
        var sd = a.dataset.add;
        ES[sd].push({ a: '', v: '' });
        renderSide(sd);
        var ins = document.querySelectorAll('#ent-' + sd + '-rows .acc');
        if (ins.length) ins[ins.length - 1].focus();
        return;
      }
      var d = ev.target.closest('[data-del]');
      if (d) {
        var p = d.dataset.del.split(':');
        if (ES[p[0]].length > 1) { ES[p[0]].splice(+p[1], 1); renderSide(p[0]); }
      }
    });
    document.getElementById('entbtn').onclick = function () { gradeEntry(e, ES); };
  }
  function matchSide(rows, exp) {
    var used = [], res = { ok: true, miss: [], amt: [], extra: [], filled: 0 };
    rows.forEach(function (r) { if ((r.a || '').trim() || (r.v || '').trim()) res.filled++; });
    exp.forEach(function (ex) {
      var idx = -1;
      for (var i = 0; i < rows.length; i++) { if (!used[i] && accMatch(rows[i].a, ex.a)) { idx = i; break; } }
      if (idx < 0) { res.miss.push(ex); res.ok = false; }
      else {
        used[idx] = true;
        var n = parseNum(rows[idx].v);
        if (n === null || isNaN(n) || Math.abs(n - ex.v) > 0.5) { res.amt.push({ ex: ex, got: (rows[idx].v || '').trim() }); res.ok = false; }
      }
    });
    rows.forEach(function (r, i) { if (!used[i] && ((r.a || '').trim() || (r.v || '').trim())) { res.extra.push(r); res.ok = false; } });
    return res;
  }
  function gradeEntry(e, ES) {
    var rowsDr = ES.dr.map(function (r) { return { a: r.a, v: r.v }; }), rowsCr = ES.cr.map(function (r) { return { a: r.a, v: r.v }; });
    var exEl = document.getElementById('ent-exp'), ev = (exEl.value || '').trim();
    var exMiss = expMissing(ev, e), exOk = ev !== '' && exMiss.length === 0;
    exEl.classList.remove('good', 'bad', 'miss');
    exEl.classList.add(exOk ? 'good' : (ev === '' ? 'miss' : 'bad'));
    var D = matchSide(rowsDr, e.drL), C = matchSide(rowsCr, e.crL);
    var swapped = matchSide(rowsDr, e.crL).ok && matchSide(rowsCr, e.drL).ok;
    var res = document.getElementById('entres'), html;
    var full = entLine(e.drL, true) + ' &nbsp;—&nbsp; ' + entLine(e.crL, false);
    var totD = 0, totC = 0;
    e.drL.forEach(function (x) { totD += x.v; }); e.crL.forEach(function (x) { totC += x.v; });
    function sideMsgs(R, list, dr) {
      var out = [], nm = sideLabel(list, dr), who = dr ? 'المدين' : 'الدائن';
      if (R.filled === 0) { out.push('الطرف ' + who + ' (' + nm + '): لسه ما كتبتيهاش — الصح: <b>' + entLine(list, dr) + '</b>'); return out; }
      R.miss.forEach(function (ex) { out.push('ناقص في ' + who + ': <b>ح/ ' + esc(ex.a[0]) + ' ' + num(ex.v) + '</b>'); });
      R.amt.forEach(function (a) { out.push('مبلغ <b>' + esc(a.ex.a[0]) + '</b> في ' + who + ' غلط — الصح: <b>' + num(a.ex.v) + '</b>'); });
      R.extra.forEach(function (r) { out.push('في ' + who + ' حساب زيادة مش من العملية: <b>' + esc((r.a || '').trim() || '(فاضي)') + '</b>' + (r.v ? ' ' + esc(r.v) : '')); });
      return out;
    }
    if (D.ok && C.ok && exOk) {
      ST.entries[e.id] = true; save();
      html = '<div class="trok"><b>القيد صح ✓</b><div class="ans" style="margin-top:5px">' + full + '</div>' +
        '<div class="ans" style="margin-top:4px">' + (e.drL.length > 1 || e.crL.length > 1 ? 'المدين ' + num(totD) + ' = الدائن ' + num(totC) + ' ✓' : 'الطرفين متساويين: ' + num(totD) + ' ✓') + '</div>' +
        '<div class="ans" style="margin-top:4px"><b>سطر الشرح:</b> ' + esc(e.why) + '</div>' +
        (e.note ? '<div class="ans" style="margin-top:4px"><b>ملحوظة:</b> ' + esc(e.note) + '</div>' : '') + '</div>';
      var t = document.querySelector('.top .meta span:first-child');
      if (t) t.textContent = 'حليتي ' + entriesDone();
    } else {
      var lines = [];
      if (swapped) lines.push('<b>القيد مقلوب</b> — كتبتي المدين في خانة الدائن والعكس. الصح: ' + full);
      else {
        sideMsgs(D, e.drL, true).forEach(function (x) { lines.push(x); });
        sideMsgs(C, e.crL, false).forEach(function (x) { lines.push(x); });
      }
      if (ev === '') lines.push('سطر الشرح: لسه ما كتبتيهاش — محتاج توضحي ' + esc((e.need || []).map(function (g) { return g.l; }).join('، و')));
      else if (!exOk) lines.push('سطر الشرح ناقص — محتاج يوضّح ' + esc(exMiss.join('، و')));
      html = '<div class="trbad"><b>لسه القيد مش مظبوط</b><ul class="trlist">' + lines.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '<div class="ans" style="margin-top:7px"><b>القيد الصح:</b> ' + full + '</div>' +
        '<div class="ans" style="margin-top:4px"><b>سطر الشرح الصح:</b> ' + esc(e.why) + '</div>' +
        (e.note ? '<div class="ans" style="margin-top:4px"><b>ملحوظة:</b> ' + esc(e.note) + '</div>' : '') + '</div>';
    }
    res.innerHTML = html;
    res.removeAttribute('hidden');
  }

  /* ---------------- 04 summary ---------------- */
  function summary() {
    var body = '<h1 class="pt rise">التلخيص</h1><p class="lead rise">كل المنهج مكتوب بكلام بسيط، كل قاعدة في سطر، تراجعيه قبل الامتحان.</p>' +
      SUMMARY.map(function (s, i) {
        return '<div class="step rise" style="--d:' + (i + 1) + '"><div class="sh"><span class="n">' + (i + 1) + '</span><h2>' + esc(s.h) + '</h2></div>' +
          '<p style="font-size:11.5px;color:var(--mute);line-height:1.7;margin-bottom:6px">' + esc(s.d) + '</p>' +
          s.rows.map(function (r) { return '<div class="srow"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>'; }).join('') + '</div>';
      }).join('') + sitefoot();
    paint(topbar({ title: 'التلخيص', sub: S.name, back: '#/', pct: 0, bar: false }) +
      '<main class="body">' + body + '</main>' + tabs('summary'));
  }

  /* ---------------- 06 exam mode ---------------- */
  function allItems() {
    var a = MCQ.map(function (q) { return 'm:' + q.id; });
    TF.forEach(function (q) { a.push('t:' + q.id); });
    return a;
  }
  function itemQ(key) {
    var p = key.split(':'), list = p[0] === 'm' ? MCQ : TF;
    return list.filter(function (q) { return q.id === p[1]; })[0];
  }
  function shuffled(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function startExam(n) {
    var ids = shuffled(allItems());
    if (n) ids = ids.slice(0, n);
    ST.exam = { ids: ids, i: 0, ans: {} };
    save();
    if (location.hash === '#/exam/q') route(); else location.hash = '#/exam/q';
  }
  function examStart() {
    if (ST.exam && ST.exam.ids && ST.exam.ids.length && Object.keys(ST.exam.ans).length < ST.exam.ids.length) {
      return examQ();
    }
    var body = '<h1 class="pt rise">امتحان</h1><p class="lead rise">أسئلة عشوائية من المنهج كله، من غير ما تشوفي الإجابة وإنتي بتحلي. النتيجة والأسباب في الآخر.</p>' +
      '<button class="card rise" style="--d:1" data-exam="10"><div class="ic i3">' + ic('quiz', 17) + '</div><div><b>امتحان سريع</b><span>10 أسئلة عشوائية · حوالي 5 دقايق</span></div><div class="go">' + ic('back', 16) + '</div></button>' +
      '<button class="card rise" style="--d:2" data-exam="0"><div class="ic i4">' + ic('list', 17) + '</div><div><b>امتحان كامل</b><span>' + TOTALQ + ' سؤالًا من المنهج كله</span></div><div class="go">' + ic('back', 16) + '</div></button>' +
      '<button class="card rise" style="--d:3" data-go="#/q"><div class="ic i1">' + ic('book', 17) + '</div><div><b>تدريب سؤال ورا سؤال</b><span>الإجابة والسبب بيظهروا على طول</span></div><div class="go">' + ic('back', 16) + '</div></button>' +
      sitefoot();
    paint(topbar({ title: 'امتحان', sub: S.name, back: '#/', pct: 0, bar: false }) + '<main class="body">' + body + '</main>' + tabs('q'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-exam]'), function (b) {
      b.onclick = function () { startExam(parseInt(b.getAttribute('data-exam'), 10)); };
    });
  }
  function examQ() {
    var E = ST.exam;
    if (!E || !E.ids || !E.ids.length) return examStart();
    if (E.i >= E.ids.length) return examResult();
    var key = E.ids[E.i], q = itemQ(key), isMcq = key[0] === 'm';
    var picked = E.ans[key];
    var h = '<div class="qhead"><button class="chip" data-go="#/exam">خروج من الامتحان</button></div>' +
      '<div class="qbox"><div class="qn">' + (isMcq ? 'سؤال ' + q.n : 'عبارة ' + q.n) + '</div><div class="qt">' + esc(q.q) + '</div></div>';
    if (isMcq) {
      h += '<div class="opts">' + q.o.map(function (o, i) {
        return '<button class="opt' + (picked === i ? ' sel' : '') + '" data-exam-pick="' + i + '"><span class="k">' + ['أ', 'ب', 'ج', 'د'][i] + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else {
      h += '<div class="opts">' + [1, 0].map(function (v) {
        return '<button class="opt' + (picked === v ? ' sel' : '') + '" data-exam-pick="' + v + '"><span class="k">' + (v ? '✓' : '✕') + '</span><span>' + (v ? 'صح' : 'خطأ') + '</span></button>';
      }).join('') + '</div>';
    }
    paint(topbar({ title: 'امتحان', sub: S.name, back: '#/exam', pct: pct(E.i, E.ids.length), left: 'سؤال ' + (E.i + 1), right: 'من ' + E.ids.length }) +
      '<main class="body">' + h + '</main>' + tabs('q') +
      '<div class="foot">' + (picked !== undefined ? '<button class="primary" data-exam-next="1">' + (E.i + 1 < E.ids.length ? 'اللي بعده' : 'شوفي النتيجة') + '</button>' : '<button class="ghost" data-exam-next="0" style="opacity:.55">اختاري إجابة الأول</button>') + '</div>');
    Array.prototype.forEach.call(document.querySelectorAll('[data-exam-pick]'), function (b) {
      b.onclick = function () { ST.exam.ans[key] = parseInt(b.getAttribute('data-exam-pick'), 10); save(); route(); };
    });
    var nb = document.querySelector('[data-exam-next]');
    if (nb) nb.onclick = function () {
      if (nb.getAttribute('data-exam-next') !== '1') return;
      ST.exam.i++; save(); route();
    };
  }
  function examResult() {
    var E = ST.exam, total = E.ids.length, cor = 0, wrong = [];
    E.ids.forEach(function (key) {
      var q = itemQ(key), isMcq = key[0] === 'm', a = E.ans[key];
      var right = isMcq ? q.a : (q.a ? 1 : 0);
      if (a === right) cor++; else wrong.push({ q: q, isMcq: isMcq, a: a, right: right });
    });
    var p = pct(cor, total);
    var h = '<div class="hero"><div class="ring" style="background:conic-gradient(var(--accent) ' + p + '%, var(--line) 0)"><div>' + p + '%<small>' + cor + ' من ' + total + '</small></div></div>' +
      '<div><h1>' + (p >= 80 ? 'تمام يا هاجر' : p >= 50 ? 'كويسة، محتاجة مراجعة' : 'محتاجة ترجعي للملزمة') + '</h1>' +
      '<p>جاوبتي ' + cor + ' صح من ' + total + (wrong.length ? ' · ' + (wrong.length === 1 ? 'سؤال واحد محتاج مراجعة تحت.' : wrong.length + ' أسئلة محتاجة مراجعة تحت.') : ' · مفيش ولا غلطة.') + '</p></div></div>';
    if (wrong.length) {
      h += '<div class="bgroup">الأخطاء</div>' + wrong.map(function (w) {
        var q = w.q, isMcq = w.isMcq;
        return '<div class="step"><div class="sh"><span class="n">✕</span><h2 style="font-size:12.5px;line-height:1.6">' + esc(q.q) + '</h2></div>' +
          '<div class="ans"><b style="color:var(--ok)">الصح: ' + (isMcq ? esc(q.o[q.a]) : (q.a ? 'صح' : 'خطأ')) + '</b>' +
          '<br><span style="color:var(--mute)">إجابتك: ' + (w.a === undefined ? 'سيبتيها' : (isMcq ? esc(q.o[w.a]) : (w.a ? 'صح' : 'خطأ'))) + '</span></div>' +
          '<div class="why" style="margin-top:8px"><b>ليه؟</b>' + esc(q.why) + '</div>' +
          (isMcq && window.WHYNOT && window.WHYNOT[q.id] ? '<div class="why" style="margin-top:6px;background:var(--surface);border-color:var(--line);color:var(--ink2)"><b style="color:var(--ink)">وليه الباقي غلط؟</b>' + esc(window.WHYNOT[q.id]) + '</div>' : '') + '</div>';
      }).join('');
    }
    h += '<button class="primary" data-exam="10">امتحان جديد</button><button class="ghost" data-go="#/q">رجوع للتدريب</button>' + sitefoot();
    paint(topbar({ title: 'النتيجة', sub: S.name, back: '#/exam', pct: p, left: cor + ' صح', right: 'من ' + total }) +
      '<main class="body">' + h + '</main>' + tabs('q'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-exam]'), function (b) {
      b.onclick = function () { startExam(parseInt(b.getAttribute('data-exam'), 10)); };
    });
  }

  /* ---------------- clicks ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (!t) return;
    var go = t.getAttribute('data-go');
    if (go === location.hash) route(); else location.hash = go;
  });

  route();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
