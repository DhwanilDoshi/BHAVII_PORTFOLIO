import shutil, json, sys
from gradio_client import Client, handle_file
c = Client("tencent/Hunyuan3D-2mv", verbose=False)
r = c.predict(
    caption=None, image=None,
    mv_image_front=handle_file("input/front.png"),
    mv_image_back=handle_file("input/back.png"),
    mv_image_left=handle_file("input/side.png"),
    mv_image_right=None,
    steps=30, guidance_scale=5.0, seed=1234, octree_resolution=380,
    check_box_rembg=True, num_chunks=8000, randomize_seed=False,
    api_name="/shape_generation")
print(json.dumps(r, default=str)[:1500])
for i, item in enumerate(r if isinstance(r, (list, tuple)) else [r]):
    p = item.get("value") if isinstance(item, dict) else item
    if isinstance(p, str) and p.lower().endswith((".glb", ".obj", ".ply")):
        shutil.copy(p, f"raw/mv_{i}{p[p.rfind('.'):]}"); print("saved", f"raw/mv_{i}")
