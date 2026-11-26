"""
Paint colour onto the untextured AI mesh by projecting the concept views and baking to one texture.

  C:\\BLENDER\\blender.exe -b --factory-startup --python project_texture.py -- raw/shape_mv.glb raw/textured.glb [preview.png]

How it works:
- four orthographic "projector" cameras (front, her left, back, her right = mirrored left view)
- a UV Project modifier per camera gives each view its own UV map
- a shader blends the four images, weighting each by how squarely the surface faces that camera
- Cycles bakes the blend into a single 2048² texture on a clean Smart-UV layout
"""
import os
import sys
import math
import bpy
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, DST = os.path.abspath(argv[0]), os.path.abspath(argv[1])
PREVIEW = os.path.abspath(argv[2]) if len(argv) > 2 else None
# cut-outs with their edge pulled in a few px (the white fringe from background removal must not be sampled); made by erode_inputs.py
IMG = {k: os.path.abspath(v) for k, v in {"front": "raw/front_e.png", "left": "raw/side_e.png", "back": "raw/back_e.png", "right": "raw/side_mirror_e.png"}.items()}
MARGIN = 1.12  # the cut-outs were centred on square canvases 1.12× the figure's largest side
TEX = 2048

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type != "MESH":
        bpy.data.objects.remove(o, do_unlink=True)

# centre on the bounding box, feet at z=0
bb = [Vector(c) for c in ob.bound_box]
mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb)))
mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
ctr = (mn + mx) / 2
for v in ob.data.vertices:
    v.co = Vector((v.co.x - ctr.x, v.co.y - ctr.y, v.co.z - mn.z))
height = mx.z - mn.z

# The AI modelled the photo's floor shadow as a wedge sticking out of the plinth: trim it, recentre on the plinth.
import bmesh
bm = bmesh.new()
bm.from_mesh(ob.data)
lowv = [v for v in bm.verts if v.co.z < 0.06 * height]
xs = sorted(v.co.x for v in lowv); ys = sorted(v.co.y for v in lowv)
pcx, pcy = xs[len(xs) // 2], ys[len(ys) // 2]
# the rim radius = median over 36 angle sectors of the farthest vertex (the wedge only inflates a few sectors)
sector_max = [0.0] * 36
for v in lowv:
    dx, dy = v.co.x - pcx, v.co.y - pcy
    k = int((math.atan2(dy, dx) + math.pi) / (2 * math.pi) * 36) % 36
    sector_max[k] = max(sector_max[k], (dx * dx + dy * dy) ** 0.5)
R = sorted(sector_max)[18] * 1.01
# plinth top = highest slice still about as wide as the rim
top = 0.0
for i in range(80):
    z = 0.15 * height * i / 80
    if any(abs(v.co.z - z) < 0.004 and ((v.co.x - pcx) ** 2 + (v.co.y - pcy) ** 2) ** 0.5 > 0.8 * R for v in lowv):
        top = z
# swap the AI plinth (ragged where the shadow wedge was) for a clean bevelled cylinder
lowv = [v for v in bm.verts if v.co.z < 0.08 * height]
cut = [v for v in bm.verts if v.co.z < top * 0.92 or (v.co.z < 0.08 * height and ((v.co.x - pcx) ** 2 + (v.co.y - pcy) ** 2) ** 0.5 > R)]
bmesh.ops.delete(bm, geom=cut, context="VERTS")
for v in bm.verts:
    v.co.x -= pcx
    v.co.y -= pcy
R0 = R / 1.01
cyl = bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=R0, radius2=R0, depth=top + 0.004)
for v in cyl["verts"]:
    v.co.z += (top + 0.004) / 2
edges = [e for e in bm.edges if all(v in set(cyl["verts"]) for v in e.verts) and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6 and e.verts[0].co.z > 0.01]
bmesh.ops.bevel(bm, geom=edges, offset=0.012, segments=3, affect="EDGES", profile=0.5)
bm.to_mesh(ob.data)
bm.free()
print(f"[plinth] replaced: radius {R0:.3f} m, height {top + 0.004:.3f} m ({len(cut)} AI vertices removed)")
print(f"[mesh] {len(ob.data.polygons)} faces, size x={mx.x-mn.x:.3f} y={mx.y-mn.y:.3f} z={height:.3f}")

# Hunyuan3D outputs face +Z in glTF -> -Y in Blender. Her left is +X.
# name: (direction the view looks FROM, image-right axis in world space)
VIEWS = {
    "front": (Vector((0, -1, 0)), Vector((1, 0, 0))),
    "back": (Vector((0, 1, 0)), Vector((-1, 0, 0))),
    "left": (Vector((1, 0, 0)), Vector((0, 1, 0))),
    "right": (Vector((-1, 0, 0)), Vector((0, -1, 0))),
}
# There is no photo of her right side, so "right" is the mirrored left photo. Her pose isn't symmetric
# (right arm hangs, left hand is in the pocket), so it is only trusted on the legs.
RIGHT_TRUST = ((0.0, 0.45),)  # fractions of her height: legs only (her head is tilted, so a mirrored head ghosts)

