// ============================================================
// lingo-core.js — lingoシリーズ共通コア
//
// 各アプリのHTMLは「LINGO_CONFIG の定義 + このファイルの読み込み」だけを持つ。
// アプリ固有の違い（言語名・TTSロケール・localStorageプレフィックス等）は
// すべて LINGO_CONFIG で注入される。ロジック・画面・文言はここに集約。
//
// ファイル構成:
//   1. 設定（CFG）と UI文字列テーブル（STRINGS → T）
//   2. 画面HTMLの生成（renderBodyHTML → document.body へ注入）
//   3. アプリロジック（元 chiilingo.html のスクリプトを文字列だけ差し替えたもの）
//
// 注意: CFG.prefix は localStorage キーの元。既存ユーザーのデータが
// 消えるため、絶対に変更しないこと。
// ============================================================

const CFG=window.LINGO_CONFIG;
// 画面の「表示サイズ」を大きくしている端末では横幅が 300px 台前半になり、部品が入りきらない。
// 幅 360px 分を画面に収めて表示する（それ以上の幅の端末では何もしない）
if(Math.min(screen.width,screen.height)<360){
  const m=document.querySelector('meta[name="viewport"]');
  if(m)m.content=m.content.replace(/width=device-width/,'width=360').replace(/,?\s*initial-scale=[\d.]+/,'');
}
const CORE_VERSION='2026-12-26 12:30';
// 表示名から suffix（lingo / lingojp）を取り除くための正規表現
const SUFFIX_RE=new RegExp(CFG.suffix+'$','i');

// ── UI文字列テーブル ──
// ja: chiilingo / michilingo / taelingo（UI=日本語、学習対象=cfg.targetName）
// en: chiilingojp（UI=英語、学習対象=日本語）
// 文言は旧・各HTMLの文言をそのまま移植したもの。
const STRINGS={
ja:cfg=>{const t=cfg.targetName,n=cfg.nativeName;return{
  // ナビ
  navHome:'ホーム',navReport:'レポート',navWords:'単語一覧',navSettings:'設定',
  // ダッシュボード
  ticketBannerTitleShort:'特別休暇チケット使用！',
  ticketBannerTitle:'🎟️ 特別休暇チケット使用！ストリーク継続中',
  ticketBannerSub:x=>`残り${x}枚 ／ 再開することに意義がある 🌱`,
  ticketCount:x=>`${x}枚`,
  ticketUnknown:'？枚',
  statUnitStreak:'日連続',
  sectionProgress:'全体進捗',
  modeFlash:'フラッシュ',modeQuiz:'4択クイズ',modeSpell:'スペリング',
  startSession:'スタート',toastAllExcluded:'出題できる単語がありません。単語一覧で除外を解除してください',
  toastAddWords:'⚠️ 語彙を追加してください',
  emptyHome:'おすすめを登録するか、自分の単語を追加してください',emptyHomeBtn:'自分の単語を追加する',
  sgLevel:'レベル',sgSpeak:'読み上げ',sgNext:'ほかのおすすめを見る',sgYes:'＋ 登録する',sgAdded:w=>`「${w}」を登録しました`,
  sgDone:'このレベルのおすすめは、すべて登録しました。左上でレベルを変えられます。',
  // セッション共通
  tagT2N:`${t} → ${n}`,tagN2T:`${n} → ${t}`,
  titleFlash:x=>`• FLASH CARDS（${x}枚）•`,
  titleQuiz:x=>`• QUIZ（${x}問）•`,
  titleSpell:x=>`• SPELLING（${x}問）•`,
  titleRetryFlash:x=>`• RETRY（${x}枚）•`,
  titleRetryQuiz:x=>`• RETRY QUIZ（${x}問）•`,
  titleRetrySpell:x=>`• RETRY SPELLING（${x}問）•`,
  btnAgain:'もう一度',btnGotIt:'覚えた！',
  flipBtn:'答えを見る',
  quizPick:'答えを選んでください',spellCheck:'答え合わせ',
  masteryMastered:'✅ 定着済み',
  masteryLearning:m=>`学習中（${m}回正解）`,
  masteryNew:'初めて見る単語',
  confirmEnd:'セッションを終了しますか？',confirmEndSub:'ここまでの正解・不正解は記録されています。',btnEnd:'終了する',btnKeepGoing:'続ける',
  // スペリング
  spellPlaceholder:`${t}でスペルを入力...`,
  spellNext:'次へ →',
  spellCorrect:'✓ 正解！',
  spellWrongAnswer:w=>`✕ 正解：${w}`,
  // 結果
  resultHigh:{title:'すばらしい！',sub:'定着が進んできた。この調子で続けよう。'},
  resultMid:{title:'いい調子！',sub:'まちがえた単語をもう一度やると、一気に伸びる。'},
  resultLow:{title:'お疲れさま！',sub:'知らない単語に出会えた分だけ前進してる。毎日少しずつ！'},
  missedTitle:'📌 要復習の単語',
  copyBtn:'📋 結果をClaudeに貼り付け用コピー',
  retryBtnInit:'まちがえた単語をもう一度',
  retryBtn:x=>`まちがえた${x}語をもう一度`,
  backToDash:'ホームへ戻る',
  copyReport:a=>`【${a.appName} 学習報告】${a.date}\n─────────────────\nセッション結果：${a.ok}/${a.deckLen}（正答率${a.pct}%）\n○ わかった：${a.ok}語　✕ もう一度：${a.ng}語\n─────────────────\n全体進捗：${a.mc}/${a.total}語 定着済み（${a.mcPct}%）\n連続学習：${a.streak}日🔥\n${a.missedCount?'\n要復習の単語：\n'+a.missed:'\n全問正解！完璧です🎉'}`,
  toastCopied:'📋 コピーしました！',
  // レポート
  dayLabels:['月','火','水','木','金','土','日'],
  thisWeek:'今週',lastWeek:'先週',weekRangeSep:' 〜 ',
  prevWeek:'← 前週',nextWeek:'次週 →',
  today:'今日',statDays:'学習した日',statSessions:'セッション',statMastered:'定着した単語',
  unitCorrect:'語',unitSessions:'回',unitMastered:'語',
  graphTitle:'正解した数',
  noDataWeek:'この週の学習データはありません',
  // 単語一覧
  wlSearchPlaceholder:`${t}・${n}で検索...`,
  wlFilterAll:'すべて',wlFilterMaster:'定着済み',wlFilterLearning:'学習中',wlFilterNew:'未学習',wlFilterExcluded:'除外',
  sortNumAsc:'登録順',sortNumDesc:'新しい順',sortStatusMaster:'定着→未学習',sortStatusNew:'未学習→定着',
  wlEmptySearch:q=>`「${q}」に一致する単語はありません`,
  wlEmpty:'単語がありません',
  wiExclude:'出題しない',wiInclude:'出題に戻す',sortLabel:'並べ替え',
  toastExcluded:'除外しました',toastUnexcluded:'除外を解除しました',
  // 設定
  appNameLabel:'アプリ名',appNameSub:`「〇〇${cfg.suffix}」の〇〇部分を入力`,
  fontSizeLabel:'文字サイズ',
  fsS:'小',fsM:'中',fsL:'大',
  secStudy:'学習設定',secMore:'その他（バックアップなど）',
  directionLabel:'出題方向',directionSub:'表面に出す言語',
  sessionSizeLabel:'1セッションの出題数',sessionSizeSub:'1回に出題される語数',
  autoSpeakLabel:'カード表示時に読み上げ',autoSpeakSub:`${t}→${n}のフラッシュ・4択のみ`,
  optOff:'オフ',optOn:'オン',
  addWords:'単語を追加',addWordsOpen:'開く',
  addWordsNote:'1行に1語、「単語、訳」の形で貼り付けてください。<br><span style="color:var(--ink-lt);">AEPの出力JSONもそのまま使えます。同じ単語は上書きされます。</span>',
  btnAddWords:'➕ 追加する',btnReplaceAll:'今の単語をすべて入れ替える',btnClose:'閉じる',
  wordsCount:x=>`現在 ${x}語 登録中`,
  wordsNone:'単語はまだありません',
  toastImported:(added,updated)=>`✅ ${added?added+'語追加 ':''}${updated?updated+'語更新':''}`,
  toastEmptyText:'⚠️ テキストが空です',
  toastBadJson:'⚠️ JSONの形式が正しくありません',
  toastNeedArray:'⚠️ 配列形式で入力してください',
  toastBadLines:'「単語、訳」の形で入力してください',
  toastSkippedLines:x=>`／読み取れない${x}行を残しました`,
  secTickets:'🎟️ 特別休暇チケット',
  ticketInfoHtml:`<strong>3日続けると「特別休暇チケット」が1枚もらえます。</strong><br>
        チケットは持ち越せるので、連休も取れます。<br><br>
        チケットがあれば、休んだ翌日に自動で使われてストリークが維持されます。<br>
        <span style="color:var(--ink-lt);">休むまで何枚あるかはわかりません。休んだ日に初めてわかります。</span><br><br>
        <strong>三日坊主、大歓迎。</strong><br>
        休んでも「また始める」ことに意義がある。`,
  ticketCountLabel:'現在のチケット数',ticketCountSub:'休んだ日に自動使用されます',
  secBackup:'バックアップ',
  exportLabel:'エクスポート',btnExport:'書き出す',
  importLabel:'インポート',btnImport:'読み込む',
  toastBackupSaved:'📦 バックアップを保存しました',
  toastExportFailed:'⚠️ エクスポートに失敗しました',
  toastRestored:'✅ データを復元しました！',
  toastRestoreFailed:'⚠️ データの読み込みに失敗しました',
  secReset:'リセット',
  btnResetAll:'⚠️ 全学習データをリセット',
  toastReset:'リセットしました',
  // モーダル
  btnCancel:'キャンセル',
  mReplaceTitle:'⚠️ 語彙を全置換',
  mReplaceSub:'現在の全語彙（学習進捗を除く）が削除され、新しいデータに置き換えられます。この操作は取り消せません。',
  mReplaceOk:'全置換する',
  mImportTitle:'データを読み込む',
  mImportSub:'バックアップのテキストを貼り付けてください',
  mImportPlaceholder:'ここに貼り付け...',
  mImportOk:'読み込む',
  mImportOrLabel:'または',
  btnImportFile:'📁 ファイルを選択',
  mResetTitle:'⚠️ 全データをリセット',
  mResetSub:'全ての学習データが削除されます。この操作は取り消せません。',
  mResetOk:'リセットする',
};},
en:cfg=>{const t=cfg.targetName,n=cfg.nativeName;return{
  // nav
  navHome:'Home',navReport:'Report',navWords:'Words',navSettings:'Settings',
  // dashboard
  ticketBannerTitleShort:'Rest Ticket used!',
  ticketBannerTitle:'🎟️ Rest Ticket used! Streak alive',
  ticketBannerSub:x=>`Left: ${x} ticket(s) ／ Starting again is what counts 🌱`,
  ticketCount:x=>`${x} ticket(s)`,
  ticketUnknown:'? ticket(s)',
  statUnitStreak:'day streak',
  sectionProgress:'Progress',
  modeFlash:'Flash',modeQuiz:'Quiz',modeSpell:'Spelling',
  startSession:'Start',toastAllExcluded:'Every word is skipped. Turn some back on in Words.',
  toastAddWords:'⚠️ Please add words first',
  emptyHome:'Add a suggested word above, or your own',emptyHomeBtn:'Add my own words',
  sgLevel:'Level',sgSpeak:'Listen',sgNext:'Show another word',sgYes:'＋ Add it',sgAdded:w=>`Added "${w}"`,
  sgDone:"You've added every word at this level. Change the level at the top left.",
  // session common
  tagT2N:`${t} → ${n}`,tagN2T:`${n} → ${t}`,
  titleFlash:x=>`• FLASH CARDS (${x}) •`,
  titleQuiz:x=>`• QUIZ (${x}) •`,
  titleSpell:x=>`• SPELLING (${x}) •`,
  titleRetryFlash:x=>`• RETRY (${x}) •`,
  titleRetryQuiz:x=>`• RETRY QUIZ (${x}) •`,
  titleRetrySpell:x=>`• RETRY SPELLING (${x}) •`,
  btnAgain:'Again',btnGotIt:'Got it!',
  flipBtn:'Show answer',
  quizPick:'Choose the answer',spellCheck:'Check',
  masteryMastered:'✅ Mastered',
  masteryLearning:m=>`Learning (${m} correct)`,
  masteryNew:'New word',
  confirmEnd:'End this session?',confirmEndSub:'Your answers so far have been saved.',btnEnd:'End',btnKeepGoing:'Keep going',
  // spelling
  spellPlaceholder:`Type the ${t}...`,
  spellNext:'Next →',
  spellCorrect:'✓ Correct!',
  spellWrongAnswer:w=>`✕ Correct: ${w}`,
  // result
  resultHigh:{title:'Excellent!',sub:'Vocabulary is sticking. Keep it up!'},
  resultMid:{title:'Good job!',sub:'Keep cycling through missed words and you\'ll improve fast.'},
  resultLow:{title:'Keep going!',sub:'Every new word is progress. Little by little every day!'},
  missedTitle:'📌 Review these',
  copyBtn:'📋 Copy for Claude',
  retryBtnInit:'Retry missed words',
  retryBtn:x=>`Retry ${x} missed word${x===1?'':'s'}`,
  backToDash:'Back to Home',
  copyReport:a=>`[${a.appName} Study Report] ${a.date}\n─────────────────\nSession: ${a.ok}/${a.deckLen} (${a.pct}% correct)\n✓ Got it: ${a.ok}  ✕ Again: ${a.ng}\n─────────────────\nOverall: ${a.mc}/${a.total} mastered (${a.mcPct}%)\nStreak: ${a.streak} days 🔥\n${a.missedCount?'\nReview these:\n'+a.missed:'\nPerfect session! 🎉'}`,
  toastCopied:'📋 Copied!',
  // report
  dayLabels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  thisWeek:'This Week',lastWeek:'Last Week',weekRangeSep:' – ',
  prevWeek:'← Prev',nextWeek:'Next →',
  today:'Today',statDays:'Days studied',statSessions:'Sessions',statMastered:'Mastered',
  unitCorrect:'words',unitSessions:'',unitMastered:'',
  graphTitle:'Correct answers',
  noDataWeek:'No data for this week',
  // word list
  wlSearchPlaceholder:'Search words...',
  wlFilterAll:'All',wlFilterMaster:'Mastered',wlFilterLearning:'Learning',wlFilterNew:'New',wlFilterExcluded:'Skip',
  sortNumAsc:'Added order',sortNumDesc:'Newest first',sortStatusMaster:'Mastered→New',sortStatusNew:'New→Mastered',
  wlEmptySearch:q=>`No words match "${q}"`,
  wlEmpty:'No words yet',
  wiExclude:'Skip this word',wiInclude:'Bring it back',sortLabel:'Sort',
  toastExcluded:'Skipped',toastUnexcluded:'Back in rotation',
  // settings
  appNameLabel:'App Name',appNameSub:`The part before "${cfg.suffix}"`,
  fontSizeLabel:'Font Size',
  fsS:'S',fsM:'M',fsL:'L',
  secStudy:'Study Settings',secMore:'More (name, tickets, backup, reset)',
  directionLabel:'Direction',directionSub:'Shown on front',
  sessionSizeLabel:'Session Size',sessionSizeSub:'Words per session',
  autoSpeakLabel:'Auto-speak',autoSpeakSub:'Flash & Quiz (target→native only)',
  optOff:'Off',optOn:'On',
  addWords:'Add words',addWordsOpen:'Open',
  addWordsNote:'One word per line: word, meaning<br><span style="color:var(--ink-lt);">AEP JSON output works too. Duplicates will be overwritten.</span>',
  btnAddWords:'➕ Add',btnReplaceAll:'Replace all my words',btnClose:'Close',
  wordsCount:x=>`Total: ${x} words`,
  wordsNone:'No words yet',
  toastImported:(added,updated)=>`✅ ${added?added+' words added ':''}${updated?updated+' words updated':''}`,
  toastEmptyText:'⚠️ Nothing to import',
  toastBadJson:'⚠️ Invalid JSON format',
  toastNeedArray:'⚠️ Please enter an array',
  toastBadLines:'Please use: word, meaning',
  toastSkippedLines:x=>` / ${x} unreadable line(s) left in the box`,
  secTickets:'🎟️ Rest Tickets',
  ticketInfoHtml:`<strong>Study 3 days in a row to earn 1 Rest Ticket.</strong><br>
        Tickets carry over, so you can take multiple days off.<br><br>
        If you have a ticket, it's used automatically the day after you skip, keeping your streak alive.<br>
        <span style="color:var(--ink-lt);">You won't see how many you have until you take a day off.</span><br><br>
        <strong>Three-day quitter? Welcome.</strong><br>
        Starting again is what counts.`,
  ticketCountLabel:'Current Tickets',ticketCountSub:'Used automatically on rest days',
  secBackup:'Backup',
  exportLabel:'Export',btnExport:'Export',
  importLabel:'Import',btnImport:'Import',
  toastBackupSaved:'📦 Backup saved',
  toastExportFailed:'⚠️ Export failed',
  toastRestored:'✅ Data restored!',
  toastRestoreFailed:'⚠️ Failed to load data',
  secReset:'Reset',
  btnResetAll:'⚠️ Reset All Learning Data',
  toastReset:'Reset complete',
  // modals
  btnCancel:'Cancel',
  mReplaceTitle:'⚠️ Replace All Words',
  mReplaceSub:'All current words (except progress) will be removed and replaced. This cannot be undone.',
  mReplaceOk:'Replace All',
  mImportTitle:'Import',
  mImportSub:'Paste your backup text here',
  mImportPlaceholder:'Paste here...',
  mImportOk:'Import',
  mImportOrLabel:'or',
  btnImportFile:'📁 Choose File',
  mResetTitle:'⚠️ Reset All Data',
  mResetSub:'All learning data will be permanently deleted. This cannot be undone.',
  mResetOk:'Reset',
};},
};
const T=STRINGS[CFG.uiLang](CFG);
// ホームのおすすめカードの題名（「今日のおすすめ」を学習言語で）
const SG_TITLE=({'en-US':"Today's Pick",'fr-FR':'Suggestion du jour','ko-KR':'오늘의 추천','ja-JP':'今日のおすすめ'})[CFG.ttsLang]||'';
// 語彙追加欄の記入例（学習言語ごと）
const ADD_SAMPLE=({'en-US':'catch a cold、風邪をひく\nborrow、借りる','fr-FR':'bonjour、こんにちは\nmerci、ありがとう',
  'ko-KR':'사랑、愛\n학교、学校','ja-JP':'こんにちは, hello\n水, water'})[CFG.ttsLang]||'';

