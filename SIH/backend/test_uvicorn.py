import subprocess
import time
import requests

# Start the server
proc = subprocess.Popen(["uvicorn", "app.main:app", "--port", "8000"])

time.sleep(3) # Wait for startup

print("Testing Health via requests")
try:
    print(requests.get("http://127.0.0.1:8000/api/health").json())
except Exception as e:
    print(e)

print("Testing Login via requests")
try:
    res = requests.post("http://127.0.0.1:8000/api/auth/login", json={"email": "test@example.com", "password": "test"}, timeout=5)
    print(res.status_code, res.json())
except Exception as e:
    print("Exception:", e)

proc.terminate()
