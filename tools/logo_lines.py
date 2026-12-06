# Карта знака BIZCORE для поля линий: буква B с рельефом вместо портрета.
# R — толщина линий в светлой теме, G — рельеф, B — толщина в тёмной теме.
# Запуск из корня проекта: python tools/logo_lines.py, затем python tools/portrait_still.py
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1068, 990  # пропорции рамки фигуры на первом экране (356 × 330)
S, N = 220, 120  # точек на линии и линий
font = ImageFont.truetype("tools/fonts/Geologica-800.ttf", 860)

img = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(img)
l, t, r, b = d.textbbox((0, 0), 'B', font=font)
d.text(((W - (r - l)) / 2 - l + 20, (H - (b - t)) / 2 - t), 'B', font=font, fill=255)
m = np.asarray(img).astype(float) / 255

# рельеф: размытая буква, края мягко поднимаются к середине штриха
rel = np.asarray(img.filter(ImageFilter.GaussianBlur(26))).astype(float) / 255
rel = rel / rel.max()
# свет сверху слева: грань к свету светлее, от света темнее
gy, gx = np.gradient(rel)
k = np.hypot(gx, gy).max() or 1
shade = np.clip(0.5 + (gx * 0.6 + gy * 0.8) / k * 0.9, 0, 1)
soft = np.asarray(img.filter(ImageFilter.GaussianBlur(3))).astype(float) / 255
light = soft * (0.5 + 0.42 * shade)  # светлая тема: тёмные линии толще там, где тень
dark = soft * (0.5 + 0.42 * (1 - shade))  # тёмная тема: светлые линии толще там, где свет

out = np.stack([light, rel * 0.36 / 0.8, dark], -1)
Image.fromarray((out * 255).round().astype(np.uint8), 'RGB').resize((S, N), Image.LANCZOS).save('public/lines/portrait.png')
print('ok')
