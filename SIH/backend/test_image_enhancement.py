import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')
client = genai.Client(api_key=api_key)

methods = [m for m in dir(client.models) if not m.startswith('_')]
print("Methods in client.models:", methods)