// ============================================================
// 2. 画面HTML（旧 chiilingo.html の <body> をテンプレート化したもの）
// ============================================================
function renderBodyHTML(){return `
<!-- DASHBOARD -->
<div id="dashScreen" class="screen active">
  <div class="nav">
    <button class="nav-btn active" onclick="showTab('dash',this)"><span class="nav-icon">🍎</span>${T.navHome}</button>
    <button class="nav-btn" onclick="showTab('report',this)"><span class="nav-icon">📈</span>${T.navReport}</button>
    <button class="nav-btn" onclick="showTab('wordlist',this)"><span class="nav-icon">📖</span>${T.navWords}</button>
    <button class="nav-btn" onclick="showTab('settings',this)"><span class="nav-icon">⚙️</span>${T.navSettings}</button>
  </div>
  <div class="home-top">
    <div class="app-title-wrap">
      <div class="title-dot"></div>
      <div class="app-title" id="appTitleLabel">${CFG.prefix}</div>
      <div class="title-dot"></div>
    </div>
  </div>
  <div class="dash-body">


    <div class="ticket-banner" id="ticketBanner" style="display:none">
      <div class="ticket-emoji">🎟️</div>
      <div class="ticket-text">
        <div class="ticket-title" id="ticketTitle">${T.ticketBannerTitleShort}</div>
        <div class="ticket-sub" id="ticketSub">${T.ticketBannerSub(0)}</div>
      </div>
    </div>

    <div class="sg-card" id="sgCard">
      <span class="sg-label" lang="${CFG.ttsLang}">${SG_TITLE}</span>
      <select class="sg-level" id="sgLevel" aria-label="${T.sgLevel}" onchange="setSuggestLevel(this.value)"></select>
      <div id="sgBody">
        <div class="sg-word"><span id="sgWord"></span><button class="wi-speak" id="sgSpeak" aria-label="${T.sgSpeak}" onclick="playSpeak('sgSpeak')">🔊</button></div>
        <div class="sg-mean"><span id="sgPh"></span><b id="sgJp"></b></div>
        <div class="sg-ex"><span id="sgEx"></span><small id="sgExJp"></small></div>
        <div class="sg-btns">
          <button class="sg-yes" onclick="answerSuggest(true)">${T.sgYes}</button>
          <button class="sg-next" onclick="answerSuggest(false)" aria-label="${T.sgNext}" title="${T.sgNext}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 1 0-2.2 6"/><path d="M20.5 5v6.5H14"/></svg></button>
        </div>
      </div>
      <div id="sgDone" class="sg-done" style="display:none">
        <p>${T.sgDone}</p>
      </div>
    </div>

    <div class="section-card prog-card" id="progCard">
      <div class="prog-top">
        <div class="section-title">${T.sectionProgress}</div>
        <div class="streak-pill"><span id="streakCount">0</span> ${T.statUnitStreak}</div>
      </div>
      <div class="prog-bar prog-all">
        <div class="prog-fill fill-master" id="progMasterFill" style="width:0%"></div>
        <div class="prog-fill fill-learning" id="progLearningFill" style="width:0%"></div>
      </div>
      <div class="prog-legend">
        <span class="lg-master">${T.wlFilterMaster} <b id="progMasterNum">0</b></span>
        <span class="lg-learning">${T.wlFilterLearning} <b id="progLearningNum">0</b></span>
        <span class="lg-new">${T.wlFilterNew} <b id="progNewNum">0</b></span>
      </div>
    </div>
    <div class="section-card empty-card" id="emptyCard" style="display:none">
      <p>${T.emptyHome}</p>
      <button class="main-btn" onclick="openAddWords()">${T.emptyHomeBtn}</button>
    </div>
  </div>
  <div class="dock dock-home">
    <div class="mode-row">
      <button class="mode-btn selected" id="modeFlash" onclick="selectMode('flash',this)"><span class="mode-icon">📇</span>${T.modeFlash}</button>
      <button class="mode-btn" id="modeQuiz" onclick="selectMode('quiz',this)"><span class="mode-icon">🔤</span>${T.modeQuiz}</button>
      <button class="mode-btn" id="modeSpell" onclick="selectMode('spell',this)"><span class="mode-icon">✏️</span>${T.modeSpell}</button>
    </div>
    <button class="start-btn" id="startSessionBtn" onclick="startSession()">${T.startSession}</button>
  </div>
</div>

<!-- FLASHCARD -->
<div id="fcScreen" class="screen">
  <div class="fc-header">
    <div class="fc-title" id="fcTitle">• FLASH CARDS •</div>
    <button class="fc-close" onclick="endSession()">✕</button>
  </div>
  <div class="prog-wrap">
    <div class="prog-bar-thin"><div class="prog-bar-fill" id="fcProgFill" style="width:0%"></div></div>
    <div class="prog-nums"><span id="fcProgLabel">1/20</span><span class="counter-row"><span class="counter"><i class="c-dot c-ok"></i><span id="fcOkCount">0</span> OK</span><span class="counter"><i class="c-dot c-ng"></i><span id="fcNgCount">0</span> ${T.btnAgain}</span></span></div>
  </div>
  <div class="card-area">
    <div class="flashcard" onclick="flipCard()">
      <div class="flashcard-inner" id="cardInner">
        <div class="fc-face fc-front">
          <div class="gold-tag" id="fcTag">${T.tagT2N}</div>
          <div class="pip-row" id="masteryPips" style="margin-top:8px;margin-bottom:0;"></div>
          <div class="fc-word-block">
            <div class="word-en" id="wordEn">—</div>
            <div class="word-ph" id="wordPh"></div>
          </div>
          <div class="ex-area-front" id="exAreaFront"><div class="ex-text" id="wordEx"></div></div>
        </div>
        <div class="fc-face fc-back">
          <div class="gold-tag" style="background:rgba(255,255,255,0.15);border-color:rgba(255,255,255,0.3);color:rgba(255,255,255,0.8);font-size:11px;" id="fcTagBack">${T.tagN2T}</div>
          <div class="pip-row" id="masteryPipsBack" style="margin-top:8px;margin-bottom:0;"></div>
          <div class="fc-back-top">
            <div class="word-jp" id="wordJp">—</div>
            <div class="word-ph" id="wordPhBack" style="color:var(--accent-green);opacity:0.85;"></div>
          </div>
          <div class="ex-area-back">
            <div class="ex-text-back" id="wordExBack"></div>
            <div class="ex-jp-back" id="wordExJpBack"></div>
          </div>
          <div class="mastery-label" id="masteryLabel"></div>
        </div>
      </div>
    </div>
  </div>
  <div class="dock">
    <div class="dock-row">
      <button class="speak-btn" id="speakBtn" onclick="playSpeak('speakBtn')">🔊</button>
      <div class="dock-main">
        <button class="main-btn flip-btn" id="flipBtn" onclick="flipCard()">${T.flipBtn}</button>
        <div class="action-row" id="actionRow">
          <button class="action-btn btn-ng" onclick="judge(false)">${T.btnAgain}</button>
          <button class="action-btn btn-ok" onclick="judge(true)">${T.btnGotIt}</button>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- 4択クイズ -->
<div id="quizScreen" class="screen">
  <div class="fc-header">
    <div class="fc-title" id="quizTitle">• QUIZ •</div>
    <button class="fc-close" onclick="endSession()">✕</button>
  </div>
  <div class="prog-wrap">
    <div class="prog-bar-thin"><div class="prog-bar-fill" id="quizProgFill" style="width:0%"></div></div>
    <div class="prog-nums"><span id="quizProgLabel">1/20</span><span class="counter-row"><span class="counter"><i class="c-dot c-ok"></i><span id="quizOkCount">0</span> OK</span><span class="counter"><i class="c-dot c-ng"></i><span id="quizNgCount">0</span> ${T.btnAgain}</span></span></div>
  </div>
  <div class="card-area">
    <div class="quiz-question" style="position:relative;">
      <div class="gold-tag" id="quizTag">${T.tagT2N}</div>
      <div class="pip-row" id="quizMasteryPips" style="justify-content:center;margin-top:8px;margin-bottom:0;"></div>
      <div class="fc-word-block">
        <div class="word-en" id="quizWordEn">—</div>
        <div class="word-ph" id="quizWordPh"></div>
      </div>
      <div class="ex-area-front" id="quizExArea" style="display:none;width:100%;height:76px;justify-content:center;"><div class="ex-text" id="quizWordEx"></div></div>
    </div>
    <div class="quiz-choices" id="quizChoices"></div>
  </div>
  <div class="dock">
    <div class="dock-row">
      <button class="speak-btn" id="quizSpeakBtn" onclick="playSpeak('quizSpeakBtn')">🔊</button>
      <div class="dock-main">
        <button class="main-btn" id="quizMainBtn" onclick="nextQuiz()" disabled>${T.quizPick}</button>
      </div>
    </div>
  </div>
</div>

<!-- スペリング -->
<div id="spellScreen" class="screen">
  <div class="fc-header">
    <div class="fc-title" id="spellTitle">• SPELLING •</div>
    <button class="fc-close" onclick="endSession()">✕</button>
  </div>
  <div class="prog-wrap">
    <div class="prog-bar-thin"><div class="prog-bar-fill" id="spellProgFill" style="width:0%"></div></div>
    <div class="prog-nums"><span id="spellProgLabel">1/20</span><span class="counter-row"><span class="counter"><i class="c-dot c-ok"></i><span id="spellOkCount">0</span> OK</span><span class="counter"><i class="c-dot c-ng"></i><span id="spellNgCount">0</span> ${T.btnAgain}</span></span></div>
  </div>
  <div class="card-area">
    <div class="quiz-question" style="position:relative;">
      <div class="gold-tag">${T.tagN2T}</div>
      <div class="fc-word-block" style="width:100%">
        <div class="pip-row" id="spellMasteryPips" style="justify-content:center;margin-top:8px;margin-bottom:0;"></div>
        <div class="word-jp" id="spellWordJp" style="color:var(--ink);font-size:var(--fs-word-jp);">—</div>
      </div>
      <div class="ex-area-front" id="spellExArea" style="display:none;width:100%;height:76px;justify-content:center;">
        <div class="ex-text" id="spellWordExJp"></div>
      </div>
    </div>

  </div>
  <div class="dock">
    <div id="spellFeedback"></div>
    <input id="spellInput" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
      placeholder="${T.spellPlaceholder}" onkeydown="if(event.key==='Enter'&&!event.isComposing)spellMain()">
    <div class="dock-row">
      <button class="speak-btn" id="spellSpeakBtn" onclick="playSpeak('spellSpeakBtn')">🔊</button>
      <div class="dock-main">
        <button class="main-btn" id="spellMainBtn" onmousedown="event.preventDefault()" onclick="spellMain()">${T.spellCheck}</button>
      </div>
    </div>
  </div>
</div>

<!-- 結果 -->
<div id="sessResultScreen" class="screen">
  <div class="sess-result">
    <div class="sess-emoji" id="sessEmoji">🎉</div>
    <div class="sess-title" id="sessTitle"></div>
    <div class="sess-score"><span id="sessScoreNum">0</span><span> / <span id="sessScoreTot">0</span></span></div>
    <div class="sess-sub" id="sessSub"></div>
    <div class="missed-box" id="missedBox">
      <div class="missed-section-title">${T.missedTitle}</div>
      <div id="missedList"></div>
    </div>
    <button class="copy-btn" onclick="copyResult()">${T.copyBtn}</button>
  </div>
  <div class="dock">
    <button class="main-btn" id="resultHomeBtn" onclick="goToDash()">${T.backToDash}</button>
    <button class="main-btn" id="retryBtn" onclick="retryMissed()">${T.retryBtnInit}</button>
  </div>
</div>

<!-- 単語一覧 -->
<!-- レポート -->
<div id="reportScreen" class="screen">
  <div class="nav">
    <button class="nav-btn" onclick="showTab('dash',this)"><span class="nav-icon">🍎</span>${T.navHome}</button>
    <button class="nav-btn active" onclick="showTab('report',this)"><span class="nav-icon">📈</span>${T.navReport}</button>
    <button class="nav-btn" onclick="showTab('wordlist',this)"><span class="nav-icon">📖</span>${T.navWords}</button>
    <button class="nav-btn" onclick="showTab('settings',this)"><span class="nav-icon">⚙️</span>${T.navSettings}</button>
  </div>
  <div class="dash-body" id="reportBody"></div>
  <div class="dock" id="reportDock"></div>
</div>

<!-- 単語一覧 -->
<div id="wordlistScreen" class="screen">
  <div class="nav">
    <button class="nav-btn" onclick="showTab('dash',this)"><span class="nav-icon">🍎</span>${T.navHome}</button>
    <button class="nav-btn" onclick="showTab('report',this)"><span class="nav-icon">📈</span>${T.navReport}</button>
    <button class="nav-btn active" onclick="showTab('wordlist',this)"><span class="nav-icon">📖</span>${T.navWords}</button>
    <button class="nav-btn" onclick="showTab('settings',this)"><span class="nav-icon">⚙️</span>${T.navSettings}</button>
  </div>
  <div class="wl-body">
    <!-- 検索窓と並べ替え -->
    <div class="wl-search">
      <span class="wl-search-icon"></span>
      <input id="wlSearchInput" type="text" placeholder="${T.wlSearchPlaceholder}" autocomplete="off" autocorrect="off" autocapitalize="off" oninput="renderWordList()">
      <button id="wlSearchClear" onclick="clearSearch()" style="display:none">✕</button>
      <select id="wlSortSelect" aria-label="${T.sortLabel}" title="${T.sortLabel}" onchange="renderWordList()">
        <option value="num-asc">${T.sortNumAsc}</option>
        <option value="num-desc">${T.sortNumDesc}</option>
        <option value="status-master">${T.sortStatusMaster}</option>
        <option value="status-new">${T.sortStatusNew}</option>
      </select>
    </div>
    <div class="wl-filters">
      <button class="wl-filter active" data-filter="all" onclick="filterWords(this)">${T.wlFilterAll}</button>
      <button class="wl-filter" data-filter="master" onclick="filterWords(this)"><span class="wf-dot wf-master"></span>${T.wlFilterMaster}</button>
      <button class="wl-filter" data-filter="learning" onclick="filterWords(this)"><span class="wf-dot wf-learning"></span>${T.wlFilterLearning}</button>
      <button class="wl-filter" data-filter="new" onclick="filterWords(this)"><span class="wf-dot wf-new"></span>${T.wlFilterNew}</button>
      <button class="wl-filter" data-filter="excluded" onclick="filterWords(this)">${T.wlFilterExcluded}</button>
    </div>
    <div id="wordListItems"></div>
  </div>
  <div class="dock"><button class="main-btn" onclick="openAddWords()">＋ ${T.addWords}</button></div>
</div>

<!-- 設定 -->
<div id="settingsScreen" class="screen">
  <div class="nav">
    <button class="nav-btn" onclick="showTab('dash',this)"><span class="nav-icon">🍎</span>${T.navHome}</button>
    <button class="nav-btn" onclick="showTab('report',this)"><span class="nav-icon">📈</span>${T.navReport}</button>
    <button class="nav-btn" onclick="showTab('wordlist',this)"><span class="nav-icon">📖</span>${T.navWords}</button>
    <button class="nav-btn active" onclick="showTab('settings',this)"><span class="nav-icon">⚙️</span>${T.navSettings}</button>
  </div>
  <div class="set-body">

    <div class="set-section-title" style="margin-bottom:10px">${T.secStudy}</div>
    <div class="set-card">
      <div class="set-row">
        <div><div class="set-label">${T.directionLabel}</div><div class="set-sub">${T.directionSub}</div></div>
        <select class="set-input" id="directionInput" style="min-width:140px;max-width:180px;" onchange="saveSetting('direction',this.value)">
          <option value="en2jp">${T.tagT2N}</option>
          <option value="jp2en">${T.tagN2T}</option>
        </select>
      </div>
      <div class="set-row">
        <div><div class="set-label">${T.sessionSizeLabel}</div><div class="set-sub">${T.sessionSizeSub}</div></div>
        <input class="set-input" type="number" id="sessionSizeInput" min="5" max="100" placeholder="20" onchange="saveSetting('sessionSize',this.value)">
      </div>
      <div class="set-row">
        <div><div class="set-label">${T.autoSpeakLabel}</div><div class="set-sub">${T.autoSpeakSub}</div></div>
        <select class="set-input" id="autoSpeakInput" onchange="saveSetting('autoSpeak',this.value)">
          <option value="off">${T.optOff}</option>
          <option value="on">${T.optOn}</option>
        </select>
      </div>
      <div class="set-row">
        <div><div class="set-label">${T.fontSizeLabel}</div></div>
        <div class="fs-selector">
          <button class="fs-btn" data-scope="global" data-fs="small" onclick="setFontSizeScope('global','small',this)">${T.fsS}</button>
          <button class="fs-btn active" data-scope="global" data-fs="medium" onclick="setFontSizeScope('global','medium',this)">${T.fsM}</button>
          <button class="fs-btn" data-scope="global" data-fs="large" onclick="setFontSizeScope('global','large',this)">${T.fsL}</button>
        </div>
      </div>
    </div>

    <div class="set-card">
      <div class="set-row">
        <div class="set-label">${T.addWords}</div>
        <button class="set-input set-open" onclick="openAddWords()">${T.addWordsOpen}</button>
      </div>
    </div>

    <details class="set-more" id="setMore">
      <summary>${T.secMore}</summary>
    <div class="set-section-title" style="margin-bottom:10px">${T.appNameLabel}</div>
    <div class="set-card">
      <div class="set-row">
        <div><div class="set-sub">${T.appNameSub}</div></div>
        <div style="display:flex;align-items:center;gap:2px;">
          <input class="set-input" type="text" id="appNameInput" placeholder="${CFG.appNameDefault}" style="min-width:120px;max-width:160px;text-align:right;" onchange="saveAppName(this.value)">
          <span style="font-size:14px;font-weight:900;color:var(--ink-mid);">${CFG.suffix}</span>
        </div>
      </div>
    </div>

    <div class="set-section-title" style="margin-bottom:10px">${T.secTickets}</div>
    <div class="set-card">
      <div class="set-note-hl">
        ${T.ticketInfoHtml}
      </div>
      <div class="set-row">
        <div><div class="set-label">${T.ticketCountLabel}</div><div class="set-sub">${T.ticketCountSub}</div></div>
        <div style="font-size:22px;font-weight:900;color:var(--accent-cobalt);" id="ticketCountDisplay">—</div>
      </div>
    </div>

    <div class="set-section-title" style="margin-bottom:10px">${T.secBackup}</div>
    <div class="set-card">
      <div class="set-row">
        <div><div class="set-label">${T.exportLabel}</div></div>
        <button class="set-input" style="width:auto;padding:6px 14px;cursor:pointer;font-weight:800;" onclick="exportData()">${T.btnExport}</button>
      </div>
      <div class="set-row">
        <div><div class="set-label">${T.importLabel}</div></div>
        <button class="set-input" style="width:auto;padding:6px 14px;cursor:pointer;background:var(--bg);border-color:var(--card-flip);color:var(--card-flip);font-weight:800;" onclick="importData()">${T.btnImport}</button>
      </div>
    </div>

    <div class="set-section-title" style="margin-bottom:10px">${T.secReset}</div>
    <div class="set-card">
      <button class="reset-btn" onclick="confirmReset()">${T.btnResetAll}</button>
    </div>

    </details>

    <div style="text-align:center;padding:16px 0 8px;font-size:11px;color:var(--ink-lt);font-weight:700;letter-spacing:0.06em;">
      <span id="lastUpdatedLabel">Last updated: ${CORE_VERSION} JST</span><br>
      <span style="margin-top:4px;display:inline-block;">© 2026 CHIi. All rights reserved.</span>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>
<!-- セッション終了の確認 -->
<div class="modal-overlay hidden" id="endModal">
  <div class="modal-box">
    <div class="modal-title">${T.confirmEnd}</div>
    <div class="modal-sub">${T.confirmEndSub}</div>
    <div class="modal-btns">
      <button class="modal-btn modal-btn-cancel" onclick="closeModal('endModal');goToDash()">${T.btnEnd}</button>
      <button class="modal-btn modal-btn-primary" onclick="closeModal('endModal')">${T.btnKeepGoing}</button>
    </div>
  </div>
</div>

<!-- 単語を追加 -->
<div class="modal-overlay hidden" id="addModal" onclick="if(event.target===this)closeModal('addModal')">
  <div class="modal-box">
    <div class="modal-title">${T.addWords}</div>
    <div class="set-note">${T.addWordsNote}</div>
    <textarea class="modal-textarea" id="wordsImportTextarea" placeholder="${ADD_SAMPLE}"></textarea>
    <div class="modal-btns">
      <button class="modal-btn modal-btn-cancel" onclick="closeModal('addModal')">${T.btnClose}</button>
      <button class="modal-btn modal-btn-primary" onclick="importWords('add')">${T.btnAddWords}</button>
    </div>
    <div class="add-foot"><span id="wordsCountLabel"></span><button onclick="importWords('reset')">${T.btnReplaceAll}</button></div>
  </div>
</div>

<!-- 全置換確認 -->
<div class="modal-overlay hidden" id="replaceConfirmModal">
  <div class="modal-box">
    <div class="modal-title">${T.mReplaceTitle}</div>
    <div class="modal-sub">${T.mReplaceSub}</div>
    <div class="modal-btns">
      <button class="modal-btn modal-btn-cancel" onclick="closeModal('replaceConfirmModal')">${T.btnCancel}</button>
      <button class="modal-btn modal-btn-danger" onclick="confirmReplace()">${T.mReplaceOk}</button>
    </div>
  </div>
</div>

<!-- インポートモーダル -->
<div class="modal-overlay hidden" id="importModal">
  <div class="modal-box">
    <div class="modal-title">${T.mImportTitle}</div>
    <div class="modal-sub">${T.mImportSub}</div>
    <textarea class="modal-textarea" id="importTextarea" placeholder="${T.mImportPlaceholder}"></textarea>
    <div style="text-align:center;font-size:11px;color:var(--ink-lt);font-weight:700;margin-bottom:10px;">${T.mImportOrLabel}</div>
    <input type="file" id="importFileInput" accept="application/json,.json" style="display:none" onchange="handleImportFile(event)">
    <button class="modal-btn modal-btn-cancel" style="width:100%;margin-bottom:10px;" onclick="document.getElementById('importFileInput').click()">${T.btnImportFile}</button>
    <div class="modal-btns">
      <button class="modal-btn modal-btn-cancel" onclick="closeModal('importModal')">${T.btnCancel}</button>
      <button class="modal-btn modal-btn-primary" onclick="doImport()">${T.mImportOk}</button>
    </div>
  </div>
</div>

<!-- リセット確認 -->
<div class="modal-overlay hidden" id="resetModal">
  <div class="modal-box">
    <div class="modal-title">${T.mResetTitle}</div>
    <div class="modal-sub">${T.mResetSub}</div>
    <div class="modal-btns">
      <button class="modal-btn modal-btn-cancel" onclick="closeModal('resetModal')">${T.btnCancel}</button>
      <button class="modal-btn modal-btn-danger" onclick="doReset()">${T.mResetOk}</button>
    </div>
  </div>
</div>
`;}
document.body.innerHTML=renderBodyHTML();

