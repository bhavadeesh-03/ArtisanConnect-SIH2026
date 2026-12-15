import time
import os
import sys

# Add backend directory to sys.path to resolve 'app' imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.services.local_ai_service import enhance_image_local, get_or_load_model
import cv2
import numpy as np

def run_test(image_path="sample.jpg"):
    if not os.path.exists(image_path):
        print(f"Error: Could not find {image_path}")
        return

    print("==================================================")
    print(f"TESTING MODEL INFERENCE ON {image_path}")
    print("==================================================")
    
    with open(image_path, "rb") as f:
        image_bytes = f.read()
    
    # 1. Model Loading Time
    start_load = time.time()
    model = get_or_load_model()
    load_time = time.time() - start_load
    print(f"Model Load Time: {load_time:.2f} seconds")
    
    # 2. End-to-end Inference Time
    print("\nStarting full processing pipeline (including resizing if needed)...")
    start_total = time.time()
    
    try:
        enhanced_bytes = enhance_image_local(image_bytes, "image/jpeg", "sample.jpg")
        total_time = time.time() - start_total
        
        # Read dimensions
        np_arr_in = np.frombuffer(image_bytes, np.uint8)
        img_in = cv2.imdecode(np_arr_in, cv2.IMREAD_COLOR)
        
        np_arr_out = np.frombuffer(enhanced_bytes, np.uint8)
        img_out = cv2.imdecode(np_arr_out, cv2.IMREAD_COLOR)
        
        import hashlib
        hash_in = hashlib.sha256(image_bytes).hexdigest()
        hash_out = hashlib.sha256(enhanced_bytes).hexdigest()
        
        print("\n==================================================")
        print("RESULTS")
        print("==================================================")
        print(f"Original SHA256: {hash_in}")
        print(f"Enhanced SHA256: {hash_out}")
        print(f"Hashes differ: {hash_in != hash_out}")
        print(f"Input dimensions: {img_in.shape}")
        print(f"Output dimensions: {img_out.shape}")
        print(f"Total Pipeline Time: {total_time:.2f} seconds")
        
        # Determine if dimensions changed enough to suggest GrabCut succeeded
        # If GrabCut worked and it was placed on a square canvas, the output shape might have a different aspect ratio
        print(f"Segmentation Fallback Used? (Output shape reveals if square canvas was used)")
        
        print("Success! Inference completed.")
        
        out_filename = f"enhanced_{os.path.basename(image_path)}"
        with open(out_filename, "wb") as f:
            f.write(enhanced_bytes)
        print(f"Saved {out_filename}")
        
    except Exception as e:
        print(f"Error during processing: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_test(sys.argv[1])
    else:
        run_test()
