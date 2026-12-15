import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
import inspect

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')
client = genai.Client(api_key=api_key)

print("edit_image signature:")
print(inspect.signature(client.models.edit_image))

print("\ngenerate_images signature:")
print(inspect.signature(client.models.generate_images))