// ============================================================
// 3. アプリロジック（旧 chiilingo.html のスクリプト。文字列のみ CFG/T 参照化）
// ============================================================

// PWA: manifest & apple-touch-icon injected in <head>

const LS={progress:CFG.prefix+'_progress',settings:CFG.prefix+'_settings',history:CFG.prefix+'_history',words:CFG.prefix+'_words',tickets:CFG.prefix+'_tickets'};

// 語彙
const WORDS_DEFAULT=[];
function loadWords(){try{const s=localStorage.getItem(LS.words);return s?JSON.parse(s):WORDS_DEFAULT;}catch(e){return WORDS_DEFAULT;}}
function saveWords(a){localStorage.setItem(LS.words,JSON.stringify(a));}
// 文字・数字は言語を問わず残し、usedIds と重ならない番号にする
// （以前はハングルや日本語が消え、同時に追加した単語がすべて同じ番号になっていた）
function makeId(w,usedIds=new Set()){
  const base=w.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'').slice(0,40)+'_'+Date.now().toString(36).slice(-4);
  let id=base,n=2;while(usedIds.has(id))id=base+'_'+n++;
  usedIds.add(id);return id;
}
// 番号が重なっている単語に新しい番号を振り直す。混ざった学習記録は分けられないので未学習に戻す。
// 単語・例文・学習履歴（連続日数）・チケットはそのまま。直す前の単語と記録は {prefix}_before_idfix に控える。
function repairDuplicateIds(){
  const count={};WORDS.forEach(w=>{count[w.id]=(count[w.id]||0)+1;});
  const dup=new Set(Object.keys(count).filter(id=>count[id]>1));
  if(!dup.size)return;
  const prog=loadProgress();
  const backup=CFG.prefix+'_before_idfix';
  try{if(!localStorage.getItem(backup))localStorage.setItem(backup,JSON.stringify({words:WORDS,progress:prog}));}catch(e){}
  const usedIds=new Set(Object.keys(count));
  WORDS=WORDS.map(w=>dup.has(String(w.id))?{...w,id:makeId(w.w,usedIds)}:w);
  dup.forEach(id=>{delete prog[id];});
  saveWords(WORDS);saveProgress(prog);
}
let WORDS=loadWords();

