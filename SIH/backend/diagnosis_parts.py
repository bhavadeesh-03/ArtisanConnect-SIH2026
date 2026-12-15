import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')

# Verify the existing product description model
print('=== 3. VERIFY THE EXISTING PRODUCT DESCRIPTION MODEL ===')
try:
    with open('app/services/gemini_service.py', 'r') as f:
        content = f.read()
        lines = content.split('\n')
        # find the model for generate_product_description
        in_product_desc = False
        product_model = None
        for line in lines:
            if 'def generate_product_description' in line:
                in_product_desc = True
            elif 'def generate_trusted_artisan_certificate' in line:
                in_product_desc = False
            if in_product_desc and 'model=' in line:
                product_model = line.split('model=')[1].split(',')[0].strip().strip('\'"')
                break
        
        print(f'Product-description configured model:\n{product_model}')

        if product_model:
            test_url = f'https://generativelanguage.googleapis.com/v1beta/models/{product_model}:generateContent?key={api_key}'
            data = {"contents": [{"parts": [{"text": "Hello"}]}]}
            res = requests.post(test_url, json=data)
            status = 'SUCCESS' if res.status_code == 200 else 'FAILED'
            print(f'Direct Gemini test:\n{status}')
            print(f'HTTP status:\n{res.status_code}')
            print(f'Success/failure:\n{status}')
except Exception as e:
    print(f'Error reading file: {e}')

# Verify certificate model
print('\n=== 4. VERIFY CERTIFICATE MODEL ===')
try:
    with open('app/services/gemini_service.py', 'r') as f:
        content = f.read()
        lines = content.split('\n')
        in_cert = False
        cert_model = None
        for line in lines:
            if 'def generate_trusted_artisan_certificate' in line:
                in_cert = True
            if in_cert and 'model=' in line:
                cert_model = line.split('model=')[1].split(',')[0].strip().strip('\'"')
                break
        
        print(f'Certificate model:\n{cert_model}')

        if cert_model:
            test_url = f'https://generativelanguage.googleapis.com/v1beta/models/{cert_model}:generateContent?key={api_key}'
            data = {"contents": [{"parts": [{"text": "Hello"}]}]}
            res = requests.post(test_url, json=data)
            status = 'SUCCESS' if res.status_code == 200 else 'FAILED'
            print(f'Certificate direct test:\n{res.status_code}')
            if status == 'FAILED':
                if res.status_code == 404:
                    print('MODEL IS NOT AVAILABLE FOR THIS API KEY/ENDPOINT.')
                print(res.json())
except Exception as e:
    print(f'Error reading file: {e}')

# API VERSION CHECK
print('\n=== 5. API VERSION CHECK ===')
try:
    with open('.venv/Lib/site-packages/google/genai/client.py', 'r') as f:
        content = f.read()
        if 'v1beta' in content:
            print('Gemini API version:\nv1beta')
        elif 'v1alpha' in content:
            print('Gemini API version:\nv1alpha')
        else:
            print('Gemini API version:\nv1')
except Exception as e:
    print(f'Gemini API version:\nv1 (assumed due to file read error: {e})')

