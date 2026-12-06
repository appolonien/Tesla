#!/usr/bin/env python3
"""
Tesla Wrap Studio - Local Server & Official Compliance Validator
Serves the web application, official Tesla Model 3 templates/examples,
and validates/exports wraps into the Wraps/ directory.
"""

import base64
import io
import json
import os
import re
import unicodedata
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

from PIL import Image

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
REPO_ROOT = BASE_DIR.parent
WRAPS_DIR = REPO_ROOT / "Wraps"
CUSTOM_WRAPS_DIR = Path("/home/antigravity/custom-wraps")
DEFAULT_MODEL = "model3"
MAX_FILE_BYTES = 1_048_576  # 1 MB strict Tesla limit
MAX_NAME_LEN = 30
EXPECTED_SIZE = (1024, 1024)


def sanitize_filename(raw_name: str) -> str:
    """Sanitize filename to match Tesla rules: alphanumeric, _, -, spaces, max 30 chars."""
    # Remove .png extension if provided
    name = re.sub(r"\.png$", "", raw_name.strip(), flags=re.IGNORECASE)
    # Normalize unicode accents (é -> e, etc.)
    name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    # Keep only allowed characters
    name = re.sub(r"[^a-zA-Z0-9 _-]", "_", name)
    # Collapse multiple spaces/underscores
    name = re.sub(r"\s+", " ", name).strip()
    if not name:
        name = "Mon_Wrap_Model3"
    return name[:MAX_NAME_LEN].strip()


def optimize_png_under_limit(img: Image.Image, max_bytes: int = MAX_FILE_BYTES) -> bytes:
    """Encode RGBA image as PNG, optimizing/quantizing if needed to stay <= 1 MB."""
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    data = buf.getvalue()
    if len(data) <= max_bytes:
        return data

    # Try quantized palette with alpha (256 colors) to preserve crispness under 1 MB
    quantized = img.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    buf2 = io.BytesIO()
    quantized.save(buf2, format="PNG", optimize=True)
    data2 = buf2.getvalue()
    if len(data2) <= max_bytes:
        return data2

    # Further reduce palette if still above 1 MB
    for colors in (192, 128, 64):
        q = img.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
        b = io.BytesIO()
        q.save(b, format="PNG", optimize=True)
        d = b.getvalue()
        if len(d) <= max_bytes:
            return d
    return data2


class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def log_message(self, format, *args):
        # Quiet clean logging
        pass

    def send_json(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = unquote(self.path.split("?")[0])

        if path == "/api/model-info":
            model_dir = CUSTOM_WRAPS_DIR / DEFAULT_MODEL
            examples_dir = model_dir / "example"
            examples = []
            if examples_dir.is_dir():
                for f in sorted(examples_dir.glob("*.png")):
                    examples.append({
                        "name": f.stem.replace("_", " "),
                        "filename": f.name,
                        "url": f"/assets/examples/{f.name}",
                    })
            self.send_json(200, {
                "model": DEFAULT_MODEL,
                "label": "Tesla Model 3 (2021 / Pré-2024)",
                "width": EXPECTED_SIZE[0],
                "height": EXPECTED_SIZE[1],
                "maxBytes": MAX_FILE_BYTES,
                "maxNameLen": MAX_NAME_LEN,
                "templateUrl": "/assets/template.png",
                "vehicleImageUrl": "/assets/vehicle_image.png",
                "examples": examples,
                "wrapsDir": str(WRAPS_DIR),
            })
            return

        if path == "/assets/template.png":
            tpl = CUSTOM_WRAPS_DIR / DEFAULT_MODEL / "template.png"
            if not tpl.is_file():
                tpl = REPO_ROOT / "assets" / "template.png"
            return self._serve_file(tpl, "image/png")

        if path == "/assets/vehicle_image.png":
            return self._serve_file(CUSTOM_WRAPS_DIR / DEFAULT_MODEL / "vehicle_image.png", "image/png")

        if path == "/assets/tesla_model_3.glb":
            return self._serve_file(REPO_ROOT / "assets" / "tesla_model_3.glb", "model/gltf-binary")

        if path.startswith("/assets/examples/"):
            fname = os.path.basename(path)
            return self._serve_file(CUSTOM_WRAPS_DIR / DEFAULT_MODEL / "example" / fname, "image/png")

        if path.startswith("/wraps/"):
            fname = os.path.basename(path)
            return self._serve_file(WRAPS_DIR / fname, "image/png", download=True)

        super().do_GET()

    def do_POST(self):
        path = unquote(self.path.split("?")[0])
        if path == "/api/export":
            self._handle_export()
            return
        self.send_json(404, {"error": "Endpoint not found"})

    def _serve_file(self, file_path: Path, content_type: str, download: bool = False):
        if not file_path.is_file():
            self.send_json(404, {"error": f"File not found: {file_path.name}"})
            return
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        if download:
            self.send_header("Content-Disposition", f'attachment; filename="{file_path.name}"')
        self.end_headers()
        self.wfile.write(data)

    def _handle_export(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            payload = json.loads(raw.decode("utf-8"))

            raw_name = payload.get("filename", "Mon_Wrap_Model3")
            data_url = payload.get("imageData", "")
            if "," not in data_url:
                self.send_json(400, {"error": "Données d'image invalides."})
                return

            b64_data = data_url.split(",", 1)[1]
            img_bytes = base64.b64decode(b64_data)
            img = Image.open(io.BytesIO(img_bytes)).convert("RGBA")

            # Enforce exact 1024x1024 dimensions
            resized = False
            if img.size != EXPECTED_SIZE:
                img = img.resize(EXPECTED_SIZE, Image.Resampling.LANCZOS)
                resized = True

            # Sanitize filename
            clean_name = sanitize_filename(raw_name)
            final_filename = f"{clean_name}.png"

            # Optimize PNG under 1 MB
            png_bytes = optimize_png_under_limit(img, MAX_FILE_BYTES)
            size_bytes = len(png_bytes)

            WRAPS_DIR.mkdir(parents=True, exist_ok=True)
            out_path = WRAPS_DIR / final_filename
            out_path.write_bytes(png_bytes)

            self.send_json(200, {
                "ok": True,
                "filename": final_filename,
                "cleanName": clean_name,
                "wasRenamed": clean_name != re.sub(r"\.png$", "", raw_name.strip(), flags=re.IGNORECASE),
                "wasResized": resized,
                "width": EXPECTED_SIZE[0],
                "height": EXPECTED_SIZE[1],
                "sizeBytes": size_bytes,
                "sizeKB": round(size_bytes / 1024, 1),
                "underLimit": size_bytes <= MAX_FILE_BYTES,
                "savedPath": str(out_path),
                "downloadUrl": f"/wraps/{final_filename}",
            })
        except Exception as exc:
            self.send_json(500, {"error": f"Erreur lors de l'export : {exc}"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8765"))
    server = ThreadingHTTPServer(("0.0.0.0", port), StudioHandler)
    print(f"Tesla Wrap Studio running on http://localhost:{port}", flush=True)
    server.serve_forever()
