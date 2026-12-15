import subprocess
import time
import requests

# Start the server
proc = subprocess.Popen(["uvicorn", "app.main:app", "--port", "8000"])

time.sleep(3) # Wait for startup

print("Testing OPTIONS via requests")
try:
    headers = {
        "Origin": "http://127.0.0.1:5500",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type"
    }
    res = requests.options("http://127.0.0.1:8000/api/auth/login", headers=headers, timeout=5)
    print("OPTIONS status:", res.status_code)
    print("OPTIONS headers:", res.headers)
except Exception as e:
    print("Exception on OPTIONS:", e)

proc.terminate()
