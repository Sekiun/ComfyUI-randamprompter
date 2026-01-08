"""
ComfyUI ランダムプロンプト生成ノード改良版
プレースホルダー機能による任意位置挿入とランダム選択機能を提供
"""

import random
import re


class TripleTextPromptGenerator:
    """
    3つのテキスト入力からランダムにプロンプトを生成するノード
    
    機能:
    - mutable_text_1, mutable_text_2 からランダムにワードを選択
    - {mutable1}, {mutable2} プレースホルダーで任意の位置に挿入
    - フォールバック機能（プレースホルダーがない場合は最後尾に追加）
    - テキストクリーンアップ（余分なカンマ・スペースの除去）
    """
    
    CATEGORY = "prompt/generators"
    
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "mutable_text_1": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "カンマまたは改行で区切ったワードリスト1\n例: 猫, 犬, 鳥"
                }),
                "mutable_text_2": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "カンマまたは改行で区切ったワードリスト2\n例: 青い背景, 夕焼け, 森"
                }),
                "immutable_text": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "ベーステンプレート\n{mutable1}と{mutable2}で挿入位置を指定\n例: A photo of {mutable1} in {mutable2}"
                }),
                "fallback_mode": (["append", "replace_placeholders"],),
                "seed": ("INT", {
                    "default": 0,
                    "min": 0,
                    "max": 0xffffffffffffffff
                }),
            },
        }
    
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
    
    def generate_prompt(self, mutable_text_1, mutable_text_2, immutable_text, fallback_mode, seed):
        """
        プロンプトを生成
        """
        # シードを設定
        random.seed(seed)
        
        # ワードリストをパース
        words1 = self.parse_word_list(mutable_text_1)
        words2 = self.parse_word_list(mutable_text_2)
        
        # ランダムに選択
        selected1 = random.choice(words1) if words1 else ""
        selected2 = random.choice(words2) if words2 else ""
        
        # ベーステキストを取得
        result = immutable_text
        
        # プレースホルダーの存在を確認
        has_placeholder1 = "{mutable1}" in result
        has_placeholder2 = "{mutable2}" in result
        
        # プレースホルダーを置換
        if has_placeholder1:
            result = result.replace("{mutable1}", selected1)
        if has_placeholder2:
            result = result.replace("{mutable2}", selected2)
        
        # フォールバック: プレースホルダーがない場合の処理
        if fallback_mode == "append":
            append_parts = []
            if not has_placeholder1 and selected1:
                append_parts.append(selected1)
            if not has_placeholder2 and selected2:
                append_parts.append(selected2)
            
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
                    "placeholder": "カスタムテンプレートを入力\n{mutable1}と{mutable2}を使用可能"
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


# ノードのマッピング
NODE_CLASS_MAPPINGS = {
    "TripleTextPromptGenerator": TripleTextPromptGenerator,
    "PlaceholderTemplateGenerator": PlaceholderTemplateGenerator,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "TripleTextPromptGenerator": "Triple Text Prompt Generator",
    "PlaceholderTemplateGenerator": "Placeholder Template Generator",
}