// 設定
function loadSettings(){const d={sessionSize:20,direction:'en2jp',dailyGoal:10,appName:CFG.appNameDefault,fontSizes:{global:'medium'},autoSpeak:'off'};try{return Object.assign({},d,JSON.parse(localStorage.getItem(LS.settings)));}catch(e){return d;}}
function saveSetting(k,v){const s=loadSettings();s[k]=v;localStorage.setItem(LS.settings,JSON.stringify(s));}
function applyAppTitle(name){
  document.getElementById('appTitleLabel').textContent=name;
  document.getElementById('pageTitle').textContent=name;
  const pwa=document.getElementById('pwaTitle');if(pwa)pwa.setAttribute('content',name);
}
function saveAppName(v){
  const prefix=(v.trim()||CFG.appNameDefault).replace(SUFFIX_RE,'');
  saveSetting('appName',prefix);
  applyAppTitle(prefix+CFG.suffix);
}
function setFontSizeScope(scope,fs,btn){
  const s=loadSettings();
  if(!s.fontSizes)s.fontSizes={};
  s.fontSizes[scope]=fs;
  localStorage.setItem(LS.settings,JSON.stringify(s));
  applyFontSizes(s.fontSizes);
  // ボタンのactive更新
  document.querySelectorAll(`[data-scope="${scope}"]`).forEach(b=>b.classList.toggle('active',b.dataset.fs===fs));
}
function applyFontSizes(sizes){
  if(!sizes)sizes={};
  const global=sizes.global||'medium';
  document.body.classList.remove('global-small','global-medium','global-large','global-lock',
    'card-small','card-large','choice-small','choice-large','wl-small','wl-large','other-small','other-large');
  if(global==='small'){document.body.classList.add('global-small','global-lock');}
  else if(global==='large'){document.body.classList.add('global-large','global-lock');}
  else if(global==='medium'){document.body.classList.add('global-medium','global-lock');}
  else{
    if(sizes.card==='small')document.body.classList.add('card-small');
    if(sizes.card==='large')document.body.classList.add('card-large');
    if(sizes.choice==='small')document.body.classList.add('choice-small');
    if(sizes.choice==='large')document.body.classList.add('choice-large');
    if(sizes.wl==='small')document.body.classList.add('wl-small');
    if(sizes.wl==='large')document.body.classList.add('wl-large');
    if(sizes.other==='small')document.body.classList.add('other-small');
    if(sizes.other==='large')document.body.classList.add('other-large');
  }
}

