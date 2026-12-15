import os
import io
from dotenv import load_dotenv

# Load env variables from backend/.env
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from app.services.image_enhancer import get_enhancer_provider

def main():
    print("Initializing Provider...")
    provider = get_enhancer_provider()
    print(f"Loaded Provider: {provider.__class__.__name__}")
    
    if provider.__class__.__name__ == "LocalFallbackEnhancer":
        print("\nERROR: Provider loaded as LocalFallbackEnhancer because PHOTOROOM_API_KEY is not in .env.")
        print("Please check your backend/.env file, save it, and ensure the key is present.")
        return
        
    print("\nReading test_jewelry.jpg...")
    with open("test_jewelry.jpg", "rb") as f:
        image_bytes = f.read()
        
    print("Calling API...")
    try:
        result_bytes = provider.enhance_product(image_bytes, "image/jpeg", "test_jewelry.jpg")
        
        output_path = "api_result.jpg"
        with open(output_path, "wb") as f:
            f.write(result_bytes)
            
        print(f"SUCCESS! Output saved to {output_path}")
    except Exception as e:
        print(f"API CALL FAILED: {str(e)}")

if __name__ == "__main__":
    main()
