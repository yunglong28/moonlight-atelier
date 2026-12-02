"""Re-sample the original Atlas cuts after editing their SVG drawings."""
from pathlib import Path
import base64, json, subprocess
root = Path(__file__).resolve().parents[2]
specs = {
    "open-palm": (160,96), "hour-slip": (104,62), "transfer-arrow": (80,80),
    "ink-stamp": (144,96)
}
out = {}
for name,(w,h) in specs.items():
    source = root / "site" / "cuts" / (name+".svg")
    gray = subprocess.check_output(["magick",str(source),"-resize",f"{w}x{h}!","-colorspace","gray","-depth","8","gray:-"])
    assert len(gray)==w*h
    out[name]=dict(source="cut-"+name,title=name.replace("-"," "),w=w,h=h,
        rect=[0,0,480,320] if name=="ink-stamp" else [0,0,w,h],threshold=120,
        gray=base64.b64encode(gray).decode())
(root/"make"/"signs"/"patches.json").write_text(json.dumps(out,separators=(",",":"))+"\n")
