"""
Edge TTS 适配器（免费，零配置）
"""

import asyncio
import os
import json
from typing import List, Dict, Any, Optional
from ..base import TTSAdapter, TTSResult, Timestamp


class EdgeTTSAdapter(TTSAdapter):
    """Edge TTS 适配器（免费，零配置）"""

    # 推荐音色
    VOICES = [
        {"id": "zh-CN-YunyangNeural", "name": "云扬（男声-播音）", "language": "zh-CN"},
        {"id": "zh-CN-XiaoxiaoNeural", "name": "晓晓（女声-自然）", "language": "zh-CN"},
        {"id": "zh-CN-YunxiNeural", "name": "云希（男声-阳光）", "language": "zh-CN"},
        {"id": "zh-CN-XiaoyiNeural", "name": "小艺（女声-活泼）", "language": "zh-CN"},
        {"id": "zh-CN-YunyangNeural", "name": "云扬（男声-专业）", "language": "zh-CN"},
        {"id": "en-US-JennyNeural", "name": "Jenny（女声-英文）", "language": "en-US"},
        {"id": "en-US-GuyNeural", "name": "Guy（男声-英文）", "language": "en-US"},
        {"id": "en-GB-SoniaNeural", "name": "Sonia（英式女声）", "language": "en-GB"},
        {"id": "ja-JP-NanamiNeural", "name": "Nanami（日语女声）", "language": "ja-JP"},
        {"id": "ko-KR-SunHiNeural", "name": "SunHi（韩语女声）", "language": "ko-KR"},
    ]

    @property
    def provider_id(self) -> str:
        return "edge"

    @property
    def provider_name(self) -> str:
        return "Edge TTS"

    @property
    def requires_auth(self) -> bool:
        return False  # 免费，无需 API Key

    def synthesize(
        self,
        text: str,
        voice_id: str = "zh-CN-YunyangNeural",
        rate: str = "+0%",
        volume: str = "+0%",
        pitch: str = "+0Hz",
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        使用 edge-tts Python 库合成音频

        时间戳通过 Communicate Word Boundary 事件获取
        """
        try:
            import edge_tts
        except ImportError:
            raise ImportError("Please install edge-tts: pip install edge-tts")

        output_dir = self._ensure_output_dir(output_dir)
        output_file = f"edge_{voice_id}_{hash(text) % 10000}.mp3"
        audio_path = os.path.join(output_dir, output_file)

        timestamps_data = []

        async def _synthesize():
            nonlocal timestamps_data

            communicate = edge_tts.Communicate(
                text,
                voice=voice_id,
                rate=rate,
                volume=volume,
                pitch=pitch
            )

            # 收集时间戳
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    with open(audio_path, "ab") as f:
                        f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    timestamps_data.append({
                        "text": chunk["text"],
                        "begin": int(chunk["offset"] / 10000),  # 100ns → ms
                        "end": int((chunk["offset"] + chunk["duration"]) / 10000)
                    })

        asyncio.run(_synthesize())

        # 读取生成的音频文件
        with open(audio_path, "rb") as f:
            audio_data = f.read()
        audio_base64 = self._encode_audio_base64(audio_data)

        # 构建时间戳
        timestamps = [
            Timestamp(text=ts["text"], begin=ts["begin"], end=ts["end"])
            for ts in timestamps_data
        ]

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
