import requests

url = "http://127.0.0.1:8000/api/admin/generate-certificate"
headers = {
    "Origin": "http://localhost:5500",
    "Access-Control-Request-Method": "POST",
    "Access-Control-Request-Headers": "authorization,content-type"
}

# First simulate OPTIONS
response = requests.options(url, headers=headers)
print("OPTIONS", response.status_code)

# Now send a POST that causes a 500 (e.g. invalid type or missing API key)
# Wait, missing API key will throw 500. We can just send a bad payload maybe?