me = ob.data
co = np.array([v.co[:] for v in me.vertices])
BAND = (co[:, 2] > 0.2 * height) & (co[:, 2] < 0.95 * height)  # above the plinth (its shadow skews image bounds)


def image_alpha(path):
    im = bpy.data.images.load(path)
    w, h = im.size
    px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]  # row 0 = top
    PX[path] = px
    return im, w, h, px[:, :, 3] > 0.5


PX = {}


def view_uvs(name):
    _, right = VIEWS[name]
    im, w, h, alpha = image_alpha(IMG[name])
    rows = np.where(alpha.any(axis=1))[0]
    top, bot = rows.min(), rows.max()
    k = (bot - top) / height  # pixels per metre, from her full height
    # horizontal centre of the body band in the image and on the mesh
    r0, r1 = int(bot - 0.95 * height * k), int(bot - 0.2 * height * k)
    cols = np.where(alpha[r0:r1].any(axis=0))[0]
    cx = (cols.min() + cols.max()) / 2
    hv = co @ np.array(right[:])
    hc = (hv[BAND].min() + hv[BAND].max()) / 2
    # fit the width separately: the AI mesh's proportions differ slightly from the photo's
    kx = (cols.max() - cols.min()) / (hv[BAND].max() - hv[BAND].min())
    u = (cx + (hv - hc) * kx) / w
    v = 1 - (bot - co[:, 2] * k) / h
    print(f"[{name}] {w}x{h}px, {k:.0f}px/m tall, {kx:.0f}px/m wide, centre {cx:.0f}px")
    VUV[name] = np.stack([u, v], 1)
    return im, VUV[name]


VUV = {}


# per-view visibility: a vertex hidden from a camera (inner arm, under the chin) must not take that photo's colour
from mathutils.bvhtree import BVHTree
bvh = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get())
nrm = [v.normal.copy() for v in me.vertices]
VIS = {}
for name, (d, _r) in VIEWS.items():
    vis = np.ones(len(co), dtype=np.float32)
    for i, p in enumerate(me.vertices):
        origin = p.co + nrm[i] * 0.002 + d * 0.002
        if bvh.ray_cast(origin, d, 10.0)[0] is not None:
            vis[i] = 0.0
    attr = me.color_attributes.new("vis_" + name, "FLOAT_COLOR", "POINT")
    rgba = np.repeat(vis[:, None], 4, 1)
    rgba[:, 3] = 1
    attr.data.foreach_set("color", rgba.ravel())
    if name == "right":
        zf = co[:, 2] / height
        trust = np.zeros(len(co))
        for lo, hi in RIGHT_TRUST:  # 3 cm soft edges
            trust = np.maximum(trust, np.clip(np.minimum(zf - lo, hi - zf) / 0.015 + 0.5, 0, 1))
        vis = (vis * trust).astype(np.float32)
        rgba = np.repeat(vis[:, None], 4, 1)
        rgba[:, 3] = 1
        attr.data.foreach_set("color", rgba.ravel())
    VIS[name] = vis
    print(f"[vis] {name}: {vis.mean() * 100:.0f}% of vertices visible")

images = {}
loop_vi = np.array([l.vertex_index for l in me.loops])
for name in VIEWS:
    im, uv = view_uvs(name)
    images[name] = im
    layer = me.uv_layers.new(name="proj_" + name)
    layer.data.foreach_set("uv", uv[loop_vi].ravel())

# Fill colour for surfaces no photo faces (mostly her right side): sample the photos per vertex with the same
# weights the shader uses, then spread colour from painted vertices into unpainted ones along mesh edges.
POW = {"front": 2.0, "back": 3.0, "left": 8.0, "right": 6.0}
nv = np.array(nrm)
acc = np.zeros((len(co), 3))
wsum = np.zeros(len(co))
for name, (d, _r) in VIEWS.items():
    px = PX[IMG[name]]
    hpx, wpx = px.shape[:2]
    uv = VUV[name]
    xi = np.clip((uv[:, 0] * wpx).astype(int), 0, wpx - 1)
    yi = np.clip(((1 - uv[:, 1]) * hpx).astype(int), 0, hpx - 1)
    smp = px[yi, xi]
    wgt = np.maximum(nv @ np.array(d[:]), 0) ** POW[name] * smp[:, 3] * VIS[name]
    acc += smp[:, :3] * wgt[:, None]
    wsum += wgt
