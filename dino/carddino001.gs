
// 合言葉（カード作成画面の「受け取りQRの設定」で入れるものと同じ）。変えたら「デプロイを管理」で新しいバージョンにして、カード作成画面でも入れ直す
const KEY = 'DINO-NURIE-9sPLjkRKhCF943kGD4Hc';
const KEEP_DAYS = 7;                     // 保存期間（日）
const FOLDER = 'carddino001';    // ドライブのフォルダ名
const DAY = 24 * 60 * 60 * 1000;

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
}
// 合言葉（カードごとの、推測できない文字列）の形を確かめる
function token_(k) {
  return (typeof k === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(k)) ? k : '';
}
function files_(k) {
  const f = folder_(), out = [];
  ['jpg', 'png'].forEach(x => { const it = f.getFilesByName(k + '.' + x); while (it.hasNext()) out.push(it.next()); });
  return out;
}
// 受け取れる期間の始まり（最初に送られた時刻。名前変更などで送り直しても延びない。再発行の時だけ、その時刻に変わる）
function born_(file) {
  try { const t = JSON.parse(file.getDescription() || '{}').t; if (t) return t; } catch (_) { }
  return file.getDateCreated().getTime();
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function esc_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// カード作成画面から：保存（同じ合言葉なら入れ替え）・再発行
//   ・削除の依頼（del）は受け付けない：カード作成画面でカードを消しても、ドライブの画像は消さない
//     （一度 QR を出したカードは、ドライブから直接消さない限り、期限まで受け取れる）
//   ・renew（再発行）：期限が切れたカードを、同じ合言葉＝同じQRのまま、いまから KEEP_DAYS 日 受け取れるようにする
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = JSON.parse(e.postData.contents);
    if (p.key !== KEY) return json_({ ok: false, error: '合言葉が違います' });
    const k = token_(p.k); if (!k) return json_({ ok: false, error: 'カードの番号の形が違います' });
    if (p.del) return json_({ ok: true, kept: true });   // 消さない（前の版のカード作成画面から来ても、ドライブの画像は残す）
    if (typeof p.data !== 'string' || !p.data) return json_({ ok: false, error: '画像がありません' });
    const old = files_(k), t = (old.length && !p.renew) ? born_(old[0]) : Date.now();
    const type = (p.type === 'image/png') ? 'image/png' : 'image/jpeg';
    const blob = Utilities.newBlob(Utilities.base64Decode(p.data), type, k + (type === 'image/png' ? '.png' : '.jpg'));
    folder_().createFile(blob).setDescription(JSON.stringify({ t, label: String(p.label || '').slice(0, 40) }));
    old.forEach(f => f.setTrashed(true));   // 新しい画像を置けてから、前の画像を消す（入れ替え）
    return json_({ ok: true, until: t + KEEP_DAYS * DAY });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) { }
  }
}

// 参加者のスマホから：カード1枚だけのページ
function doGet(e) {
  const k = token_(e && e.parameter && e.parameter.k);
  const file = k ? files_(k)[0] : null, t = file ? born_(file) : 0;
  let body;
  if (file && Date.now() - t < KEEP_DAYS * DAY) {
    const b = file.getBlob();
    const src = 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
    const until = Utilities.formatDate(new Date(t + KEEP_DAYS * DAY), 'Asia/Tokyo', 'M月d日 H:mm');
    body = '<h1>あなたのカード</h1><img src="' + src + '" alt="ぬりえカード">'
      + '<p>画像を長押しして保存してください<br><small>iPhone：「写真に追加」／ Android：「画像をダウンロード」</small></p>'
      + '<p class="s">このページは ' + esc_(until) + ' まで見られます</p>';
  } else {
    body = '<h1>カードが見つかりません</h1><p>受け取れる期間（1週間）が過ぎたか、QR コードが正しく読み取れていません。</p>';
  }
  const css = '<style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:#1f180e;color:#f3e9cf;text-align:center}'
    + 'h1{font-size:20px;color:#ffd86a;margin:8px 0 14px}img{display:block;width:100%;max-width:480px;margin:0 auto;border-radius:6px}'
    + 'p{line-height:1.7;margin:14px 0 0}small{color:#cdbf94}.s{font-size:12px;color:#a99b74}</style>';
  return HtmlService.createHtmlOutput(css + body)
    .setTitle('ぬりえカード')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// 受け取れる期間を過ぎたカードを消す（setup で6時間ごとに動くようにする）
//   再発行したカードは、再発行した時刻から数える。ブラウザ（カード作成画面）のカードは消えないので、あとから再発行できる
function cleanup() {
  const lim = Date.now() - KEEP_DAYS * DAY, it = folder_().getFiles();
  while (it.hasNext()) { const f = it.next(); if (born_(f) < lim) f.setTrashed(true); }
}

// 最初に1回だけ実行する
function setup() {
  folder_();
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'cleanup') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('cleanup').timeBased().everyHours(6).create();
}
