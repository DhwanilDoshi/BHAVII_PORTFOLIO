import shutil, json
from gradio_client import Client, handle_file
c = Client("tencent/Hunyuan3D-2", verbose=False)
r = c.predict(
    caption=None, image=handle_file("input/front.png"),
    mv_image_front=None, mv_image_back=None, mv_image_left=None, mv_image_right=None,
    steps=30, guidance_scale=5.0, seed=1234, octree_resolution=380,
    check_box_rembg=True, num_chunks=8000, randomize_seed=False,
    api_name="/generation_all")
print(json.dumps(r, default=str)[:1500])
for i, item in enumerate(r if isinstance(r, (list, tuple)) else [r]):
    p = item.get("value") if isinstance(item, dict) else item
    if isinstance(p, str) and p.lower().endswith((".glb", ".obj", ".ply")):
        shutil.copy(p, f"raw/tex_{i}{p[p.rfind('.'):]}"); print("saved", f"raw/tex_{i}")
