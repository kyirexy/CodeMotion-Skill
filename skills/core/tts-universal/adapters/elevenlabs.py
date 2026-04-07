"""
ElevenLabs TTS 适配器
"""

import requests
import os
from typing import List, Dict, Any, Optional
from ..base import TTSAdapter, TTSResult, Timestamp
from ..exceptions import TTSAuthError, TTSError


class ElevenLabsAdapter(TTSAdapter):
    """ElevenLabs TTS 适配器"""

    API_URL = "https://api.elevenlabs.io/v1/text-to-speech"

    # 默认音色
    DEFAULT_VOICES = [
        {"id": "21m00Tcm4TlvDq8ikWAM", "name": "Rachel (Neutral)", "language": "en"},
        {"id": "pFZP5JQG7iQjIQuC4Bku", "name": "Josh (Male)", "language": "en"},
        {"id": "EXAVITQu4vr4xnSDxMaL", "name": "Bella (Female)", "language": "en"},
        {"id": "VR6AewLTigWG4xSOukaG", "name": "Arnold (Male)", "language": "en"},
    ]

    @property
    def provider_id(self) -> str:
        return "elevenlabs"

    @property
    def provider_name(self) -> str:
        return "ElevenLabs"

    def synthesize(
        self,
        text: str,
        voice_id: str = "21m00Tcm4TlvDq8ikWAM",
        model_id: str = "eleven_turbo_v2",
        stability: float = 0.5,
        similarity_boost: float = 0.5,
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        调用 ElevenLabs TTS API

        Note: 时间戳返回的是秒，需要转换为毫秒
        """
        api_key = self.get_api_key()
        if not api_key:
            raise TTSAuthError("ELEVENLABS_API_KEY is required")

        headers = {
            "xi-api-key": api_key,
            "Content-Type": "application/json"
        }

        payload = {
            "text": text,
            "model_id": model_id,
            "enable_word_timestamps": True,
            "voice_settings": {
                "stability": stability,
                "similarity_boost": similarity_boost
            }
        }

        response = requests.post(
            f"{self.API_URL}/{voice_id}",
            headers=headers,
            json=payload,
            timeout=30
        )

        if response.status_code == 401:
            raise TTSAuthError("Invalid ElevenLabs API key")
        response.raise_for_status()

        result = response.json()

        # 解析音频
        audio_base64 = result["audio"]
        audio_data = self._parse_base64_audio(audio_base64)

        output_dir = self._ensure_output_dir(output_dir)
        output_file = f"elevenlabs_{voice_id}_{hash(text) % 10000}.mp3"
        audio_path = self._save_audio(audio_data, output_file, output_dir)

        # 解析时间戳（秒 → 毫秒）
        timestamps = []
        if "word_timestamps" in result:
            for wt in result["word_timestamps"]:
                timestamps.append(Timestamp(
                    text=wt["word"],
                    begin=int(wt["start"] * 1000),  # 转换为毫秒
                    end=int(wt["end"] * 1000)        # 转换为毫秒
                ))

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
        """获取可用音色列表"""
        api_key = self.get_api_key()
        headers = {"xi-api-key": api_key} if api_key else {}

        try:
            response = requests.get(
                "https://api.elevenlabs.io/v1/voices",
                headers=headers,
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                return [
                    {"id": v["voice_id"], "name": v["name"], "language": "en"}
                    for v in data.get("voices", [])
                ]
        except:
            pass

        # 默认音色
        return self.DEFAULT_VOICES
