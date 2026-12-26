// chiilingo専用 Service Worker — Stale-While-Revalidate
// v2: 共通コア分離（lingo-core.js / lingo.css）に伴い、コアもキャッシュ対象に追加
// v3: chiilingo 専用テーマ（chiilingo-theme.css / chiilingo-theme.js）を追加
// v4: タブ切り替え時にページ先頭へスクロール（chiilingo-theme.js）
// v5: 設定画面の更新日時を GitHub の最終更新日時から自動表示（chiilingo-theme.js）
// v6: 差し色の薄い色を各ページに配置（chiilingo-theme.css）
// v7: ホームのタイトルと単語一覧の検索・絞り込みをスクロール時に固定
// v8: テーマを lingo シリーズ4アプリ共通に変更（chiilingo の見た目は同じ）
// v9: 単語番号の重なりを修正、ホーム・設定・単語追加を簡単に
// v10: 操作ボタンを画面の下の決まった位置に統一
// v11: 配色を全ページ共通（緑の背景＋黄色のボタン）に変更
// v12: ホームの Phrase of the Day を「おすすめの単語」に変更
// v14: 更新をすぐ反映（ブラウザに残った古いファイルを使わず、サーバーに確認する）
// v15: 画面の表示サイズが大きい端末でも収まるように調整
// v16: 単語追加の画面をキーボード表示中も収まるように／新しい版へ自動で切り替え
const CACHE = 'chiilingo-v16';
const ASSETS = ['./chiilingo.html', './lingo-core.js', './lingo-suggest.js', './lingo.css', './chiilingo-theme.css', './chiilingo-theme.js'];

// インストール: 本体とコアをプリキャッシュ（失敗しても SW 自体は継続）
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' })))).catch(() => {})
  );
});

// アクティベート: 旧バージョンのキャッシュを削除して即座にクライアントを制御
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// フェッチ: ASSETS のみ対象
// stale-while-revalidate: キャッシュを即返しつつ裏でネットワーク取得・更新
self.addEventListener('fetch', e => {
  if (!ASSETS.some(a => e.request.url.includes(a.slice(2)))) return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(e.request).then(cached => {
        const networkFetch = fetch(e.request.url, { cache: 'no-cache' }).then(res => {
          if (res.ok) cache.put(e.request, res.clone());
          return res;
        });
        return cached || networkFetch;
      })
    )
  );
});
