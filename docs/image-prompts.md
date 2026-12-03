# 画像生成プロンプト集（GOLF STUDIO 24 デモ）

デモ内のロゴ・イラストを、AI画像生成で作った画像に差し替えるためのプロンプト集です。
参考サイト **hacomono.jp** の画像の作風（2026年12月3日時点のトップページを確認）に合わせています。

- プロンプトは英語です。どの生成ツールでも英語のほうが意図どおりに出やすいためです。
- 各プロンプトはそのまま貼り付けて使えるよう、作風の指定まで含めて1つにまとめてあります。
- 生成した画像は、表にあるファイル名で指定のフォルダに置いてください。置いていただければ、そのままシステムに組み込みます。

---

## 0. 組み込み状況（2026年12月3日）

生成いただいた13枚をWebPに変換し、組み込み済みです。画像を差し替えるときは、同じファイル名で上書きしてビルドし直してください。

| 生成画像 | 変換後のファイル | 使っている場所 |
| --- | --- | --- |
| ネイビーのゴルフ旗ホールアイコン | `assets/brand/logo-mark.webp`、`app/icon.png`、`app/apple-icon.png` | 全画面のロゴ、ブラウザのタブ、ホーム画面のアイコン |
| ネイビー・ゴルフボール時計アイコン | `assets/brand/logo-mark-clock.webp` | 予備のロゴ（`components/logo.tsx` の `LOGO_VARIANT` を `"clock"` にすると切り替わる） |
| モノクロミニマルアイコンシート | `assets/line/line-*.webp`（6個に分割・透過） | トップの数字紹介、予約なしの表示、カード再登録の手順 |
| 室内ゴルフシミュレーターでのスイング | `assets/photos/golf-swing.webp`（縦に切り抜き） | トップのコラージュ |
| モダンなゴルフシミュレーター室 | `assets/photos/booth-navy.webp`、`app/opengraph-image.jpg` | トップのコラージュ、URLプレビュー画像 |
| スマホで解錠する近未来の入口 | `assets/photos/entrance-lock.webp`（縦に切り抜き） | トップのコラージュ、入室キー画面の「入室のしかた」 |
| ゴルフスタジオの入室認証 | `assets/photos/member-entry.webp` | ポイント① |
| 夜のモダンゴルフシミュレーター施設 | `assets/photos/studio-night.webp` | ポイント②、ログイン画面、お知らせ（24時間営業） |
| スマホを手にする笑顔のゴルフ練習風景 | `assets/photos/member-phone.webp` | ポイント③ |
| ゴルフシミュレーターで働く男性 | `assets/photos/owner-laptop.webp` | ポイント④ |
| 明るくモダンな室内ゴルフシミュレーター | `assets/photos/booth-bright.webp` | 会員ホームの「店舗情報」 |
| 室内テック機器メンテナンス作業 | `assets/photos/maintenance.webp` | お知らせ（定期点検） |
| 笑顔のゴルフシミュレーター体験 | `assets/photos/friends-highfive.webp` | お知らせ（紹介キャンペーン）、入会完了画面 |

- URLプレビュー画像（`app/opengraph-image.jpg`）とタブ用アイコン（`app/icon.png`、`app/apple-icon.png`）だけは、Next.js と各SNSがWebPに対応していないため、JPG／PNGにしています。
- スマホ本体（B-1d）は画像ではなく、コードで実機に近い外観を作りました（`components/device/phone.tsx`）。トップのスマホの画面は、実際のデモ画面のキャプチャ（`assets/ui/member-home.webp`）です。
- コーチの顔写真（B-4）は未生成のため、今まで通りアイコン表示です。生成いただければ追加します。

---

## 1. 参考サイトの画像の特徴と、このデモでの方針

