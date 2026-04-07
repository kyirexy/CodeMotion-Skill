"""
TTS 统一管理器
"""

from typing import Dict, List, Optional, Type
import os

from .base import TTSAdapter, TTSResult
from .adapters.edge import EdgeTTSAdapter
from .adapters.minimax import MiniMaxAdapter
from .adapters.elevenlabs import ElevenLabsAdapter
from .adapters.volcengine import VolcEngineAdapter
from .adapters.aliyun import AliyunAdapter
from .adapters.tencent import TencentAdapter
from .exceptions import TTSError, TTSAuthError


class TTSManager:
    """TTS 统一管理器"""

    # 支持的服务商映射
    PROVIDERS: Dict[str, Type[TTSAdapter]] = {
        "edge": EdgeTTSAdapter,
        "minimax": MiniMaxAdapter,
        "elevenlabs": ElevenLabsAdapter,
        "volcengine": VolcEngineAdapter,
        "aliyun": AliyunAdapter,
        "tencent": TencentAdapter,
    }

    def __init__(self, api_keys: Optional[Dict[str, str]] = None):
        """
        初始化 TTS 管理器

        Args:
            api_keys: API 密钥映射
                {
                    "minimax": "your-api-key",
                    "elevenlabs": "your-api-key",
                    "volcengine_app_id": "your-app-id",
                    "volcengine_access_token": "your-token",
                    ...
                }
        """
        self.api_keys = api_keys or {}
        self._adapters: Dict[str, TTSAdapter] = {}

    def get_adapter(self, provider: str) -> TTSAdapter:
        """获取指定服务商适配器"""
        if provider not in self.PROVIDERS:
            available = ", ".join(self.PROVIDERS.keys())
            raise ValueError(f"Unknown provider '{provider}'. Available: {available}")

        if provider not in self._adapters:
            adapter_class = self.PROVIDERS[provider]
            self._adapters[provider] = adapter_class(api_keys=self.api_keys)
        return self._adapters[provider]

    def synthesize(
        self,
        text: str,
        provider: str = "edge",
        voice_id: Optional[str] = None,
        output_filename: Optional[str] = None,
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        统一合成接口

        Args:
            text: 待合成文本
            provider: 服务商 ID
            voice_id: 音色 ID（可选）
            output_filename: 输出文件名（不含扩展名）
            output_dir: 输出目录
            **kwargs: 其他参数

        Returns:
            TTSResult: 统一结果对象
        """
        adapter = self.get_adapter(provider)

        # 如果未指定音色，使用默认音色
        if voice_id is None:
            voices = adapter.list_voices()
            if voices:
                voice_id = voices[0].get("id")

        # 设置输出目录
        if output_dir is None:
            output_dir = adapter.DEFAULT_OUTPUT_DIR

        return adapter.synthesize(
            text,
            voice_id=voice_id,
            output_dir=output_dir,
            **kwargs
        )

    def list_providers(self) -> List[Dict]:
        """列出所有可用服务商"""
        return [
            {
                "id": pid,
                "name": adapter_class(None).provider_name,
                "requires_auth": adapter_class(None).requires_auth,
            }
            for pid, adapter_class in self.PROVIDERS.items()
        ]

    def list_voices(self, provider: str) -> List[Dict]:
        """列出指定服务商的可用音色"""
        adapter = self.get_adapter(provider)
        return adapter.list_voices()

    def synthesize_batch(
        self,
        texts: List[str],
        provider: str = "edge",
        voice_id: Optional[str] = None,
        output_dir: Optional[str] = None,
        **kwargs
    ) -> List[TTSResult]:
        """
        批量合成音频

        Args:
            texts: 待合成文本列表
            provider: 服务商 ID
            voice_id: 音色 ID
            output_dir: 输出目录
            **kwargs: 其他参数

        Returns:
            List[TTSResult]: 结果列表
        """
        results = []
        for i, text in enumerate(texts):
            try:
                result = self.synthesize(
                    text,
                    provider=provider,
                    voice_id=voice_id,
                    output_dir=output_dir,
                    **kwargs
                )
                results.append(result)
            except Exception as e:
                raise TTSError(f"Failed to synthesize text {i}: {e}")
        return results
