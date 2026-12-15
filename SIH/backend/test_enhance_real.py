import sys
import os
import asyncio

# Setup env for imports
sys.path.insert(0, os.path.abspath('.'))

import logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

from app.services.gemini_service import enhance_product_image
import base64

# Dummy base64 JPEG to simulate real image, or we can use a blank one if we don't have a file.
# Wait, let's just make a small valid jpeg.
import urllib.request
try:
    urllib.request.urlretrieve("https://picsum.photos/200", "sample.jpg")
except Exception as e:
    print("Download failed:", e)

try:
    with open("sample.jpg", "rb") as f:
        img_bytes = f.read()

    print("Calling enhance_product_image...")
    res = enhance_product_image(img_bytes, 'image/jpeg', 'sample.jpg')
    print("SUCCESS! Output size:", len(res))
except Exception as e:
    print("TEST FAILED:", e)
