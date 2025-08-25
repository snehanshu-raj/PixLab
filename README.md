# PixLab: Image Playground (FastAPI + Vanilla JS)

PixLab is a simple web app for experimenting with basic image processing operations. Upload an image and try out RGB channel splitting, negative (inversion), grayscale (average/luminosity), brightness, contrast, and JPEG compression: all in your browser with a FastAPI backend.

---

## Features

- **RGB Channel Split:** View the Red, Green, and Blue channels separately.
- **Negative (Inversion):** Invert image colors (`pixel = 255 - pixel`).
- **Grayscale:** Convert to grayscale using either Average or Luminosity methods.
- **Brightness & Contrast:** Adjust brightness (range: -100 to 100) and contrast (range: 0.5 to 2.0).
- **JPEG Compression:** Compress images with adjustable quality (10–100%).
- **Image Stats:** See file name, size, dimensions, and format.
- **PNG/JPEG Support:** Works with common image formats; all API responses are PNG base64.

> **Note:** Each transform applies to the original uploaded image (not chained).

---

## Project Structure

```
PixLab/
├── backend/
│   ├── main.py              # FastAPI backend with image processing endpoints
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html           # Main HTML page
│   ├── app.js               # Frontend logic (Vanilla JS)
│   └── styles.css           # Styling (CSS)
└── README.md                # Project documentation
```

---

## Getting Started

### 1. Backend Setup

1. **Install dependencies:**
    ```bash
    cd backend
    python -m venv .venv
    source .venv/bin/activate   
    pip install -r requirements.txt
    ```

2. **Run the FastAPI server:**
    ```bash
    uvicorn main:app --reload --port 8000
    ```
    or
    ```
    cd backend
    python3 main.py
    ```
    The API will be available at [http://127.0.0.1:8000](http://127.0.0.1:8000).

---

### 2. Frontend Setup

- **Quickest:**  
  Open `frontend/index.html` directly in your browser (double-click it).

- **Optional (serve via HTTP):**
    ```bash
    cd frontend
    python -m http.server 5173
    ```
    Then open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

---

## API Endpoints

- `POST /api/rgb_channels`  
  **Input:** Image file  
  **Output:** Base64 PNGs for R, G, B channels

- `POST /api/transform`  
  **Input:**  
    - `operation`: `"negative"`, `"grayscale"`, or `"brightness_contrast"`
    - `file`: Image file  
    - `grayscale_method`: `"average"` or `"luminosity"` (for grayscale)
    - `brightness`: `-100` to `100` (for brightness/contrast)
    - `contrast`: `0.5` to `2.0` (for brightness/contrast)  
  **Output:** Base64 PNG of transformed image

- `POST /compress`  
  **Input:**  
    - `file`: Image file  
    - `quality`: JPEG quality (10–100)  
  **Output:** JPEG image (as file download)

---

## Grayscale Methods

- **Average:**  
  `gray = (R + G + B) / 3`
- **Luminosity:**  
  `gray = 0.21 * R + 0.72 * G + 0.07 * B` (perceptual weighting)

---

## Notes

- All transforms are stateless and always use the original uploaded image.
- CORS is enabled for local development.
- All API responses (except compression) are PNG images encoded as base64 strings.

---