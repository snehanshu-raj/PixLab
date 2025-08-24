# Image Playground (FastAPI + Vanilla JS)

A tiny demo app to try basic vision transforms on an uploaded image:

- RGB Channel Split (show R/G/B separately)
- Negative (Inversion): `pixel = 255 - pixel`
- Grayscale (Average or Luminosity)
- Brightness & Contrast sliders

> For simplicity, each transform applies to the **original** image you uploaded (not chained).

## Running the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Running the frontend

Simply open `frontend/index.html` in your browser (double-click it).  
The page will call the API at `http://127.0.0.1:8000`. CORS is enabled for local use.

If you want to serve the frontend via a simple server (optional):

```bash
# from the frontend directory
python -m http.server 5173
# then open http://127.0.0.1:5173
```

## Notes

- Works with PNG/JPEG. All responses are PNG base64.
- Grayscale methods:
  - **Average**: `(R+G+B)/3`
  - **Luminosity**: `0.21*R + 0.72*G + 0.07*B`
- Brightness is in `[-100, 100]`, Contrast typically `[0.5, 2.0]`.

Enjoy!