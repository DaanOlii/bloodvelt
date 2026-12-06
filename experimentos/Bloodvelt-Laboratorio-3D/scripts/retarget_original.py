import bpy

import math

import re

from pathlib import Path

from mathutils import Matrix

# =========================================================

# AJUSTES

# =========================================================

ROOT = Path(r"E:\PROJETO\002 BloodVelt\experimentos\Bloodvelt-Laboratorio-3D\Kevin-Iglesias")

TARGET_NAMES = ["Armature", "Armature.001"]  # patrulheiro(s) alvo(s)

# Usa o mesmo mapping que funcionou na mineração.

if "mapping" not in globals():

    raise RuntimeError("A variável 'mapping' não existe nesta sessão. Pare aqui e me avise.")

targets = []

for name in TARGET_NAMES:

    obj = bpy.data.objects.get(name)

    if obj and obj.type == "ARMATURE":

        targets.append(obj)

if not targets:

    raise RuntimeError("Nenhuma armature alvo foi encontrada.")

def slug(texto):

    texto = re.sub(r"[^A-Za-z0-9_]+", "_", texto)

    texto = re.sub(r"_+", "_", texto).strip("_")

    return texto

def action_name_from_file(path_obj, target_name):

    pack = slug(path_obj.parent.name)

    clip = slug(path_obj.stem)

    tg = slug(target_name)

    nome = f"BV__{pack}__{clip}__{tg}"

    return nome[:63]

def remove_imported_objects(objs):

    for obj in list(objs):

        if obj.name in bpy.data.objects:

            bpy.data.objects.remove(obj, do_unlink=True)

def purge_new_actions(before_actions):

    now_actions = set(bpy.data.actions)

    new_actions = now_actions - before_actions

    for act in list(new_actions):

        if act.users == 0 and not act.use_fake_user:

            bpy.data.actions.remove(act)

def collect_fbx_files(root):

    arquivos = []

    for f in root.rglob("*.fbx"):

        s = str(f).lower()

        # Ignora modelos/base sem utilidade direta para retarget de clips

        if "character dummy" in s:

            continue

        if "\\models\\" in s or "/models/" in s:

            continue

        if "\\textures\\" in s or "/textures/" in s:

            continue

        arquivos.append(f)

    arquivos.sort()

    return arquivos

def find_imported_source_armature(new_objects):

    armatures = [o for o in new_objects if o.type == "ARMATURE"]

    if not armatures:

        return None

    # Prioriza armature que já veio com action

    for arm in armatures:

        ad = arm.animation_data

        if ad and ad.action:

            return arm

    return armatures[0]

def retarget_action(src, dst, out_name):

    scene = bpy.context.scene

    if not src.animation_data or not src.animation_data.action:

        return False, "sem action no source"

    source_action = src.animation_data.action

    start = math.floor(source_action.frame_range[0])

    end = math.ceil(source_action.frame_range[1])

    # cria nova action no alvo

    if out_name in bpy.data.actions:

        bpy.data.actions.remove(bpy.data.actions[out_name])

    out_action = bpy.data.actions.new(out_name)

    out_action.use_fake_user = True

    ad = dst.animation_data_create()

    ad.use_nla = False

    ad.action = out_action

    # reset inicial

    for pb in dst.pose.bones:

        pb.matrix_basis = Matrix.Identity(4)

        pb.rotation_mode = "QUATERNION"

    prev_quats = {}

    # confere mapeamento mínimo

    missing = []

    for dst_name, src_name in mapping.items():

        if src.pose.bones.get(src_name) is None:

            missing.append(f"source:{src_name}")

        if dst.pose.bones.get(dst_name) is None:

            missing.append(f"target:{dst_name}")

    if missing:

        return False, "ossos ausentes: " + ", ".join(missing[:10])

    for frame in range(start, end + 1):

        scene.frame_set(frame)

        bpy.context.view_layer.update()

        for pb in dst.pose.bones:

            pb.matrix_basis = Matrix.Identity(4)

        bpy.context.view_layer.update()

        for dst_name, src_name in mapping.items():

            sb = src.pose.bones[src_name]

            tb = dst.pose.bones[dst_name]

            sr = (src.matrix_world @ sb.bone.matrix_local).to_quaternion()

            sp = (src.matrix_world @ sb.matrix).to_quaternion()

            tr = (dst.matrix_world @ tb.bone.matrix_local).to_quaternion()

            desired = sp @ sr.inverted() @ tr

            local = dst.matrix_world.to_quaternion().inverted() @ desired

            mat = local.to_matrix().to_4x4()

            mat.translation = tb.head.copy()

            tb.matrix = mat

            if dst_name == "pelvis":

                delta = src.matrix_world.to_3x3() @ (sb.head - sb.bone.head_local)

                pos = tb.matrix.copy()

                pos.translation = tb.bone.head_local + dst.matrix_world.to_3x3().inverted() @ delta

                tb.matrix = pos

            q = tb.rotation_quaternion.copy()

            key = (dst.name, dst_name)

            if key in prev_quats and q.dot(prev_quats[key]) < 0:

                q.negate()

            tb.rotation_quaternion = q

            prev_quats[key] = q.copy()

            tb.scale = (1, 1, 1)

            tb.keyframe_insert(data_path="rotation_quaternion", frame=frame)

            if dst_name == "pelvis":

                tb.keyframe_insert(data_path="location", frame=frame)

        bpy.context.view_layer.update()

    out_action.frame_range = (start, end)

    scene.frame_start = start

    scene.frame_end = end

    return True, f"{start}-{end}"