| 要素 | hacomono.jp の実際 | このデモでの方針 |
| --- | --- | --- |
| 画像の主役 | 実写写真（日本人モデル、ジム・スクール・スポーツの現場） | 実写写真に統一。イラスト調は使わない |
| 光と色 | 明るいハイキー。白〜クールグレー基調で彩度は低め | 同じ。差し色だけデモの紺（#012677） |
| ヒーロー | 薄いグレー（#EFF1F4）のパネル上に、数度傾けた写真を重ね、端末の3D画像を配置 | 写真3枚＋スマホで同じ構成。スマホ画面には実際のデモ画面をはめ込む |
| 機能紹介 | 写真を左に縦長で置き、細い枠線で囲んだカード | 「4つのポイント」のカードに写真を追加 |
| アイコン | 細い黒の線画（人物・ドア・時計・紙幣など） | 数字の紹介欄と「予約なし」などの空欄に同じ線画を使う |
| 装飾 | グレーの粒子で描いた同心円 | コードで再現するため、生成は不要 |
| ロゴ | 小文字のシンプルな文字ロゴ（単色） | シンボルだけを生成し、店名はコードで表示（店名が決まっても差し替え不要） |

> hacomono の写真やロゴそのものは使わず、なぞりもしません。参考にするのは光・色・構図の傾向だけです。

---

## 2. 生成する画像の一覧

優先度：◎ 必須 ／ ○ 推奨 ／ △ 余裕があれば

| ID | ファイル名（保存先） | 使う場所 | 比率 | 最低解像度 | 形式 | 優先度 |
| --- | --- | --- | --- | --- | --- | --- |
| A-1 | `public/brand/logo-mark.svg`（SVG化が難しければ `.png`） | 全画面のロゴ（会員アプリ・管理画面・ログイン・決済画面）＋ブラウザのタブのアイコン | 1:1 | 1024px | SVG／透過PNG | ◎ |
| A-2 | `public/images/og-bg.jpg` | URLをメッセージに貼ったときのプレビュー画像（文字はコードで重ねる） | 16:9（3:2でも可） | 1536px | JPG | ○ |
| B-1a | `public/images/hero-swing.jpg` | トップのヒーロー（写真コラージュ） | 2:3 | 1024×1536 | JPG | ◎ |
| B-1b | `public/images/hero-booths.jpg` | トップのヒーロー＋会員ホームの「店舗情報」 | 3:2 | 1536×1024 | JPG | ◎ |
| B-1c | `public/images/hero-entry.jpg` | トップのヒーロー | 2:3 | 1024×1536 | JPG | ◎ |
| B-1d | `public/images/hero-phone.png` | トップのヒーロー（画面に実際のデモ画面をはめ込む） | 1:2 | 1024×1536 | 透過PNG | ○ |
| B-2a | `public/images/scene-key.jpg` | ポイント① 予約→入室キー | 3:2 | 1536×1024 | JPG | ◎ |
| B-2b | `public/images/scene-plan.jpg` | ポイント② プラン別の予約制限 | 3:2 | 1536×1024 | JPG | ◎ |
| B-2c | `public/images/scene-payment.jpg` | ポイント③ 決済エラー→カード再登録 | 3:2 | 1536×1024 | JPG | ◎ |
| B-2d | `public/images/scene-admin.jpg` | ポイント④ 店舗管理画面 | 3:2 | 1536×1024 | JPG | ◎ |
| B-3 | `public/images/login-hero.jpg` | 会員ログイン画面の上部（今のゴルファーのイラストを置き換え） | 1:1 | 1200px | JPG | ◎ |
| B-4a | `public/images/coach-tanaka.jpg` | レッスン枠の担当コーチ写真（田中コーチ） | 1:1 | 512px | JPG | ○ |
| B-4b | `public/images/coach-kobayashi.jpg` | レッスン枠の担当コーチ写真（小林コーチ） | 1:1 | 512px | JPG | ○ |
| B-5a | `public/images/notice-maintenance.jpg` | お知らせのサムネイル（定期点検） | 3:2 | 800px | JPG | △ |
| B-5b | `public/images/notice-24h.jpg` | お知らせのサムネイル（年末年始も24時間営業） | 3:2 | 800px | JPG | △ |
| B-5c | `public/images/notice-campaign.jpg` | お知らせのサムネイル（お友だち紹介） | 3:2 | 800px | JPG | △ |
| C | `public/images/line/line-01.svg` 〜 `line-06.svg` | トップの数字紹介、予約なしなどの空欄、カード再登録画面 | 3:2（6個を1枚で生成） | 1536×1024 | SVG／透過PNG | ○ |

作らなくてよいもの：

