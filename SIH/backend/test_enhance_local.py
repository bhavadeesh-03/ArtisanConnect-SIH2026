import sys
import os
import asyncio

# Setup env for imports
sys.path.insert(0, os.path.abspath('.'))

import logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

from app.services.local_ai_service import enhance_image_local
import urllib.request

try:
    urllib.request.urlretrieve("https://picsum.photos/400", "sample.jpg")
except Exception as e:
    print("Download failed:", e)

try:
    with open("sample.jpg", "rb") as f:
        img_bytes = f.read()

    print("Calling enhance_image_local...")
    res = enhance_image_local(img_bytes, 'image/jpeg', 'sample.jpg')
    print("SUCCESS! Output size:", len(res))
    
    with open("sample_enhanced.jpg", "wb") as f:
        f.write(res)
except Exception as e:
    print("TEST FAILED:", e)