// ユーティリティ
function localDateStr(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function loadProgress(){try{return JSON.parse(localStorage.getItem(LS.progress))||{};}catch(e){return {};}}
function saveProgress(p){localStorage.setItem(LS.progress,JSON.stringify(p));}
function loadHistory(){try{return JSON.parse(localStorage.getItem(LS.history))||[];}catch(e){return [];}}
function addHistory(e){const h=loadHistory();h.push(e);localStorage.setItem(LS.history,JSON.stringify(h.slice(-400)));}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function getMastery(id,p){return(p[id]&&p[id].correct)||0;}
function getStatus(id,p){const m=getMastery(id,p);if(m>=5)return'master';if(m>=1)return'learning';return'new';}
function calcSessionSize(){return parseInt(loadSettings().sessionSize)||20;}
function recordResult(q,isCorrect,prog){
  if(!prog[q.id])prog[q.id]={correct:0,wrong:0,lastSeen:null};
  if(isCorrect){prog[q.id].correct++;}
  else{if(prog[q.id].correct>=5)prog[q.id].correct=3;prog[q.id].wrong++;}
  prog[q.id].lastSeen=localDateStr();
  saveProgress(prog);
}

// ストリーク
function getStreak(){
  const studyDates=new Set(loadHistory().map(e=>e.date));
  const td=loadTicketData();
  const usedDates=new Set(td.usedDates||[]);
  // 学習日＋チケット使用日の両方を有効な日として扱う
  const allDates=new Set([...studyDates,...usedDates]);
  const today=localDateStr();
  const c=new Date();c.setHours(0,0,0,0);
  // 今日未学習かつ未チケットなら昨日から遡る
  if(!allDates.has(today))c.setDate(c.getDate()-1);
  let s=0;
  for(let i=0;i<366;i++){
    const ds=`${c.getFullYear()}-${String(c.getMonth()+1).padStart(2,'0')}-${String(c.getDate()).padStart(2,'0')}`;
    if(allDates.has(ds)){
      if(studyDates.has(ds))s++;
      c.setDate(c.getDate()-1);
    }else break;
  }
  return s;
}

// 特別休暇チケット
function getTotalStudyDays(){return new Set(loadHistory().map(e=>e.date)).size;}
function loadTicketData(){
  try{
    const d=JSON.parse(localStorage.getItem(LS.tickets))||{used:0,lastUsedDate:null,usedDates:[]};
    if(!d.usedDates)d.usedDates=[];
    return d;
  }catch(e){return{used:0,lastUsedDate:null,usedDates:[]};}
}function saveTicketData(d){localStorage.setItem(LS.tickets,JSON.stringify(d));}
function calcTotalTickets(){return Math.floor(getTotalStudyDays()/3);}
function calcRemainingTickets(){return Math.max(0,calcTotalTickets()-loadTicketData().used);}

function checkAndUseTicket(){
  const studyDates=new Set(loadHistory().map(e=>e.date));
  const td=loadTicketData();
  if(!td.usedDates)td.usedDates=[];
  const allDates=new Set([...studyDates,...td.usedDates]);

  const totalTickets=calcTotalTickets();
  let localUsed=td.used;
  let changed=false;
  const c=new Date();c.setHours(0,0,0,0);c.setDate(c.getDate()-1);

  for(let i=0;i<30;i++){
    const ds=`${c.getFullYear()}-${String(c.getMonth()+1).padStart(2,'0')}-${String(c.getDate()).padStart(2,'0')}`;

    if(studyDates.has(ds)){
      // 実際に学習した日に到達 → ここで終了（これより前は触らない）
      break;
    }

    if(allDates.has(ds)){
      // チケット使用済みの日 → スキップして前へ
      c.setDate(c.getDate()-1);
      continue;
    }

    // 穴を発見 → チケットで埋める
    const remaining=Math.max(0,totalTickets-localUsed);
    if(remaining>0){
      localUsed++;
      td.used=localUsed;
      if(!td.usedDates.includes(ds))td.usedDates.push(ds);
      allDates.add(ds);
      td.lastUsedDate=ds;
      changed=true;
      c.setDate(c.getDate()-1);
    }else{
      break;
    }
  }
  if(changed)saveTicketData(td);
  return changed;
}

function getTicketDisplay(){
  const today=localDateStr();
  const dates=new Set(loadHistory().map(e=>e.date));
  const td=loadTicketData();
  // 今日チケット使用中（休んでいる）→ 実数表示
  if(td.lastUsedDate===today&&!dates.has(today))return T.ticketCount(calcRemainingTickets());
  // それ以外（学習済み or まだ休んでいない）→ ?枚
  return T.ticketUnknown;
}

function showTicketBanner(){
  const banner=document.getElementById('ticketBanner');
  const td=loadTicketData();
  if(td.lastUsedDate===localDateStr()){
    banner.style.display='flex';
    document.getElementById('ticketTitle').textContent=T.ticketBannerTitle;
    document.getElementById('ticketSub').textContent=T.ticketBannerSub(calcRemainingTickets());
  }else{banner.style.display='none';}
}

// デッキ構築
function buildSessionDeck(prog){
  const goal=calcSessionSize();
  const excl=new Set(Object.keys(prog).filter(id=>prog[id]&&prog[id].excluded));
  const sorted=[...WORDS].filter(w=>!excl.has(w.id)).sort((a,b)=>a.num-b.num);
  const early=sorted.filter(w=>{const m=getMastery(w.id,prog);return m>=1&&m<=2;});
  const late=sorted.filter(w=>{const m=getMastery(w.id,prog);return m>=3&&m<=4;});
  const nw=sorted.filter(w=>getStatus(w.id,prog)==='new');
  const master=sorted.filter(w=>getStatus(w.id,prog)==='master');
  // 割合計算（1枚未満になるカテゴリは省略）
  const nN=Math.round(goal*0.5);
  const nE=Math.round(goal*0.3);
  const nL=Math.round(goal*0.1);
  const nM=Math.round(goal*0.1);
  let deck=[];
  if(nN>=1)deck.push(...nw.slice(0,nN));
  if(nE>=1)deck.push(...early.slice(0,nE));
  if(nL>=1)deck.push(...late.slice(0,nL));
  if(nM>=1)deck.push(...shuffle(master).slice(0,nM));
  // 足りない場合は新語→学習中の順で補充
  if(deck.length<goal){
    const used=new Set(deck.map(w=>w.id));
    const fill=[...nw,...early,...late].filter(w=>!used.has(w.id));
    deck.push(...fill.slice(0,goal-deck.length));
  }
  if(!deck.length)deck=sorted.slice(0,goal);
  return shuffle(deck).slice(0,goal);
}

// ── おすすめの単語（lingo-suggest.js）──
// 選んだレベルの未登録の単語を、日替わりの位置から順に1つ出す。更新ボタンで次へ進み、一巡したら最初に戻る。
// レベルと、この一巡で先送りした単語（skipped）は {prefix}_suggest に保存する（学習データとは別）。
const SG_DATA=(window.LINGO_SUGGEST||{})[CFG.ttsLang]||{};
const SG_KEY=CFG.prefix+'_suggest';
let sgCurrent=null;
function loadSuggest(){
  let s={};try{s=JSON.parse(localStorage.getItem(SG_KEY))||{};}catch(e){}
  return {level:SG_DATA[s.level]?s.level:(CFG.ttsLang==='en-US'?'A2':'A1'),skipped:Array.isArray(s.skipped)?s.skipped:[]};
}
function saveSuggest(s){try{localStorage.setItem(SG_KEY,JSON.stringify(s));}catch(e){}}
function suggestList(level){
  return (SG_DATA[level]||'').split('\n').map(l=>{const [w,ph,jp,ex,exJp]=l.trim().split('|');return {w,ph,jp,ex,exJp};}).filter(x=>x.w&&x.jp);
}
function renderSuggest(){
  const card=document.getElementById('sgCard'),levels=Object.keys(SG_DATA);
  card.style.display=levels.length?'':'none';if(!levels.length)return;
  const st=loadSuggest(),norm=x=>x.normalize('NFC').trim().toLowerCase();
  const have=new Set(WORDS.map(w=>norm(w.w))),skipped=new Set(st.skipped);
  document.getElementById('sgLevel').innerHTML=levels.map(l=>`<option${l===st.level?' selected':''}>${l}</option>`).join('');
  const all=suggestList(st.level),d=new Date(),start=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%all.length;
  const order=[...all.slice(start),...all.slice(0,start)];
  const left=order.filter(x=>!have.has(norm(x.w)));
  let q=left.find(x=>!skipped.has(x.w));
  if(!q&&left.length){ // 一巡した：先送りの記録を消して最初から
    const lv=new Set(all.map(x=>x.w));st.skipped=st.skipped.filter(w=>!lv.has(w));saveSuggest(st);q=left[0];
  }
  sgCurrent=q||null;
  document.getElementById('sgBody').style.display=q?'':'none';
  document.getElementById('sgDone').style.display=q?'none':'';
  if(!q)return;
  [['sgWord','w'],['sgPh','ph'],['sgJp','jp'],['sgEx','ex'],['sgExJp','exJp']].forEach(([id,k])=>{document.getElementById(id).textContent=q[k]||'';});
  // かなだけの単語は読みが同じなので出さない
  document.getElementById('sgPh').style.display=q.ph&&q.ph!==q.w?'':'none';
  setSpeak('sgSpeak',q.w,true);
}
function setSuggestLevel(level){const st=loadSuggest();st.level=level;saveSuggest(st);renderSuggest();}
function answerSuggest(add){
  const q=sgCurrent;if(!q)return;sgCurrent=null;
  if(add){
    const ta=document.getElementById('wordsImportTextarea'),draft=ta.value;
    _doImportWords([q],'add');ta.value=draft; // 追加後の表示は updateDash() で更新される
    showToast(T.sgAdded(q.w));
  }else{const st=loadSuggest();st.skipped.push(q.w);saveSuggest(st);renderSuggest();}
}
// 単語を追加する画面（単語一覧・ホーム・設定から開く）
function openAddWords(){
  // 自動では入力欄を選ばない（キーボードが出て、説明が読めなくなるため）
  updateWordsCountLabel();openModal('addModal');
}

// TTS
let _ttsTimeout=null;
function speakEn(text){
  if(!text||typeof speechSynthesis==='undefined')return;
  if(_ttsTimeout){clearTimeout(_ttsTimeout);}
  speechSynthesis.cancel();
  const doSpeak=()=>{
    // C: 直前のキャンセルが完了していない場合に再キャンセル
    if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang=CFG.ttsLang;u.rate=0.85;u.pitch=1;u.volume=1;
    const voices=speechSynthesis.getVoices();
    const v=(CFG.ttsVoice?voices.find(v=>v.lang===CFG.ttsLang&&v.name.includes(CFG.ttsVoice)):null)
      ||voices.find(v=>v.lang===CFG.ttsLang)
      ||voices.find(v=>v.lang.startsWith(CFG.ttsLang.slice(0,2)))
      ||voices[0];
    if(v)u.voice=v;
    speechSynthesis.speak(u);
  };
  // cancel後に少し待ってからspeak（Android対策）
  _ttsTimeout=setTimeout(()=>{
    const voices=speechSynthesis.getVoices();
    if(voices.length>0){doSpeak();}
    else{
      // A: addEventListener を使い、初期化側の onvoiceschanged を上書きしない
      const onVC=()=>{speechSynthesis.removeEventListener('voiceschanged',onVC);doSpeak();};
      speechSynthesis.addEventListener('voiceschanged',onVC);
    }
  },100);
}

// ダッシュボード
function updateDash(){
  const prog=loadProgress();const s=loadSettings();const total=WORDS.length;
  // チケットデータの整合性チェック：学習開始日より前のusedDatesを除去
  const td=loadTicketData();
  if(td.usedDates&&td.usedDates.length>0){
    const studyDates=new Set(loadHistory().map(e=>e.date));
    const minStudyDate=loadHistory().reduce((min,e)=>e.date<min?e.date:min,'9999-99-99');
    const cleaned=td.usedDates.filter(d=>d>=minStudyDate);
    if(cleaned.length!==td.usedDates.length){
      td.usedDates=cleaned;td.used=cleaned.length;
      saveTicketData(td);
    }
  }
  const mc=WORDS.filter(w=>getStatus(w.id,prog)==='master').length;
  const lc=WORDS.filter(w=>getStatus(w.id,prog)==='learning').length;
  const nc=WORDS.filter(w=>getStatus(w.id,prog)==='new').length;
  checkAndUseTicket();
  document.getElementById('streakCount').textContent=getStreak();
  document.getElementById('progMasterNum').textContent=mc;
  document.getElementById('progLearningNum').textContent=lc;
  document.getElementById('progNewNum').textContent=nc;
  document.getElementById('progMasterFill').style.width=`${total?mc/total*100:0}%`;
  document.getElementById('progLearningFill').style.width=`${total?lc/total*100:0}%`;
  document.getElementById('startSessionBtn').textContent=T.startSession;
  applyAppTitle((s.appName||CFG.appNameDefault).replace(SUFFIX_RE,'')+CFG.suffix);
  showTicketBanner();
  document.getElementById('progCard').style.display=total?'':'none';
  document.getElementById('emptyCard').style.display=total?'none':'';
  renderSuggest();
}

// セッション
let sessionMode='flash';
function selectMode(mode,btn){sessionMode=mode;document.querySelectorAll('.mode-btn').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');}
let sessionDeck=[],sessionCurrent=0,sessionOk=0,sessionNg=0,sessionMissed=[];
let isFlipped=false;
let quizCurrent=0,quizOk=0,quizNg=0,quizMissed=[],quizAnswered=false;

function startSession(){
  if(!WORDS.length){showToast(T.toastAddWords);return;}
  const prog=loadProgress();
  sessionDeck=buildSessionDeck(prog);
  if(!sessionDeck.length){showToast(T.toastAllExcluded);return;}
  sessionCurrent=0;sessionOk=0;sessionNg=0;sessionMissed=[];
  if(sessionMode==='quiz'){
    quizCurrent=0;quizOk=0;quizNg=0;quizMissed=[];
    document.getElementById('quizTitle').textContent=T.titleQuiz(sessionDeck.length);
    showScreen('quizScreen');renderQuiz();
  }else if(sessionMode==='spell'){
    spellCurrent=0;spellOk=0;spellNg=0;spellMissed=[];spellAnswered=false;
    document.getElementById('spellTitle').textContent=T.titleSpell(sessionDeck.length);
    showScreen('spellScreen');renderSpell();
  }else{
    document.getElementById('fcTitle').textContent=T.titleFlash(sessionDeck.length);
    showScreen('fcScreen');renderFC();
  }
}

function makePips(cid,mastery,isBack){
  const c=document.getElementById(cid);if(!c)return;c.innerHTML='';
  for(let i=0;i<5;i++){const d=document.createElement('div');d.className='pip'+(i<mastery?' filled':'')+(isBack?'':' pip-front');c.appendChild(d);}
}

// 長い単語や例文でも重ならないように、カードに収まるまで単語の文字を小さくする。
// それでも入らない小さな画面では、表は例文をしまい、裏（答え）はカードの中をスクロールして見る
function fitCards(){
  document.querySelectorAll('.screen.active .fc-word-block,.screen.active .fc-back-top').forEach(block=>{
    const card=block.parentElement,word=block.querySelector('.word-en,.word-jp'),ex=card.querySelector('.ex-area-front');
    if(!word||!block.clientHeight)return;
    if(word.dataset.fs===undefined)word.dataset.fs=word.style.fontSize;
    // 単語と例文をひとまとまりで中央に置くので、カード全体からはみ出すか、1語が横に入りきらないかを見る
    const over=()=>card.scrollHeight>card.clientHeight+1||word.scrollWidth>word.clientWidth+1||[...block.children].reduce((h,c)=>h+c.offsetHeight+parseFloat(getComputedStyle(c).marginTop)+parseFloat(getComputedStyle(c).marginBottom),0)>block.clientHeight+1;
    const shrink=()=>{
      word.style.fontSize=word.dataset.fs;word.classList.remove('wrap-any');
      const base=parseFloat(getComputedStyle(word).fontSize);
      for(let px=base;over()&&px>base*0.6;px-=2)word.style.fontSize=px+'px';
      if(word.scrollWidth>word.clientWidth+1)word.classList.add('wrap-any');
      return !over();
    };
    if(ex)ex.classList.remove('ex-hide');
    if(!shrink()&&ex){ex.classList.add('ex-hide');shrink();}
  });
}
window.addEventListener('resize',fitCards);
let flippedAt=0;
function renderFC(){
  isFlipped=false;
  document.getElementById('cardInner').classList.remove('flipped');
  document.getElementById('flipBtn').classList.remove('hidden');
  document.getElementById('actionRow').classList.remove('show');
  const q=sessionDeck[sessionCurrent];
  const prog=loadProgress();const mastery=getMastery(q.id,prog);
  makePips('masteryPips',mastery,false);makePips('masteryPipsBack',mastery,true);
  const s=loadSettings();const isJp2En=s.direction==='jp2en';
  // 前面
  document.getElementById('fcTag').textContent=isJp2En?T.tagN2T:T.tagT2N;
  document.getElementById('wordEn').textContent=isJp2En?q.jp:q.w;
  document.getElementById('wordPh').textContent=isJp2En?'':(q.ph||'');
  // en2jpかつautoSpeakオンのとき、前面表示と同時に読み上げ（B: 500ms）
  if(!isJp2En && s.autoSpeak==='on'){
    setTimeout(()=>speakEn(q.w), 500);
  }
  setSpeak('speakBtn',q.w,!isJp2En);  // 訳語が表の間は答えになるので押せない。めくったら使える
  // 前面例文
  const ft=isJp2En?(q.exJp||''):(q.ex||'');
  document.getElementById('wordEx').textContent=ft;
  document.getElementById('exAreaFront').style.display=ft?'':'none';
  // 裏面
  document.getElementById('wordJp').textContent=isJp2En?q.w:q.jp;
  document.getElementById('wordPhBack').textContent=q.ph||'';
  document.getElementById('wordExBack').textContent=q.ex||'';
  document.getElementById('wordExJpBack').textContent=q.exJp||'';
  document.getElementById('masteryLabel').textContent=mastery>=3?T.masteryMastered:mastery>=1?T.masteryLearning(mastery):T.masteryNew;
  const total=sessionDeck.length;
  document.getElementById('fcProgFill').style.width=`${Math.round(sessionCurrent/total*100)}%`;
  document.getElementById('fcProgLabel').textContent=`${sessionCurrent+1}/${total}`;
  document.getElementById('fcOkCount').textContent=sessionOk;
  document.getElementById('fcNgCount').textContent=sessionNg;
  fitCards();requestAnimationFrame(fitCards);
}

function flipCard(){
  if(isFlipped)return;isFlipped=true;flippedAt=Date.now();
  document.getElementById('speakBtn').disabled=false;
  document.getElementById('cardInner').classList.add('flipped');
  document.getElementById('flipBtn').classList.add('hidden');
  document.getElementById('actionRow').classList.add('show');
  // jp2enかつautoSpeakオンのとき、裏面（英語面）が出たタイミングで読み上げ（B: 500ms）
  const s=loadSettings();
  if(s.direction==='jp2en' && s.autoSpeak==='on'){
    const word=document.getElementById('speakBtn')._word||'';
    setTimeout(()=>speakEn(word), 500);
  }
}

function judge(isOk){
  // 「答えを見る」と同じ位置にあるので、二度押しで判定されないよう少しだけ待つ
  if(!isFlipped||Date.now()-flippedAt<300)return;
  isFlipped=false;flippedAt=Infinity;
  const q=sessionDeck[sessionCurrent];const prog=loadProgress();
  if(isOk){sessionOk++;}else{sessionNg++;sessionMissed.push(q);}
  recordResult(q,isOk,prog);sessionCurrent++;
  document.getElementById('cardInner').classList.remove('flipped');document.getElementById('actionRow').classList.remove('show');
  if(sessionCurrent>=sessionDeck.length){setTimeout(()=>finishSession(),450);}else{setTimeout(()=>renderFC(),450);}
}

// 読み上げボタン（学習画面では常に左下。使えないときは同じ位置のまま薄くする）
function setSpeak(id,word,enabled){
  const b=document.getElementById(id);b._word=word;b.disabled=!enabled;b.classList.remove('speaking');
}
function playSpeak(id){
  const b=document.getElementById(id);
  b.classList.add('speaking');speakEn(b._word||'');
  setTimeout(()=>b.classList.remove('speaking'),1500);
}

// クイズ
function renderQuiz(){
  quizAnswered=false;
  const container=document.getElementById('quizChoices');
  container.innerHTML='';
  container.style.visibility='visible'; // 必ずvisibleに戻す
  const q=sessionDeck[quizCurrent];const prog=loadProgress();const mastery=getMastery(q.id,prog);
  makePips('quizMasteryPips',mastery,false);
  const s=loadSettings();const isJp2En=s.direction==='jp2en';
  document.getElementById('quizTag').textContent=isJp2En?T.tagN2T:T.tagT2N;
  document.getElementById('quizWordEn').textContent=isJp2En?q.jp:q.w;
  document.getElementById('quizWordPh').textContent=isJp2En?'':(q.ph||'');
  setSpeak('quizSpeakBtn',q.w,!isJp2En);
  const main=document.getElementById('quizMainBtn');main.disabled=true;main.textContent=T.quizPick;
  // en2jpかつautoSpeakオンのとき読み上げ（B: 500ms）
  if(!isJp2En && s.autoSpeak==='on'){
    setTimeout(()=>speakEn(q.w), 500);
  }
  const ft=isJp2En?(q.exJp||''):(q.ex||'');
  const qa=document.getElementById('quizExArea');
  if(ft){document.getElementById('quizWordEx').textContent=ft;qa.style.visibility='';qa.style.display='';}
  else{qa.style.display='';qa.style.visibility='hidden';}
  const total=sessionDeck.length;
  document.getElementById('quizProgFill').style.width=`${Math.round(quizCurrent/total*100)}%`;
  document.getElementById('quizProgLabel').textContent=`${quizCurrent+1}/${total}`;
  document.getElementById('quizOkCount').textContent=quizOk;document.getElementById('quizNgCount').textContent=quizNg;
  // ダミー候補：WORDS → sessionDeck の順で補充
  const pool=[];const usedIds=new Set([q.id]);
  shuffle(WORDS.filter(w=>w.id!==q.id)).forEach(w=>{if(pool.length<3&&!usedIds.has(w.id)){pool.push(w);usedIds.add(w.id);}});
  if(pool.length<3){shuffle(sessionDeck.filter(w=>w.id!==q.id)).forEach(w=>{if(pool.length<3&&!usedIds.has(w.id)){pool.push(w);usedIds.add(w.id);}});}
  const choices=shuffle([q,...pool]);
  choices.forEach((c,i)=>{
    const btn=document.createElement('button');btn.className='quiz-choice';
    btn.innerHTML=`<span class="quiz-num">${i+1}</span>${isJp2En?c.w:c.jp}`;
    btn.onclick=()=>selectQuizAnswer(btn,c.id===q.id,q);container.appendChild(btn);
  });
  fitCards();requestAnimationFrame(fitCards);
}

function selectQuizAnswer(btn,isCorrect,q){
  if(quizAnswered)return;quizAnswered=true;
  const prog=loadProgress();const s=loadSettings();
  if(isCorrect){quizOk++;}else{quizNg++;quizMissed.push(q);}
  recordResult(q,isCorrect,prog);
  document.querySelectorAll('.quiz-choice').forEach(b=>b.disabled=true);
  btn.classList.add(isCorrect?'correct':'wrong');
  if(!isCorrect){
    const ans=s.direction==='jp2en'?q.w:q.jp;
    document.querySelectorAll('.quiz-choice').forEach(b=>{if(b.textContent.slice(1).trim()===ans)b.classList.add('correct');});
  }
  document.getElementById('quizOkCount').textContent=quizOk;document.getElementById('quizNgCount').textContent=quizNg;
  // jp2enかつautoSpeakオンのとき、回答後に正解（英語）を読み上げ
  if(s.direction==='jp2en' && s.autoSpeak==='on'){
    setTimeout(()=>speakEn(q.w), 200);
  }
  document.getElementById('quizSpeakBtn').disabled=false;
  // 正解は自動で次へ。不正解は正しい答えを確認してから「次へ」で進む
  const main=document.getElementById('quizMainBtn');
  if(isCorrect){main.textContent=T.spellCorrect;setTimeout(nextQuiz,600);}
  else{main.textContent=T.spellNext;main.disabled=false;}
}
function nextQuiz(){
  if(!quizAnswered||!document.getElementById('quizScreen').classList.contains('active'))return;
  quizCurrent++;
  if(quizCurrent>=sessionDeck.length){
    addHistory({date:localDateStr(),correct:quizOk,wrong:quizNg,total:sessionDeck.length});
    sessionOk=quizOk;sessionNg=quizNg;sessionMissed=quizMissed;finishSession();
  }else renderQuiz();
}

// ══ レポート ══
function getWeekDates(weekOffset=0){
  const today=new Date();today.setHours(0,0,0,0);
  const dow=today.getDay();
  const monday=new Date(today);monday.setDate(today.getDate()-(dow===0?6:dow-1)+weekOffset*7);
  const days=[];
  for(let i=0;i<7;i++){const d=new Date(monday);d.setDate(monday.getDate()+i);days.push(d);}
  return days;
}
function dateStr(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function renderReport(weekOffset=0){
  const body=document.getElementById('reportBody');
  const hist=loadHistory();
  const prog=loadProgress();
  const days=getWeekDates(weekOffset);
  const todayStr=localDateStr();
  const weekStrs=new Set(days.map(d=>dateStr(d)));
  const weekHist=hist.filter(e=>weekStrs.has(e.date));
  // 集計
  const studiedDays=new Set(weekHist.map(e=>e.date)).size;
  const totalSessions=weekHist.length;
  const totalCorrect=weekHist.reduce((s,e)=>s+(e.correct||0),0);
  const masteredCount=WORDS.filter(w=>getMastery(w.id,prog)>=5).length;
  // 曜日別正解数
  const DAY_LABELS=T.dayLabels;
  const dayData=days.map(d=>{
    const ds=dateStr(d);
    const entries=weekHist.filter(e=>e.date===ds);
    return entries.reduce((s,e)=>s+(e.correct||0),0);
  });
  const maxVal=Math.max(...dayData,1);
  const fmt=d=>(d.getMonth()+1)+'/'+d.getDate();
  const isThisWeek=weekOffset===0;
  const isLastWeek=weekOffset===-1;
  const weekLabel=isThisWeek?T.thisWeek:isLastWeek?T.lastWeek:fmt(days[0])+T.weekRangeSep+fmt(days[6]);
  const canPrev=weekOffset>=-1;  // 先々週(-2)まで遡れる。それ以上は表示しない
  const canNext=weekOffset<0;

  // 棒グラフHTML
  let barsHtml='';
  for(let i=0;i<7;i++){
    const val=dayData[i];
    const ds=dateStr(days[i]);
    const isToday=ds===todayStr;
    const fillClass='report-bar-fill'+(isToday?' today':'')+(val===0?' empty':'');
    const fillH=val>0?'calc((100% - 24px) * '+(val/maxVal)+')':'0';
    const minH=val>0?'4px':'0';
    barsHtml+='<div class="report-bar-wrap'+(isToday?' today':'')+'">';
    barsHtml+='<div class="report-bar-bg"><div class="report-bar-val">'+(val||'')+'</div><div class="'+fillClass+'" style="height:'+fillH+';min-height:'+minH+';"></div></div>';
    barsHtml+='<div class="report-bar-label">'+(isToday?T.today:DAY_LABELS[i])+'</div>';
    barsHtml+='</div>';
  }

  const noData=studiedDays===0?'<div class="report-no-data">'+T.noDataWeek+'</div>':'';

  document.getElementById('reportDock').innerHTML=
    '<div class="dock-row">'+
      '<button class="s-btn" onclick="renderReport('+(weekOffset-1)+')"'+(canPrev?'':' disabled')+'>'+T.prevWeek+'</button>'+
      '<button class="s-btn" onclick="renderReport('+(weekOffset+1)+')"'+(canNext?'':' disabled')+'>'+T.nextWeek+'</button>'+
    '</div>';
  body.innerHTML=
    '<div class="report-week">'+weekLabel+'</div>'+
    '<div class="report-graph-card">'+
      '<div class="report-graph-top"><div class="report-graph-title">'+T.graphTitle+'</div><div class="report-total"><b>'+totalCorrect+'</b> '+T.unitCorrect+'</div></div>'+
      noData+
      '<div class="report-bars">'+barsHtml+'</div>'+
    '</div>'+
    '<div class="report-stats">'+
      [[T.statDays,studiedDays,'/ 7'],[T.statSessions,totalSessions,T.unitSessions],[T.statMastered,masteredCount,T.unitMastered]]
        .map(([l,v,u])=>'<div><span>'+l+'</span><p><b>'+v+'</b> '+u+'</p></div>').join('')+
    '</div>';
}
let spellCurrent=0,spellOk=0,spellNg=0,spellMissed=[],spellAnswered=false;

function normalizeSpell(s){
  return s.toLowerCase().replace(/[\s\-''\u2019]/g,'');
}

function renderSpell(){
  spellAnswered=false;
  const inp=document.getElementById('spellInput');
  inp.value='';inp.className='';inp.readOnly=false;
  document.getElementById('spellFeedback').textContent='';
  document.getElementById('spellFeedback').style.color='';
  document.getElementById('spellMainBtn').textContent=T.spellCheck;

  const q=sessionDeck[spellCurrent];
  const prog=loadProgress();
  const mastery=getMastery(q.id,prog);
  makePips('spellMasteryPips',mastery,false);

  document.getElementById('spellWordJp').textContent=q.jp||'—';
  setSpeak('spellSpeakBtn',q.w,true);
  const exJp=q.exJp||'';
  const ea=document.getElementById('spellExArea');
  if(exJp){document.getElementById('spellWordExJp').textContent=exJp;ea.style.display='';}
  else{ea.style.display='none';}

  const total=sessionDeck.length;
  document.getElementById('spellProgFill').style.width=`${Math.round(spellCurrent/total*100)}%`;
  document.getElementById('spellProgLabel').textContent=`${spellCurrent+1}/${total}`;
  document.getElementById('spellOkCount').textContent=spellOk;
  document.getElementById('spellNgCount').textContent=spellNg;

  setTimeout(()=>inp.focus(),100);
  fitCards();requestAnimationFrame(fitCards);
}

function submitSpelling(){
  if(spellAnswered)return;
  const inp=document.getElementById('spellInput');
  const q=sessionDeck[spellCurrent];
  const answer=inp.value.trim();
  if(!answer){inp.focus();return;}

  const isCorrect=normalizeSpell(answer)===normalizeSpell(q.w);
  spellAnswered=true;
  const prog=loadProgress();
  if(isCorrect){spellOk++;}else{spellNg++;spellMissed.push(q);}
  recordResult(q,isCorrect,prog);
  if(isCorrect){
    inp.className='correct';
    document.getElementById('spellFeedback').textContent=T.spellCorrect;
    document.getElementById('spellFeedback').style.color='var(--correct)';
    document.getElementById('spellOkCount').textContent=spellOk;
    setTimeout(()=>advanceSpell(),700);
  }else{
    inp.className='wrong';
    inp.readOnly=true;  // disabled にするとキーボードが閉じて画面が動くため
    document.getElementById('spellFeedback').textContent=T.spellWrongAnswer(q.w);
    document.getElementById('spellFeedback').style.color='var(--wrong)';
    document.getElementById('spellMainBtn').textContent=T.spellNext;
    document.getElementById('spellNgCount').textContent=spellNg;
  }
}

// 右下のボタン：回答前は答え合わせ、不正解のあとは次へ（正解は自動で次へ進む）
function spellMain(){
  if(!spellAnswered)submitSpelling();
  else if(document.getElementById('spellInput').className==='wrong')advanceSpell();
}

function advanceSpell(){
  if(!document.getElementById('spellScreen').classList.contains('active'))return;
  spellCurrent++;
  if(spellCurrent>=sessionDeck.length){
    addHistory({date:localDateStr(),correct:spellOk,wrong:spellNg,total:sessionDeck.length});
    sessionOk=spellOk;sessionNg=spellNg;sessionMissed=spellMissed;
    finishSession();
  }else{
    renderSpell();
  }
}

// 終了
function finishSession(){
  if(sessionMode==='flash')addHistory({date:localDateStr(),correct:sessionOk,wrong:sessionNg,total:sessionDeck.length});
  // セッション完了時にもチケット処理（今日の記録追加後に実行）
  checkAndUseTicket();
  const total=sessionDeck.length;const pct=total>0?sessionOk/total:0;
  let emoji,title,sub;
  if(pct>=0.85){emoji='🌟';title=T.resultHigh.title;sub=T.resultHigh.sub;}
  else if(pct>=0.6){emoji='📚';title=T.resultMid.title;sub=T.resultMid.sub;}
  else{emoji='🌱';title=T.resultLow.title;sub=T.resultLow.sub;}
  document.getElementById('sessEmoji').textContent=emoji;document.getElementById('sessTitle').textContent=title;
  document.getElementById('sessScoreNum').textContent=sessionOk;document.getElementById('sessScoreTot').textContent=total;
  document.getElementById('sessSub').textContent=sub;
  // まちがいがあれば「もう一度」を主役（一番下の黄色）にする。なければ「ホームへ戻る」が主役
  document.getElementById('resultHomeBtn').className=sessionMissed.length?'s-btn':'main-btn';
  document.getElementById('sessSub').style.display=sessionMissed.length?'none':'';
  const ml=document.getElementById('missedList');ml.innerHTML='';const rb=document.getElementById('retryBtn');
  if(!sessionMissed.length){document.getElementById('missedBox').style.display='none';rb.style.display='none';}
  else{
    document.getElementById('missedBox').style.display='block';rb.style.display='block';
    rb.textContent=T.retryBtn(sessionMissed.length);
    sessionMissed.forEach(w=>{const d=document.createElement('div');d.className='missed-item';d.innerHTML=`<div class="missed-en">${w.w}</div><div class="missed-jp">${w.jp}</div>`;ml.appendChild(d);});
  }
  showScreen('sessResultScreen');
}

function retryMissed(){
  sessionDeck=shuffle([...sessionMissed]);sessionCurrent=0;sessionOk=0;sessionNg=0;sessionMissed=[];
  quizCurrent=0;quizOk=0;quizNg=0;quizMissed=[];
  if(sessionMode==='quiz'&&WORDS.length>=4){document.getElementById('quizTitle').textContent=T.titleRetryQuiz(sessionDeck.length);showScreen('quizScreen');renderQuiz();}
  else if(sessionMode==='spell'){
    spellCurrent=0;spellOk=0;spellNg=0;spellMissed=[];spellAnswered=false;
    document.getElementById('spellTitle').textContent=T.titleRetrySpell(sessionDeck.length);
    showScreen('spellScreen');renderSpell();
  }else{document.getElementById('fcTitle').textContent=T.titleRetryFlash(sessionDeck.length);showScreen('fcScreen');renderFC();}
}

function copyResult(){
  const prog=loadProgress();const total=WORDS.length;const mc=WORDS.filter(w=>getStatus(w.id,prog)==='master').length;
  const date=new Date().toLocaleDateString(CFG.dateLocale,{month:'long',day:'numeric'});
  const missed=sessionMissed.map(w=>`  ✕ ${w.w}（${w.jp}）`).join('\n');
  const appName=(loadSettings().appName||CFG.appNameDefault).replace(SUFFIX_RE,'')+CFG.suffix;
  const text=T.copyReport({appName,date,ok:sessionOk,deckLen:sessionDeck.length,pct:sessionDeck.length?Math.round(sessionOk/sessionDeck.length*100):0,ng:sessionNg,mc,total,mcPct:total?Math.round(mc/total*100):0,streak:getStreak(),missedCount:sessionMissed.length,missed});
  navigator.clipboard.writeText(text).catch(()=>{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);});
  showToast(T.toastCopied);
}
function goToDash(){updateDash();showScreen('dashScreen');applyUpdate();}
function endSession(){document.activeElement?.blur();openModal('endModal');}

// 単語一覧
let currentFilter='all',wlOpenId=null; // wlOpenId=開いている単語
const escHtml=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function renderWordList(){
  const prog=loadProgress();
  const query=(document.getElementById('wlSearchInput')?.value||'').trim().toLowerCase();
  // クリアボタンの表示制御
  const clearBtn=document.getElementById('wlSearchClear');
  if(clearBtn)clearBtn.style.display=query?'block':'none';

  const filtered=WORDS.filter(w=>{
    // ステータスフィルター
    if(currentFilter==='excluded')return prog[w.id]&&prog[w.id].excluded;
    if(currentFilter!=='all'){
      if(prog[w.id]&&prog[w.id].excluded)return false;
      if(getStatus(w.id,prog)!==currentFilter)return false;
    }
    // 検索フィルター（部分一致、英語・日本語・例文）
    if(query){
      const inEn=(w.w||'').toLowerCase().includes(query);
      const inJp=(w.jp||'').toLowerCase().includes(query);
      const inEx=(w.ex||'').toLowerCase().includes(query);
      const inExJp=(w.exJp||'').toLowerCase().includes(query);
      return inEn||inJp||inEx||inExJp;
    }
    return true;
  });
  const sort=(document.getElementById('wlSortSelect')?.value)||'num-asc';
  const statusOrder={master:0,learning:1,new:2};
  const sorted=[...filtered].sort((a,b)=>{
    if(sort==='num-asc')return (a.num||0)-(b.num||0);
    if(sort==='num-desc')return (b.num||0)-(a.num||0);
    if(sort==='status-master'){
      const sa=statusOrder[getStatus(a.id,prog)]??3;
      const sb=statusOrder[getStatus(b.id,prog)]??3;
      return sa!==sb?sa-sb:(a.num||0)-(b.num||0);
    }
    if(sort==='status-new'){
      const sa=statusOrder[getStatus(a.id,prog)]??3;
      const sb=statusOrder[getStatus(b.id,prog)]??3;
      return sa!==sb?sb-sa:(a.num||0)-(b.num||0);
    }
    return 0;
  });
  const container=document.getElementById('wordListItems');container.innerHTML='';
  if(!sorted.length){
    const empty=document.createElement('div');
    empty.style.cssText='text-align:center;padding:32px 0;color:var(--ink-lt);font-size:var(--fs-other);font-weight:700;';
    empty.textContent=query?T.wlEmptySearch(query):T.wlEmpty;
    container.appendChild(empty);
    return;
  }
  sorted.forEach(w=>{
    const st=getStatus(w.id,prog),m=getMastery(w.id,prog),isEx=!!(prog[w.id]&&prog[w.id].excluded),open=w.id===wlOpenId;
    const label=isEx?T.wlFilterExcluded:st==='master'?T.wlFilterMaster:st==='learning'?T.wlFilterLearning:T.wlFilterNew;
    const div=document.createElement('div');div.className='word-item'+(isEx?' excluded':'')+(open?' open':'');
    div.innerHTML=`<button class="wi-main" aria-expanded="${open}"><span class="wi-body"><span class="wi-head"><span class="wi-en">${escHtml(w.w)}</span><span class="wi-jp">${escHtml(w.jp)}</span></span>${w.ex?`<span class="wi-ex">${escHtml(w.ex)}</span>`:''}</span><span class="wi-state"><i class="wi-dot wi-${isEx?'new':st}"></i>${label}</span></button>
      <div class="wi-more">${w.exJp?`<div class="wi-ex-jp">${escHtml(w.exJp)}</div>`:''}<div class="wi-btns"><button class="wi-act wi-speak">${T.sgSpeak}</button><button class="wi-act wi-toggle">${isEx?T.wiInclude:T.wiExclude}</button></div></div>`;
    div.querySelector('.wi-main').onclick=()=>{
      const was=div.classList.contains('open');
      container.querySelectorAll('.word-item.open').forEach(x=>{x.classList.remove('open');x.querySelector('.wi-main').setAttribute('aria-expanded','false');});
      wlOpenId=was?null:w.id;div.classList.toggle('open',!was);div.querySelector('.wi-main').setAttribute('aria-expanded',String(!was));
      if(!was)div.scrollIntoView({block:'nearest'});
    };
    div.querySelector('.wi-speak').onclick=()=>speakEn(w.w);
    div.querySelector('.wi-toggle').onclick=()=>toggleExclude(w.id);
    container.appendChild(div);
  });
}
function filterWords(btn){document.querySelectorAll('.wl-filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');currentFilter=btn.dataset.filter;renderWordList();}
function clearSearch(){const inp=document.getElementById('wlSearchInput');if(inp){inp.value='';inp.focus();}renderWordList();}

// 設定UI
function loadSettingsUI(){
  const s=loadSettings();
  document.getElementById('sessionSizeInput').value=s.sessionSize;
  document.getElementById('directionInput').value=s.direction;
  document.getElementById('autoSpeakInput').value=s.autoSpeak||'off';
  document.getElementById('appNameInput').value=(s.appName||'').replace(SUFFIX_RE,'');
  const sizes=s.fontSizes||{global:'medium'};
  // 以前の版で「個別」を選んでいた場合は表示をそのまま保ち、どのボタンも選択状態にしない
  ['global'].forEach(scope=>{
    const val=sizes[scope]||'medium';
    document.querySelectorAll(`[data-scope="${scope}"]`).forEach(b=>b.classList.toggle('active',b.dataset.fs===val));
  });
  document.getElementById('ticketCountDisplay').textContent=getTicketDisplay();
  document.getElementById('setMore').open=false;
  updateWordsCountLabel();
}
function updateWordsCountLabel(){const el=document.getElementById('wordsCountLabel');if(el)el.textContent=WORDS.length?T.wordsCount(WORDS.length):T.wordsNone;}

// AEP の返答は、前置きや ```json の囲みごと貼られることがある。文章の中から単語の配列だけを取り出す。
// 複数あればつなげる。1つも読めなければエラーにする（文章を「単語、訳」と取り違えて登録しないため）
function extractJsonWords(raw){
  try{return JSON.parse(raw);}catch(e){}
  const out=[];let found=false;
  for(let i=raw.search(/\[\s*\{/);i>=0;){
    let depth=0,inStr=false,end=-1;
    for(let j=i;j<raw.length;j++){
      const c=raw[j];
      if(inStr){if(c==='\\')j++;else if(c==='"')inStr=false;}
      else if(c==='"')inStr=true;
      else if(c==='[')depth++;
      else if(c===']'&&--depth===0){end=j;break;}
    }
    if(end<0)throw new Error('unclosed');
    out.push(...JSON.parse(raw.slice(i,end+1)));found=true;
    const next=raw.slice(end+1).search(/\[\s*\{/);
    i=next<0?-1:end+1+next;
  }
  if(!found)throw new Error('no array');
  return out;
}
// 「単語、訳」を1行ずつ読み取る。区切りはタブ・「、」・「,」。
// 訳や単語の中にも区切り文字が入ることがあるので、右側が訳語側の文字で始まる最初の区切りを使う。
function parseWordLines(raw){
  const JA=/^[\u3040-\u30ff\u3400-\u9fff々〜～（「『]/;
  const nativeIsJa=CFG.uiLang==='ja';
  const items=[],badLines=[];
  raw.split(/\r?\n/).forEach(line=>{
    const s=line.trim();if(!s)return;
    let cut=s.indexOf('\t');
    if(cut<0){
      const seps=[...s.matchAll(/[、，,]/g)].map(m=>m.index).filter(i=>i>0&&s.slice(i+1).trim());
      cut=seps.find(i=>JA.test(s.slice(i+1).trim())===nativeIsJa)??seps[0]??-1;
    }
    const w=s.slice(0,Math.max(cut,0)).trim(),jp=cut>0?s.slice(cut+1).trim():'';
    if(w&&jp)items.push({w,jp,keepExtra:true});else badLines.push(line);
  });
  return {items,badLines};
}
function importWords(mode){
  const raw=document.getElementById('wordsImportTextarea').value.trim();
  if(!raw){showToast(T.toastEmptyText);return;}
  let incoming,badLines=[];
  if(/^[\[{]/.test(raw)||/```json|"w"\s*:/.test(raw)){
    try{incoming=extractJsonWords(raw);}catch(e){showToast(T.toastBadJson);return;}
    if(!Array.isArray(incoming)||!incoming.length){showToast(T.toastNeedArray);return;}
  }else{
    ({items:incoming,badLines}=parseWordLines(raw));
    if(!incoming.length){showToast(T.toastBadLines);return;}
  }
  if(mode==='reset'){
    openModal('replaceConfirmModal');
    document.getElementById('replaceConfirmModal')._pendingData={incoming,badLines};
    return;
  }
  _doImportWords(incoming,'add',badLines);
}
function confirmReplace(){
  const modal=document.getElementById('replaceConfirmModal');
  const pending=modal._pendingData;
  closeModal('replaceConfirmModal');
  if(pending)_doImportWords(pending.incoming,'reset',pending.badLines);
}
function _doImportWords(incoming,mode,badLines=[]){
  const existing=mode==='reset'?[]:[...WORDS];
  const maxNum=existing.length?Math.max(...existing.map(w=>w.num||0)):0;
  let added=0,updated=0;
  const usedIds=new Set(existing.map(w=>w.id));
  incoming.forEach(item=>{
    // 以前の MJP プロンプトは訳を en / exEn で出力していたので、それも受け付ける
    if(item&&!item.jp&&item.en)item={...item,jp:item.en,exJp:item.exJp||item.exEn||item.exen};
    if(!item||!item.w||!item.jp)return;
    const ei=existing.findIndex(w=>w.w===item.w);
    const id=ei>=0?existing[ei].id:makeId(item.w,usedIds);
    const entry={id,w:item.w,jp:item.jp,num:0,ph:item.ph||'',ex:item.ex||'',exJp:item.exJp||''};
    // 「単語、訳」だけの行で上書きするときは、登録済みの読み・例文を残す
    if(ei>=0&&item.keepExtra)['ph','ex','exJp'].forEach(k=>{entry[k]=existing[ei][k]||'';});
    if(ei>=0){entry.num=existing[ei].num;existing[ei]=entry;updated++;}else{entry.num=maxNum+added+1;existing.push(entry);added++;}
  });
  saveWords(existing);WORDS=existing;
  document.getElementById('wordsImportTextarea').value=badLines.join('\n');
  updateWordsCountLabel();
  // 読み取れない行が残っているときは、直せるように開いたままにする
  if(!badLines.length){document.activeElement?.blur();closeModal('addModal');}
  updateDash();renderWordList();
  showToast(T.toastImported(added,updated)+(badLines.length?T.toastSkippedLines(badLines.length):''));
}

function exportData(){
  try{
    const data={progress:localStorage.getItem(LS.progress),history:localStorage.getItem(LS.history),settings:localStorage.getItem(LS.settings),words:localStorage.getItem(LS.words),tickets:localStorage.getItem(LS.tickets)};
    const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${CFG.prefix}_backup_${localDateStr()}.json`;a.click();URL.revokeObjectURL(url);
    showToast(T.toastBackupSaved);
  }catch(e){showToast(T.toastExportFailed);}
}
function importData(){document.getElementById('importTextarea').value='';openModal('importModal');}
function doImport(){
  const text=document.getElementById('importTextarea').value.trim();
  if(!text){showToast(T.toastEmptyText);return;}
  try{
    const data=JSON.parse(text);
    if(data.progress)localStorage.setItem(LS.progress,data.progress);
    if(data.history)localStorage.setItem(LS.history,data.history);
    if(data.settings)localStorage.setItem(LS.settings,data.settings);
    if(data.words){localStorage.setItem(LS.words,data.words);WORDS=loadWords();repairDuplicateIds();}
    if(data.tickets)localStorage.setItem(LS.tickets,data.tickets);
    closeModal('importModal');showToast(T.toastRestored);updateDash();renderWordList();
  }catch(e){showToast(T.toastRestoreFailed);}
}
function handleImportFile(event){
  const input=event.target;const file=input.files&&input.files[0];
  if(!file){return;}
  const reader=new FileReader();
  reader.onload=()=>{
    const text=String(reader.result||'').trim();
    input.value='';
    if(!text){showToast(T.toastEmptyText);return;}
    try{
      const data=JSON.parse(text);
      if(data.progress)localStorage.setItem(LS.progress,data.progress);
      if(data.history)localStorage.setItem(LS.history,data.history);
      if(data.settings)localStorage.setItem(LS.settings,data.settings);
      if(data.words){localStorage.setItem(LS.words,data.words);WORDS=loadWords();repairDuplicateIds();}
      if(data.tickets)localStorage.setItem(LS.tickets,data.tickets);
      closeModal('importModal');showToast(T.toastRestored);updateDash();renderWordList();
    }catch(e){showToast(T.toastRestoreFailed);}
  };
  reader.onerror=()=>{input.value='';showToast(T.toastRestoreFailed);};
  reader.readAsText(file);
}

// ナビ
const tabScreens={dash:'dashScreen',report:'reportScreen',wordlist:'wordlistScreen',settings:'settingsScreen'};
function showTab(tab,btn){
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.getAttribute('onclick')===btn.getAttribute('onclick')));
  showScreen(tabScreens[tab]);
  if(tab==='wordlist'){wlOpenId=null;const inp=document.getElementById('wlSearchInput');if(inp)inp.value='';renderWordList();}
  if(tab==='settings')loadSettingsUI();
  if(tab==='dash'){updateDash();applyUpdate();}
  if(tab==='report')renderReport(0);
}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');}
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500);}
function openModal(id){document.getElementById(id).classList.remove('hidden');}
function closeModal(id){document.getElementById(id).classList.add('hidden');}
function confirmReset(){openModal('resetModal');}
function doReset(){localStorage.removeItem(LS.progress);localStorage.removeItem(LS.history);closeModal('resetModal');showToast(T.toastReset);updateDash();renderWordList();}
function toggleExclude(id){
  const prog=loadProgress();if(!prog[id])prog[id]={correct:0,wrong:0,lastSeen:null};
  prog[id].excluded=!prog[id].excluded;saveProgress(prog);
  renderWordList();showToast(prog[id].excluded?T.toastExcluded:T.toastUnexcluded);
}

// 新しい版が届いたら自動で切り替える。学習中や入力中は待ち、ホームを表示しているときだけ読み込み直す
let updateReady=false;
function applyUpdate(){
  const idle=document.getElementById('dashScreen').classList.contains('active')&&!document.querySelector('.modal-overlay:not(.hidden)');
  if(updateReady&&idle){updateReady=false;location.reload();}
}
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{updateReady=true;applyUpdate();});
  // 開いたままのアプリに戻ってきたときも、新しい版がないか確認する
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});});
}

// キーボードが出たとき、下のボタンが隠れないように画面の高さを見えている範囲に合わせる
if(window.visualViewport){
  const vv=window.visualViewport,root=document.documentElement;
  const fit=()=>{
    const open=vv.scale<1.05&&root.clientHeight-vv.height>120;
    document.body.classList.toggle('kb-open',open);
    if(open){root.style.setProperty('--vvh',vv.height+'px');root.style.setProperty('--vvt',vv.offsetTop+'px');}
    else{root.style.removeProperty('--vvh');root.style.removeProperty('--vvt');}
    fitCards();
  };
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
}

// 初期化
try{speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices();}catch(e){}
(function(){const s=loadSettings();applyFontSizes(s.fontSizes);})();
repairDuplicateIds();
updateDash();
// Service Worker 登録（iOS PWA キャッシュ対策）
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw-'+CFG.prefix+'.js',{scope:'./'+CFG.prefix+'.html'})
      .catch(e=>console.warn('SW:',e));
  });
}
