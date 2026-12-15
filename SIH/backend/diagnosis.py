import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')

# 1. List models
url = f'https://generativelanguage.googleapis.com/v1beta/models?key={api_key}'
response = requests.get(url)
models_data = response.json().get('models', [])

while 'nextPageToken' in response.json():
    url_next = f'https://generativelanguage.googleapis.com/v1beta/models?key={api_key}&pageToken={response.json()["nextPageToken"]}'
    response = requests.get(url_next)
    models_data.extend(response.json().get('models', []))

print('=== 1. LIST THE MODELS AVAILABLE TO THE CURRENT API KEY ===')
candidate_models = []
for m in models_data:
    methods = m.get('supportedGenerationMethods', [])
    if 'generateContent' in methods:
        candidate_models.append(m['name'])
        print(f"model name: {m['name']}, supported generation methods: {methods}")

# 2. Test exact model names
print('\n=== 2. TEST THE EXACT MODEL NAMES ===')
for m in candidate_models:
    test_url = f'https://generativelanguage.googleapis.com/v1beta/{m}:generateContent?key={api_key}'
    data = {"contents": [{"parts": [{"text": "Hello"}]}]}
    res = requests.post(test_url, json=data)
    status = 'SUCCESS' if res.status_code == 200 else 'FAILED'
    err_cat = ''
    if status == 'FAILED':
        err_cat = res.json().get('error', {}).get('status', 'UNKNOWN')
    print(f"MODEL: {m}")
    print(f"STATUS: {status}")
    print(f"HTTP CODE: {res.status_code}")
    if status == 'FAILED':
        print(f"ERROR CATEGORY: {err_cat}")
    print("---")