filled = wsum > 0.05
col = np.zeros((len(co), 3))
col[filled] = acc[filled] / wsum[filled, None]
edges = np.array([e.vertices[:] for e in me.edges])
for _ in range(400):
    if filled.all():
        break
    a, b = edges[:, 0], edges[:, 1]
    s_ = np.zeros((len(co), 3))
    n_ = np.zeros(len(co))
    m = filled[b] & ~filled[a]
    np.add.at(s_, a[m], col[b[m]]); np.add.at(n_, a[m], 1)
    m = filled[a] & ~filled[b]
    np.add.at(s_, b[m], col[a[m]]); np.add.at(n_, b[m], 1)
    new = n_ > 0
    col[new] = s_[new] / n_[new, None]
    filled |= new
# the plinth: one clean dark finish (the photo's floor shadow smudges it otherwise)
r = np.hypot(co[:, 0], co[:, 1])
zs = np.linspace(0, 0.15 * height, 60)
rmax = r.max()
plinth_top = max(z for z in zs if (r[np.abs(co[:, 2] - z) < 0.004].max(initial=0) > 0.8 * rmax)) + 0.002
plinth = co[:, 2] < plinth_top
col[plinth] = (0.035, 0.032, 0.03)
print(f"[fill] {np.mean(wsum <= 0.05) * 100:.0f}% of vertices filled by spreading, plinth top {plinth_top:.3f} m")
# photo pixels are sRGB; the shader works in linear light
col = np.where(col <= 0.04045, col / 12.92, ((col + 0.055) / 1.055) ** 2.4)
for nm, vals in (("fill", col), ("plinth", np.repeat(plinth[:, None].astype(float), 3, 1))):
    attr = me.color_attributes.new(nm, "FLOAT_COLOR", "POINT")
    rgba = np.ones((len(co), 4), dtype=np.float32)
    rgba[:, :3] = vals
    attr.data.foreach_set("color", rgba.ravel())

# clean layout for baking
bake_uv = me.uv_layers.new(name="bake")
me.uv_layers.active = me.uv_layers["bake"]
bpy.context.view_layer.objects.active = ob
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003)
bpy.ops.object.mode_set(mode="OBJECT")

# blend shader
mat = bpy.data.materials.new("projection")
mat.use_nodes = True
nt = mat.node_tree
nodes, links = nt.nodes, nt.links
nodes.clear()
out = nodes.new("ShaderNodeOutputMaterial")
emit = nodes.new("ShaderNodeEmission")
links.new(emit.outputs[0], out.inputs["Surface"])
geo = nodes.new("ShaderNodeNewGeometry")

acc_col, acc_w = None, None
for name, (d, _r) in VIEWS.items():
    uv = nodes.new("ShaderNodeUVMap")
    uv.uv_map = "proj_" + name
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = images[name]
    tex.extension = "CLIP"
    links.new(uv.outputs[0], tex.inputs[0])
    dot = nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = d
    links.new(geo.outputs["Normal"], dot.inputs[0])
    # weight = max(dot, 0)^4, sharper for the mirrored right view so real pixels win where they exist
    clampn = nodes.new("ShaderNodeMath")
    clampn.operation = "MAXIMUM"
    clampn.inputs[1].default_value = 0.0
    links.new(dot.outputs["Value"], clampn.inputs[0])
    pw = nodes.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = POW[name]
    links.new(clampn.outputs[0], pw.inputs[0])
    # also require the projected pixel to be opaque (inside her silhouette)
    w = nodes.new("ShaderNodeMath")
    w.operation = "MULTIPLY"
    links.new(pw.outputs[0], w.inputs[0])
    links.new(tex.outputs["Alpha"], w.inputs[1])
    va = nodes.new("ShaderNodeAttribute")
    va.attribute_name = "vis_" + name
    wv = nodes.new("ShaderNodeMath")
    wv.operation = "MULTIPLY"
    links.new(w.outputs[0], wv.inputs[0])
    links.new(va.outputs["Fac"], wv.inputs[1])
    w = wv
    if name == "right":
        dim = nodes.new("ShaderNodeMath")
        dim.operation = "MULTIPLY"
        dim.inputs[1].default_value = 0.6
        links.new(w.outputs[0], dim.inputs[0])
        w = dim
    wc = nodes.new("ShaderNodeVectorMath")
    wc.operation = "SCALE"
    links.new(tex.outputs["Color"], wc.inputs[0])
    links.new(w.outputs[0], wc.inputs["Scale"])
    if acc_col is None:
        acc_col, acc_w = wc, w
    else:
        ac = nodes.new("ShaderNodeVectorMath")
        ac.operation = "ADD"
        links.new(acc_col.outputs[0], ac.inputs[0])
        links.new(wc.outputs[0], ac.inputs[1])
        aw = nodes.new("ShaderNodeMath")
        aw.operation = "ADD"
        links.new(acc_w.outputs[0], aw.inputs[0])
        links.new(w.outputs[0], aw.inputs[1])
        acc_col, acc_w = ac, aw
