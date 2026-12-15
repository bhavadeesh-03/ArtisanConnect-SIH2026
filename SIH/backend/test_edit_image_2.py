import os
from google import genai
from dotenv import load_dotenv
import base64

load_dotenv()
client = genai.Client()

img_bytes = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")

try:
    response = client.models.edit_image(
        model='gemini-3.1-flash-image',
        prompt="Enhance this image.",
        reference_images=[{"image_bytes": img_bytes}]
    )
    print("Success 1:", response)
except Exception as e:
    print("Failed 1:", e)

try:
    response = client.models.edit_image(
        model='gemini-3.1-flash-image',
        prompt="Enhance this image.",
        reference_images=[{"image": {"image_bytes": img_bytes}}]
    )
    print("Success 2:", response)
except Exception as e:
    print("Failed 2:", e)
