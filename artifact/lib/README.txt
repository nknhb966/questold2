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
            examples/jsm/controls/OrbitControls.js（おまけ：トロッコ）
            examples/jsm/misc/RollerCoaster.js（おまけ：トロッコ）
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


■ meshoptimizer（おまけ：トロッコの 形を 軽くする）
---------------------------------------------------
  置き場所：lib/meshoptimizer/meshopt_simplifier.js
  元      ：npm の meshoptimizer 1.3.0（meshopt_simplifier.js。書き換えていない）
            https://github.com/zeux/meshoptimizer
  ライセンス：MIT（lib/meshoptimizer/LICENSE.md）
  使い方  ：トロッコで、遺構の 三角形を 約1/4に、のる人から 遠い 出土品の 三角形を 約1/8に へらした 形を 作ります
            （頂点と 画像は もとの 形と 共有。画像の つなぎ目は くずしません）。
  読めない時：外部からは 読みません。形を 軽く せずに、そのまま 動きます。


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
    ・遺構モデル（app_config.csv の siteUrl）
    ・出土品モデル・models.csv・説明の画像・カードの画像・app_config.csv・dig_spots.csv
    ・ライブラリ（lib と、外部の予備）とページ本体
  app_config.csv・dig_spots.csv とページ本体は、つながる時はネットの最新を使います（つながらない時だけ端末のもの）。
  それ以外は端末のものを使い続けるので、サーバーのファイルを替えた時は、タイトルの「💾 データの保存」で
  その種類の「🔄 再読み込み」を押してから、「ページを読み込み直す」を押してください。

  lib のファイルを増やした時は、index.html の STORE_LIB_FILES にも書き足してください
  （「💾 保存」ボタンで まとめて保存するファイルの一覧です）。

  保存の名前（記録・設定・端末に保存したファイル）は、index.html の SAVE_PREFIX を頭に付けます。
  統合版は付けず、出土品のみの版は「artifact-」、恐竜のみの版は「dino-」を付けるので、
  3つの版を同じサイトの別のフォルダに置いても、記録や保存したデータは版ごとに分かれます。


■ このアプリの設定（app_config.csv）
------------------------------------
  置き場所：index.html と同じ場所の app_config.csv
  遺跡ごとに変わる値は、すべてこのファイルに書きます（index.html には書きません）。
  新しい遺跡の アプリにする時は、このファイルと dig_spots.csv（下）を書きかえるだけです。
  1行＝1項目で、列は key,value,memo です（memo は説明で、読みません）。value が空の項目は 下の「空の時」の値を使います。
    title        ：タイトル（ブラウザのタブにも出る）。空の時「発掘クエスト」
    kicker       ：タイトルの上の英字。空の時は出さない
    subtitle     ：タイトルの下の一行。空の時は出さない
    siteName     ：遺跡の名前（あそび方の説明に「○○の遺跡の出土品」と出す）。空の時は出さない
    cardLabel    ：出土品カードの左上の名称。空の時「発掘カード」
    siteUrl      ：遺構モデル（GLB）の URL（index.html からの場所でもよい）
                   空の時は「VR・ARで ほんかくはっくつ」と、その説明を出しません
                   （出土品は「🔍 モデルを みよう」で見られます）
    artifactBase ：出土品モデル（dig_spots.csv の model）と models.csv の場所（末尾の / は 省いてもよい）。空の時は index.html の場所
    panelBase    ：説明パネルの画像（dig_spots.csv の image）の場所。空の時は artifactBase と同じ
    modelsCsv    ：models.csv（説明文・関連URL・遺構の行）。空の時は artifactBase の models.csv
    digSpotsCsv  ：出土品の いちらん。空の時「dig_spots.csv」
    sitePrefix   ：models.csv で 遺構の行とみなす 名前の頭。空の時「遺構」
    siteYOffset  ：遺構の高さの微調整（m）。空の時 0
    digSpotFallbackScale：遺構を読めない時の 発掘場所の倍率。空の時 3
    trolleyOverviewImage：おまけ（トロッコ）の 遺跡全体の説明パネル（panelBase からの場所、または URL）。空の時は出さない
  おまけ（トロッコ）の コース・スピードの 既定（trolley〜。トロッコの「🛠 コースを きめる」で 変えられる 値）
    trolleySiteScale     ：遺構の 大きさ（倍率。1〜10）。空の時 5
    trolleySiteRotation  ：遺構の むき（度。上から 見て 左回りが ＋。-180〜180）。空の時 0
    trolleyCourseWidthPct：コースの 横はば（遺構の 横はばの 何%。10〜100）。空の時 70
    trolleyCourseDepthPct：コースの おくゆき（遺構の おくゆきの 何%。10〜100）。空の時 45
    trolleyRailHeight    ：レールの 高さ（地面から。遺構モデル上の m。0.3〜4）。空の時 1.7
    trolleyArtifactHeight：出土品の 高さ（地面から。遺構モデル上の m。0〜4）。空の時 1.5
                           出土品の 横の 配置は ほんかくはっくつと 同じです（dig_spots.csv の x・z。大きさ・むきに ついていきます）
    trolleyArtifactScale ：出土品の 大きさ（倍率。1〜10）。空の時 5
    trolleyPanelScale    ：説明パネル・球の 大きさ（%。50〜200）。空の時 100
                           この 2つは 遺構の 大きさ（trolleySiteScale）を 変えても 変わりません。
                           遺構を 別の物に かえた時は、trolleySiteScale で コースに おさまる 大きさに してから、この 2つで 見やすい 大きさに します。
    trolleyCoasterAmp    ：COASTER の 上下の はば（遺構モデル上の m。レールの 高さ−0.3 まで）。空の時 0.8
    trolleyShapeTrolley  ：TROLLEY の かたち（係数 2こ。スペースで 区切る）。空の時「3 2」
    trolleyShapeCoaster  ：COASTER の かたち（係数 6こ。スペースで 区切る）。空の時「3 4 1 4 10 17」
                           1しゅうで もどれない・とちゅうで とまる・同じ所を 何しゅうも する 組み合わせは 使いません（空の時の 値に なります）
    trolleySpeedTrolley  ：TROLLEY の はじめの スピード（0.1〜2）。空の時 0.5
    trolleySpeedCoaster  ：COASTER の はじめの スピード（0.1〜2）。空の時 1.5
    範囲の 外の 値は 範囲の はしに、数字で ない 値は 空の時の 値に なります。
    「🛠 コースを きめる」の 下の ボタンで、いまの 値を いまの app_config.csv に 入れて ダウンロード・
    app_config.csv の 形の ファイルを 読みこむ（その端末の 値に なる）ことが できます。
    その端末で 変えた 値は その端末に 保存し、app_config.csv より 優先します（「↺ コースを もとに もどす」で app_config.csv の 値に もどります）。
  いまの値は、タイトルの「⚙ 会場設定」の いちばん下で 確かめられます。
  読めない時は 画面の下に理由を出し、siteUrl が空の時と同じ動きになります。
  つながる時は ネットの最新を使うので、書きかえたら ページを読み込み直すだけで 変わります。