FILL_W = 0.03  # only shows where the photos barely reach
fa = nodes.new("ShaderNodeAttribute")
fa.attribute_name = "fill"
fs = nodes.new("ShaderNodeVectorMath")
fs.operation = "SCALE"
fs.inputs["Scale"].default_value = FILL_W
links.new(fa.outputs["Color"], fs.inputs[0])
ac = nodes.new("ShaderNodeVectorMath")
ac.operation = "ADD"
links.new(acc_col.outputs[0], ac.inputs[0])
links.new(fs.outputs[0], ac.inputs[1])
aw = nodes.new("ShaderNodeMath")
aw.operation = "ADD"
aw.inputs[1].default_value = FILL_W
links.new(acc_w.outputs[0], aw.inputs[0])
acc_col, acc_w = ac, aw
eps = nodes.new("ShaderNodeMath")
eps.operation = "MAXIMUM"
eps.inputs[1].default_value = 1e-4
links.new(acc_w.outputs[0], eps.inputs[0])
inv = nodes.new("ShaderNodeMath")
inv.operation = "DIVIDE"
inv.inputs[0].default_value = 1.0
links.new(eps.outputs[0], inv.inputs[1])
norm = nodes.new("ShaderNodeVectorMath")
norm.operation = "SCALE"
links.new(acc_col.outputs[0], norm.inputs[0])
links.new(inv.outputs[0], norm.inputs["Scale"])
pa = nodes.new("ShaderNodeAttribute")
pa.attribute_name = "plinth"
mix = nodes.new("ShaderNodeMix")
mix.data_type = "RGBA"
links.new(pa.outputs["Fac"], mix.inputs["Factor"])
links.new(norm.outputs[0], mix.inputs[6])
links.new(fa.outputs["Color"], mix.inputs[7])
links.new(mix.outputs[2], emit.inputs["Color"])

bake_img = bpy.data.images.new("bhavi_albedo", TEX, TEX, alpha=False)
target = nodes.new("ShaderNodeTexImage")
target.image = bake_img
nodes.active = target
ob.data.materials.clear()
ob.data.materials.append(mat)

scene = bpy.context.scene
scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"
    prefs.get_devices()
    for dev in prefs.devices:
        dev.use = True
    scene.cycles.device = "GPU"
except Exception as e:
    print("GPU bake unavailable, using CPU:", e)
scene.cycles.samples = 4
scene.render.bake.margin = 12
me.uv_layers.active = me.uv_layers["bake"]
for i, l in enumerate(me.uv_layers):
    l.active_render = l.name == "bake"
bpy.ops.object.select_all(action="DESELECT")
ob.select_set(True)
bpy.context.view_layer.objects.active = ob
bpy.ops.object.bake(type="EMIT")
bake_img.filepath_raw = os.path.abspath("raw/bhavi_albedo.png")
bake_img.file_format = "PNG"
bake_img.save()
print("[bake] saved raw/bhavi_albedo.png")

# final material: baked colour on a soft principled surface, only the bake UV kept
for name in VIEWS:
    me.uv_layers.remove(me.uv_layers["proj_" + name])
final = bpy.data.materials.new("bhavi")
final.use_nodes = True
fn = final.node_tree.nodes
bsdf = fn["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 0.55
t = fn.new("ShaderNodeTexImage")
t.image = bake_img
fuv = fn.new("ShaderNodeUVMap")
fuv.uv_map = "bake"
final.node_tree.links.new(fuv.outputs[0], t.inputs[0])
final.node_tree.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
ob.data.materials.clear()
ob.data.materials.append(final)
bpy.ops.object.shade_smooth()

if PREVIEW:
    # quick turntable contact sheet: front, 3/4, side, back
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 480, 720
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.97, 0.87, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 1.2
    scene.world = world
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3
    sun.rotation_euler = (math.radians(50), 0, math.radians(-30))
    bpy.context.collection.objects.link(sun)
    cd = bpy.data.cameras.new("pv")
    cd.type = "ORTHO"
    cd.ortho_scale = height * 1.1
    pv = bpy.data.objects.new("pv", cd)
    bpy.context.collection.objects.link(pv)
    scene.camera = pv
    for i, ang in enumerate((0, 35, 90, 180)):
        a = math.radians(ang)
        d = Vector((math.sin(a), -math.cos(a), 0))
        pv.location = Vector((0, 0, height / 2)) + d * 5
        pv.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = PREVIEW.replace(".png", f"_{i}.png")
        bpy.ops.render.render(write_still=True)
    print("[preview] rendered")

bpy.ops.export_scene.gltf(filepath=DST, export_format="GLB", export_yup=True)
print("[export] ->", DST)