- **ボタンやメニューの小さなアイコン（16〜24px）**：AIで作ると線の太さが揃わず、小さいと潰れます。今の線アイコンは参考サイトと同じ細線タイプなので、そのまま使います。
- **ブラウザのタブ用アイコンとホーム画面用アイコン**：A-1 のロゴから私が作ります（現在はNext.jsの初期アイコンのままです）。
- **背景の粒子の同心円**：コードで再現します。

---

## 3. 推奨ツールと使い方

| 用途 | おすすめ | 理由 |
| --- | --- | --- |
| 写真（A-2, B） | Midjourney ／ ChatGPT の画像生成 ／ Adobe Firefly | 実写の質感が高い／日本語で修正を頼みやすい／商用利用の安全性を重視する場合 |
| ロゴ・線画（A-1, C） | Recraft ／ ChatGPT | Recraft はSVG（ベクター）で書き出せるため、そのまま組み込める |
| 透過PNG（B-1d） | ChatGPT（「背景を透過にして」と指定） | 他のツールで作った場合は、背景除去ツール（remove.bg、Canva など）で透過にする |

**ChatGPT で使う場合**：先頭に次の1行を付けて、プロンプトを貼り付けてください。

```
次の英文の内容で写真を1枚生成してください。サイズは【縦長 1024×1536／横長 1536×1024／正方形 1024×1024】です。
```

**Midjourney で使う場合**：プロンプトの後ろに、各項目にある `--ar`（比率）と共通の除外指定を付けてください。

```
--style raw --no text, letters, numbers, logo, brand name, watermark, signage, extra fingers, deformed hands, bent golf club, two golf balls, distorted face, cartoon, illustration, oversaturated, HDR, neon, lens flare, clutter
```

**全体のトーンを揃えるコツ**

1. 最初に **B-1a** を何度か生成し、気に入った1枚を決めます。
2. 残りの写真は、その1枚を「スタイル参照」にして生成します。
   - Midjourney：`--sref <B-1aの画像URL>` を付ける
   - ChatGPT：B-1a を添付し「この写真と同じ色調・光の雰囲気で」と添える
3. 1つのプロンプトにつき4枚以上生成し、「6. 採用前のチェック」に通ったものを選びます。

ChatGPT で使う場合の除外指定：各プロンプトの最後に次の1行を足してください（Midjourney では上の `--no` が同じ役割をします）。

```
Avoid: text, letters, numbers, logos, brand names, watermarks, signage, on-screen UI, extra or fused fingers, deformed hands, bent golf club, more than one golf ball, distorted faces, cartoon or CGI look, oversaturated or HDR colors, neon, lens flare, clutter.
```

---

## 4. プロンプト

### A-1 ロゴシンボル（方向性を3案用意）

意図：参考サイトのロゴのように、単純な形で、16pxのタブアイコンでも読めるシンボル。色はデモの紺と黄。
3案を生成して1つ選び、「7. 仕上げと書き出し」の手順でSVGにします。

**案1：ボール×時計（24時間営業）**

```
Minimal flat vector logo symbol for an indoor golf studio that is open 24 hours. A solid deep navy blue (#012677) rounded square, like an app icon. Inside it, a white golf ball drawn as a simple circle, with a single short warm-yellow (#FDD247) clock hand cut into the ball pointing straight up to 12, suggesting "open around the clock". Only three or four tiny dimple dots. Bold, geometric, perfectly centered, generous padding, clearly readable at 16 pixels. Flat solid colors only: no gradient, no shadow, no 3D, no texture, no glow. Isolated on a plain white background, not a mockup. No text, no letters, no numbers.
```

**案2：扉×フラッグ（無人運営・入室キー）**

```
Minimal flat vector logo symbol for an unmanned indoor golf studio. A solid deep navy blue (#012677) rounded square, like an app icon. In the center, a tall white arched doorway shape; inside the doorway stands a slim golf flag on a pin, the small flag in warm yellow (#FDD247). The idea: "your own key to the golf booth, any time". Bold geometric shapes, strong silhouette, perfectly centered, generous padding, clearly readable at 16 pixels. Flat solid colors only: no gradient, no shadow, no 3D, no texture. Isolated on a plain white background, not a mockup. No text, no letters, no numbers.
```

**案3：4打席×弾道**

