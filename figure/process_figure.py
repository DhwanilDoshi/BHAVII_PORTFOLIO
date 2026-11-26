"""
Blender (5.x) headless pipeline for Bhavi's figure.

  C:\\BLENDER\\blender.exe -b --factory-startup --python process_figure.py -- <input.glb> <output.glb> [target_faces] [check.png]

Steps: import → join parts → clean (merge doubles, drop tiny islands) → upright, centred, feet on y=0,
height 1.75 m → decimate to target face count → smooth normals → rig (root / spine / neck / head, hand-set
weight bands) → idle / wave / hip actions → export compressed GLB.
"""
import sys
import math
import bpy
import bmesh
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, DST = argv[0], argv[1]
TARGET_FACES = int(argv[2]) if len(argv) > 2 else 150000
HEIGHT = 1.75  # plinth bottom to top of head, metres

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
assert meshes, "no mesh in input"
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()
body = bpy.context.view_layer.objects.active
body.name = "Bhavi"
# bake parent transforms (glTF importer adds an axis-conversion parent)
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type == "EMPTY":
        bpy.data.objects.remove(o, do_unlink=True)

# --- clean ---
bm = bmesh.new()
bm.from_mesh(body.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
# drop floating islands smaller than 1% of the faces (noise from generation)
islands, seen = [], set()
for f in bm.faces:
    if f.index in seen:
        continue
    stack, isl = [f], []
    seen.add(f.index)
    while stack:
        cur = stack.pop()
        isl.append(cur)
        for e in cur.edges:
            for nf in e.link_faces:
                if nf.index not in seen:
                    seen.add(nf.index)
                    stack.append(nf)
    islands.append(isl)
total = len(bm.faces)
# (the clean plinth is its own small island: keep anything resting on the floor)
kill = [f for isl in islands if len(isl) < total * 0.01 and min(v.co.z for f2 in isl[:50] for v in f2.verts) > 0.02 for f in isl]
bmesh.ops.delete(bm, geom=kill, context="FACES")
bm.to_mesh(body.data)
bm.free()
print(f"[clean] islands={len(islands)} removed_faces={len(kill)} faces_now={len(body.data.polygons)}")

# --- orient + scale: Blender is Z-up; glTF import already converts Y-up → Z-up ---
bb = [body.matrix_world @ Vector(c) for c in body.bound_box]
min_z = min(v.z for v in bb)
max_z = max(v.z for v in bb)
cx = (min(v.x for v in bb) + max(v.x for v in bb)) / 2
cy = (min(v.y for v in bb) + max(v.y for v in bb)) / 2
s = HEIGHT / (max_z - min_z)
for v in body.data.vertices:
    v.co = Vector(((v.co.x - cx) * s, (v.co.y - cy) * s, (v.co.z - min_z) * s))
print(f"[scale] factor={s:.4f}")

# --- decimate ---
faces = len(body.data.polygons)
if faces > TARGET_FACES:
    mod = body.modifiers.new("decimate", "DECIMATE")
    mod.ratio = TARGET_FACES / faces
    bpy.ops.object.modifier_apply(modifier=mod.name)
print(f"[decimate] {faces} -> {len(body.data.polygons)} faces")
# smooth the body, but keep hard edges crisp (the plinth's rim and caps); imported custom normals would override this
bpy.context.view_layer.objects.active = body
try:
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
except Exception as e:
    print("[normals] nothing to clear:", e)
try:
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
except Exception:
    bpy.ops.object.shade_smooth()

# material tweak: soft "model" finish
for slot in body.material_slots:
    m = slot.material
    if m and m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                n.inputs["Roughness"].default_value = 0.55
                if "Metallic" in n.inputs:
                    n.inputs["Metallic"].default_value = 0.0

# --- rig ---
# The AI mesh is one fused surface (her right hand touches her jeans, her left hand is in her pocket), so arm
# moves would tear it. The rig only bends what can bend cleanly: spine (breathing, a sassy lean), neck
# (scripted tilt / nod) and head (follows the cursor on the site). Weights are smooth height bands set by hand,
# which is far more predictable than automatic weights on a generated mesh.
import numpy as np

H = HEIGHT
co = np.array([v.co[:] for v in body.data.vertices])
zf = co[:, 2] / H


def centre(lo, hi, near=None, r=0.12):
    m = (zf > lo) & (zf < hi)
    if near is not None:
        m &= np.hypot(co[:, 0] - near[0], co[:, 1] - near[1]) < r
    return co[m, 0].mean(), co[m, 1].mean()


head_c = centre(0.88, 0.97)
neck_c = centre(0.80, 0.85, head_c, 0.07)
hips_c = centre(0.48, 0.56, (0, 0), 0.2)
J = {
    "root": (0, 0, 0), "spine": (hips_c[0], hips_c[1], 0.52 * H),
    "neck": (neck_c[0], neck_c[1], 0.80 * H), "head": (neck_c[0], neck_c[1], 0.845 * H),
    "top": (head_c[0], head_c[1], 1.0 * H),
}
print("[rig] joints", {k: tuple(round(c, 3) for c in v) for k, v in J.items()})

arm_data = bpy.data.armatures.new("Rig")
rig = bpy.data.objects.new("Rig", arm_data)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones


def bone(name, a, b, parent=None):
    bn = eb.new(name)
    bn.head, bn.tail = Vector(J[a]), Vector(J[b])
    bn.roll = 0
    if parent:
        bn.parent = eb[parent]
        bn.use_connect = bn.head == eb[parent].tail
    return bn


bone("root", "root", "spine")
bone("spine", "spine", "neck", "root")
bone("neck", "neck", "head", "spine")
bone("head", "head", "top", "neck")
bpy.ops.object.mode_set(mode="OBJECT")


def ramp(lo, hi):
    t = np.clip((zf - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


w_head = ramp(0.83, 0.89)  # wide band so hair hanging past the chin bends softly
w_neck = ramp(0.78, 0.83) - w_head
w_spine = ramp(0.46, 0.60) - ramp(0.78, 0.83)
w_root = 1 - ramp(0.46, 0.60)
for name, w in (("root", w_root), ("spine", w_spine), ("neck", w_neck), ("head", w_head)):
    vg = body.vertex_groups.new(name=name)
    for i in np.nonzero(w > 1e-4)[0]:
        vg.add([int(i)], float(w[i]), "REPLACE")
mod = body.modifiers.new("Armature", "ARMATURE")
mod.object = rig
body.parent = rig
print(f"[rig] weights: head {int((w_head > 0.5).sum())}, neck {int((w_neck > 0.5).sum())}, spine {int((w_spine > 0.5).sum())}, root {int((w_root > 0.5).sum())} verts")

# --- actions (bone-local Euler degrees: X = nod forward, Y = turn, Z = tilt to her right) ---
scene = bpy.context.scene
scene.render.fps = 30
rig.animation_data_create()
pb = rig.pose.bones
for p in pb:
    p.rotation_mode = "XYZ"


def key(bone_name, frame, rot):
    p = pb[bone_name]
    p.rotation_euler = [math.radians(r) for r in rot]
    p.keyframe_insert("rotation_euler", frame=frame)


def make_action(name, fn):
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    for p in pb:
        p.rotation_euler = (0, 0, 0)
    fn()
    act.use_fake_user = True
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, act)
    rig.animation_data.action = None
    return act


def idle():  # slow breath + a little weight in the neck, 4 s loop
    for f, a in ((1, 0), (60, 1), (120, 0)):
        key("spine", f, (0.9 * a, 0, 0.4 * a))
    for f, a in ((1, 0), (40, 1), (80, -1), (120, 0)):
        key("neck", f, (0, 1.5 * a, 0))


def hip():  # sassy: lean into the hip, chin tilted — held at the last frame and blended in by weight
    key("spine", 1, (0, 0, 0))
    key("neck", 1, (0, 0, 0))
    key("spine", 20, (-1.5, 4, -3.5))
    key("neck", 20, (-4, 6, -9))


def wave():  # "hi!" — a bright double nod with a lift through the chest, 2 s loop
    for f, nod, lift in ((1, 0, 0), (9, 9, 1.5), (17, -2, 0.5), (25, 6, 1), (33, 0, 0), (60, 0, 0)):
        key("neck", f, (nod, 0, -3 if nod else 0))
        key("spine", f, (-lift, 0, 0))


make_action("idle", idle)
make_action("wave", wave)
make_action("hip", hip)

# quick posed check renders (rest, hip, wave peak)
if len(argv) > 3:
    import os
    sc = scene
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = 420, 640
    wd = bpy.data.worlds.new("w"); wd.use_nodes = True
    wd.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.9, 0.9, 1); sc.world = wd
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); sun.data.energy = 3
    sun.rotation_euler = (math.radians(50), 0, math.radians(30)); sc.collection.objects.link(sun)
    cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = H * 1.1
    cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam
    d = Vector((math.sin(math.radians(20)), -math.cos(math.radians(20)), 0))
    cam.location = Vector((0, 0, H / 2)) + d * 5
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    for tag, act, frame in (("rest", None, 1), ("hip", "hip", 20), ("wave", "wave", 9), ("look", None, 1)):
        for t in rig.animation_data.nla_tracks:
            t.mute = True
        rig.animation_data.action = bpy.data.actions[act] if act else None
        sc.frame_set(frame)
        pb["head"].rotation_euler = (0, math.radians(20), 0) if tag == "look" else (0, 0, 0)
        sc.render.filepath = os.path.abspath(argv[3]).replace(".png", f"_{tag}.png")
        bpy.ops.render.render(write_still=True)
    pb["head"].rotation_euler = (0, 0, 0)
    rig.animation_data.action = None
    for t in rig.animation_data.nla_tracks:
        t.mute = False
    sc.frame_set(1)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=DST,
    export_format="GLB",
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_image_format="WEBP",
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_skins=True,
    export_yup=True,
)
print("[export] done ->", DST)
