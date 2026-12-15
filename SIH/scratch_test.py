import urllib.request
import urllib.parse
import json

# 1. Login as Admin
req = urllib.request.Request('http://127.0.0.1:8000/api/auth/login', data=b'username=admin@artisanconnect.gov.in&password=admin123')
try:
    with urllib.request.urlopen(req) as response:
        admin_token = json.loads(response.read())['access_token']
        print('Admin Login: SUCCESS')
except Exception as e:
    print('Admin Login: FAILED', e)
    exit(1)

# 2. Login as Artisan
req = urllib.request.Request('http://127.0.0.1:8000/api/auth/login', data=b'username=lakshmi@example.com&password=password123')
try:
    with urllib.request.urlopen(req) as response:
        artisan_token = json.loads(response.read())['access_token']
        print('Artisan Login: SUCCESS')
except Exception as e:
    print('Artisan Login: FAILED', e)
    artisan_token = None

# 3. Test generate-certificate as Artisan (should fail)
if artisan_token:
    req = urllib.request.Request('http://127.0.0.1:8000/api/admin/generate-certificate', method='POST', headers={'Authorization': 'Bearer ' + artisan_token, 'Content-Type': 'application/json'}, data=b'{"artisan_name":"L","product_name":"P","category":"C","units_sold":1,"sales_revenue":1.0,"status":"Verified"}')
    try:
        with urllib.request.urlopen(req) as response:
            print('Artisan Cert Gen: SUCCESS (UNEXPECTED)')
    except Exception as e:
        print('Artisan Cert Gen: REJECTED (EXPECTED)', e.code if hasattr(e, 'code') else e)

# 4. Test generate-certificate as Admin (should succeed)
req = urllib.request.Request('http://127.0.0.1:8000/api/admin/generate-certificate', method='POST', headers={'Authorization': 'Bearer ' + admin_token, 'Content-Type': 'application/json'}, data=b'{"artisan_name":"Lakshmi Devi","product_name":"Handwoven Cotton Saree","category":"Handloom","units_sold":1420,"sales_revenue":4258580.0,"status":"Verified"}')
try:
    with urllib.request.urlopen(req) as response:
        print('Admin Cert Gen: SUCCESS')
        res = json.loads(response.read())
        print('Recognition Text:', res['recognition_text'])
except Exception as e:
    print('Admin Cert Gen: FAILED', e)