```
Minimal flat vector logo symbol for a four-booth indoor golf studio. A solid deep navy blue (#012677) rounded square, like an app icon. Inside, four short white vertical bars of equal width standing side by side near the bottom, like four hitting booths, and one smooth warm-yellow (#FDD247) arc rising from the leftmost bar and landing over the rightmost bar like a ball flight, ending in a small white dot (the ball). Bold, geometric, balanced, generous padding, clearly readable at 16 pixels. Flat solid colors only: no gradient, no shadow, no 3D, no texture. Isolated on a plain white background, not a mockup. No text, no letters, no numbers.
```

**選んだ案をさらに整える（追加の指示）**

```
Keep exactly the same symbol, but simplify it further: at most three shapes, thicker shapes, perfectly even spacing, crisp vector edges. Also show a one-color version: the symbol in white on the navy square only, without yellow.
```

Midjourney：`--ar 1:1` ／ ChatGPT：正方形

---

### A-2 URLプレビュー画像の背景

意図：メッセージでデモURLを送ったときに表示されるプレビュー画像。左側の余白に、コードで「GOLF STUDIO 24 予約・会員管理システム デモ」の文字を重ねます。

```
Wide photorealistic interior photo of a modern, bright indoor golf studio. On the right third of the frame, a single golf simulator booth with a large white impact screen showing a soft-focus green fairway, and a green hitting mat with one white ball on a tee. The left 55% of the frame is a clean, empty, softly lit light-gray wall (#EFF1F4) with nothing on it, reserved for a headline. Eye-level, straight-on, calm and minimal. Bright high-key soft LED lighting, cool neutral white and light-gray palette with one deep navy (#012677) accent panel at the edge of the booth, low saturation, crisp and clean, shallow depth of field. No people. No text, no logos, no watermarks.
```

Midjourney：`--ar 16:9` ／ ChatGPT：横長（1200×630に切り抜くため、上下は少し切れます）

---

### B-1 トップのヒーロー（写真コラージュ）

意図：参考サイトのヒーローと同じく、薄いグレーのパネルの上に写真3枚を少し傾けて重ね、手前にスマホを置きます。今のHTMLの画面イメージは、この構成に置き換えます。

**B-1a `hero-swing.jpg`：打席でスイングする会員**

```
Photorealistic photo of a Japanese man in his 30s at the top of his backswing inside a modern indoor golf simulator booth, viewed from behind at a three-quarter angle so his face is mostly turned away. He faces a large impact screen showing a soft-focus green fairway and blue sky with no on-screen text or graphics. He wears a plain deep navy (#012677) polo shirt with no logo, light gray trousers and white shoes; he holds one golf club with a straight shaft. Green artificial-turf hitting mat, white walls, a thin partition on one side. Bright, airy, high-key soft LED lighting, cool white and light-gray palette, low saturation, natural skin tone, shallow depth of field, 35mm lens, crisp focus on the golfer. Authentic editorial sports photography, not a staged stock photo. No text, no logos, no watermarks.
```

Midjourney：`--ar 2:3` ／ ChatGPT：縦長

**B-1b `hero-booths.jpg`：4打席が並ぶ店内（会員ホームの「店舗情報」でも使用）**

```
Wide photorealistic interior photo of a small, modern, unmanned indoor golf studio in Japan with exactly four golf simulator booths side by side, separated by slim white partitions. Each booth has a large white impact screen showing a soft green fairway, a green hitting mat, and a ceiling-mounted projector. Light oak wood floor, white walls with one deep navy (#012677) accent wall, recessed soft LED downlights, a small security camera in a ceiling corner. Nobody present, tidy and organized, one-point perspective from the entrance, symmetrical composition. Bright, airy, high-key lighting, cool white and light-gray palette, low saturation, crisp details. Architectural interior photography. No text, no logos, no signage, no watermarks.
```

Midjourney：`--ar 3:2` ／ ChatGPT：横長

**B-1c `hero-entry.jpg`：スマートロックの入口（24時間・無人運営）**

```
Photorealistic photo of the glass entrance door of a modern indoor golf studio at dusk, seen from outside. Beside the door, a sleek minimal white smart lock panel is mounted on the wall with a small glowing green status light. Through the glass, the bright interior with golf simulator screens is softly blurred. A hand holding a smartphone reaches toward the lock from the right edge of the frame; the phone screen faces away from the camera. Clean concrete and light-gray facade, calm blue-hour sky reflected in the glass, warm interior glow contrasting with the cool exterior, low saturation, shallow depth of field, crisp focus on the smart lock. No text, no logos, no signage, no brand marks, no watermarks.
```

