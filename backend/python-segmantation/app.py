from fastapi import FastAPI, UploadFile, File,Form,HTTPException
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
import uuid
import os,io
import uvicorn
import base64
from PIL import Image
from enum import Enum
import numpy as np
from sam_service import segment_image, segment_image_multi

app = FastAPI(title="Image Segmentation Service", 
              description="API for segmenting images using SAM", 
              version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
RESULT_DIR = "results"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)

class ReturnType(str, Enum):
    MASK = "mask"
    CUTOUT = "cutout"

@app.get("/")
def health_check():
    return {"status": "ok", "message": "SAM segmentation service running"}

# @app.post("/segment")
# async def segment(file: UploadFile = File(..., description="Image file to segment"),return_type: str = Form(ReturnType.MASK, description="Type of result to return")):
#     try:
#         file_id = str(uuid.uuid4())
#         input_path = os.path.join(UPLOAD_DIR, f"{file_id}.png")
#         mask_path = os.path.join(RESULT_DIR, f"{file_id}_mask.png")
#         cutout_path = os.path.join(RESULT_DIR, f"{file_id}_cutout.png")

#         with open(input_path, "wb") as f:
#             f.write(await file.read())

#         segment_image(input_path, mask_path)

#         mask_img = Image.open(mask_path).convert("L")  # grayscale
#         mask_np = np.array(mask_img) > 128            # boolean mask

#         if return_type == "cutout":
#             # Open original image
#             image = Image.open(input_path).convert("RGBA")

#             # Convert mask to RGBA
#             mask_rgba = Image.fromarray((mask_np * 255).astype(np.uint8), mode="L")

#             # Apply mask → transparent background
#             result = Image.new("RGBA", image.size, (0, 0, 0, 0))
#             result.paste(image, (0, 0), mask_rgba)

#             # Save cutout
#             result.save(cutout_path, format="PNG")

#             # Convert to base64
#             buf = io.BytesIO()
#             result.save(buf, format="PNG")
#             buf.seek(0)
#             cutout_base64 = base64.b64encode(buf.read()).decode("utf-8")

#             return {
#                 "file_id": file_id,
#                 "cutout_file_url": f"/results/{file_id}_cutout.png",
#                 "cutout_base64": cutout_base64[:100] + "..."
#             }

#         else:  # return raw mask
#             with open(mask_path, "rb") as mask_file:
#                 mask_base64 = base64.b64encode(mask_file.read()).decode("utf-8")

#             return {
#                 "file_id": file_id,
#                 "mask_file_url": f"/results/{file_id}_mask.png",
#                 "message": "Mask generated successfully"
#             }

#     except Exception as e:
#         return JSONResponse(content={"error": str(e)}, status_code=500)

@app.post("/segment")
async def segment(
    file: UploadFile = File(...),
    return_type: str = Form("mask")  # "mask" or "cutout"
):
    try:
        file_id = str(uuid.uuid4())
        input_path = os.path.join(UPLOAD_DIR, f"{file_id}.png")

        with open(input_path, "wb") as f:
            f.write(await file.read())

        # Run segmentation → generate multiple masks
        masks = segment_image_multi(input_path)

        objects = []

        for idx, mask in enumerate(masks):
            mask_array = mask["segmentation"]
            mask_filename = f"{file_id}_obj{idx}_mask.png"
            cutout_filename = f"{file_id}_obj{idx}_cutout.png"
            mask_path = os.path.join(RESULT_DIR, mask_filename)
            cutout_path = os.path.join(RESULT_DIR, cutout_filename)

            # Save mask image
            mask_img = Image.fromarray((mask_array.astype(np.uint8)*255))
            mask_img.save(mask_path)

            if return_type == "cutout":
                # Apply mask to original image
                image = Image.open(input_path).convert("RGBA")
                mask_rgba = Image.fromarray((mask_array.astype(np.uint8) * 255), mode="L")

                result = Image.new("RGBA", image.size, (0, 0, 0, 0))
                result.paste(image, (0, 0), mask_rgba)
                result.save(cutout_path, format="PNG")

                # Convert to base64 (short preview)
                buf = io.BytesIO()
                result.save(buf, format="PNG")
                buf.seek(0)
                cutout_base64 = base64.b64encode(buf.read()).decode("utf-8")

                objects.append({
                    "object_id": idx,
                    "mask_file_url": f"/results/{mask_filename}",
                    "cutout_file_url": f"/results/{cutout_filename}",
                })
            else:
                with open(mask_path, "rb") as mask_file:
                    mask_base64 = base64.b64encode(mask_file.read()).decode("utf-8")

                objects.append({
                    "object_id": idx,
                    "mask_file_url": f"/results/{mask_filename}"
                })

        return {"file_id": file_id, "objects": objects}

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

from fastapi.staticfiles import StaticFiles
app.mount("/results", StaticFiles(directory="results"), name="results")

@app.get("/result/{file_id}")
def get_result(file_id: str, result_type: ReturnType = ReturnType.MASK):
    """Get segmentation result by file ID"""
    try:
        if result_type == ReturnType.MASK:
            file_path = os.path.join(RESULT_DIR, f"{file_id}_mask.png")
        else:
            file_path = os.path.join(RESULT_DIR, f"{file_id}_cutout.png")
            
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Result not found")
            
        return FileResponse(file_path)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=5003, reload=True)