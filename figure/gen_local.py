"""
Local multi-view shape generation with Tencent Hunyuan3D-2mv on the laptop GPU (RTX 3050, 6 GB).

  .venv\\Scripts\\python gen_local.py [octree_resolution] [steps]

Inputs: input/front.png, input/side.png (her left side), input/back.png (RGBA cut-outs).
Output: raw/shape_mv.glb (untextured mesh). Colour is projected from the same views later in Blender.
"""
import sys
import time
import torch
from PIL import Image

sys.path.insert(0, "hy3d")
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FloaterRemover, DegenerateFaceRemover  # noqa: E402

octree = int(sys.argv[1]) if len(sys.argv) > 1 else 256
steps = int(sys.argv[2]) if len(sys.argv) > 2 else 30
MINI = "--mini" in sys.argv  # fallback: smaller single-view model (front image only) if memory is tight

t0 = time.time()
if MINI:
    pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
        "tencent/Hunyuan3D-2mini", subfolder="hunyuan3d-dit-v2-mini", variant="fp16"
    )
else:
    pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
        "tencent/Hunyuan3D-2mv", subfolder="hunyuan3d-dit-v2-mv", variant="fp16"
    )
try:
    pipe.enable_flashvdm()  # faster, lighter volume decoding
except Exception as e:  # older checkouts
    print("flashvdm unavailable:", e)
# The weights are ~4.9 GB and the GPU has 6 GB. The image encoder (DINOv2, ~2 GB) is only needed once
# at the start, so park it in system RAM and bring it onto the GPU just for that step.
# (diffusers' enable_model_cpu_offload doesn't work on this pipeline: it moves everything to CPU and then fails.)
pipe.to("cuda")
pipe.conditioner.to("cpu")
torch.cuda.empty_cache()
_encode = pipe.encode_cond


def encode_on_gpu(*args, **kwargs):
    pipe.conditioner.to("cuda")
    out = _encode(*args, **kwargs)
    pipe.conditioner.to("cpu")
    torch.cuda.empty_cache()
    return out


pipe.encode_cond = encode_on_gpu
print(f"loaded in {time.time() - t0:.0f}s, VRAM {torch.cuda.memory_allocated() / 2**30:.2f} GB")

views = (("front", "front.png"),) if MINI else (("front", "front.png"), ("left", "side.png"), ("back", "back.png"))
images = {k: Image.open(f"input/{f}").convert("RGBA") for k, f in views}
if MINI:
    images = images["front"]
t1 = time.time()
mesh = pipe(
    image=images,
    num_inference_steps=steps,
    octree_resolution=octree,
    num_chunks=8000,
    generator=torch.manual_seed(1234),
    output_type="trimesh",
)[0]
mesh = FloaterRemover()(mesh)
mesh = DegenerateFaceRemover()(mesh)
mesh.export("raw/shape_mv.glb")
print(f"generated in {time.time() - t1:.0f}s: {len(mesh.vertices)} verts, {len(mesh.faces)} faces, peak VRAM {torch.cuda.max_memory_allocated() / 2**30:.2f} GB")
