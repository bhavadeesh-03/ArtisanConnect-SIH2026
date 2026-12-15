import cv2
import numpy as np
import time

def remove_background_dnn(img_path):
    img = cv2.imread(img_path)
    if img is None:
        print("Failed to read image")
        return
        
    start_time = time.time()
    
    # Load U-2-Net model
    net = cv2.dnn.readNetFromONNX("models/u2netp.onnx")
    
    # U-2-Net expects 320x320 input, RGB, with values normalized
    h, w = img.shape[:2]
    
    # Create blob
    # OpenCV's dnn.blobFromImage expects (image, scalefactor, size, mean, swapRB, crop)
    # U-2-Net uses standard normalization:
    # transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    # However, for a simple prototype, scaling to 0..1 (1/255.0) and mean subtraction often works well enough.
    # Actually, U-2-Net standard uses (image / max_val) then (val - mean)/std.
    
    # Let's do it manually for exact correctness:
    img_resized = cv2.resize(img, (320, 320))
    img_rgb = cv2.cvtColor(img_resized, cv2.COLOR_BGR2RGB)
    img_float = img_rgb.astype(np.float32) / 255.0
    
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    
    img_normalized = (img_float - mean) / std
    
    # Convert to blob (N, C, H, W)
    blob = cv2.dnn.blobFromImage(img_normalized)
    
    # Run inference
    net.setInput(blob)
    preds = net.forward()
    
    # U-2-Net outputs a tensor of shape (1, 1, 320, 320)
    mask = preds[0, 0, :, :]
    
    # Min-max normalization of the mask
    mask_min = np.min(mask)
    mask_max = np.max(mask)
    mask_norm = (mask - mask_min) / (mask_max - mask_min + 1e-8)
    
    # Resize mask back to original image dimensions
    mask_full = cv2.resize(mask_norm, (w, h), interpolation=cv2.INTER_LINEAR)
    
    # Create the output
    # Convert mask to 3 channels for multiplication
    mask_3d = np.dstack([mask_full]*3)
    
    # Create studio background (soft gray/white gradient)
    bg = np.zeros_like(img, dtype=np.uint8)
    for y in range(h):
        color = int(255 - (y / h) * 15)
        bg[y, :] = [color, color, color]
        
    # Composite
    fg = img.astype(np.float32) * mask_3d
    bg_comp = bg.astype(np.float32) * (1 - mask_3d)
    
    final = (fg + bg_comp).astype(np.uint8)
    
    print(f"U-2-Net inference and composition took: {time.time() - start_time:.2f} seconds")
    
    cv2.imwrite("sample_u2net_test.jpg", final)
    print("Saved sample_u2net_test.jpg")

if __name__ == "__main__":
    remove_background_dnn("sample.jpg")
