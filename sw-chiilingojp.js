// chiilingojp専用 Service Worker — Stale-While-Revalidate
// v2: 共通コア分離（lingo-core.js / lingo.css）に伴い、コアもキャッシュ対象に追加
// v3: アイコン退行修正（星条旗→日の丸）・manifest name復元に伴い、既存ユーザーへの再配信のためキャッシュ名を更新
// v4: chiilingo と同じデザイン（chiilingo-theme.css / chiilingo-theme.js）を適用
// v5: 単語番号の重なりを修正、ホーム・設定・単語追加を簡単に
// v6: 操作ボタンを画面の下の決まった位置に統一
// v7: 配色を全ページ共通（緑の背景＋黄色のボタン）に変更
// v8: ホームの Phrase of the Day を「おすすめの単語」に変更
// v10: 更新をすぐ反映（ブラウザに残った古いファイルを使わず、サーバーに確認する）
// v11: 画面の表示サイズが大きい端末でも収まるように調整
// v12: 単語追加の画面をキーボード表示中も収まるように／新しい版へ自動で切り替え
const CACHE = 'chiilingojp-v12';
const ASSETS = ['./chiilingojp.html', './lingo-core.js', './lingo-suggest.js', './lingo.css', './chiilingo-theme.css', './chiilingo-theme.js'];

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
