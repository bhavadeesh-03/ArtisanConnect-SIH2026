import os
import io
import time
import requests
from abc import ABC, abstractmethod
import logging
from app.services.local_ai_service import enhance_image_local

logger = logging.getLogger("uvicorn.error")

class AIImageEnhancer(ABC):
    @abstractmethod
    def enhance_product(self, image_bytes: bytes, mime_type: str, filename: str) -> bytes:
        pass

class PhotoroomEnhancer(AIImageEnhancer):
    def __init__(self):
        self.api_key = os.getenv("PHOTOROOM_API_KEY")
        if not self.api_key:
            logger.warning("PHOTOROOM_API_KEY not found in environment.")
            
        # The V2 edit endpoint supports generative backgrounds
        self.url = "https://image-api.photoroom.com/v2/edit"

    def enhance_product(self, image_bytes: bytes, mime_type: str, filename: str) -> bytes:
        if not self.api_key:
            raise Exception("PHOTOROOM_API_KEY is not configured.")
            
        logger.info(f"Sending image to Photoroom API: {filename}")
        
        # We use Photoroom's dedicated Product Staging, Relighting, and Beautifier modes
        params = {
            "background.prompt": "A professional product photography studio setup, clean elegant surface, soft bright studio lighting, photorealistic.",
            "shadow.mode": "ai.soft",
            "lighting.mode": "ai.preserve-hue-and-saturation", # Relight product while preserving true color
            "beautify.mode": "ai.auto", # Enhance the product details and clarity
            "padding": "0.1",
            "outputSize": "1000x1000"
        }
        
        headers = {
            "x-api-key": self.api_key
        }
        
        files = {
            "imageFile": (filename, image_bytes, mime_type)
        }
        
        response = requests.post(self.url, headers=headers, params=params, files=files, timeout=60)
        
        if response.status_code == 200:
            logger.info("Photoroom API enhancement successful.")
            return response.content
        else:
            error_msg = f"Photoroom API Error {response.status_code}: {response.text}"
            logger.error(error_msg)
            raise Exception(error_msg)

class LocalFallbackEnhancer(AIImageEnhancer):
    def enhance_product(self, image_bytes: bytes, mime_type: str, filename: str) -> bytes:
        logger.info("Using Local Fallback Enhancer")
        return enhance_image_local(image_bytes, mime_type, filename)

def get_enhancer_provider() -> AIImageEnhancer:
    api_key = os.getenv("PHOTOROOM_API_KEY")
    if api_key:
        return PhotoroomEnhancer()
    else:
        logger.warning("No external API key found. Falling back to Local AI Enhancer.")
        return LocalFallbackEnhancer()
