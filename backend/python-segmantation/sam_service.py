import torch
import cv2
import os
import numpy as np
from PIL import Image
from segment_anything import sam_model_registry, SamAutomaticMaskGenerator

# Load SAM model on startup
MODEL_TYPE = "vit_h"  # can be vit_h / vit_l / vit_b
MODEL_PATH = "models/sam_vit_h_4b8939.pth"  # download pretrained weights
MODEL_URL = "https://dl.fbaipublicfiles.com/segment_anything/sam_vit_h_4b8939.pth"

if not os.path.exists(MODEL_PATH):
    print("Downloading SAM weights...")
    os.makedirs("models", exist_ok=True)
    # urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
    print("Download complete!")


print("Loading SAM model...")
device = "cuda" if torch.cuda.is_available() else "cpu"
sam = sam_model_registry[MODEL_TYPE](checkpoint=MODEL_PATH)
sam.to(device=device)

mask_generator = SamAutomaticMaskGenerator(sam)
print("SAM model loaded successfully.")

def segment_image(input_path: str, output_path: str):
    """Run segmentation on an image and save mask overlay"""
    image = cv2.imread(input_path)
    image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    masks = mask_generator.generate(image_rgb)

    masks = sorted(masks, key=lambda x: x['area'], reverse=True)
    main_mask = masks[0]["segmentation"]

    # Create transparent RGBA image
    h, w = main_mask.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)

    # Fill object in white, background stays transparent
    rgba[main_mask] = [255, 255, 255, 255]   # white object
    rgba[~main_mask] = [0, 0, 0, 0]          # transparent background

    # Save PNG with transparency
    Image.fromarray(rgba).save(output_path, "PNG")

    return output_path


def segment_image_multi(input_path: str, min_area_ratio: float = 0.045):
    """
    Run segmentation on an image and return masks for large objects only.
    min_area_ratio = percentage of image area to consider as minimum object size.
    """
    import cv2

    image = cv2.imread(input_path)
    image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Calculate dynamic min_area
    h, w = image.shape[:2]
    total_area = h * w
    min_area = int(total_area * min_area_ratio)

    print(f"[DEBUG] Image size: {w}x{h}, total_area={total_area}, min_area={min_area}")

    masks = mask_generator.generate(image_rgb)

    # Filter masks by area
    filtered_masks = [m for m in masks if m.get("area", 0) >= min_area]

    print(f"[DEBUG] Kept {len(filtered_masks)} / {len(masks)} masks")

    return filtered_masks
