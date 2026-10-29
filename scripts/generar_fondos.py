# -*- coding: utf-8 -*-
"""
Genera los 3 fondos del composer (900x1200, >= 900x1200 segun §F.4/§G.2).
Sin red: solo PIL (Pillow) + numpy.

Salida:
  assets/fondos/pergamino.jpg
  assets/fondos/nocturna.jpg
  assets/fondos/oro.jpg

NOTA: los TTF de Cormorant Garamond (OFL, Google Fonts) NO se generan aqui;
requieren descarga de red (ver README / desviaciones).
"""
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ANCHO, ALTO = 900, 1200


def carpeta_fondos() -> str:
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    d = os.path.join(raiz, "assets", "fondos")
    os.makedirs(d, exist_ok=True)
    return d


def ruido_escala(base: Image.Image, cantidad: float, semilla: int) -> Image.Image:
    """Ruido de valor (suave) vectorizado, superpuesto a base."""
    rng = np.random.default_rng(semilla)
    w, h = base.size
    pequeña = rng.integers(0, 256, size=(h // 12 + 2, w // 12 + 2), dtype=np.uint8)
    img = np.asarray(base.convert("L"), dtype=np.float32)
    noise_small = Image.fromarray(pequeña, mode="L").resize((w, h), Image.BICUBIC)
    noise = (np.asarray(noise_small, dtype=np.float32) - 128.0) * cantidad
    base_arr = np.asarray(base, dtype=np.float32)
    out = base_arr + noise[:, :, None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def grano_fino(img: Image.Image, semilla: int, cantidad: int = 8) -> Image.Image:
    rng = np.random.default_rng(semilla)
    arr = np.asarray(img, dtype=np.float32)
    deltas = rng.integers(-cantidad, cantidad + 1, size=arr.shape, dtype=np.int16).astype(np.float32)
    out = np.clip(arr + deltas, 0, 255).astype(np.uint8)
    return Image.fromarray(out)


def viñeta(img: Image.Image, fuerza: float, semilla: int) -> Image.Image:
    w, h = img.size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - w / 2, yy - h / 2) / np.hypot(w / 2, h / 2)
    grad = np.clip(d, 0, 1) ** 1.4 * 255 * fuerza
    grad = np.asarray(
        Image.fromarray(grad.astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(30)),
        dtype=np.float32,
    )
    base_arr = np.asarray(img, dtype=np.float32)
    oscuro = np.zeros_like(base_arr)
    out = base_arr * (1.0 - grad[:, :, None] / 255.0 * 0.6)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def mancha(img: Image.Image, semilla: int, tono_base, alpha: float) -> Image.Image:
    """Manchas suaves irregulares."""
    random.seed(semilla)
    capa = Image.new("RGB", img.size, (0, 0, 0))
    draw = ImageDraw.Draw(capa)
    for _ in range(26):
        x = random.randrange(0, img.width)
        y = random.randrange(0, img.height)
        rx = random.randrange(60, 220)
        ry = random.randrange(50, 180)
        t = tono_base
        v = random.randint(-18, 18)
        draw.ellipse([x - rx, y - ry, x + rx, y + ry], fill=(t[0] + v, t[1] + v, t[2] + v))
    capa = capa.filter(ImageFilter.GaussianBlur(60))
    return Image.blend(img, capa, alpha)


def fibra(img: Image.Image, semilla: int) -> Image.Image:
    random.seed(semilla)
    capa = Image.new("RGB", img.size, (0, 0, 0))
    draw = ImageDraw.Draw(capa)
    for _ in range(1200):
        x = random.randrange(0, img.width)
        y = random.randrange(0, img.height)
        long_ = random.randint(6, 26)
        ang = random.uniform(0, 3.14159)
        dx = np.cos(ang) * long_
        dy = np.sin(ang) * long_ * 0.25
        tono = random.randint(90, 150)
        draw.line([(x, y), (x + int(dx), y + int(dy))], fill=(tono, tono - 10, tono - 30), width=1)
    capa = capa.filter(ImageFilter.GaussianBlur(0.7))
    return Image.blend(img, capa, 0.15)


def borde_envejecido(img: Image.Image) -> Image.Image:
    capa = Image.new("L", img.size, 0)
    draw = ImageDraw.Draw(capa)
    for i in range(50):
        m = i
        alpha = max(0, 80 - i)
        draw.rectangle([m, m, img.width - m, img.height - m], outline=alpha)
    capa = capa.filter(ImageFilter.GaussianBlur(14))
    oscura = Image.new("RGB", img.size, (58, 42, 22))
    return Image.composite(oscura, img, capa.point(lambda v: min(255, v // 2)))


def gradiente_vertical(colorarriba, colorabajo) -> Image.Image:
    top = np.array(colorarriba, dtype=np.float32)
    bot = np.array(colorabajo, dtype=np.float32)
    t = np.linspace(0, 1, ALTO)[:, None]
    col = (top[None, :] * (1 - t) + bot[None, :] * t).astype(np.uint8)
    arr = np.repeat(col[:, None, :], ANCHO, axis=1)
    return Image.fromarray(arr)


def crear_pergamino() -> Image.Image:
    img = gradiente_vertical((246, 239, 222), (238, 228, 205))
    img = ruido_escala(img, 0.4, 11)
    img = grano_fino(img, 12)
    img = mancha(img, 13, (150, 132, 100), 0.30)
    img = fibra(img, 14)
    img = borde_envejecido(img)
    img = viñeta(img, 0.55, 16)
    img = ImageEnhance.Brightness(img).enhance(1.03)
    return img


def crear_nocturna() -> Image.Image:
    img = gradiente_vertical((24, 30, 42), (10, 13, 19))
    img = ruido_escala(img, 0.5, 21)
    img = grano_fino(img, 22)
    # estrellas sutiles
    random.seed(23)
    draw = ImageDraw.Draw(img)
    for _ in range(110):
        x = random.randrange(ANCHO)
        y = random.randrange(ALTO)
        brillo = random.randint(50, 120)
        r = random.random()
        if r < 0.1:
            draw.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(brillo + 60, brillo + 60, min(255, brillo + 80)))
        else:
            draw.point((x, y), fill=(brillo, brillo, min(255, brillo + 15)))
    img = viñeta(img, 0.9, 24)
    return img


def crear_oro() -> Image.Image:
    yy, xx = np.mgrid[0:ALTO, 0:ANCHO].astype(np.float32)
    d = np.hypot(xx - ANCHO / 2, yy - ALTO / 2) / np.hypot(ANCHO / 2, ALTO / 2)
    d = np.clip(d, 0, 1)
    r = 226 - 74 * d
    g = 186 - 92 * d
    b = 116 - 70 * d
    arr = np.stack([r, g, b], axis=-1).astype(np.uint8)
    img = Image.fromarray(arr)
    img = ruido_escala(img, 0.5, 31)
    img = grano_fino(img, 32, cantidad=10)
    img = mancha(img, 33, (120, 84, 30), 0.25)
    img = viñeta(img, 0.65, 34)
    img = ImageEnhance.Contrast(img).enhance(1.05)
    return img


def main() -> None:
    d = carpeta_fondos()
    trabajos = [
        ("pergamino.jpg", crear_pergamino),
        ("nocturna.jpg", crear_nocturna),
        ("oro.jpg", crear_oro),
    ]
    for nombre, fn in trabajos:
        img = fn()
        assert img.size == (ANCHO, ALTO), img.size
        ruta = os.path.join(d, nombre)
        img.save(ruta, "JPEG", quality=88)
        print(f"OK  {ruta}  ({ANCHO}x{ALTO}, {os.path.getsize(ruta)//1024} KB)")


if __name__ == "__main__":
    main()
