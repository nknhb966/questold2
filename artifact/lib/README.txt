lib フォルダ：外部ライブラリの写し（index.html と同じサーバーに置いて使う）
================================================================

外部のサイト（CDN）が止まっても動くように、使っているライブラリの写しをここに置いています。
index.html は、まずここから読み込み、読めない時だけ外部の場所から読み込みます。
このフォルダごと、index.html と同じ場所にアップロードしてください。


■ three.js（3D の土台）
------------------------
  置き場所：lib/three/
  元      ：code4fukui さんが公開している three.js
            https://github.com/code4fukui/three.js （dev ブランチ）
            コミット dfbc04ba4c4b6d875e6df3c8b5d2af726df2b0d9（2026-05-14）
            https://code4fukui.github.io/three.js/ と同じもの
  版      ：REVISION '166dev'（package.json の version は 0.165.0）
  ファイル：build/three.module.js
            examples/jsm/loaders/GLTFLoader.js
            examples/jsm/exporters/GLTFExporter.js
            examples/jsm/webxr/VRButton.js
            examples/jsm/webxr/ARButton.js
            examples/jsm/utils/BufferGeometryUtils.js（GLTFLoader が使う）
            examples/jsm/utils/TextureUtils.js（GLTFExporter が使う）
            どれも元のまま（書き換えていない）
  ライセンス：MIT（lib/three/LICENSE）

  読み込み方（index.html の import map の所）：
    1) lib/three/ から読む
    2) 読めなかった時は、このタブで1回だけ自動で読み直し、外部（code4fukui.github.io）から読む
    3) それでも読めない時は「よみこめませんでした」と「もういちど よみこむ」ボタンを出す
       （60秒たっても動き出さない時も、同じ案内を出す。あとから動き出したら消える）


■ model-viewer（かんたんAR・モデル画面の 3D の見本）
-----------------------------------------------------
  置き場所：lib/model-viewer/model-viewer.min.js
  元      ：npm の @google/model-viewer 4.4.0（dist/model-viewer.min.js。書き換えていない）
  ライセンス：Apache-2.0（lib/model-viewer/LICENSE）。NOTICE ファイルはありません
            このファイルの中には lit（BSD-3-Clause）・three.js r183（MIT）などが含まれていて、
            それぞれの著作権表示（@license）はファイルの中に残っています

  読み込み方（index.html の「モデル表示（model-viewer）の部品」の所）：
    1) lib/model-viewer/ から読む
    2) 読めなかった時は、外部（https://unpkg.com/@google/model-viewer@4.4.0/）の同じ版から読む
    3) それでも読めない時は「かんたんAR」だけ押せなくして、理由をボタンの下に出す
       （「ARで あそぶ」は押せる。モデル画面の 3D の見本が出ないだけ）

  ※ model-viewer は、圧縮した 3D モデル（Draco・KTX2）を表示する時だけ、
    その部品を外部（www.gstatic.com）から読みます。このアプリが作るモデルは圧縮していません。


■ 端末への保存（sw.js）
------------------------
  置き場所：index.html と同じ場所の sw.js（Service Worker）
  一度読んだファイルを端末に保存し、次に開いた時は端末のものを使います（https の時だけ）。
    ・遺構モデル（越前市のサイト）
    ・出土品モデル・models.csv・説明の画像・カードの画像・dig_spots.csv
    ・ライブラリ（lib と、外部の予備）とページ本体
  dig_spots.csv とページ本体は、つながる時はネットの最新を使います（つながらない時だけ端末のもの）。
  それ以外は端末のものを使い続けるので、サーバーのファイルを替えた時は、タイトルの「💾 データの保存」で
  その種類の「🔄 再読み込み」を押してから、「ページを読み込み直す」を押してください。

  lib のファイルを増やした時は、index.html の STORE_LIB_FILES にも書き足してください
  （「💾 保存」ボタンで まとめて保存するファイルの一覧です）。

  保存の名前（記録・設定・端末に保存したファイル）は、index.html の SAVE_PREFIX を頭に付けます。
  統合版は付けず、出土品のみの版は「artifact-」、恐竜のみの版は「dino-」を付けるので、
  3つの版を同じサイトの別のフォルダに置いても、記録や保存したデータは版ごとに分かれます。


■ 出土品（dig_spots.csv）
--------------------------
  置き場所：index.html と同じ場所の dig_spots.csv
  出土品の情報は、すべてこのファイルに書きます（index.html には書きません）。1行＝1つの出土品です。
    no      ：番号 1〜8（8つ ぜんぶ必要）
    name    ：名前
    model   ：出土品モデル（assetBase からの場所、または http から始まる URL）
    x・y・z ：発掘場所（遺構モデル上の位置。原寸の m）。y は高さで、空にするとゲームの地面の高さ
    rarity  ：レア度（超激レア・激レア・レア・プチレア・ノーマル）
    color   ：オーラ・説明パネルの色（#rrggbb）
    image   ：説明パネルの画像（assetBase からの場所、または URL）
    card    ：カードの画像（index.html からの場所、または URL）
  説明文・関連URLは、models.csv の「同じモデルの行」から使います。
  読めない時・形が違う時は、画面の下に理由を出し、出土品は出しません。
  タイトルの「💾 データの保存」→「🛠 開発パネル（出土品の場所）」で、場所と高さを地図や数値で動かし、
  CSV に書き出せます。


■ 3つの版（build.js）
----------------------
  ベース（src/index.html。そのまま開くと統合版）から、build.js で次の3つを書き出します。
    dist/all/       統合版（出土品と恐竜）
    dist/artifact/  出土品のみ（越前国府発掘クエスト）
    dist/dino/      恐竜のみ（福井恐竜発掘クエスト）
  このフォルダは「出土品のみ」の版です。直す時は src/ を直して、もう一度書き出してください。
    node build.js            … 3つとも
    node build.js artifact   … 1つだけ（all・artifact・dino）


更新する時
----------
  ・three.js を替える時は lib/three/ のファイルを入れ替え、index.html の import map の所にある
    外部の場所（code4fukui.github.io）も、同じ版が読める場所にそろえてください。
  ・model-viewer を替える時は lib/model-viewer/model-viewer.min.js を入れ替え、
    index.html の外部の URL の版（@4.4.0）も同じ版にしてください。
  ・ライセンスのファイル（LICENSE）は消さずに、一緒に置いておいてください。


止まった時の動きを試すには
--------------------------
  Chrome の開発者ツール → Network → 右クリック「Block request URL」
  （または「Network request blocking」）で、lib/three や unpkg.com などを止めて読み込み直すと、
  外部への切り替えや案内を確かめられます。
  外部に切り替わったタブを元に戻すには、タブを開き直してください。