# =========================================================

# PROCESSAMENTO EM LOTE

# =========================================================

fbx_files = collect_fbx_files(ROOT)

if not fbx_files:

    raise RuntimeError("Nenhum FBX encontrado em: " + str(ROOT))

relatorio = []

print("========================================")

print("INICIANDO RETARGET EM LOTE")

print("PASTA:", ROOT)

print("ARQUIVOS ENCONTRADOS:", len(fbx_files))

print("========================================")

for i, arquivo in enumerate(fbx_files, start=1):

    print(f"[{i}/{len(fbx_files)}] IMPORTANDO: {arquivo}")

    before_objects = set(bpy.data.objects)

    before_actions = set(bpy.data.actions)

    try:

        bpy.ops.import_scene.fbx(filepath=str(arquivo))

    except Exception as e:

        relatorio.append(f"ERRO IMPORT {arquivo.name}: {e}")

        print("  -> ERRO NA IMPORTAÇÃO:", e)

        continue

    new_objects = set(bpy.data.objects) - before_objects

    src = find_imported_source_armature(new_objects)

    if src is None:

        relatorio.append(f"SEM ARMATURE: {arquivo.name}")

        print("  -> Nenhuma armature importada.")

        remove_imported_objects(new_objects)

        purge_new_actions(before_actions)

        continue

    src.name = f"BV_SRC_{slug(arquivo.stem)}"

    ok_any = False

    status_msgs = []

    for dst in targets:

        out_name = action_name_from_file(arquivo, dst.name)

        ok, msg = retarget_action(src, dst, out_name)

        prefix = f"{dst.name}: {out_name}"

        if ok:

            ok_any = True

            status_msgs.append(f"OK {prefix} [{msg}]")

            print("  -> OK:", prefix, msg)

        else:

            status_msgs.append(f"FALHA {prefix} [{msg}]")

            print("  -> FALHA:", prefix, msg)

    relatorio.append(f"{arquivo.name} => " + " | ".join(status_msgs))

    # limpa objetos importados temporários

    remove_imported_objects(new_objects)

    purge_new_actions(before_actions)

print("========================================")

print("RETARGET FINALIZADO")

print("========================================")

report_path = ROOT.parent / "relatorio-retarget.txt"

report_path.write_text("\n".join(relatorio), encoding="utf-8")

print("RELATÓRIO SALVO EM:", report_path)

# volta para a primeira action convertida do primeiro alvo, se existir

for act in bpy.data.actions:

    if act.name.startswith("BV__") and targets:

        targets[0].animation_data_create()

        targets[0].animation_data.action = act

        break

bpy.context.scene.frame_set(bpy.context.scene.frame_start)

print("CONCLUÍDO.")