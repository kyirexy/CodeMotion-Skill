# TTS Adapters
from .base import TTSAdapter, TTSResult, Timestamp
from .edge import EdgeTTSAdapter
from .minimax import MiniMaxAdapter
from .elevenlabs import ElevenLabsAdapter
from .volcengine import VolcEngineAdapter
from .aliyun import AliyunAdapter
from .tencent import TencentAdapter

__all__ = [
    "TTSAdapter",
    "TTSResult",
    "Timestamp",
    "EdgeTTSAdapter",
    "MiniMaxAdapter",
    "ElevenLabsAdapter",
    "VolcEngineAdapter",
    "AliyunAdapter",
    "TencentAdapter",
]