Midjourney：`--ar 2:3` ／ ChatGPT：縦長

**B-1d `hero-phone.png`：スマホ（画面は白のまま。実際のデモ画面をはめ込みます）**

```
Clean studio product render of a modern generic smartphone with thin, even black bezels and rounded corners, shown perfectly front-facing in a straight-on orthographic view, standing upright. The screen is a flat, uniform, solid pure white rectangle with no content, no reflection and no notch details. A subtle aluminum side edge is visible, with a very soft contact shadow underneath. No brand, no logo. Isolated on a fully transparent background (PNG).
```

ChatGPT：縦長＋「背景を透過にして」 ／ Midjourney：`--ar 1:2`（白背景で生成し、背景を除去）

---

### B-2 「4つのポイント」のカード写真

意図：参考サイトの機能紹介カードのように、写真を左に置き、右に説明文を置きます。人物の手元や表情で「何ができるか」が伝わる写真にします。

**B-2a `scene-key.jpg`：① 予約すると入室キーが自動で発行される**

```
Photorealistic photo at the entrance inside a bright, modern indoor golf studio: a Japanese woman in her 20s in light sportswear holds her smartphone up to a sleek minimal white smart lock panel next to a door; the lock shows a small green light as the door unlocks. The phone screen faces away from the camera. A navy golf bag hangs on her shoulder. Medium close-up with focus on the hand, phone and lock; her face is partly out of frame. Bright, airy, high-key daylight, white and light-gray palette with deep navy (#012677) accents, low saturation, natural skin, shallow depth of field, 50mm lens. Candid editorial look. No text, no logos, no watermarks.
```

**B-2b `scene-plan.jpg`：② プランごとに予約できる範囲を自動制御**

```
Photorealistic photo of a Japanese woman in her 30s in casual sportswear sitting on a low bench inside a bright indoor golf booth during the daytime, checking her schedule on a smartphone (screen facing away from the camera) with a calm smile. A golf bag stands beside her, and the simulator screen behind her is softly blurred. Soft window daylight, airy and clean, white and light-gray palette with small deep navy (#012677) accents, low saturation, natural skin, shallow depth of field, 50mm lens. Candid, authentic lifestyle photography. No text, no logos, no watermarks.
```

**B-2c `scene-payment.jpg`：③ 決済エラー→予約ロック→カード再登録→再決済**

```
Photorealistic close-up photo of two hands at a light oak table: the left hand holds a plain matte navy (#012677) credit card with no logo, no numbers and no text; the right hand holds a smartphone at an angle so the screen is not visible. A coffee cup and a folded golf glove are softly blurred in the background. 45-degree top-down angle, bright soft daylight, white and light-gray palette, low saturation, natural skin, shallow depth of field, crisp focus on the card. Clean editorial lifestyle photography. No text, no logos, no numbers, no watermarks.
```

**B-2d `scene-admin.jpg`：④ 店舗運営は管理画面ひとつで完結**

```
Photorealistic photo of a Japanese studio owner in his 40s wearing a plain navy knit polo, working on a laptop at a small white reception counter of a modern indoor golf studio. The laptop screen shows only blurred, out-of-focus abstract bar charts in navy and yellow, with nothing legible. Behind him, golf simulator booths are softly blurred. Side angle, natural focused expression, relaxed posture. Bright, airy, high-key lighting, white and light-gray palette with deep navy (#012677) accents, low saturation, shallow depth of field, 35mm lens. Authentic workplace photography, not staged. No text, no logos, no watermarks.
```

4枚とも Midjourney：`--ar 3:2` ／ ChatGPT：横長

---

### B-3 `login-hero.jpg`：会員ログイン画面の上部

意図：今のゴルファーのイラストの代わりに使います。ロゴと店名を写真の上に白文字で重ねるため、上部40%は暗く何もない状態にします。ここだけは夜の写真で、紺の背景になじませます。

