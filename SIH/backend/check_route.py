import requests

gen_url = "http://localhost:8000/api/products/generate-description"
res = requests.post(gen_url, json={}, headers={"Authorization": "Bearer fake"})
print(f"Status: {res.status_code}")
