"""Pull each cut-out's alpha edge in a few px so projection never samples the white fringe.  python erode_inputs.py"""
from PIL import Image, ImageFilter

for name, k in (("front", 9), ("side", 5), ("back", 5), ("side_mirror", 5)):
    im = Image.open(f"input/{name}.png").convert("RGBA")
    a = im.getchannel("A").point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.MinFilter(k))
    im.putalpha(a)
    im.save(f"raw/{name}_e.png")
    print(name, "eroded", k)
