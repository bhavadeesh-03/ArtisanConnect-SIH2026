import cv2
import numpy as np
import logging
import time
import os
import requests
import threading

logger = logging.getLogger(__name__)

# Model constants
MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "models")
FSRCNN_PATH = os.path.join(MODEL_DIR, "FSRCNN_x2.pb")
U2NET_PATH = os.path.join(MODEL_DIR, "u2netp.onnx")

FSRCNN_URL = "https://raw.githubusercontent.com/Saafke/FSRCNN_Tensorflow/master/models/FSRCNN_x2.pb"
U2NET_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx"

# Thread-safe singletons
_sr_model = None
_sr_model_lock = threading.Lock()

_u2net_model = None
_u2net_lock = threading.Lock()

def download_model(url, path, name):
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR, exist_ok=True)
    if not os.path.exists(path):
        logger.info(f"Downloading {name} model from {url}...")
        try:
            response = requests.get(url, stream=True, timeout=60)
            response.raise_for_status()
            with open(path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            logger.info(f"{name} model downloaded successfully.")
        except Exception as e:
            logger.error(f"Failed to download {name} model: {e}")
            if os.path.exists(path):
                os.remove(path)
            raise Exception(f"Failed to download {name} weights.")

def get_or_load_model():
    """Lazily load the FSRCNN model safely across threads."""
    global _sr_model
    with _sr_model_lock:
        if _sr_model is None:
            download_model(FSRCNN_URL, FSRCNN_PATH, "FSRCNN_x2")
            logger.info("Loading FSRCNN_x2 model into memory...")
            start_load = time.time()
            sr = cv2.dnn_superres.DnnSuperResImpl_create()
            sr.readModel(FSRCNN_PATH)
            sr.setModel("fsrcnn", 2)
            _sr_model = sr
            logger.info(f"FSRCNN model loaded in {time.time() - start_load:.2f}s")
        return _sr_model

def get_or_load_u2net():
    """Lazily load the U-2-Net model safely across threads."""
    global _u2net_model
    with _u2net_lock:
        if _u2net_model is None:
            download_model(U2NET_URL, U2NET_PATH, "U-2-Netp")
            logger.info("Loading U-2-Netp ONNX model into memory...")
            start_load = time.time()
            net = cv2.dnn.readNetFromONNX(U2NET_PATH)
            _u2net_model = net
            logger.info(f"U-2-Net model loaded in {time.time() - start_load:.2f}s")
        return _u2net_model

def select_background_template(product_img, alpha_mask):
    """Simple heuristic to pick the best background template based on the object's characteristics."""
    # Compute average color of foreground
    alpha_mask_2d = alpha_mask.squeeze()
    mask_bool = alpha_mask_2d > 0.5
    if not np.any(mask_bool):
        return "bg_wooden_table.jpg" # Default
        
    fg_pixels = product_img[mask_bool]
    avg_color = np.mean(fg_pixels, axis=0) # BGR
    
    # Calculate aspect ratio
    coords = cv2.findNonZero((alpha_mask_2d * 255).astype(np.uint8))
    x, y, w, h = cv2.boundingRect(coords)
    aspect_ratio = w / float(h)
    
    # Heuristic rules
    if aspect_ratio > 1.3:
        # Wide objects (e.g. textiles, folded clothes, wide bowls)
        return "bg_soft_fabric.jpg"
        
    # Check brightness / color
    # BGR format
    b, g, r = avg_color
    brightness = (r * 299 + g * 587 + b * 114) / 1000
    
    if brightness > 180 or (r > 150 and g > 150 and b < 100): # Bright or Gold/Yellow
        # Likely jewelry, premium items
        return "bg_marble_podium.jpg"
        
    return "bg_wooden_table.jpg" # Rustic / Default

def enhance_image_local(image_bytes: bytes, mime_type: str, filename: str) -> bytes:
    logger.info("=========================================")
    logger.info(f"STARTING TEMPLATE-BASED E-COMMERCE ENHANCEMENT")
    
    start_total = time.time()
    
    try:
        np_arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if img is None:
            raise Exception("Failed to decode image bytes.")
            
        h, w = img.shape[:2]
        
        # 2. Safety Downscale
        max_input_dim = 1024
        if max(h, w) > max_input_dim:
            scale = max_input_dim / max(h, w)
            img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
            h, w = img.shape[:2]

        # 3. U-2-Net Segmentation
        net = get_or_load_u2net()
        img_resized = cv2.resize(img, (320, 320))
        img_rgb = cv2.cvtColor(img_resized, cv2.COLOR_BGR2RGB)
        img_float = img_rgb.astype(np.float32) / 255.0
        
        mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
        std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
        img_normalized = (img_float - mean) / std
        
        blob = cv2.dnn.blobFromImage(img_normalized)
        net.setInput(blob)
        preds = net.forward()
        
        mask = preds[0, 0, :, :]
        mask_min, mask_max = np.min(mask), np.max(mask)
        mask_norm = (mask - mask_min) / (mask_max - mask_min + 1e-8)
        mask_full = cv2.resize(mask_norm, (w, h), interpolation=cv2.INTER_LINEAR)
        
        fg_ratio = np.sum(mask_full > 0.5) / (w * h)
        final_img = img.copy()
        
        if 0.05 < fg_ratio < 0.95:
            # Mask is valid. Apply advanced compositing.
            mask_float = mask_full.astype(np.float32)
            alpha = cv2.GaussianBlur(mask_float, (3, 3), 0)[:, :, np.newaxis]
            
            # Auto-crop the original product
            binary_mask = (mask_float > 0.1).astype(np.uint8)
            x, y, pw, ph = cv2.boundingRect(binary_mask)
            
            product_cropped = img[y:y+ph, x:x+pw]
            alpha_cropped = alpha[y:y+ph, x:x+pw]
            mask_cropped = mask_float[y:y+ph, x:x+pw]
            
            # Product Lighting/Color Enhancement
            lab = cv2.cvtColor(product_cropped, cv2.COLOR_BGR2LAB)
            l, a_ch, b_ch = cv2.split(lab)
            cl = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8)).apply(l)
            product_enhanced = cv2.cvtColor(cv2.merge((cl, a_ch, b_ch)), cv2.COLOR_LAB2BGR)
            
            # 4. Load & Select Background Template
            bg_filename = select_background_template(product_cropped, alpha_cropped)
            bg_path = os.path.join(MODEL_DIR, "backgrounds", bg_filename)
            logger.info(f"Selected Background Template: {bg_filename}")
            
            bg = cv2.imread(bg_path)
            if bg is None:
                raise Exception(f"Failed to load background {bg_path}")
                
            # Resize background to a standard large size
            bg_h, bg_w = 1024, 1024
            bg = cv2.resize(bg, (bg_w, bg_h))
            
            # Calculate placement scale (make product occupy ~50-60% of the scene height/width)
            target_h = int(bg_h * 0.55)
            scale = target_h / float(ph)
            
            target_w = int(pw * scale)
            if target_w > bg_w * 0.8:
                scale = (bg_w * 0.8) / float(pw)
                target_w = int(pw * scale)
                target_h = int(ph * scale)
                
            product_scaled = cv2.resize(product_enhanced, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)
            alpha_scaled = cv2.resize(alpha_cropped, (target_w, target_h), interpolation=cv2.INTER_AREA)[:, :, np.newaxis]
            mask_scaled = cv2.resize(mask_cropped, (target_w, target_h), interpolation=cv2.INTER_AREA)
            
            # Place product in the center-bottom of the frame (typical lifestyle placement)
            offset_x = (bg_w - target_w) // 2
            
            # Adjust offset_y based on template floor height
            # Wood table/marble usually has floor around lower 30%
            floor_y = int(bg_h * 0.85) 
            offset_y = floor_y - target_h
            if offset_y < 0: offset_y = int(bg_h * 0.1)
            
            # 5. Generate Perspective Shadow
            # Project the mask downwards and blur it to simulate soft directional lighting
            shadow_canvas = np.zeros((bg_h, bg_w), dtype=np.float32)
            shadow_canvas[offset_y:offset_y+target_h, offset_x:offset_x+target_w] = mask_scaled
            
            # Shift shadow down and blur
            shift_y = int(target_h * 0.08)
            M = np.float32([[1, 0, 0], [0, 1, shift_y]])
            shifted_shadow = cv2.warpAffine(shadow_canvas, M, (bg_w, bg_h))
            
            # Strong Gaussian Blur for soft shadow
            shadow_blurred = cv2.GaussianBlur(shifted_shadow, (51, 51), 0)
            
            # Apply shadow to background
            shadow_intensity = 0.6 # Max shadow darkness
            shadow_alpha = (shadow_blurred * shadow_intensity)[:, :, np.newaxis]
            shadow_color = np.array([30, 20, 20], dtype=np.float32) # Warm dark shadow
            
            bg_float = bg.astype(np.float32)
            bg_with_shadow = bg_float * (1 - shadow_alpha) + shadow_color * shadow_alpha
            
            # Composite Product over Background
            roi = bg_with_shadow[offset_y:offset_y+target_h, offset_x:offset_x+target_w]
            product_float = product_scaled.astype(np.float32)
            
            blended_roi = product_float * alpha_scaled + roi * (1 - alpha_scaled)
            bg_with_shadow[offset_y:offset_y+target_h, offset_x:offset_x+target_w] = blended_roi
            
            final_img = bg_with_shadow.astype(np.uint8)
        else:
            logger.warning(f"BACKGROUND REMOVAL STATUS: Segmentation failed (ratio {fg_ratio:.1%}). Safe fallback.")
            lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
            l, a_ch, b_ch = cv2.split(lab)
            cl = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8)).apply(l)
            final_img = cv2.cvtColor(cv2.merge((cl, a_ch, b_ch)), cv2.COLOR_LAB2BGR)
            
        # 6. FSRCNN Upscaling
        sr = get_or_load_model()
        logger.info("Starting FSRCNN upscale...")
        upscaled = sr.upsample(final_img)
        
        # 7. Mild Sharpening
        gaussian = cv2.GaussianBlur(upscaled, (0, 0), 2.0)
        upscaled = cv2.addWeighted(upscaled, 1.5, gaussian, -0.5, 0)
        
        # 8. Final safety resize limit
        max_output_dim = 2048
        h_out, w_out = upscaled.shape[:2]
        if max(h_out, w_out) > max_output_dim:
            scale = max_output_dim / max(h_out, w_out)
            upscaled = cv2.resize(upscaled, (int(w_out * scale), int(h_out * scale)), interpolation=cv2.INTER_AREA)
            
        success, encoded = cv2.imencode('.jpg', upscaled, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        if not success:
            raise Exception("Failed to encode final image.")
            
        logger.info(f"TOTAL PROCESSING TIME: {time.time() - start_total:.2f}s")
        return encoded.tobytes()
        
    except Exception as e:
        logger.error(f"Local AI enhancement failed: {str(e)}")
        raise Exception(f"Local AI enhancement failed: {str(e)}")
