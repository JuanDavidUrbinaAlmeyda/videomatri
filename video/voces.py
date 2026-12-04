# Genera un mp3 por cada línea de guion.json en public/voz/ y escribe las duraciones en src/duraciones.json.
# Uso: python voces.py [id ...]   (sin ids regenera todo)
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts

AQUI = Path(__file__).parent
VOCES = {"A": ("es-MX-DaliaNeural", "-4%"), "C": ("en-US-BrianMultilingualNeural", "-4%")}
# Solo para la voz; los subtítulos conservan la ortografía real.
PRONUNCIA = {"Buster": "Báster", "Jhon": "Yon"}

async def main():
    guion = json.loads((AQUI / "guion.json").read_text(encoding="utf-8"))
    solo = set(sys.argv[1:])
    salida = AQUI / "public" / "voz"
    salida.mkdir(parents=True, exist_ok=True)
    dur = {}
    for l in guion:
        mp3 = salida / f"{l['id']}.mp3"
        if not solo or l["id"] in solo or not mp3.exists():
            voz, rate = VOCES[l["voz"]]
            texto = l["texto"]
            for k, v in PRONUNCIA.items():
                texto = texto.replace(k, v)
            await edge_tts.Communicate(texto, voz, rate=rate).save(str(mp3))
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                           capture_output=True, text=True).stdout.strip()
        dur[l["id"]] = round(float(d), 2)
    (AQUI / "src" / "duraciones.json").write_text(json.dumps(dur, indent=1), encoding="utf-8")
    for e in sorted({l["escena"] for l in guion}):
        print(f"escena {e}: {sum(dur[l['id']] for l in guion if l['escena'] == e):.1f}s")
    print(f"total voz: {sum(dur.values()):.1f}s")

asyncio.run(main())
