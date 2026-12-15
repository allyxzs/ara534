#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): varal de cartões de
vocabulário; o GIF destaca um cartão por quadro (dados reais da demo)."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

CARTOES = [("apple", "maçã", True), ("bread", "pão", True), ("coffee", "café", False),
           ("train", "trem", True), ("ticket", "passagem", False), ("map", "mapa", False),
           ("morning", "manhã", True), ("tomorrow", "amanhã", False), ("yesterday", "ontem", True),
           ("book", "livro", False), ("question", "pergunta", True), ("answer", "resposta", False)]


def fonte(p, tam):
    return ImageFont.truetype(p, tam)


def cena(destacado):
    img = Image.new("RGB", (820, 460), (243, 233, 210))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 330, 820, 460], fill=(233, 220, 192))
    d.text((36, 26), "Idiomas", font=fonte(SANS_B, 32), fill=(51, 48, 42))
    d.text((36, 66), "ARA 534 · 12 cartões · 6 vencidos hoje · revisão espaçada SM-2",
           font=fonte(SANS, 17), fill=(138, 122, 92))
    for fila in range(2):
        y_corda = 112 + fila * 158
        pontos = [(x, y_corda + 16 * math.sin(math.pi * x / 820)) for x in range(16, 805, 16)]
        d.line(pontos, fill=(138, 122, 92), width=3)
        for col in range(6):
            i = fila * 6 + col
            frente, verso, vencido = CARTOES[i]
            x = 36 + col * 128
            y = y_corda + 16 * math.sin(math.pi * (x + 54) / 820) + 14
            if i == destacado:
                y += 10
            contorno = (192, 57, 43) if vencido else (216, 201, 168)
            largura = 4 if i == destacado else 2
            d.rounded_rectangle([x, y, x + 108, y + 118], 5, fill=(255, 253, 244),
                                outline=contorno, width=largura)
            d.rounded_rectangle([x + 46, y - 18, x + 62, y + 14], 3, fill=(217, 164, 65))
            d.line([x + 48, y - 2, x + 60, y - 2], fill=(138, 95, 26), width=3)
            tam = 19 if len(frente) <= 7 else 15
            d.text((x + 54, y + 34), frente, font=fonte(SANS_B, tam), fill=(51, 48, 42), anchor="ma")
            if i == destacado:
                d.text((x + 54, y + 66), verso, font=fonte(SANS_B, 17), fill=(192, 57, 43), anchor="ma")
                d.text((x + 54, y + 94), "sei ✓", font=fonte(SANS, 14), fill=(46, 125, 107), anchor="ma")
            else:
                d.text((x + 54, y + 82), "clique p/ virar", font=fonte(SANS, 11), fill=(179, 165, 130), anchor="ma")
    d.text((36, 436), "Contorno vermelho = vencido hoje · local e privado, porta 127.0.0.1:5340",
           font=fonte(SANS, 15), fill=(138, 122, 92))
    return img


def main():
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    cena(0).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [cena(i) for i in range(12)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("assets gerados: print.png, demo.gif (12 quadros)")


if __name__ == "__main__":
    main()
