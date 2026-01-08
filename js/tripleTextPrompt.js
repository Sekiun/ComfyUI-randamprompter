// ComfyUI-randamprompter/js/tripleTextPrompt.js
// テキストエリアの拡張とUI強化

import { app } from "../../scripts/app.js";
import { ComfyWidgets } from "../../scripts/widgets.js";

// テキストエリアのサイズを適切に設定し、ドラッグイベントを処理するための拡張
app.registerExtension({
    name: "TripleTextPrompt.TextAreaFix",

    init() {
        // マウスイベントの伝播を制御するヘルパー関数
        function preventPropagation(element) {
            element.addEventListener("mousedown", (e) => {
                e.stopPropagation();
            });

            // ドラッグ操作でキャンバスの移動が始まらないようにする
            element.addEventListener("pointerdown", (e) => {
                e.stopPropagation();
            });

            // モバイルタッチ対応
            element.addEventListener("touchstart", (e) => {
                e.stopPropagation();
            }, { passive: false });
        }

        // テキストエリアを強化するヘルパー関数
        function enhanceTextArea(textArea, node, inputName) {
            // テキストエリアの適切なサイズを設定
            textArea.style.width = "100%";
            textArea.style.minHeight = "80px";
            textArea.style.resize = "vertical";

            // イベント伝播の制御
            preventPropagation(textArea);

            // フォーカスが外れたときの処理（バグ防止）
            textArea.addEventListener("blur", () => {
                // キャンバスのドラッグ操作を再度有効にする
                app.canvas.allow_dragcanvas = true;
            });

            // フォーカスされたときの処理
            textArea.addEventListener("focus", () => {
                // 編集中はキャンバスのドラッグ操作を一時的に無効にする
                app.canvas.allow_dragcanvas = false;
            });
        }

        // TripleTextPromptGeneratorノードのwidgetが作成されたときのフック
        const origCreateWidget = ComfyWidgets.STRING;
        ComfyWidgets.STRING = function (node, inputName, inputData) {
            const widget = origCreateWidget.apply(this, arguments);

            // このノードのテキストエリアを強化
            if ((node.comfyClass === "TripleTextPromptGenerator" &&
                (inputName === "mutable_text_1" ||
                    inputName === "mutable_text_2" ||
                    inputName === "immutable_text")) ||
                (node.comfyClass === "PlaceholderTemplateGenerator" &&
                    inputName === "custom_template")) {
                // テキストエリアの取得と強化
                const textArea = widget.inputEl;
                if (textArea) {
                    enhanceTextArea(textArea, node, inputName);

                    // テキストエリアの外観を微調整（入力タイプによって異なるスタイル）
                    if (inputName === "mutable_text_1") {
                        textArea.style.borderLeft = "3px solid #4a90d9";
                        textArea.style.borderBottom = "2px dashed #4a90d9";
                        textArea.placeholder = "🔵 ワードリスト1 (カンマまたは改行区切り)\n例: 猫, 犬, 鳥";
                    } else if (inputName === "mutable_text_2") {
                        textArea.style.borderLeft = "3px solid #d94a4a";
                        textArea.style.borderBottom = "2px dashed #d94a4a";
                        textArea.placeholder = "🔴 ワードリスト2 (カンマまたは改行区切り)\n例: 青い背景, 夕焼け, 森";
                    } else if (inputName === "immutable_text") {
                        textArea.style.borderLeft = "3px solid #4ad94a";
                        textArea.style.borderBottom = "2px solid #4ad94a";
                        textArea.placeholder = "🟢 ベーステンプレート\n{mutable1}と{mutable2}で挿入位置を指定\n例: A photo of {mutable1} in {mutable2}";
                    } else if (inputName === "custom_template") {
                        textArea.style.borderLeft = "3px solid #d9d94a";
                        textArea.style.borderBottom = "2px dotted #d9d94a";
                        textArea.placeholder = "🟡 カスタムテンプレート\n{mutable1}と{mutable2}を使用可能";
                    }

                    // 共通スタイル
                    textArea.style.borderRadius = "4px";
                    textArea.style.padding = "8px";
                    textArea.style.fontFamily = "monospace";
                    textArea.style.fontSize = "12px";
                }
            }

            return widget;
        };
    },

    // ノードのプロパティを定義
    nodeCreated(node) {
        if (node.comfyClass === "TripleTextPromptGenerator") {
            // ノードがキャンバスに追加されたときのカスタム処理
            node.addWidget("button", "ℹ️ 使い方ガイド", null, () => {
                // 情報メッセージを表示
                alert(`【Triple Text Prompt Generator 使い方】

📝 基本操作:
• 上2つのテキストエリアにワードリストを入力
• カンマまたは改行で区切って複数ワードを指定
• 下のテキストエリアにベーステンプレートを入力

🔧 プレースホルダー:
• {mutable1} → ワードリスト1から選択されたワード
• {mutable2} → ワードリスト2から選択されたワード

📌 例:
ワードリスト1: 猫, 犬, 鳥
ワードリスト2: 公園, 森, 海辺
テンプレート: A cute {mutable1} playing in the {mutable2}
出力例: A cute 犬 playing in the 森

⚙️ フォールバックモード:
• append: プレースホルダー未使用時は最後尾に追加
• replace_placeholders: プレースホルダーのみ置換`);
            });

            // ノードの色を設定
            node.color = "#1a1a2e";
            node.bgcolor = "#16213e";
        }

        if (node.comfyClass === "PlaceholderTemplateGenerator") {
            // PlaceholderTemplateGeneratorノード用のヘルプ
            node.addWidget("button", "📝 テンプレートヘルプ", null, () => {
                alert(`【Placeholder Template Generator 使い方】

📋 プリセット:
• Portrait: ポートレート用テンプレート
• Landscape: 風景用テンプレート
• Object: オブジェクト用テンプレート
• Scene: シーン用テンプレート
• Style: スタイル用テンプレート
• Character: キャラクター用テンプレート
• Environment: 環境用テンプレート
• Simple Combine: シンプルな結合
• Prefix Suffix: プレフィックス・サフィックス付き

🔧 カスタム:
• プリセットを "Custom" に設定
• 下のテキストエリアにオリジナルテンプレートを入力
• {mutable1}と{mutable2}を使用可能

💡 TripleTextPromptGeneratorの
   immutable_textに接続して使用`);
            });

            // ノードの色を設定
            node.color = "#2e1a1a";
            node.bgcolor = "#3e2116";
        }
    },

    // キャンバスの動作を調整
    afterCanvasRender(ctx) {
        // テキストエリアがフォーカスされているときはキャンバスの移動を制限
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === "TEXTAREA") {
            // テキストエリア編集中はキャンバスのドラッグを無効化
            app.canvas.allow_dragcanvas = false;
        }
    }
});
