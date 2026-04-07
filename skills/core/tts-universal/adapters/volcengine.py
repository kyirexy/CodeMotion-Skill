"""
火山引擎 TTS 适配器（异步任务模式）
"""

import requests
import os
import time
from typing import List, Dict, Any, Optional
from ..base import TTSAdapter, TTSResult, Timestamp
from ..exceptions import TTSAuthError, TTSError, TTSTimeoutError


class VolcEngineAdapter(TTSAdapter):
    """火山引擎 TTS 适配器（异步任务模式）"""

    SUBMIT_URL = "https://openspeech.bytedance.com/api/v3/tts/submit"
    QUERY_URL = "https://openspeech.bytedance.com/api/v3/tts/query"

    # 可用音色
    VOICES = [
        {"id": "zh_female_shuangkuai", "name": "女声-爽快", "language": "zh-CN"},
        {"id": "zh_male_shaonian", "name": "男声-少年", "language": "zh-CN"},
        {"id": "zh_female_yuanqi", "name": "女声-元气", "language": "zh-CN"},
        {"id": "zh_female_chengshu", "name": "女声-成熟", "language": "zh-CN"},
        {"id": "zh_male_tianmei", "name": "男声-甜美", "language": "zh-CN"},
    ]

    @property
    def provider_id(self) -> str:
        return "volcengine"

    @property
    def provider_name(self) -> str:
        return "火山引擎 TTS"

    def synthesize(
        self,
        text: str,
        voice_type: str = "zh_female_shuangkuai",
        speed_ratio: float = 1.0,
        with_timestamp: int = 2,  # 2 = 字词级别时间戳
        output_dir: Optional[str] = None,
        **kwargs
    ) -> TTSResult:
        """
        火山引擎 TTS 需要两步：
        1. 提交任务获取 task_id
        2. 轮询查询任务状态
        """
        app_id = self.get_api_key("volcengine_app_id")
        access_token = self.get_api_key("volcengine_access_token")

        if not app_id or not access_token:
            raise TTSAuthError("VOLCENGINE_APP_ID and VOLCENGINE_ACCESS_TOKEN are required")

        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

        # Step 1: 提交任务
        submit_payload = {
            "app": app_id,
            "text": text,
            "voice_type": voice_type,
            "with_timestamp": with_timestamp,
            "speed_ratio": speed_ratio
        }

        submit_response = requests.post(
            self.SUBMIT_URL,
            headers=headers,
            json=submit_payload,
            timeout=30
        )
        submit_response.raise_for_status()
        task_id = submit_response.json()["task_id"]

        # Step 2: 轮询查询
        query_payload = {"app": app_id, "task_id": task_id}
        max_retries = 60
        retry_interval = 0.5

        for _ in range(max_retries):
            query_response = requests.post(
                self.QUERY_URL,
                headers=headers,
                json=query_payload,
                timeout=10
            )
            query_response.raise_for_status()
            result = query_response.json()

            if result.get("status") == "success":
                break
            elif result.get("status") == "failed":
                raise TTSError(f"TTS task failed: {result.get('error')}")

            time.sleep(retry_interval)
        else:
            raise TTSTimeoutError("TTS task timeout")

        # 解析结果
        audio_base64 = result["audio"]
        audio_data = self._parse_base64_audio(audio_base64)

        output_dir = self._ensure_output_dir(output_dir)
        output_file = f"volcengine_{voice_type}_{hash(text) % 10000}.mp3"
        audio_path = self._save_audio(audio_data, output_file, output_dir)

        # 解析时间戳
        timestamps = []
        if "timestamps" in result:
            for ts in result["timestamps"]:
                timestamps.append(Timestamp(
                    text=ts["text"],
                    begin=ts["begin_time"],
                    end=ts["end_time"]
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
        return self.VOICES
