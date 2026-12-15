import urllib.request
import os

model_url = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx"
model_path = "models/u2netp.onnx"

if not os.path.exists("models"):
    os.makedirs("models")

print(f"Downloading {model_url}...")
urllib.request.urlretrieve(model_url, model_path)
print(f"Downloaded u2netp.onnx. Size: {os.path.getsize(model_path) / (1024*1024):.2f} MB")
