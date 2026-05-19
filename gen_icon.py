import os
import sys
import subprocess

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image, ImageDraw, ImageFont

os.makedirs("assets/icons", exist_ok=True)

img = Image.new('RGB', (128, 128), color='#121212')
draw = ImageDraw.Draw(img)

# Center record
record_size = 84
rx, ry = (128 - record_size) // 2, (128 - record_size) // 2
draw.ellipse([rx, ry, rx + record_size, ry + record_size], fill='#1A1A1A')

# Center dot
dot_size = 12
dx, dy = (128 - dot_size) // 2, (128 - dot_size) // 2
draw.ellipse([dx, dy, dx + dot_size, dy + dot_size], fill='#1DB954')

# Text
text = "SP"
try:
    font = ImageFont.truetype("arialbd.ttf", 22)
except Exception:
    font = ImageFont.load_default()

try:
    bbox = draw.textbbox((0,0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
except AttributeError:
    tw, th = draw.textsize(text, font=font)

# Place text in the top half of the record
draw.text(((128 - tw) // 2, 34 - th // 2), text, font=font, fill='white')

# Equalizer bars
bars = [
    (108, 16),
    (113, 28),
    (118, 18),
    (123, 24)
]
for x, h in bars:
    draw.rectangle([x, 64 - h//2, x + 2, 64 + h//2], fill='#1DB954')

# Bottom right dot (8px)
draw.ellipse([116, 116, 124, 124], fill='#1DB954')

img.save("assets/icons/icon128_alt.png")
print("Saved to assets/icons/icon128_alt.png")
