"""
TTS 异常定义
"""


class TTSError(Exception):
    """TTS 基础异常"""
    pass


class TTSAuthError(TTSError):
    """鉴权失败"""
    pass


class TTSRateLimitError(TTSError):
    """速率限制"""
    pass


class TTSTimeoutError(TTSError):
    """任务超时"""
    pass


class TTSUnavailableError(TTSError):
    """服务商不可用"""
    pass
