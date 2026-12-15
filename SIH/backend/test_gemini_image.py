import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')
client = genai.Client(api_key=api_key)

# We need a valid JPEG to test image enhancement
import base64
dummy_img_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
img_bytes = base64.b64decode(dummy_img_b64)

try:
    print("Testing generate_content with gemini-3.1-flash-image...")
    response = client.models.generate_content(
        model='gemini-3.1-flash-image',
        contents=[
            "Enhance this image.",
            types.Part.from_bytes(data=img_bytes, mime_type='image/jpeg')
        ]
    )
    print("generate_content success!")
    print("Has parts?", len(response.candidates[0].content.parts))
except Exception as e:
    print("generate_content failed:", e)

try:
    print("\nTesting edit_image with gemini-3.1-flash-image...")
    from google.genai.types import ReferenceImage
    # Or ReferenceImageAPI? 
    response = client.models.edit_image(
        model='gemini-3.1-flash-image',
        prompt="Enhance this image.",
        reference_images=[{
             "image": {"image_bytes": img_bytes}
        }]
    )
    print("edit_image success!")
except Exception as e:
    print("edit_image failed:", e)
