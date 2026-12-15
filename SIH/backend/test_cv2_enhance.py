import cv2
import numpy as np
import time

def enhance_ecommerce_image(img):
    # 1. Resize for processing speed (GrabCut is slow on huge images)
    max_dim = 800
    h, w = img.shape[:2]
    if max(h, w) > max_dim:
        scale = max_dim / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    
    h, w = img.shape[:2]
    
    # 2. Lighting and Contrast Enhancement (CLAHE)
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    cl = clahe.apply(l)
    enhanced_lab = cv2.merge((cl, a, b))
    enhanced_img = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)
    
    # 3. Saturation boost
    hsv = cv2.cvtColor(enhanced_img, cv2.COLOR_BGR2HSV)
    h_c, s_c, v_c = cv2.split(hsv)
    s_c = cv2.convertScaleAbs(s_c, alpha=1.15, beta=0) # Boost saturation by 15%
    hsv_boost = cv2.merge((h_c, s_c, v_c))
    enhanced_img = cv2.cvtColor(hsv_boost, cv2.COLOR_HSV2BGR)

    # 4. Background Segmentation (GrabCut)
    # Assume product is in the center, leave a 5% margin
    margin_x = int(w * 0.05)
    margin_y = int(h * 0.05)
    rect = (margin_x, margin_y, w - 2 * margin_x, h - 2 * margin_y)
    
    mask = np.zeros(enhanced_img.shape[:2], np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    # Run GrabCut
    try:
        cv2.grabCut(enhanced_img, mask, rect, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_RECT)
        
        # Where mask is 2 (PR_BGD) or 0 (BGD), it's background. 1 (FGD) and 3 (PR_FGD) are foreground.
        fg_mask = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
        
        # Check if mask is sensible (not entirely empty or entirely full)
        fg_ratio = np.sum(fg_mask) / (w * h)
        if 0.1 < fg_ratio < 0.95:
            # Feather the mask slightly for smooth blending
            fg_mask_float = fg_mask.astype(np.float32)
            fg_mask_blurred = cv2.GaussianBlur(fg_mask_float, (5, 5), 0)
            
            # Create a clean white/light-gray background (studio style)
            # A very slight gradient looks more professional than pure white
            bg = np.zeros_like(enhanced_img)
            for y in range(h):
                # Gradient from very light gray to white
                color = int(255 - (y / h) * 15)
                bg[y, :] = [color, color, color]
            
            # Blend
            alpha = fg_mask_blurred[:, :, np.newaxis]
            composited = (enhanced_img * alpha + bg * (1 - alpha)).astype(np.uint8)
            
            # Crop to foreground bounding box with padding
            contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if contours:
                # Find largest contour
                c = max(contours, key=cv2.contourArea)
                x, y, cw, ch = cv2.boundingRect(c)
                
                # Add 10% padding
                pad = int(max(cw, ch) * 0.1)
                x1 = max(0, x - pad)
                y1 = max(0, y - pad)
                x2 = min(w, x + cw + pad)
                y2 = min(h, y + ch + pad)
                
                cropped = composited[y1:y2, x1:x2]
                
                # Make it square if desired, or just keep the crop
                # For e-commerce, a square image is often best. Let's pad it to square.
                crop_h, crop_w = cropped.shape[:2]
                sq_size = max(crop_h, crop_w)
                square_img = np.full((sq_size, sq_size, 3), 255, dtype=np.uint8) # White background for padding
                
                y_offset = (sq_size - crop_h) // 2
                x_offset = (sq_size - crop_w) // 2
                square_img[y_offset:y_offset+crop_h, x_offset:x_offset+crop_w] = cropped
                
                enhanced_img = square_img
    except Exception as e:
        print(f"GrabCut failed: {e}")
        pass # Fallback to just the color-enhanced image

    # 5. FSRCNN Upscaling (simulated here with a resize for the test script if FSRCNN isn't loaded)
    # In the actual service, we'd use the loaded FSRCNN model.
    # enhanced_img = sr.upsample(enhanced_img)
    
    # 6. Unsharp mask
    gaussian = cv2.GaussianBlur(enhanced_img, (0, 0), 2.0)
    final_img = cv2.addWeighted(enhanced_img, 1.5, gaussian, -0.5, 0)
    
    return final_img

if __name__ == "__main__":
    img = cv2.imread("sample.jpg")
    if img is not None:
        start = time.time()
        out = enhance_ecommerce_image(img)
        print(f"Processing took {time.time() - start:.2f} seconds")
        cv2.imwrite("sample_test_ecommerce.jpg", out)
        print("Wrote sample_test_ecommerce.jpg")
