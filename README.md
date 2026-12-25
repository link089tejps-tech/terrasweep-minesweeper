# TerraSweep — グラフィカル・マインスイーパー (Android / Expo)

立体3Dタイル・カスタムSVGアート・3種類のビジュアルテーマ・波紋アニメーション・ハプティクス振動を備えた、オフライン完結型のAndroid向けマインスイーパーアプリです。

## 主な特徴

- **3種類のビジュアルテーマ**
  - **エメラルド草原**: 立体芝生タイルとクリスタル旗の王道グラフィック
  - **サイバーネオン**: 漆黒のグリッドにシアン＆マゼンタが光るSFデザイン
  - **古代遺跡マグマ**: 玄武岩の石板と灼熱のオーブが彩るアドベンチャー調
- **スマホ操作に最適化したゲーム体験**
  - 初回タップは周囲3×3の安全地帯を必ず確保
  - 下部の親指操作バーで「掘る / 旗」モードをワンタップ切替
  - 長押しで素早く旗立て・数字タップで周囲一括開放（コード開放）
  - 行き詰まったときに安全な1マスを光らせるヒント機能
  - ズーム拡大縮小＋縦横スムーズスクロールで上級盤面も快適
- **オフライン完結・端末内データ保存**
  - 難易度別（初級 / 中級 / 上級 / カスタム）のベストタイム・勝率・連勝記録を `AsyncStorage` に保存
  - テーマ・操作設定・ズーム倍率も自動保存

## セットアップと起動方法

```bash
cd minesweeper-app
npm install
```

### 1. Expo Go / エミュレータで起動（開発確認）

```bash
npx expo start --android
```

### 2. ローカル環境で Android ネイティブビルド（APK生成）

Android SDK と JDK 17/21 が入っている環境では、以下で実機インストール可能な APK をビルドできます。

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# または開発ビルドを直接エミュレータ／実機へインストール:
npx expo run:android
```

### 3. EAS Build でクラウド APK ビルド

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

## テストと型チェック

```bash
# コアゲームエンジン＆統計ロジックのユニットテスト（Node 22標準テストランナー）
npm test

# TypeScript 型チェック（npm install 後に実行）
npm run typecheck
```
