// Uninstall survey. Self-contained: no external scripts, no cookies, no tracking.
// The only request is the optional answer the visitor submits to the Google Form.
(function () {
  'use strict';

  var FORM_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSdwKZt4A8o4ztAGInOeM7OWCyYhPCcSn3AetKy7hes5EaJvkw/formResponse';
  var FIELDS = {
    reason: 'entry.333345560',
    comment: 'entry.2058122616',
    version: 'entry.1160209855',
    lang: 'entry.61505378',
    browser: 'entry.1203484783',
    mode: 'entry.1846305684',
    detected: 'entry.2081654713',
    error: 'entry.79965165'
  };
  var MAX_COMMENT = 1000;
  var MAX_VERSION = 32;
  var DETAIL_REASON = 'broken';
  var REASONS = ['broken', 'slow', 'look', 'not_needed', 'switched', 'other'];
  var BROKEN_CHIPS = ['margins_not_filled', 'black_screen', 'settings_not_saved', 'layout_broken'];
  var BROWSERS = ['chrome', 'firefox', 'edge', 'opera', 'other'];
  var MODES = ['blur', 'color', 'off'];
  var DETECTED = ['applied', 'not_detected', 'never'];
  var ERRORS = ['0', '1'];
  // Anti-abuse. A visitor who sends within MIN_FILL_MS of the page showing, fills the hidden
  // honeypot, or already sent within COOLDOWN_MS from this browser gets the normal thank-you
  // but nothing is posted (so a bot learns nothing).
  var MIN_FILL_MS = 3000;
  var COOLDOWN_MS = 10 * 60 * 1000;
  var STORAGE_KEY = 'youtublur.uninstallSurvey.lastSentAt';
  var SUPPORTED = ['en', 'ja', 'ko', 'es', 'id', 'pt_BR', 'zh_CN', 'zh_TW'];

  var STRINGS = {
    en: {
      title: 'Thanks for trying youtublur',
      thanks: 'Sorry to see you go. A quick answer helps us improve (about 1 minute).',
      question: 'Why did you uninstall it?',
      broken: "It didn't work",
      slow: 'Too heavy or slow',
      look: "I don't like how it looks",
      not_needed: "I don't need it anymore",
      switched: 'I switched to another extension',
      other: 'Other',
      detailLabel: 'What went wrong? (optional, up to 1000 characters)',
      detailPlaceholder: 'When and where did it fail, and what happened? e.g. On a video page after switching to theater mode, the background stayed black.',
      chipGroup: 'What happened? (optional, tap all that apply)',
      chip_margins_not_filled: 'The margins aren\'t filled (no blur or solid color shows)',
      chip_black_screen: 'The video turns black',
      chip_settings_not_saved: 'Settings don\'t change or aren\'t saved',
      chip_layout_broken: 'YouTube\'s layout breaks',
      submit: 'Send',
      sending: 'Sending...',
      needReason: 'Please choose one reason.',
      doneTitle: 'Thank you!',
      doneBody: 'Your answer has been sent. You can close this tab now.'
    },
    ja: {
      title: 'youtublur をお試しいただきありがとうございました',
      thanks: '今後の改善のため、1分ほどでご回答いただけると助かります。',
      question: 'なぜアンインストールしましたか？',
      broken: '動かなかった',
      slow: '重い・遅い',
      look: '見た目が好みじゃない',
      not_needed: 'もう要らない',
      switched: '別の拡張にした',
      other: 'その他',
      detailLabel: '何が起きましたか？（任意・1000字まで）',
      detailPlaceholder: 'どの場面で、何が起きましたか？ 例：動画ページでシアターモードにしたら、背景が黒いままだった。',
      chipGroup: 'どうなりましたか？（任意・当てはまるものをすべて）',
      chip_margins_not_filled: '余白が埋まらない（ブラーも単色も表示されない）',
      chip_black_screen: '映像が真っ黒になる',
      chip_settings_not_saved: '設定が変わらない・保存されない',
      chip_layout_broken: 'YouTube の表示が崩れる',
      submit: '送信',
      sending: '送信中...',
      needReason: '理由をひとつ選んでください。',
      doneTitle: 'ありがとうございました！',
      doneBody: 'ご回答を送信しました。このタブは閉じて大丈夫です。'
    },
    ko: {
      title: 'youtublur를 사용해 주셔서 감사합니다',
      thanks: '앞으로의 개선을 위해 1분 정도만 답변해 주시면 큰 도움이 됩니다.',
      question: '왜 삭제하셨나요?',
      broken: '작동하지 않았어요',
      slow: '무겁거나 느려요',
      look: '디자인이 마음에 들지 않아요',
      not_needed: '더 이상 필요 없어요',
      switched: '다른 확장 프로그램으로 바꿨어요',
      other: '기타',
      detailLabel: '무슨 문제가 있었나요? (선택, 최대 1000자)',
      detailPlaceholder: '어떤 상황에서 무슨 일이 있었나요? 예: 동영상 페이지에서 극장 모드로 바꿨더니 배경이 검은색 그대로였어요.',
      chipGroup: '어떤 상황이었나요? (선택, 해당하는 것을 모두 선택)',
      chip_margins_not_filled: '여백이 채워지지 않아요 (블러도 단색도 표시되지 않음)',
      chip_black_screen: '영상이 새까맣게 나와요',
      chip_settings_not_saved: '설정이 바뀌지 않거나 저장되지 않아요',
      chip_layout_broken: 'YouTube 화면이 깨져요',
      submit: '보내기',
      sending: '보내는 중...',
      needReason: '이유를 하나 선택해 주세요.',
      doneTitle: '감사합니다!',
      doneBody: '답변을 보냈습니다. 이 탭은 닫으셔도 됩니다.'
    },
    es: {
      title: 'Gracias por probar youtublur',
      thanks: 'Tu respuesta nos ayuda a mejorar y lleva alrededor de 1 minuto.',
      question: '¿Por qué lo desinstalaste?',
      broken: 'No funcionaba',
      slow: 'Era pesado o lento',
      look: 'No me gusta su aspecto',
      not_needed: 'Ya no lo necesito',
      switched: 'Cambié a otra extensión',
      other: 'Otro',
      detailLabel: '¿Qué falló? (opcional, hasta 1000 caracteres)',
      detailPlaceholder: '¿Cuándo y dónde falló y qué pasó? Ej.: en una página de vídeo, al activar el modo cine, el fondo seguía negro.',
      chipGroup: '¿Qué pasó? (opcional, marca todo lo que corresponda)',
      chip_margins_not_filled: 'Los márgenes no se rellenan (no aparece ni desenfoque ni color sólido)',
      chip_black_screen: 'El vídeo se queda en negro',
      chip_settings_not_saved: 'Los ajustes no cambian o no se guardan',
      chip_layout_broken: 'El diseño de YouTube se desajusta',
      submit: 'Enviar',
      sending: 'Enviando...',
      needReason: 'Elige un motivo.',
      doneTitle: '¡Gracias!',
      doneBody: 'Tu respuesta se ha enviado. Ya puedes cerrar esta pestaña.'
    },
    id: {
      title: 'Terima kasih sudah mencoba youtublur',
      thanks: 'Jawaban singkat Anda membantu kami berbenah (sekitar 1 menit).',
      question: 'Mengapa Anda menghapusnya?',
      broken: 'Tidak berfungsi',
      slow: 'Terlalu berat atau lambat',
      look: 'Tampilannya kurang cocok',
      not_needed: 'Sudah tidak diperlukan',
      switched: 'Beralih ke ekstensi lain',
      other: 'Lainnya',
      detailLabel: 'Apa yang bermasalah? (opsional, maks. 1000 karakter)',
      detailPlaceholder: 'Kapan dan di mana gagal, dan apa yang terjadi? Contoh: di halaman video, setelah beralih ke mode teater, latar tetap hitam.',
      chipGroup: 'Apa yang terjadi? (opsional, pilih semua yang sesuai)',
      chip_margins_not_filled: 'Margin tidak terisi (blur maupun warna solid tidak muncul)',
      chip_black_screen: 'Video menjadi hitam',
      chip_settings_not_saved: 'Pengaturan tidak berubah atau tidak tersimpan',
      chip_layout_broken: 'Tampilan YouTube berantakan',
      submit: 'Kirim',
      sending: 'Mengirim...',
      needReason: 'Pilih satu alasan.',
      doneTitle: 'Terima kasih!',
      doneBody: 'Jawaban Anda sudah terkirim. Tab ini boleh ditutup.'
    },
    pt_BR: {
      title: 'Obrigado por experimentar o youtublur',
      thanks: 'Sua resposta nos ajuda a melhorar e leva cerca de 1 minuto.',
      question: 'Por que você desinstalou?',
      broken: 'Não funcionou',
      slow: 'Pesado ou lento demais',
      look: 'Não gostei do visual',
      not_needed: 'Não preciso mais',
      switched: 'Troquei por outra extensão',
      other: 'Outro',
      detailLabel: 'O que deu errado? (opcional, até 1000 caracteres)',
      detailPlaceholder: 'Quando e onde falhou e o que aconteceu? Ex.: em uma página de vídeo, ao ativar o modo teatro, o fundo continuou preto.',
      chipGroup: 'O que aconteceu? (opcional, marque tudo o que se aplica)',
      chip_margins_not_filled: 'As margens não são preenchidas (nem desfoque nem cor sólida aparecem)',
      chip_black_screen: 'O vídeo fica preto',
      chip_settings_not_saved: 'As configurações não mudam ou não são salvas',
      chip_layout_broken: 'O layout do YouTube quebra',
      submit: 'Enviar',
      sending: 'Enviando...',
      needReason: 'Escolha um motivo.',
      doneTitle: 'Obrigado!',
      doneBody: 'Sua resposta foi enviada. Você já pode fechar esta guia.'
    },
    zh_CN: {
      title: '感谢试用 youtublur',
      thanks: '您的反馈能帮助我们改进，大约只需 1 分钟。',
      question: '您为什么卸载了它？',
      broken: '无法正常工作',
      slow: '太卡或太慢',
      look: '不喜欢它的外观',
      not_needed: '不再需要了',
      switched: '换用了其他扩展程序',
      other: '其他',
      detailLabel: '出了什么问题？（选填，最多 1000 字）',
      detailPlaceholder: '在什么场景下出现了什么情况？例如：在视频页切换到影院模式后，背景仍是黑色。',
      chipGroup: '发生了什么？（选填，可多选）',
      chip_margins_not_filled: '边距没有被填充（模糊和纯色都不显示）',
      chip_black_screen: '视频画面变成全黑',
      chip_settings_not_saved: '设置无法更改或无法保存',
      chip_layout_broken: 'YouTube 页面显示错乱',
      submit: '提交',
      sending: '正在提交...',
      needReason: '请选择一个原因。',
      doneTitle: '谢谢！',
      doneBody: '您的反馈已提交，现在可以关闭此标签页了。'
    },
    zh_TW: {
      title: '感謝試用 youtublur',
      thanks: '您的回饋能幫助我們改進，大約只需 1 分鐘。',
      question: '您為什麼解除安裝了它？',
      broken: '無法正常運作',
      slow: '太卡或太慢',
      look: '不喜歡它的外觀',
      not_needed: '不再需要了',
      switched: '改用其他擴充功能',
      other: '其他',
      detailLabel: '發生了什麼問題？（選填，最多 1000 字）',
      detailPlaceholder: '在什麼情境下發生了什麼狀況？例如：在影片頁切換到劇院模式後，背景仍是黑色。',
      chipGroup: '發生了什麼事？（選填，可複選）',
      chip_margins_not_filled: '邊距沒有被填滿（模糊和純色都不顯示）',
      chip_black_screen: '影片畫面變成全黑',
      chip_settings_not_saved: '設定無法變更或無法儲存',
      chip_layout_broken: 'YouTube 頁面顯示錯亂',
      submit: '送出',
      sending: '正在送出...',
      needReason: '請選擇一個原因。',
      doneTitle: '謝謝！',
      doneBody: '您的回饋已送出，現在可以關閉此分頁了。'
    }
  };

  // Maps a tag such as "ja", "pt-BR", "zh-Hant-TW" or "en_US" to one of the 8 languages, or null.
  function normalizeLang(raw) {
    if (typeof raw !== 'string') return null;
    var tag = raw.trim().replace(/_/g, '-').toLowerCase();
    if (!tag) return null;
    var parts = tag.split('-');
    var base = parts[0];
    if (base === 'zh') {
      var rest = parts.slice(1);
      var traditional =
        rest.indexOf('hant') !== -1 ||
        (rest.indexOf('hans') === -1 &&
          (rest.indexOf('tw') !== -1 || rest.indexOf('hk') !== -1 || rest.indexOf('mo') !== -1));
      return traditional ? 'zh_TW' : 'zh_CN';
    }
    if (base === 'pt') return 'pt_BR';
    if (base === 'in') return 'id'; // legacy code for Indonesian
    if (SUPPORTED.indexOf(base) !== -1) return base;
    return null;
  }

  function resolveLang(search, navigatorLike) {
    var params = new URLSearchParams(search || '');
    var fromQuery = normalizeLang(params.get('lang'));
    if (fromQuery) return fromQuery;
    var candidates = [];
    if (navigatorLike) {
      if (Array.isArray(navigatorLike.languages)) candidates = candidates.concat(navigatorLike.languages);
      if (navigatorLike.language) candidates.push(navigatorLike.language);
    }
    for (var i = 0; i < candidates.length; i++) {
      var found = normalizeLang(candidates[i]);
      if (found) return found;
    }
    return 'en';
  }

  function sanitizeVersion(raw) {
    if (typeof raw !== 'string') return '';
    var v = raw.trim();
    return /^[0-9A-Za-z.+-]+$/.test(v) && v.length <= MAX_VERSION ? v : '';
  }

  function detailFor(reason, raw) {
    return reason === DETAIL_REASON ? String(raw || '') : '';
  }

  function resolveFromList(raw, allowed) {
    return typeof raw === 'string' && allowed.indexOf(raw) !== -1 ? raw : '';
  }

  function resolveReason(search) {
    return resolveFromList(new URLSearchParams(search || '').get('reason'), REASONS);
  }

  function resolveBrowser(search) {
    return resolveFromList(new URLSearchParams(search || '').get('browser'), BROWSERS);
  }

  function resolveMode(search) {
    return resolveFromList(new URLSearchParams(search || '').get('mode'), MODES);
  }

  function resolveDetected(search) {
    return resolveFromList(new URLSearchParams(search || '').get('detected'), DETECTED);
  }

  function resolveError(search) {
    return resolveFromList(new URLSearchParams(search || '').get('error'), ERRORS);
  }

  function chipTag(picked) {
    var chosen = BROKEN_CHIPS.filter(function (slug) {
      return picked.indexOf(slug) !== -1;
    });
    return chosen.length ? '[chip:' + chosen.join(',') + ']' : '';
  }

  function commentFor(reason, text, picked) {
    if (reason !== DETAIL_REASON) return '';
    var tag = chipTag(picked);
    var free = detailFor(reason, text);
    return tag && free ? tag + ' ' + free : tag || free;
  }

  function buildBody(answer) {
    var body = new URLSearchParams();
    body.set(FIELDS.reason, answer.reason);
    body.set(FIELDS.comment, String(answer.comment || '').slice(0, MAX_COMMENT));
    body.set(FIELDS.version, answer.version || '');
    body.set(FIELDS.lang, answer.lang);
    ['browser', 'mode', 'detected', 'error'].forEach(function (key) {
      if (answer[key]) body.set(FIELDS[key], answer[key]);
    });
    return body;
  }

  // Returns why a submission must not be posted ('honeypot' | 'too_fast' | 'cooldown'), or ''.
  function skipReason(state) {
    if (state.honeypot) return 'honeypot';
    if (!(state.now - state.loadedAt >= MIN_FILL_MS)) return 'too_fast';
    var elapsed = state.now - state.lastSentAt;
    if (typeof state.lastSentAt === 'number' && elapsed >= 0 && elapsed < COOLDOWN_MS) return 'cooldown';
    return '';
  }

  // localStorage can throw or be missing (privacy modes, file://, sandboxed frames): never let it break the form.
  function readLastSent() {
    try {
      var n = Number(window.localStorage.getItem(STORAGE_KEY));
      return isFinite(n) && n > 0 ? n : null;
    } catch {
      return null;
    }
  }

  function writeLastSent(ts) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(ts));
    } catch {
      /* ignore */
    }
  }

  function init() {
    var loadedAt = Date.now();
    var lang = resolveLang(location.search, navigator);
    var t = STRINGS[lang];
    var version = sanitizeVersion(new URLSearchParams(location.search).get('v'));
    var browserKind = resolveBrowser(location.search);
    var snapshot = {
      mode: resolveMode(location.search),
      detected: resolveDetected(location.search),
      error: resolveError(location.search)
    };
    var presetReason = resolveReason(location.search);
    var $ = function (id) { return document.getElementById(id); };

    document.documentElement.lang = lang.replace('_', '-');
    document.title = t.title;
    $('title').textContent = t.title;
    $('thanks').textContent = t.thanks;
    $('question').textContent = t.question;
    $('detailLabel').textContent = t.detailLabel;
    $('chipLabel').textContent = t.chipGroup;
    $('detail').placeholder = t.detailPlaceholder;
    $('submit').textContent = t.submit;
    $('doneTitle').textContent = t.doneTitle;
    $('doneBody').textContent = t.doneBody;
    document.querySelectorAll('[data-reason]').forEach(function (el) {
      el.textContent = t[el.getAttribute('data-reason')];
    });

    document.querySelectorAll('[data-chip]').forEach(function (el) {
      el.textContent = t['chip_' + el.getAttribute('data-chip')];
    });

    var form = $('surveyForm');
    var error = $('error');
    var submit = $('submit');
    var sent = false;

    if (presetReason) form.querySelector('input[name="reason"][value="' + presetReason + '"]').checked = true;

    var detailField = $('detailField');
    var syncDetail = function () {
      var picked = form.querySelector('input[name="reason"]:checked');
      detailField.hidden = !picked || picked.value !== DETAIL_REASON;
    };
    syncDetail();
    form.addEventListener('change', function () {
      error.hidden = true;
      syncDetail();
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sent) return;
      var checked = form.querySelector('input[name="reason"]:checked');
      if (!checked) {
        error.textContent = t.needReason;
        error.hidden = false;
        return;
      }
      sent = true;
      submit.disabled = true;
      var finish = function () {
        form.hidden = true;
        $('done').hidden = false;
      };
      var now = Date.now();
      if (skipReason({ honeypot: $('website').value, loadedAt: loadedAt, now: now, lastSentAt: readLastSent() })) {
        finish();
        return;
      }
      writeLastSent(now);
      submit.textContent = t.sending;
      var pickedChips = Array.prototype.map.call(
        form.querySelectorAll('input[name="chip"]:checked'),
        function (el) { return el.value; }
      );
      var body = buildBody({
        reason: checked.value,
        comment: commentFor(checked.value, $('detail').value, pickedChips),
        version: version,
        lang: lang,
        browser: browserKind,
        mode: snapshot.mode,
        detected: snapshot.detected,
        error: snapshot.error
      });
      // no-cors: the response is opaque, so a resolved fetch is the best signal we get.
      // Show the thanks either way; a failed send must not trap the visitor on the form.
      fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: body }).then(finish, finish);
    });
  }

  if (typeof document !== 'undefined' && document.getElementById('surveyForm')) {
    init();
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizeLang: normalizeLang, resolveLang: resolveLang, buildBody: buildBody, detailFor: detailFor, resolveReason: resolveReason, resolveBrowser: resolveBrowser, resolveMode: resolveMode, resolveDetected: resolveDetected, resolveError: resolveError, chipTag: chipTag, commentFor: commentFor, REASONS: REASONS, BROKEN_CHIPS: BROKEN_CHIPS, skipReason: skipReason, MIN_FILL_MS: MIN_FILL_MS, COOLDOWN_MS: COOLDOWN_MS, sanitizeVersion: sanitizeVersion, STRINGS: STRINGS, SUPPORTED: SUPPORTED };
  }
})();
