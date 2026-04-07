"""
MiniMax TTS 适配器
"""

import requests
import os
from typing import List, Dict, Any, Optional
from ..base import TTSAdapter, TTSResult, Timestamp
from ..exceptions import TTSAuthError, TTSError


class MiniMaxAdapter(TTSAdapter):
    """MiniMax TTS 适配器"""

    # API 配置
    API_URL = "https://api.minimax.io/v1/text-to-speech"  # 国际版
    # API_URL = "https://api.minimaxi.com/v1/text-to-speech"  # 国内版

    # 可用音色
    VOICES = [
        {"id": "female_calm", "name": "女声-温柔", "language": "zh-CN"},
        {"id": "male_broadcast", "name": "男声-播音", "language": "zh-CN"},
        {"id": "female_excited", "name": "女声-活泼", "language": "zh-CN"},
        {"id": "male_youth", "name": "男声-青年", "language": "zh-CN"},
    ]

    @property
    def provider_id(self) -> str:
        return "minimax"

    @property
    def provider_name(self) -> str:
        return "MiniMax TTS"

    def synthesize(
        self,
        text: str,
        voice_id: str = "female_calm",
        model: str = "speech-02",
        speed: float = 1.0,
        enable_subtitle: bool = True,
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        调用 MiniMax TTS API

        Args:
            text: 待合成文本（最长 1000 字符）
            voice_id: 音色 ID
            model: 模型选择 (speech-02 / speech-02-hd / speech-02-turbo)
            speed: 语速 (0.5-2.0)
            enable_subtitle: 是否开启时间戳

        Returns:
            TTSResult
        """
        api_key = self.get_api_key()
        if not api_key:
            raise TTSAuthError("MINIMAX_API_KEY is required")

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "text": text,
            "model": model,
            "voice_id": voice_id,
            "enable_subtitle": enable_subtitle,
            "speed": speed,
        }

        response = requests.post(
            self.API_URL,
            headers=headers,
            json=payload,
            timeout=30
        )

        if response.status_code == 401:
            raise TTSAuthError("Invalid MiniMax API key")
        response.raise_for_status()

        result = response.json()

        # 解析音频
        audio_base64 = result["audio"]
        audio_data = self._parse_base64_audio(audio_base64)

        # 生成输出文件名
        output_dir = self._ensure_output_dir(output_dir)
        output_file = f"minimax_{voice_id}_{hash(text) % 10000}.mp3"
        audio_path = self._save_audio(audio_data, output_file, output_dir)

        # 解析时间戳
        timestamps = []
        if enable_subtitle and "subtitles" in result:
            for sub in result["subtitles"]:
                timestamps.append(Timestamp(
                    text=sub["text"],
                    begin=sub["begin_time"],
                    end=sub["end_time"]
                ))

        # 计算总时长
        duration_ms = timestamps[-1].end if timestamps else 0

        return TTSResult(
            audio_path=audio_path,
            audio_base64=audio_base64,
            duration_ms=duration_ms,
            timestamps=timestamps,
            provider=self.provider_id,
            text=text
        )

    def list_voices(self) -> List[Dict[str, Any]]:
        return self.VOICES
