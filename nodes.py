"""
ComfyUI ランダムプロンプト生成ノード改良版
プレースホルダー機能による任意位置挿入とランダム選択機能を提供
"""

import random
import re


class MultiTextPromptGenerator:
    """
    複数のテキスト入力からランダムにプロンプトを生成するノード
    
    機能:
    - mutable_text_1 ~ mutable_text_5 からランダムにワードを選択
    - {mutable1} ~ {mutable5} プレースホルダーで任意の位置に挿入
    - フォールバック機能（プレースホルダーがない場合は最後尾に追加）
    - テキストクリーンアップ（余分なカンマ・スペースの除去）
    """
    
    CATEGORY = "prompt/generators"
    
    # ワードリストの数
    NUM_WORD_LISTS = 5
    
    @classmethod
    def INPUT_TYPES(cls):
        inputs = {
            "required": {
                "immutable_text": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "ベーステンプレート\n{mutable1}~{mutable5}で挿入位置を指定\n例: A photo of {mutable1} in {mutable2}"
                }),
                "fallback_mode": (["append", "replace_placeholders"],),
                "seed": ("INT", {
                    "default": 0,
                    "min": 0,
                    "max": 0xffffffffffffffff
                }),
            },
            "optional": {}
        }
        
        # 動的にワードリスト入力を追加
        for i in range(1, cls.NUM_WORD_LISTS + 1):
            inputs["optional"][f"mutable_text_{i}"] = ("STRING", {
                "multiline": True,
                "default": "",
                "placeholder": f"ワードリスト{i} (カンマまたは改行区切り)"
            })
        
        return inputs
    
    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("prompt",)
    FUNCTION = "generate_prompt"
    
    def parse_word_list(self, text):
        """
        テキストをカンマまたは改行で分割してワードリストを取得
        """
        if not text or not text.strip():
            return []
        
        # カンマまたは改行で分割
        words = re.split(r'[,\n]', text)
        # 空白をトリムして空の要素を除外
        words = [word.strip() for word in words if word.strip()]
        return words
    
    def clean_text(self, text):
        """
        余分なカンマ、スペース、改行を整理
        """
        # 連続するカンマを1つに
        text = re.sub(r',\s*,+', ',', text)
        # 先頭や末尾のカンマを削除
        text = re.sub(r'^\s*,\s*', '', text)
        text = re.sub(r'\s*,\s*$', '', text)
        # 連続するスペースを1つに
        text = re.sub(r'  +', ' ', text)
        # 前後の空白を削除
        text = text.strip()
        return text
    
    def generate_prompt(self, immutable_text, fallback_mode, seed, **kwargs):
        """
        プロンプトを生成
        """
        # シードを設定
        random.seed(seed)
        
        # 各ワードリストからランダムに選択
        selected_words = {}
        for i in range(1, self.NUM_WORD_LISTS + 1):
            text = kwargs.get(f"mutable_text_{i}", "")
            words = self.parse_word_list(text)
            selected_words[i] = random.choice(words) if words else ""
        
        # ベーステキストを取得
        result = immutable_text
        
        # プレースホルダーの存在を確認し置換
        placeholders_used = {}
        for i in range(1, self.NUM_WORD_LISTS + 1):
            placeholder = f"{{mutable{i}}}"
            placeholders_used[i] = placeholder in result
            if placeholders_used[i]:
                result = result.replace(placeholder, selected_words[i])
        
        # フォールバック: プレースホルダーがない場合の処理
        if fallback_mode == "append":
            append_parts = []
            for i in range(1, self.NUM_WORD_LISTS + 1):
                if not placeholders_used[i] and selected_words[i]:
                    append_parts.append(selected_words[i])
            
            if append_parts:
                if result:
                    result = result + ", " + ", ".join(append_parts)
                else:
                    result = ", ".join(append_parts)
        
        # テキストをクリーンアップ
        result = self.clean_text(result)
        
        return (result,)


class PlaceholderTemplateGenerator:
    """
    プレースホルダー付きテンプレートを生成するヘルパーノード
    
    機能:
    - よく使うテンプレートのプリセット提供
    - カスタムテンプレートの使用
    """
    
    CATEGORY = "prompt/generators"
    
    # テンプレートプリセット
    PRESETS = {
        "Custom": "",
        "Portrait": "A {mutable1} portrait of a person with {mutable2} expression",
        "Landscape": "A {mutable1} landscape with {mutable2} in the foreground",
        "Object": "A detailed photo of {mutable1} with {mutable2} lighting",
        "Scene": "{mutable1} scene featuring {mutable2}",
        "Style": "{mutable1} style artwork with {mutable2} elements",
        "Character": "A {mutable1} character wearing {mutable2}",
        "Environment": "{mutable1} environment with {mutable2} atmosphere",
        "Simple Combine": "{mutable1}, {mutable2}",
        "Prefix Suffix": "{mutable1}, masterpiece, best quality, {mutable2}",
        "Triple Combine": "{mutable1}, {mutable2}, {mutable3}",
        "Full 5 Combine": "{mutable1}, {mutable2}, {mutable3}, {mutable4}, {mutable5}",
        "Detailed Scene": "A {mutable1} {mutable2} in a {mutable3} setting with {mutable4} lighting and {mutable5} atmosphere",
    }
    
    @classmethod
    def INPUT_TYPES(cls):
        preset_names = list(cls.PRESETS.keys())
        return {
            "required": {
                "preset": (preset_names,),
                "custom_template": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "カスタムテンプレートを入力\n{mutable1}~{mutable5}を使用可能"
                }),
            },
        }
    
    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("template",)
    FUNCTION = "generate_template"
    
    def generate_template(self, preset, custom_template):
        """
        テンプレートを生成
        """
        if preset == "Custom" or not preset:
            return (custom_template,)
        else:
            return (self.PRESETS.get(preset, ""),)


# 後方互換性のためのエイリアス
TripleTextPromptGenerator = MultiTextPromptGenerator


# ノードのマッピング
NODE_CLASS_MAPPINGS = {
    "MultiTextPromptGenerator": MultiTextPromptGenerator,
    "TripleTextPromptGenerator": TripleTextPromptGenerator,  # 後方互換性
    "PlaceholderTemplateGenerator": PlaceholderTemplateGenerator,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "MultiTextPromptGenerator": "Multi Text Prompt Generator",
    "TripleTextPromptGenerator": "Triple Text Prompt Generator (Legacy)",
    "PlaceholderTemplateGenerator": "Placeholder Template Generator",
}
