/* Öğren · Öğret · Kazan — demo uygulaması
   Tamamen tarayıcıda çalışır. Durum: localStorage, videolar: IndexedDB. */
(function () {
  'use strict';
  var C = window.CONTENT;
  var KEY = 'lte_state_v1';
  var PASS = 80;
  var LEVELS = [
    { n: 1, name: 'Öğrenen' },
    { n: 2, name: 'Sertifikalı Asistan' },
    { n: 3, name: 'Eğitmen' },
    { n: 4, name: 'Kıdemli Eğitmen / Mentor' },
    { n: 5, name: 'Bölge Lideri' }
  ];
  var PAY = { 3: 50, 4: 90, 5: 150 };
  var WLABEL = {
    exams: 'Modül sınavları',
    practical: 'Pratik görev',
    students: 'Öğrencilerin sınav başarısı',
    completion: 'Devam / tamamlama',
    feedback: 'Öğrenci geri bildirimi'
  };
  var ROLES = [
    ['learner', 'Öğrenen'],
    ['mentor', 'Mentör'],
    ['trainer', 'Eğitmen'],
    ['admin', 'Yönetici']
  ];
  var OTHERS = [
    { id: 't1', name: 'Amina K.', country: 'Kenya', level: 3, p: { exams: 92, practical: 88, students: 81, completion: 90, feedback: 92 }, count: 18 },
    { id: 't2', name: 'Ibrahim S.', country: 'Nijer', level: 3, p: { exams: 84, practical: 79, students: 70, completion: 72, feedback: 82 }, count: 12 },
    { id: 't3', name: 'Grace M.', country: 'Malavi', level: 4, p: { exams: 95, practical: 93, students: 88, completion: 94, feedback: 96 }, count: 31 },
    { id: 't4', name: 'Joseph T.', country: 'Uganda', level: 3, p: { exams: 80, practical: 70, students: 60, completion: 55, feedback: 72 }, count: 6 }
  ];

  /* ---------- Yardımcılar ---------- */
  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function sum(o) { return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); }
  function fmt(n) { return Math.round(n * 10) / 10; }
  function rnd(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function mod(id) { return C.modules.filter(function (m) { return m.id === id; })[0]; }
  function topic(id) { return C.topics.filter(function (t) { return t.id === id; })[0]; }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- Durum ---------- */
  function seedStudents() {
    return [
      { name: 'Aïcha B.', exam: 88, done: true },
      { name: 'Moussa D.', exam: 72, done: true },
      { name: 'Esther N.', exam: 91, done: true },
      { name: 'Kwame A.', exam: 64, done: false },
      { name: 'Zawadi O.', exam: 79, done: true },
      { name: 'Samuel L.', exam: 83, done: false }
    ];
  }
  function defaultState() {
    return {
      role: 'learner',
      online: true,
      screen: 'home',
      modId: null,
      weights: { exams: 30, practical: 20, students: 30, completion: 10, feedback: 10 },
      threshold: 75,
      minStudents: 10,
      me: {
        passed: {}, attempts: {}, watched: {}, practical: {},
        finalRequested: false, final: false, appointed: false,
        students: seedStudents(), feedback: []
      },
      queue: [
        { id: 's1', who: 'Fatou D. (Senegal)', type: 'practical', topic: 'A', text: 'Arkadaşlarım için güvenlik rehberi: 1) Parolayı kimseyle paylaşma. 2) Şüpheli bağlantıya tıklama. 3) PIN kodunu gizli tut. 4) İki adımlı doğrulamayı aç. 5) Telefonuna ekran kilidi koy.', mine: false, synced: true },
        { id: 's2', who: 'Joseph T. (Uganda)', type: 'final', topic: null, text: '', mine: false, synced: true }
      ],
      pending: [],
      paid: {}
    };
  }
  var state;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { state = JSON.parse(raw); return; }
    } catch (e) { /* yoksay */ }
    state = defaultState();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* yoksay */ }
  }

  /* ---------- Video deposu (IndexedDB) ---------- */
  var idb = {
    db: null,
    open: function () {
      var self = this;
      return new Promise(function (res, rej) {
        if (self.db) return res(self.db);
        if (!window.indexedDB) return rej(new Error('IndexedDB yok'));
        var r = indexedDB.open('lte_videos', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('v'); };
        r.onsuccess = function () { self.db = r.result; res(self.db); };
        r.onerror = function () { rej(r.error); };
      });
    },
    put: function (k, v) {
      return this.open().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction('v', 'readwrite');
          tx.objectStore('v').put(v, k);
          tx.oncomplete = res; tx.onerror = function () { rej(tx.error); };
        });
      });
    },
    get: function (k) {
      return this.open().then(function (db) {
        return new Promise(function (res, rej) {
          var q = db.transaction('v').objectStore('v').get(k);
          q.onsuccess = function () { res(q.result || null); };
          q.onerror = function () { rej(q.error); };
        });
      });
    },
    del: function (k) {
      return this.open().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction('v', 'readwrite');
          tx.objectStore('v').delete(k);
          tx.oncomplete = res; tx.onerror = function () { rej(tx.error); };
        });
      });
    },
    clear: function () {
      return this.open().then(function (db) {
        return new Promise(function (res) {
          var tx = db.transaction('v', 'readwrite');
          tx.objectStore('v').clear();
          tx.oncomplete = res; tx.onerror = res;
        });
      });
    }
  };
  var blobUrl = null;

  /* ---------- Puanlama ve seviye mantığı ---------- */
  function components(me) {
    var exams = C.modules.reduce(function (a, m) { return a + (me.passed[m.id] || 0); }, 0) / C.modules.length;
    var practical = avg(C.topics.map(function (t) {
      var p = me.practical[t.id];
      return p && p.status === 'approved' ? p.score : 0;
    }));
    var st = me.students;
    return {
      exams: exams,
      practical: practical,
      students: st.length ? avg(st.map(function (s) { return s.exam; })) : 0,
      completion: st.length ? 100 * st.filter(function (s) { return s.done; }).length / st.length : 0,
      feedback: me.feedback.length ? avg(me.feedback) * 20 : 0
    };
  }
  function totalScore(parts) {
    var W = state.weights, tot = sum(W) || 1;
    return Object.keys(parts).reduce(function (a, k) { return a + parts[k] * W[k] / tot; }, 0);
  }
  function passedCount(me) { return Object.keys(me.passed).length; }
  function allPassed(me) { return passedCount(me) === C.modules.length; }
  function topicPassed(me, tid) {
    return C.modules.filter(function (m) { return m.topic === tid; }).every(function (m) { return me.passed[m.id]; });
  }
  function allPractical(me) {
    return C.topics.every(function (t) { return me.practical[t.id] && me.practical[t.id].status === 'approved'; });
  }
  function levelOf(me) {
    var parts = components(me), score = totalScore(parts), lvl = 1;
    if (passedCount(me) >= 3) lvl = 2;
    if (allPassed(me) && allPractical(me) && me.final) lvl = 3;
    if (lvl >= 3 && score >= 85 && me.students.length >= 25) lvl = 4;
    if (lvl >= 4 && me.appointed) lvl = 5;
    return lvl;
  }
  function lvlName(n) { return LEVELS[n - 1].name; }
  function myReport() {
    var me = state.me, parts = components(me), score = totalScore(parts), lvl = levelOf(me);
    var crit = [
      { ok: lvl >= 3, t: 'Eğitmen seviyesine ulaşıldı' },
      { ok: score >= state.threshold, t: 'Toplam puan en az ' + state.threshold },
      { ok: me.students.length >= state.minStudents, t: 'En az ' + state.minStudents + ' öğrenci (şu an ' + me.students.length + ')' },
      { ok: state.pending.length === 0, t: 'Tüm kayıtlar merkezle senkronize edildi' + (state.pending.length ? ' (' + state.pending.length + ' bekliyor)' : '') }
    ];
    return { parts: parts, score: score, lvl: lvl, crit: crit, eligible: crit.every(function (c) { return c.ok; }) };
  }
  function nextStep(me) {
    var lvl = levelOf(me);
    if (lvl === 1) return 'Asistan olmak için en az 3 modül sınavını ' + PASS + '+ ile geç (' + passedCount(me) + '/3).';
    if (lvl === 2) {
      var left = [];
      if (!allPassed(me)) left.push((C.modules.length - passedCount(me)) + ' modül sınavı');
      if (!allPractical(me)) left.push('pratik görevlerin onayı');
      if (!me.final) left.push('gözetimli final');
      return 'Eğitmen olmak için kalan: ' + left.join(', ') + '.';
    }
    if (lvl === 3) return 'Kıdemli eğitmen için: puan ≥ 85 ve en az 25 öğrenci.';
    if (lvl === 4) return 'Bölge lideri atamasını yönetici yapar.';
    return 'En üst seviyedesin. Yeni eğitmenlere mentörlük yap.';
  }
  function othersReport(o) {
    var score = totalScore(o.p);
    var crit = [
      { ok: o.level >= 3, t: 'Eğitmen seviyesi' },
      { ok: score >= state.threshold, t: 'Puan' },
      { ok: o.count >= state.minStudents, t: 'Öğrenci sayısı' }
    ];
    return { score: score, crit: crit, eligible: crit.every(function (c) { return c.ok; }) };
  }

  /* ---------- Çevrimdışı / senkronizasyon ---------- */
  function track(label) {
    if (!state.online) state.pending.push(label);
  }

  /* ---------- Sınav ---------- */
  var quiz = null;
  function startQuiz(id) {
    var m = mod(id);
    var qs = shuffle(m.questions).slice(0, 5).map(function (q) {
      var order = shuffle(q[1].map(function (_, i) { return i; }));
      return { q: q[0], opts: order.map(function (i) { return q[1][i]; }), correct: order.indexOf(q[2]) };
    });
    quiz = { id: id, qs: qs, ans: qs.map(function () { return -1; }), done: false, score: 0 };
  }
  function submitQuiz() {
    var right = 0;
    quiz.qs.forEach(function (q, i) { if (quiz.ans[i] === q.correct) right++; });
    quiz.score = Math.round(100 * right / quiz.qs.length);
    quiz.done = true;
    var me = state.me, m = mod(quiz.id);
    me.attempts[m.id] = (me.attempts[m.id] || 0) + 1;
    if (quiz.score >= PASS) {
      me.passed[m.id] = Math.max(me.passed[m.id] || 0, quiz.score);
      toast('Sınavı geçtin: %' + quiz.score);
    } else {
      toast('Geçme notu %' + PASS + '. Tekrar deneyebilirsin.');
    }
    track('Sınav sonucu: ' + m.title + ' (%' + quiz.score + ')');
    save();
  }

  /* ---------- Görünümler ---------- */
  function headerHtml() {
    var online = state.online;
    var roles = ROLES.map(function (r) {
      return '<button class="role-btn' + (state.role === r[0] ? ' on' : '') + '" data-act="role" data-v="' + r[0] + '">' + r[1] + '</button>';
    }).join('');
    var n = state.pending.length;
    return '<header class="top"><div class="top-inner">' +
      '<div class="brand">🌍<div>Öğren · Öğret · Kazan<small>Demo — çevrimdışı öncelikli</small></div></div>' +
      '<nav class="roles" aria-label="Rol seç">' + roles + '</nav>' +
      '<div class="tools">' +
      '<button class="chip ' + (online ? 'online' : 'offline') + '" data-act="toggleOnline" title="Bağlantıyı aç/kapat">' + (online ? 'Çevrimiçi' : 'Çevrimdışı') + '</button>' +
      (n ? '<button class="chip sync" data-act="sync"' + (online ? '' : ' disabled') + '>⟳ Senkronize et (' + n + ')</button>' : '') +
      '<button class="chip" data-act="quick" title="Tüm eğitimi tamamlanmış bir eğitmen profili yükle">⚡ Hızlı demo</button>' +
      '<button class="chip" data-act="reset" title="Her şeyi sıfırla">↺ Sıfırla</button>' +
      '</div></div>' +
      (online ? '' : '<div class="banner">Çevrimdışısın: sonuçlar bu cihazda saklanıyor, bağlantı gelince “Senkronize et” ile merkeze gönderilir. Bekleyen kayıtlar ödeme uygunluğunu engeller.</div>') +
      '</header>';
  }

  function render() {
    var body;
    if (state.role === 'learner') body = state.screen === 'module' ? moduleHtml() : learnerHtml();
    else if (state.role === 'mentor') body = mentorHtml();
    else if (state.role === 'trainer') body = trainerHtml();
    else body = adminHtml();
    $('#app').innerHTML = headerHtml() + '<main>' + body +
      '<footer class="note">Bu bir demodur: ödeme, gözetimli sınav ve çoklu kullanıcı senkronizasyonu simüle edilir. Veriler yalnızca bu tarayıcıda tutulur.</footer></main>';
    if (state.role === 'learner' && state.screen === 'module') afterModuleRender();
  }

  function learnerHtml() {
    var me = state.me, lvl = levelOf(me);
    var pct = Math.round(100 * passedCount(me) / C.modules.length);
    var h = '<div class="card hero"><div class="row between"><div>' +
      '<div class="muted small">Mevcut seviyen</div><h2 style="font-size:1.6rem">' + lvl + '. ' + lvlName(lvl) + '</h2>' +
      '<p class="muted">' + esc(nextStep(me)) + '</p></div>' +
      '<div style="min-width:200px;flex:1;max-width:320px"><div class="small muted">Modül ilerlemesi: ' + passedCount(me) + '/' + C.modules.length + '</div>' +
      '<div class="bar big"><i style="width:' + pct + '%"></i></div></div></div></div>';

    C.topics.forEach(function (t) {
      h += '<div class="section-title"><span style="font-size:1.5rem">' + t.icon + '</span><h2>' + esc(t.title) + '</h2></div><div class="grid cols-3">';
      C.modules.filter(function (m) { return m.topic === t.id; }).forEach(function (m) {
        var best = me.passed[m.id];
        h += '<div class="card"><div class="row between"><span class="badge info">' + m.minutes + ' dk</span>' +
          (best ? '<span class="badge ok">Geçti %' + best + '</span>' : me.watched[m.id] ? '<span class="badge warn">İzlendi</span>' : '<span class="badge">Başlanmadı</span>') +
          '</div><h3 style="margin-top:10px">' + esc(m.title) + '</h3><p class="muted small">' + esc(m.summary) + '</p>' +
          '<button class="btn small" data-act="openMod" data-v="' + m.id + '">' + (best ? 'Tekrar aç' : 'Derse git') + '</button></div>';
      });
      h += '</div>';
      var p = me.practical[t.id], ready = topicPassed(me, t.id);
      h += '<div class="card" style="margin-top:14px"><div class="row between"><h3 style="margin:0">Pratik görev — ' + esc(t.title) + '</h3>' +
        (p && p.status === 'approved' ? '<span class="badge ok">Onaylandı %' + p.score + '</span>' :
          p && p.status === 'submitted' ? '<span class="badge warn">Mentör onayı bekliyor</span>' :
            p && p.status === 'revision' ? '<span class="badge bad">Revizyon istendi</span>' :
              ready ? '<span class="badge info">Açık</span>' : '<span class="badge">Kilitli</span>') + '</div>' +
        '<p class="muted small">' + esc(t.practical) + '</p>';
      if (p && p.status === 'revision' && p.note) h += '<p class="small" style="color:var(--red)">Mentör notu: ' + esc(p.note) + '</p>';
      if (ready && (!p || p.status === 'revision')) {
        h += '<textarea id="pr-' + t.id + '" placeholder="Çalışmanı buraya yaz..."></textarea>' +
          '<div style="margin-top:8px"><button class="btn small" data-act="submitPractical" data-v="' + t.id + '">Mentöre gönder</button></div>';
      } else if (!ready) {
        h += '<p class="small muted">Bu konudaki tüm modül sınavlarını geçince açılır.</p>';
      } else if (p && p.status === 'submitted') {
        h += '<p class="small muted">“' + esc(p.text.slice(0, 140)) + (p.text.length > 140 ? '…' : '') + '”</p>';
      }
      h += '</div>';
    });

    var ready2 = allPassed(me) && allPractical(me);
    h += '<div class="section-title"><span style="font-size:1.5rem">🎓</span><h2>Gözetimli final sınavı</h2></div><div class="card">' +
      '<p class="muted small">Eğitmen olmadan önce bir mentör gözetiminde (yerel merkezde) yapılan son doğrulama. Tüm modüller ve pratik görevler tamamlanınca açılır.</p>' +
      (me.final ? '<span class="badge ok">Geçti</span>' :
        me.finalRequested ? '<span class="badge warn">Mentör onayı bekliyor</span>' :
          '<button class="btn small" data-act="requestFinal"' + (ready2 ? '' : ' disabled') + '>Final için başvur</button>' +
          (ready2 ? '' : ' <span class="badge">Kilitli</span>')) + '</div>';
    return h;
  }

  function moduleHtml() {
    var m = mod(state.modId), me = state.me;
    var h = '<button class="back" data-act="back">← Derslere dön</button>' +
      '<div class="row between"><div><span class="badge info">' + esc(topic(m.topic).title) + '</span><h2 style="margin-top:6px">' + esc(m.title) + '</h2>' +
      '<p class="muted">' + esc(m.summary) + '</p></div>' +
      (me.watched[m.id] ? '<span class="badge ok">İzlendi</span>' : '') + '</div>' +
      '<div class="video-box" id="videobox"></div>' +
      '<div class="row" style="margin:12px 0">' +
      '<label class="btn ghost small" style="cursor:pointer">📤 Video yükle<input type="file" id="vidfile" accept="video/*" hidden></label>' +
      '<button class="btn ghost small" data-act="rmVideo" id="rmvid" hidden>Videoyu kaldır</button>' +
      '<button class="btn small" data-act="watched"' + (me.watched[m.id] ? ' disabled' : '') + '>✓ Videoyu izledim</button>' +
      '<span class="muted small">Yüklenen video bu cihazda saklanır ve çevrimdışı da oynar.</span></div>' +
      '<div class="section-title"><h2>Modül sınavı</h2><span class="badge">Geçme notu %' + PASS + '</span></div>' +
      '<div class="card" id="quizbox"></div>';
    return h;
  }
  function quizHtml() {
    var m = mod(state.modId), me = state.me;
    if (!me.watched[m.id]) {
      return '<p class="muted">Sınava girmeden önce videoyu izlemelisin (veya “Videoyu izledim” düğmesine bas).</p>';
    }
    if (!quiz || quiz.id !== m.id) {
      return '<p class="muted">Sorular rastgele seçilir ve seçenekler karıştırılır. Soru havuzunda her modül için ' + m.questions.length + ' soru vardır, sana 5 tanesi gelir.</p>' +
        (me.passed[m.id] ? '<p><span class="badge ok">En iyi sonuç %' + me.passed[m.id] + '</span></p>' : '') +
        '<button class="btn" data-act="startQuiz">Sınava başla</button>';
    }
    var h = '';
    quiz.qs.forEach(function (q, qi) {
      h += '<div class="q"><b>' + (qi + 1) + '. ' + esc(q.q) + '</b>';
      q.opts.forEach(function (o, oi) {
        var cls = 'opt';
        if (quiz.done) cls += oi === q.correct ? ' right' : (quiz.ans[qi] === oi ? ' wrong' : '');
        else if (quiz.ans[qi] === oi) cls += ' sel';
        h += '<button class="' + cls + '" data-act="ans" data-q="' + qi + '" data-i="' + oi + '"' + (quiz.done ? ' disabled' : '') + '>' + esc(o) + '</button>';
      });
      h += '</div>';
    });
    if (!quiz.done) {
      var all = quiz.ans.every(function (a) { return a >= 0; });
      h += '<button class="btn" data-act="submitQuiz"' + (all ? '' : ' disabled') + '>Sınavı bitir</button>';
    } else {
      var ok = quiz.score >= PASS;
      h += '<div class="row between"><div><b style="font-size:1.3rem">Sonuç: %' + quiz.score + '</b> ' +
        (ok ? '<span class="badge ok">Geçti</span>' : '<span class="badge bad">Kaldı</span>') + '</div>' +
        '<button class="btn ghost" data-act="startQuiz">Yeni sınav</button></div>';
    }
    return h;
  }
  function renderQuizBox() { var b = $('#quizbox'); if (b) b.innerHTML = quizHtml(); }
  function afterModuleRender() {
    renderQuizBox();
    var box = $('#videobox');
    var id = state.modId;
    function placeholder() {
      box.innerHTML = '<div class="video-ph"><div class="big">🎬</div><p>Bu modül için henüz video yüklenmedi.</p>' +
        '<p class="small">“Video yükle” ile bir MP4 seçebilirsin. Demoda videoyu izlemeden de ilerleyebilirsin.</p></div>';
    }
    placeholder();
    idb.get(id).then(function (blob) {
      if (!blob || state.modId !== id) return;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      box.innerHTML = '<video controls playsinline src="' + blobUrl + '"></video>';
      var rm = $('#rmvid'); if (rm) rm.hidden = false;
      var v = box.querySelector('video');
      v.addEventListener('ended', function () { markWatched(); });
    }).catch(function () { /* video deposu yok */ });
    var f = $('#vidfile');
    if (f) f.addEventListener('change', function () {
      var file = f.files[0];
      if (!file) return;
      idb.put(id, file).then(function () { toast('Video cihaza kaydedildi.'); afterModuleRender(); })
        .catch(function () { toast('Video kaydedilemedi (tarayıcı depolama sınırı olabilir).'); });
    });
  }
  function markWatched() {
    var id = state.modId;
    if (state.me.watched[id]) return;
    state.me.watched[id] = true;
    save();
    render();
  }

  function mentorHtml() {
    var visible = state.queue.filter(function (q) { return q.synced; });
    var hidden = state.queue.length - visible.length;
    var h = '<h2>Mentör paneli</h2><p class="muted">Pratik görevleri puanla, gözetimli final sonucunu işle. Bu panel mentörün cihazını temsil eder: yalnızca merkeze senkronize edilmiş gönderimleri görür.</p>';
    if (hidden) h += '<div class="card" style="background:var(--amber-soft);border-color:#f1d9a0"><b>' + hidden + ' gönderim henüz senkronize edilmedi.</b> Öğrenen cihazı çevrimiçi olup senkronize edince burada görünecek.</div>';
    if (!visible.length) h += '<div class="card muted">Bekleyen onay yok.</div>';
    h += '<div class="grid cols-2" style="margin-top:12px">';
    visible.forEach(function (q) {
      h += '<div class="card"><div class="row between"><b>' + esc(q.who) + '</b>' +
        (q.mine ? '<span class="badge info">Sen</span>' : '') + '</div>';
      if (q.type === 'practical') {
        h += '<p class="small muted">Pratik görev — ' + esc(topic(q.topic).title) + '</p><p>“' + esc(q.text) + '”</p>' +
          '<div class="slider-row"><span>Puan</span><input type="range" min="0" max="100" value="85" id="sc-' + q.id + '" oninput="document.getElementById(\'scv-' + q.id + '\').textContent=this.value"><b id="scv-' + q.id + '">85</b></div>' +
          '<input type="text" id="note-' + q.id + '" placeholder="Not (revizyon için)" style="margin:6px 0 8px">' +
          '<div class="row"><button class="btn small" data-act="mApprove" data-v="' + q.id + '">Onayla</button>' +
          '<button class="btn ghost small" data-act="mRevise" data-v="' + q.id + '">Revizyon iste</button></div>';
      } else {
        h += '<p class="small muted">Gözetimli final sınavı (yerel merkezde yüz yüze)</p>' +
          '<div class="row"><button class="btn small" data-act="mFinalPass" data-v="' + q.id + '">Geçti</button>' +
          '<button class="btn ghost small" data-act="mFinalFail" data-v="' + q.id + '">Kaldı</button></div>';
      }
      h += '</div>';
    });
    return h + '</div>';
  }

  function trainerHtml() {
    var me = state.me, r = myReport();
    if (r.lvl < 3) {
      var req = [
        { ok: allPassed(me), t: 'Tüm modül sınavları ' + PASS + '+ (' + passedCount(me) + '/' + C.modules.length + ')' },
        { ok: allPractical(me), t: 'Tüm pratik görevler mentör tarafından onaylı' },
        { ok: me.final, t: 'Gözetimli final geçildi' }
      ];
      return '<div class="card"><h2>🔒 Eğitmen paneli kilitli</h2><p class="muted">Eğitmen olmak için aşağıdaki koşulların hepsi gerekir. Seviyen: ' + r.lvl + '. ' + lvlName(r.lvl) + '.</p>' +
        '<ul class="check">' + req.map(function (c) { return '<li class="' + (c.ok ? 'ok' : 'no') + '">' + esc(c.t) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted">Hızlı denemek için üstteki “⚡ Hızlı demo” düğmesini kullanabilirsin.</p></div>';
    }
    var W = state.weights, tot = sum(W) || 1;
    var left = Math.max(0, state.threshold - r.score);
    var h = '<div class="card hero"><div class="row between"><div><div class="muted small">Toplam puanın</div>' +
      '<div class="bignum">' + fmt(r.score) + '</div><div class="muted">' + r.lvl + '. ' + lvlName(r.lvl) + '</div></div>' +
      '<div style="flex:1;min-width:220px;max-width:420px"><div class="small muted" style="margin-bottom:6px">' +
      (left > 0 ? 'Ödeme eşiğine ' + fmt(left) + ' puan kaldı (eşik ' + state.threshold + ')' : 'Puan eşiğini geçtin (eşik ' + state.threshold + ')') + '</div>' +
      '<div class="bar big"><i style="width:' + Math.min(100, r.score) + '%"></i><span class="mark" style="left:' + state.threshold + '%"></span></div></div></div></div>';

    h += '<div class="grid cols-2" style="margin-top:14px"><div class="card"><h3>Puan dağılımı</h3>';
    Object.keys(WLABEL).forEach(function (k) {
      var wp = Math.round(100 * W[k] / tot);
      h += '<div class="comp"><span>' + WLABEL[k] + ' <span class="muted small">(%' + wp + ')</span></span>' +
        '<div class="bar"><i style="width:' + Math.min(100, r.parts[k]) + '%"></i></div><b>' + fmt(r.parts[k]) + '</b></div>';
    });
    h += '</div><div class="card"><h3>Ödeme uygunluğu</h3><ul class="check">' +
      r.crit.map(function (c) { return '<li class="' + (c.ok ? 'ok' : 'no') + '">' + esc(c.t) + '</li>'; }).join('') + '</ul>' +
      (r.eligible ? '<span class="badge ok">Ödemeye uygun — tahmini aylık ' + (PAY[r.lvl] || 0) + ' USD (simüle)</span>' : '<span class="badge warn">Henüz uygun değil</span>') +
      (state.paid.me ? '<p class="small" style="margin-top:8px">✓ Son ödeme onayı: ' + esc(state.paid.me) + '</p>' : '') + '</div></div>';

    h += '<div class="section-title"><h2>Öğrenci grubum</h2><span class="badge info">' + me.students.length + ' öğrenci</span></div>' +
      '<div class="card"><div class="table-wrap"><table><thead><tr><th>Öğrenci</th><th>Sınav ortalaması</th><th>Durum</th></tr></thead><tbody>' +
      me.students.map(function (s) {
        return '<tr><td>' + esc(s.name) + '</td><td>' + s.exam + '</td><td>' + (s.done ? '<span class="badge ok">Tamamladı</span>' : '<span class="badge warn">Devam ediyor</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn small" data-act="addStudent">+ Öğrenci ekle (demo)</button>' +
      '<button class="btn ghost small" data-act="addStudents5">+5 öğrenci</button>' +
      '<span class="muted small">Gerçek sistemde öğrenci sonuçları kendi cihazlarından senkronize edilir.</span></div></div>';

    h += '<div class="section-title"><h2>Öğrenci gözüyle: eğitmeni puanla</h2></div><div class="card">' +
      '<p class="muted small">Geri bildirim toplam puanın yalnızca küçük bir bölümüdür, böylece beğeni tek başına ödemeyi belirleyemez. Mevcut: ' +
      (me.feedback.length ? fmt(avg(me.feedback)) + ' / 5 (' + me.feedback.length + ' oy)' : 'henüz oy yok') + '</p>' +
      '<div class="row"><select id="fbsel" style="max-width:220px"><option value="5">5 — Çok iyi</option><option value="4">4 — İyi</option><option value="3">3 — Orta</option><option value="2">2 — Zayıf</option><option value="1">1 — Çok zayıf</option></select>' +
      '<button class="btn small" data-act="rate">Puanı gönder</button></div></div>';
    return h;
  }

  function adminHtml() {
    var me = state.me, r = myReport();
    var totalStudents = me.students.length + OTHERS.reduce(function (a, o) { return a + o.count; }, 0);
    var h = '<h2>Yönetici paneli</h2><div class="grid cols-3">' +
      '<div class="card stat"><b>' + (OTHERS.length + (r.lvl >= 3 ? 1 : 0)) + '</b>aktif eğitmen</div>' +
      '<div class="card stat"><b>' + totalStudents + '</b>eğitilen öğrenci</div>' +
      '<div class="card stat"><b>' + Object.keys(state.paid).length + '</b>onaylanan ödeme</div></div>';

    h += '<div class="section-title"><h2>Puanlama ağırlıkları</h2></div><div class="card">' +
      '<p class="muted small">Ağırlıkları değiştir; toplam otomatik olarak 100’e normalleştirilir. Eğitmen puanları anında güncellenir.</p>';
    Object.keys(WLABEL).forEach(function (k) {
      h += '<div class="slider-row"><span>' + WLABEL[k] + '</span><input type="range" min="0" max="60" value="' + state.weights[k] + '" data-w="' + k + '"><b>' + state.weights[k] + '</b></div>';
    });
    h += '<div class="slider-row"><span>Ödeme puan eşiği</span><input type="range" min="50" max="95" value="' + state.threshold + '" data-w="threshold"><b>' + state.threshold + '</b></div>' +
      '<div class="slider-row"><span>En az öğrenci</span><input type="range" min="1" max="30" value="' + state.minStudents + '" data-w="minStudents"><b>' + state.minStudents + '</b></div></div>';

    h += '<div class="section-title"><h2>Ödeme uygunluğu</h2></div><div class="card"><div class="table-wrap"><table><thead><tr><th>Eğitmen</th><th>Seviye</th><th>Puan</th><th>Öğrenci</th><th>Durum</th><th></th></tr></thead><tbody>';
    var rows = [];
    if (r.lvl >= 3) {
      rows.push({ id: 'me', name: 'Sen (demo)', country: '', level: r.lvl, score: r.score, count: me.students.length, eligible: r.eligible, why: r.crit.filter(function (c) { return !c.ok; }).map(function (c) { return c.t; }) });
    }
    OTHERS.forEach(function (o) {
      var rep = othersReport(o);
      rows.push({ id: o.id, name: o.name, country: o.country, level: o.level, score: rep.score, count: o.count, eligible: rep.eligible, why: rep.crit.filter(function (c) { return !c.ok; }).map(function (c) { return c.t; }) });
    });
    rows.forEach(function (x) {
      h += '<tr><td><b>' + esc(x.name) + '</b>' + (x.country ? '<div class="small muted">' + esc(x.country) + '</div>' : '') + '</td><td>' + x.level + '. ' + esc(lvlName(x.level)) + '</td><td><b>' + fmt(x.score) + '</b></td><td>' + x.count + '</td><td>' +
        (state.paid[x.id] ? '<span class="badge ok">Ödeme onaylandı</span>' :
          x.eligible ? '<span class="badge ok">Uygun · ' + (PAY[x.level] || 0) + ' USD</span>' : '<span class="badge bad">Uygun değil</span><div class="small muted">' + esc(x.why.join(', ')) + '</div>') +
        '</td><td>' + (x.eligible && !state.paid[x.id] ? '<button class="btn small" data-act="pay" data-v="' + x.id + '">Ödemeyi onayla</button>' : '') + '</td></tr>';
    });
    h += '</tbody></table></div><p class="small muted" style="margin-top:10px">Ödeme demoda simüle edilir; gerçek sistemde yerel mobil para altyapısıyla yapılır.</p></div>';

    if (r.lvl === 4) {
      h += '<div class="card" style="margin-top:14px"><b>Atama:</b> Kıdemli eğitmen (sen) bölge lideri olarak atanabilir. <button class="btn small" data-act="appoint">Bölge lideri olarak ata</button></div>';
    }
    return h;
  }

  /* ---------- Olaylar ---------- */
  var actions = {
    role: function (t) { state.role = t.dataset.v; state.screen = 'home'; },
    toggleOnline: function () {
      state.online = !state.online;
      toast(state.online ? 'Çevrimiçi. Bekleyen kayıtları senkronize edebilirsin.' : 'Çevrimdışı mod: veriler cihazda saklanır.');
    },
    sync: function () {
      if (!state.online || !state.pending.length) return;
      var n = state.pending.length;
      state.pending = [];
      state.queue.forEach(function (q) { q.synced = true; });
      toast(n + ' kayıt merkezle senkronize edildi.');
    },
    openMod: function (t) { state.modId = t.dataset.v; state.screen = 'module'; quiz = null; window.scrollTo(0, 0); },
    back: function () { state.screen = 'home'; quiz = null; },
    watched: function () { markWatched(); return 'skip'; },
    rmVideo: function () {
      idb.del(state.modId).then(function () { toast('Video kaldırıldı.'); afterModuleRender(); });
      return 'skip';
    },
    startQuiz: function () { startQuiz(state.modId); renderQuizBox(); return 'skip'; },
    ans: function (t) {
      if (!quiz || quiz.done) return 'skip';
      quiz.ans[+t.dataset.q] = +t.dataset.i;
      renderQuizBox();
      return 'skip';
    },
    submitQuiz: function () { submitQuiz(); renderQuizBox(); return 'skipsave'; },
    submitPractical: function (t) {
      var id = t.dataset.v, box = $('#pr-' + id), txt = box ? box.value.trim() : '';
      if (txt.length < 20) { toast('Lütfen çalışmanı biraz daha ayrıntılı yaz (en az 20 karakter).'); return 'skip'; }
      state.me.practical[id] = { status: 'submitted', text: txt };
      state.queue = state.queue.filter(function (q) { return q.id !== 'p' + id; });
      state.queue.push({ id: 'p' + id, who: 'Sen (demo)', type: 'practical', topic: id, text: txt, mine: true, synced: state.online });
      track('Pratik görev gönderimi: ' + topic(id).title);
      toast(state.online ? 'Görev mentöre gönderildi.' : 'Görev cihazda saklandı, bağlantı gelince gönderilecek.');
    },
    requestFinal: function () {
      state.me.finalRequested = true;
      state.queue = state.queue.filter(function (q) { return q.id !== 'final'; });
      state.queue.push({ id: 'final', who: 'Sen (demo)', type: 'final', topic: null, text: '', mine: true, synced: state.online });
      track('Gözetimli final başvurusu');
      toast('Final başvurusu iletildi. Mentör panelinden onaylayabilirsin.');
    },
    mApprove: function (t) {
      var id = t.dataset.v, q = qById(id), sc = +($('#sc-' + id).value);
      if (q.mine) state.me.practical[q.topic] = { status: 'approved', score: sc, text: q.text };
      removeQ(id);
      toast('Görev onaylandı: %' + sc);
    },
    mRevise: function (t) {
      var id = t.dataset.v, q = qById(id), note = ($('#note-' + id).value || '').trim();
      if (q.mine) state.me.practical[q.topic] = { status: 'revision', score: 0, text: q.text, note: note || 'Daha ayrıntılı anlat.' };
      removeQ(id);
      toast('Revizyon istendi.');
    },
    mFinalPass: function (t) {
      var q = qById(t.dataset.v);
      if (q.mine) { state.me.final = true; state.me.finalRequested = false; }
      removeQ(t.dataset.v);
      toast(q.mine ? 'Final geçildi. Eğitmen paneli açıldı!' : 'Sonuç kaydedildi.');
    },
    mFinalFail: function (t) {
      var q = qById(t.dataset.v);
      if (q.mine) state.me.finalRequested = false;
      removeQ(t.dataset.v);
      toast('Final tekrarı için not düşüldü.');
    },
    addStudent: function () { addStudents(1); },
    addStudents5: function () { addStudents(5); },
    rate: function () {
      var v = +$('#fbsel').value;
      state.me.feedback.push(v);
      track('Öğrenci geri bildirimi');
      toast('Teşekkürler, puan kaydedildi.');
    },
    pay: function (t) {
      state.paid[t.dataset.v] = new Date().toLocaleDateString('tr-TR');
      toast('Ödeme onaylandı (simüle).');
    },
    appoint: function () { state.me.appointed = true; toast('Bölge lideri olarak atandın.'); },
    quick: function () {
      var me = state.me;
      C.modules.forEach(function (m) { me.passed[m.id] = rnd(86, 100); me.watched[m.id] = true; });
      C.topics.forEach(function (t) { me.practical[t.id] = { status: 'approved', score: rnd(84, 94), text: 'Hızlı demo' }; });
      me.final = true; me.finalRequested = false;
      me.feedback = [5, 4, 5, 4, 5];
      while (me.students.length < 12) {
        me.students.push({ name: 'Öğrenci ' + (me.students.length + 1), exam: rnd(72, 95), done: Math.random() > 0.15 });
      }
      state.queue = state.queue.filter(function (q) { return !q.mine; });
      state.pending = [];
      state.role = 'trainer';
      toast('Hızlı demo yüklendi: eğitmen profili hazır.');
    },
    reset: function () {
      if (!confirm('Tüm demo verileri ve yüklenen videolar silinsin mi?')) return 'skip';
      state = defaultState();
      quiz = null;
      idb.clear().catch(function () {});
      save();
      toast('Demo sıfırlandı.');
    }
  };
  function qById(id) { return state.queue.filter(function (q) { return q.id === id; })[0]; }
  function removeQ(id) { state.queue = state.queue.filter(function (q) { return q.id !== id; }); }
  function addStudents(n) {
    var names = ['Amara', 'Tendai', 'Naledi', 'Chidi', 'Wanjiru', 'Kofi', 'Lerato', 'Abena', 'Yusuf', 'Nia'];
    for (var i = 0; i < n; i++) {
      state.me.students.push({ name: names[rnd(0, names.length - 1)] + ' ' + String.fromCharCode(65 + rnd(0, 25)) + '.', exam: rnd(55, 96), done: Math.random() > 0.25 });
    }
    track('Yeni öğrenci kayıtları (' + n + ')');
    toast(n + ' öğrenci eklendi.');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    var fn = actions[t.dataset.act];
    if (!fn) return;
    var res = fn(t, e);
    if (res === 'skip') { save(); return; }
    save();
    render();
  });
  document.addEventListener('input', function (e) {
    var k = e.target && e.target.dataset && e.target.dataset.w;
    if (!k) return;
    var v = +e.target.value;
    if (k === 'threshold') state.threshold = v;
    else if (k === 'minStudents') state.minStudents = v;
    else state.weights[k] = v;
    var b = e.target.nextElementSibling;
    if (b) b.textContent = v;
    save();
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.dataset && e.target.dataset.w) render();
  });

  load();
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* çevrimdışı önbellek zorunlu değil */ });
  }
})();
