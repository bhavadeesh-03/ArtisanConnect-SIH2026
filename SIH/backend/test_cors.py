import requests

url = "http://127.0.0.1:8000/api/admin/generate-certificate"
headers = {
    "Origin": "http://localhost:5500",
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "authorization,content-type"
}

response = requests.options(url, headers=headers)
print(f"OPTIONS Status Code: {response.status_code}")
print("Response Headers:")
for k, v in response.headers.items():
    print(f"{k}: {v}")
