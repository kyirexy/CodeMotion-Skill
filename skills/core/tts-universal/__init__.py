# tts-universal
# 统一 TTS 适配层

from .manager import TTSManager
from .base import TTSAdapter, TTSResult, Timestamp
from .exceptions import (
    TTSError,
    TTSAuthError,
    TTSRateLimitError,
    TTSTimeoutError,
    TTSUnavailableError
)

__all__ = [
    "TTSManager",
    "TTSAdapter",
    "TTSResult",
    "Timestamp",
    "TTSError",
    "TTSAuthError",
    "TTSRateLimitError",
    "TTSTimeoutError",
    "TTSUnavailableError",
]
