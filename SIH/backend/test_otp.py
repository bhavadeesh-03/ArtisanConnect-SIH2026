import requests
try:
    r = requests.post("http://127.0.0.1:8001/api/auth/register/send-otp", json={"email": "new_person2@example.com"})
    print(r.status_code)
    print(r.text)
except Exception as e:
    print(e)
