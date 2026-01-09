# ComfyUI Random Prompt Generator

ComfyUI用のランダムプロンプト生成カスタムノードです。プレースホルダー機能により、任意の位置にランダム選択されたワードを挿入できます。

## 機能

### Multi Text Prompt Generator
- **最大5つのワードリスト**からランダムにワードを選択
- `{mutable1}` ~ `{mutable5}` プレースホルダーで任意の位置に挿入
- カンマまたは改行でワードを区切り
- フォールバックモード（プレースホルダー未使用時の動作設定）
- テキストクリーンアップ（余分なカンマ・スペースの自動除去）

### Placeholder Template Generator
- よく使うテンプレートのプリセット提供
- カスタムテンプレートの作成サポート

## インストール

1. このリポジトリを `ComfyUI/custom_nodes/` にクローンまたはコピー
2. ComfyUIを再起動

```bash
cd ComfyUI/custom_nodes/
git clone https://github.com/your-username/ComfyUI-randamprompter.git
```

## 使用方法

### 基本的な使い方

1. ノード追加メニューから `prompt/generators` → `Multi Text Prompt Generator` を追加
2. 必要なワードリストに入力:
   - **ワードリスト1** (🔵 青): カンマまたは改行で区切ったワード
   - **ワードリスト2** (🔴 赤): カンマまたは改行で区切ったワード
   - **ワードリスト3** (🟠 オレンジ): カンマまたは改行で区切ったワード
   - **ワードリスト4** (🟣 紫): カンマまたは改行で区切ったワード
   - **ワードリスト5** (🔷 シアン): カンマまたは改行で区切ったワード
   - **ベーステンプレート** (🟢 緑): `{mutable1}` ~ `{mutable5}` を含むテンプレート

### 入力例

```
ワードリスト1: 猫, 犬, 鳥
ワードリスト2: 公園, 森, 海辺
ワードリスト3: 朝, 昼, 夕方
テンプレート: A cute {mutable1} playing in the {mutable2} during {mutable3}
```

### 出力例

```
A cute 犬 playing in the 森 during 夕方
```

## プレースホルダー

| プレースホルダー | 説明 |
|---|---|
| `{mutable1}` | ワードリスト1から選択されたワードを挿入 |
| `{mutable2}` | ワードリスト2から選択されたワードを挿入 |
| `{mutable3}` | ワードリスト3から選択されたワードを挿入 |
| `{mutable4}` | ワードリスト4から選択されたワードを挿入 |
| `{mutable5}` | ワードリスト5から選択されたワードを挿入 |

## フォールバックモード

| モード | 動作 |
|---|---|
| `append` | プレースホルダーが使われなかったワードを最後尾に追加 |
| `replace_placeholders` | プレースホルダーのみを置換（使われないワードは無視） |

## テンプレートプリセット

`Placeholder Template Generator` ノードで以下のプリセットが利用可能:

| プリセット | テンプレート |
|---|---|
| Portrait | `A {mutable1} portrait of a person with {mutable2} expression` |
| Landscape | `A {mutable1} landscape with {mutable2} in the foreground` |
| Object | `A detailed photo of {mutable1} with {mutable2} lighting` |
| Scene | `{mutable1} scene featuring {mutable2}` |
| Style | `{mutable1} style artwork with {mutable2} elements` |
| Character | `A {mutable1} character wearing {mutable2}` |
| Environment | `{mutable1} environment with {mutable2} atmosphere` |
| Simple Combine | `{mutable1}, {mutable2}` |
| Prefix Suffix | `{mutable1}, masterpiece, best quality, {mutable2}` |
| Triple Combine | `{mutable1}, {mutable2}, {mutable3}` |
| Full 5 Combine | `{mutable1}, {mutable2}, {mutable3}, {mutable4}, {mutable5}` |
| Detailed Scene | `A {mutable1} {mutable2} in a {mutable3} setting with {mutable4} lighting and {mutable5} atmosphere` |

## ファイル構造

```
ComfyUI-randamprompter/
├── __init__.py              # エントリーポイント
├── nodes.py                 # ノードクラス定義
├── README.md                # このファイル
└── js/
    └── tripleTextPrompt.js  # UI拡張JavaScript
```

## UI機能

- **色分けボーダー**: 各ワードリストを視覚的に区別
  - 🔵 ワードリスト1: 青
  - 🔴 ワードリスト2: 赤
  - 🟠 ワードリスト3: オレンジ
  - 🟣 ワードリスト4: 紫
  - 🔷 ワードリスト5: シアン
  - 🟢 ベーステンプレート: 緑
  - 🟡 カスタムテンプレート: 黄
- **使い方ガイドボタン**: ノード上でヘルプを表示
- **テキストエリア操作改善**: キャンバスドラッグとの干渉を防止

## ライセンス

MIT License