```
Photorealistic photo of a golfer in the follow-through finish pose, seen from behind, inside a dark indoor golf booth at night, facing a large glowing simulator screen that shows a calm sunset fairway with no on-screen text. The screen is the main light source and creates a soft rim light around the golfer's silhouette. Deep navy blue (#012677) tones in the shadows, a touch of warm golden light from the screen, minimal and premium. The golfer and the screen fill the lower 60% of the frame; the top 40% is a dark, empty ceiling reserved for an overlaid logo. Clean, calm, cinematic but realistic, low noise. No text, no logos, no watermarks.
```

Midjourney：`--ar 1:1` ／ ChatGPT：正方形

---

### B-4 レッスンの担当コーチ写真

意図：予約画面のレッスン枠と確認画面で、小さな丸いアイコン（40〜48px）として表示します。顔を中央に置き、頭の周りに余白を取ります。人物は架空で、実在の人物に似せません。

**B-4a `coach-tanaka.jpg`：田中コーチ（平日夜のワンポイントレッスン）**

```
Photorealistic head-and-shoulders portrait of a friendly Japanese male golf coach in his 40s with short black hair and a warm, natural smile, wearing a plain deep navy (#012677) polo shirt with no logo. He stands in a bright indoor golf studio; the booths and white walls behind him are softly blurred. Eye-level, face centered with space around the head (it will be cropped into a small circular avatar), soft window light, natural skin texture, low saturation, 85mm portrait lens, shallow depth of field. No text, no logos, no watermarks.
```

**B-4b `coach-kobayashi.jpg`：小林コーチ（土日のスイング診断レッスン）**

```
Photorealistic head-and-shoulders portrait of a cheerful Japanese female golf coach in her 30s with dark hair tied in a ponytail and a confident, friendly smile, wearing a plain white polo shirt with a navy collar and no logo. She stands in a bright indoor golf studio; the booths and white walls behind her are softly blurred. Eye-level, face centered with space around the head (it will be cropped into a small circular avatar), soft window light, natural skin texture, low saturation, 85mm portrait lens, shallow depth of field. No text, no logos, no watermarks.
```

2枚とも Midjourney：`--ar 1:1` ／ ChatGPT：正方形

---

### B-5 お知らせのサムネイル（余裕があれば）

**B-5a `notice-maintenance.jpg`：ブース2 シミュレーター定期点検**

```
Photorealistic photo of a technician in a plain gray work uniform, seen from behind while kneeling, calibrating a compact launch-monitor sensor on the floor of an indoor golf booth, with a small open toolbox beside him; the large white impact screen above is switched off. Bright, clean, high-key lighting, white and light-gray palette, low saturation, shallow depth of field. No text, no logos, no brand marks, no watermarks.
```

**B-5b `notice-24h.jpg`：年末年始も24時間営業**

```
Photorealistic photo of a calm, empty, modern indoor golf studio late at night: one booth is lit, its simulator screen glowing with a soft green fairway, while the other booths are dim; a large window shows faint city lights. Quiet, safe atmosphere, deep navy (#012677) shadows with warm, soft interior light, clean and minimal, low noise. No people. No text, no logos, no clocks with numbers, no watermarks.
```

**B-5c `notice-campaign.jpg`：お友だち紹介キャンペーン**

```
Photorealistic photo of two Japanese friends in their late 20s, a man and a woman in casual sportswear, laughing and giving each other a high five inside a bright indoor golf booth; one of them holds a golf club, and the simulator screen is softly blurred behind them. A candid, joyful moment. Bright high-key lighting, white and light-gray palette with deep navy accents, low saturation, natural skin, shallow depth of field, 35mm lens. No text, no logos, no watermarks.
```

3枚とも Midjourney：`--ar 3:2` ／ ChatGPT：横長

---

### C 線画イラスト（6個を1枚で生成）

意図：参考サイトの数字紹介欄にある、細い黒線のイラストと同じ作風です。6個を1枚で生成すると線の太さとタッチが揃います。生成後に1個ずつ切り抜いてSVGにします。

