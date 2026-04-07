"""
阿里 Qwen3 TTS 适配器（WebSocket 协议）
"""

import json
import base64
import os
import time
from typing import List, Dict, Any, Optional
from ..base import TTSAdapter, TTSResult, Timestamp
from ..exceptions import TTSAuthError, TTSError, TTSTimeoutError


class AliyunAdapter(TTSAdapter):
    """阿里 Qwen3 TTS 适配器"""

    # API 配置（WebSocket）
    API_URL = "wss://nls-gateway.cn-shanghai.aliyuncs.com/ws/v1"

    # 可用音色
    VOICES = [
        {"id": "aixia", "name": "艾夏（女声-通用）", "language": "zh-CN"},
        {"id": "aiqi", "name": "艾琪（女声-年轻）", "language": "zh-CN"},
        {"id": "aiyin", "name": "艾吟（女声-成熟）", "language": "zh-CN"},
        {"id": "aichet", "name": "艾辰（男声-年轻）", "language": "zh-CN"},
        {"id": "aiyue", "name": "艾悦（女声-温柔）", "language": "zh-CN"},
    ]

    @property
    def provider_id(self) -> str:
        return "aliyun"

    @property
    def provider_name(self) -> str:
        return "阿里 Qwen3 TTS"

    def synthesize(
        self,
        text: str,
        voice: str = "aixia",
        speech_rate: float = 0.0,
        pitch_rate: float = 0.0,
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        调用阿里 Qwen3 TTS API

        Note: 使用 WebSocket 协议，需要转换文本为拼音（可选）
        """
        try:
            import websocket
        except ImportError:
            raise ImportError("Please install websocket-client: pip install websocket-client")

        app_key = self.get_api_key("aliyun_app_key")
        access_token = self.get_api_key("aliyun_access_token")

        if not access_token:
            raise TTSAuthError("ALIYUN_ACCESS_TOKEN is required")

        # 由于 WebSocket 实现较复杂，这里使用简化方案
        # 实际生产环境建议使用阿里官方 SDK
        output_dir = self._ensure_output_dir(output_dir)
        output_file = f"aliyun_{voice}_{hash(text) % 10000}.mp3"
        audio_path = os.path.join(output_dir, output_file)

        # 注意：这是一个简化实现
        # 实际使用时建议使用阿里云官方 Python SDK
        raise NotImplementedError(
            "Aliyun TTS requires WebSocket implementation. "
            "Consider using edge-tts or minimax for simpler integration."
        )

    def list_voices(self) -> List[Dict[str, Any]]:
        return self.VOICES
