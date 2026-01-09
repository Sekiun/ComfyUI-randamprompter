// ComfyUI-randamprompter/js/tripleTextPrompt.js
// テキストエリアの拡張とUI強化

import { app } from "../../scripts/app.js";
import { ComfyWidgets } from "../../scripts/widgets.js";

// ワードリストの色設定
const WORD_LIST_COLORS = {
    1: "#4a90d9", // 青
    2: "#d94a4a", // 赤
    3: "#d9a04a", // オレンジ
    4: "#9a4ad9", // 紫
    5: "#4ad9d9", // シアン
};

// テキストエリアのサイズを適切に設定し、ドラッグイベントを処理するための拡張
app.registerExtension({
    name: "MultiTextPrompt.TextAreaFix",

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
            textArea.style.minHeight = "60px";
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

        // ノードのwidgetが作成されたときのフック
        const origCreateWidget = ComfyWidgets.STRING;
        ComfyWidgets.STRING = function (node, inputName, inputData) {
            const widget = origCreateWidget.apply(this, arguments);

            // MultiTextPromptGenerator または TripleTextPromptGenerator のテキストエリアを強化
            const isMultiNode = node.comfyClass === "MultiTextPromptGenerator" ||
                node.comfyClass === "TripleTextPromptGenerator";
            const isTemplateNode = node.comfyClass === "PlaceholderTemplateGenerator";

            if (isMultiNode || isTemplateNode) {
                const textArea = widget.inputEl;
                if (textArea) {
                    // mutable_text_N のパターンをチェック
                    const mutableMatch = inputName.match(/^mutable_text_(\d+)$/);

                    if (mutableMatch) {
                        const num = parseInt(mutableMatch[1]);
                        const color = WORD_LIST_COLORS[num] || "#888";

                        enhanceTextArea(textArea, node, inputName);
                        textArea.style.borderLeft = `3px solid ${color}`;
                        textArea.style.borderBottom = `2px dashed ${color}`;
                        textArea.placeholder = `🔶 ワードリスト${num} (カンマまたは改行区切り)`;

                    } else if (inputName === "immutable_text") {
                        enhanceTextArea(textArea, node, inputName);
                        textArea.style.borderLeft = "3px solid #4ad94a";
                        textArea.style.borderBottom = "2px solid #4ad94a";
                        textArea.placeholder = "🟢 ベーステンプレート\n{mutable1}~{mutable5}で挿入位置を指定\n例: A photo of {mutable1} in {mutable2}";

                    } else if (inputName === "custom_template") {
                        enhanceTextArea(textArea, node, inputName);
                        textArea.style.borderLeft = "3px solid #d9d94a";
                        textArea.style.borderBottom = "2px dotted #d9d94a";
                        textArea.placeholder = "🟡 カスタムテンプレート\n{mutable1}~{mutable5}を使用可能";
                    }

                    // 共通スタイル
                    if (mutableMatch || inputName === "immutable_text" || inputName === "custom_template") {
                        textArea.style.borderRadius = "4px";
                        textArea.style.padding = "8px";
                        textArea.style.fontFamily = "monospace";
                        textArea.style.fontSize = "12px";
                    }
                }
            }

            return widget;
        };
    },

    // ノードのプロパティを定義
    nodeCreated(node) {
        if (node.comfyClass === "MultiTextPromptGenerator" ||
            node.comfyClass === "TripleTextPromptGenerator") {
            // ノードがキャンバスに追加されたときのカスタム処理
            node.addWidget("button", "ℹ️ 使い方ガイド", null, () => {
                // 情報メッセージを表示
                alert(`【Multi Text Prompt Generator 使い方】

📝 基本操作:
• 最大5つのワードリストにワードを入力可能
• カンマまたは改行で区切って複数ワードを指定
• ベーステンプレートに{mutable1}~{mutable5}を使用

🔧 プレースホルダー:
• {mutable1} → ワードリスト1から選択されたワード
• {mutable2} → ワードリスト2から選択されたワード
• {mutable3} → ワードリスト3から選択されたワード
• {mutable4} → ワードリスト4から選択されたワード
• {mutable5} → ワードリスト5から選択されたワード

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
• Triple Combine: 3つの結合
• Full 5 Combine: 5つすべてを結合
• Detailed Scene: 詳細なシーン

🔧 カスタム:
• プリセットを "Custom" に設定
• 下のテキストエリアにオリジナルテンプレートを入力
• {mutable1}~{mutable5}を使用可能

💡 MultiTextPromptGeneratorの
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