```
A set of six minimal line-art spot illustrations arranged in a neat 3 x 2 grid on a pure white background. Each icon is centered in its own equal cell, with generous whitespace and the same visual size. Style: thin monoline black (#1A1A1A) line drawing, uniform 2.5 px stroke, rounded line caps and joins, no fills except one small solid black accent per icon, simple and friendly pictograms with a slightly organic hand-drawn feel, flat, no shading, no color, no text, no numbers.
Icons, left to right, top to bottom:
1. a golfer mid-swing standing on a mat in front of a large screen (indoor golf booth)
2. a round clock combined with a small crescent moon (open 24 hours)
3. a short stack of coins next to a folded banknote (monthly cost)
4. an empty monthly calendar page with a small check mark (no bookings yet)
5. a smartphone with a key symbol on its screen (digital entry key)
6. a credit card with two circular refresh arrows (card re-registration)
```

Midjourney：`--ar 3:2` ／ ChatGPT：横長 ／ Recraft：スタイルを「Line art」にするとSVGで書き出せます

| 番号 | ファイル名 | 使う場所 |
| --- | --- | --- |
| 1 | `line-01.svg` | トップの数字紹介「4 打席を個別に管理」 |
| 2 | `line-02.svg` | トップの数字紹介「24h 無人運営に対応」 |
| 3 | `line-03.svg` | トップの数字紹介「1〜2万円 月額維持費の目安」 |
| 4 | `line-04.svg` | 予約一覧などの空欄（「予約はまだありません」） |
| 5 | `line-05.svg` | 入室キー画面 |
| 6 | `line-06.svg` | カード再登録画面 |

---

## 5. 画像が届いたら変わるところ

| 画像 | 変わる画面 |
| --- | --- |
| A-1 ロゴ | 会員アプリのヘッダー、管理画面のサイドバー、ログイン画面、決済画面、トップのヘッダー。ブラウザのタブとホーム画面のアイコンもこのロゴから作成 |
| A-2 | デモURLをメッセージに貼ったときのプレビュー画像 |
| B-1a〜d | トップのヒーロー。今のHTMLの画面イメージを、写真コラージュと実際のデモ画面入りスマホに置き換え |
| B-2a〜d | トップ「4つのポイント」の各カードに写真を追加 |
| B-3 | 会員ログイン画面の上部（今のイラストを置き換え） |
| B-1b | 会員ホームの「店舗情報」に店内写真を追加 |
| B-4a・b | 予約画面のレッスン枠と確認画面に、コーチの顔写真を表示 |
| B-5a〜c | 会員ホームのお知らせにサムネイルを表示 |
| C | トップの数字紹介、空欄の表示、入室キー画面、カード再登録画面 |

---

## 6. 採用前のチェック

AI画像でよく起きる不自然さです。1つでも当てはまれば、作り直すか部分修正（ChatGPT の範囲選択修正、Midjourney の Vary Region など）をしてください。

- [ ] 指が5本で、手がクラブ・スマホ・カードに自然に触れている
- [ ] クラブは1本で、シャフトがまっすぐ。ボールは1個（B-1a, B-3, B-5c）
- [ ] 画面・看板・服・カードに文字、数字、ロゴがない（意味不明な文字も不可）
- [ ] 打席がちょうど4つある（B-1b）
- [ ] 実在メーカーの機器（シミュレーター、スマートロック、スマホ）に見えない
- [ ] 顔が自然で、実在の人物に似すぎていない
- [ ] 全体が明るくクールな色調（B-1c, B-3, B-5b は夜・夕方でよい）
- [ ] 文字を重ねる余白が空いている（A-2 の左側、B-3 の上部）
- [ ] 商用利用できるプランで生成した（各ツールの利用規約を確認）

---

## 7. 仕上げと書き出し

1. **ファイル名**：一覧表のとおり、半角小文字で付けてください。候補が複数ある場合は `hero-swing_v2.jpg` のように後ろに番号を付けて置いていただければ、私が選んで組み込むこともできます。
2. **保存先**：写真は `public/images/`、ロゴは `public/brand/`、線画は `public/images/line/` です。フォルダがなければ作ってください。
3. **形式と容量**：
   - 写真：JPG（品質80程度）で、1枚あたり500KB以下が目安です。表示時にさらに軽量化されるので、大きめでも問題ありません。
   - B-1d：透過PNGにしてください。
4. **ロゴと線画のSVG化**：Recraft で作った場合は、SVGでそのまま書き出せます。それ以外のツールで作ったPNGは、vectorizer.ai や Illustrator の画像トレースでSVGにしてください。難しければPNGのままで構いません。私がSVGに変換します。
