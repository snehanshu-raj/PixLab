from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.responses import StreamingResponse
from typing import Optional
import numpy as np
from PIL import Image
import io
import base64
import uvicorn

app = FastAPI(title="Image Playground API")

# CORS for simple local dev (frontend opened via file:// or localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def read_image_bytes_to_numpy(data: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(data)).convert("RGB")
    return np.array(img)

def np_to_base64_img(img_np: np.ndarray) -> str:
    img_pil = Image.fromarray(img_np.astype(np.uint8))
    buf = io.BytesIO()
    img_pil.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("utf-8")

@app.post("/compress")
async def compress_image(file: UploadFile = File(...), quality: int = Form(80)):
    image = Image.open(file.file)
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=quality)
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="image/jpeg")

@app.post("/api/rgb_channels")
async def rgb_channels(file: UploadFile = File(...)):
    data = await file.read()
    img = read_image_bytes_to_numpy(data)  # H x W x 3

    r = np.zeros_like(img)
    g = np.zeros_like(img)
    b = np.zeros_like(img)

    r[..., 0] = img[..., 0]
    g[..., 1] = img[..., 1]
    b[..., 2] = img[..., 2]

    return JSONResponse({
        "r": np_to_base64_img(r),
        "g": np_to_base64_img(g),
        "b": np_to_base64_img(b),
    })

@app.post("/api/transform")
async def transform(
    operation: str = Form(...),
    file: UploadFile = File(...),
    grayscale_method: Optional[str] = Form(None),  # "average" or "luminosity"
    brightness: Optional[int] = Form(0),          # -100..100
    contrast: Optional[float] = Form(1.0)         # 0.5..2.0 typical
):
    data = await file.read()
    img = read_image_bytes_to_numpy(data)

    if operation == "negative":
        out = 255 - img

    elif operation == "grayscale":
        if grayscale_method not in {"average", "luminosity"}:
            grayscale_method = "luminosity"
        r, g, b = img[..., 0], img[..., 1], img[..., 2]
        if grayscale_method == "average":
            gray = np.mean(img, axis=2)
        else:
            # standard luminance approximation
            gray = 0.21 * r + 0.72 * g + 0.07 * b
        gray = np.clip(gray, 0, 255).astype(np.uint8)
        out = np.stack([gray, gray, gray], axis=2)

    elif operation == "brightness_contrast":
        # Apply contrast then brightness: out = clip(contrast * img + brightness)
        # brightness expected in [-100, 100], contrast around [0.5, 2.0]
        c = float(contrast)
        b = float(brightness)
        out = c * img.astype(np.float32) + b
        out = np.clip(out, 0, 255).astype(np.uint8)
    else:
        return JSONResponse({"error": "Unknown operation"}, status_code=400)

    return JSONResponse({"image": np_to_base64_img(out)})

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)