■ 出土品（dig_spots.csv）
--------------------------
  置き場所：index.html と同じ場所の dig_spots.csv（app_config.csv の digSpotsCsv で 変えられます）
  出土品の情報は、すべてこのファイルに書きます（index.html には書きません）。1行＝1つの出土品です。
    no      ：番号 1〜30（1 からの連番。抜け・重複は読めません。出土品の数＝行の数）
    name    ：名前。ふりがなは {漢字|よみ} と書きます（例：{平瓦|ひらがわら}）。カードでは漢字の上に ふりがなを出し、
              ほかの所（図鑑・名札・ふりかえりマップなど）では漢字だけを出します
    model   ：出土品モデル（app_config.csv の artifactBase からの場所、または http から始まる URL）
    x・y・z ：発掘場所（遺構モデル上の位置。原寸の m）。y は高さで、空にするとゲームの地面の高さ
    image   ：説明パネルの画像（app_config.csv の panelBase からの場所、または URL）
    card    ：カードの画像（index.html からの場所、または URL）。空にすると、出土品モデルを写して カードを作ります
              （左上は app_config.csv の cardLabel・右上の番号・名前・説明。作ったカードは端末に保存します）
    desc    ：作るカードの説明文（ふりがなは name と同じ書き方。3行まで。長い時は文字を小さくします）
  説明パネルの説明文・関連URLは、models.csv の「同じモデルの行」から使います。
  オーラ・説明パネルの色は、番号から自動で決まります（CSV には書きません）。出土品に レア度はありません。
  読めない時・形が違う時は、画面の下に理由を出し、出土品は出しません。
  タイトルの「⚙ 会場設定」→「🛠 開発パネル（出土品の場所・カード）」で、場所と高さを地図や数値で動かし、
  カードの名前・説明を直して（🎴 で そのカードを確かめられます。直した直後・CSV を読み込んだ直後は、
  カードを 1枚ずつ作り直している間 ⏳ になり、できると 🎴 に戻ります）、CSV に書き出せます。出土品の数を変える時は、CSV の行を増やす・減らして「CSVを読み込む」で読み込みます。


■ 3つの版（build.js）
----------------------
  ベース（src/index.html。そのまま開くと統合版）から、build.js で次の3つを書き出します。
    dist/all/       統合版（出土品と恐竜）
    dist/artifact/  出土品のみ（タイトルなどは app_config.csv）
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
