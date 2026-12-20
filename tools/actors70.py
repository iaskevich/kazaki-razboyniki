"""Run in Blender from game with -- Ilya.glb Nika.glb Mark.glb output_dir"""
import bpy,json,struct,sys
from math import sin,exp
from pathlib import Path
*files,target=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
for i,f in enumerate(files):
 b=bytearray(Path(f).read_bytes())
 end=20+struct.unpack_from('<I',b,12)[0]
 d=json.loads(b[20:end])
 seen=set()
 for m in d['meshes']:
  for p in m['primitives']:
   name=d['materials'][p['material']]['name']
   if not name.startswith(('male','Denim','Red shell','Jeans','short','ponytail')):continue
   k=p['attributes']['POSITION']
   if k in seen:continue
   seen.add(k)
   a=d['accessors'][k];v=d['bufferViews'][a['bufferView']]
   start=end+8+v.get('byteOffset',0)+a.get('byteOffset',0)
   assert a['componentType']==5126 and v.get('byteStride',12)==12
   mesh=bpy.data.meshes.new(name)
   mesh.from_pydata([(x,-z,y) for x,y,z in struct.iter_unpack('<fff',b[start:start+a['count']*12])],[],[])
   for pt in mesh.vertices:
    x,z,y=pt.co
    h=y/[1.81,1.71,1.88][i]
    if name.startswith(('short','pony')):
     pt.co.z+=.0025*sin(x*112+z*38)
    else:
     # Bias folds around the cuffs, knees and waistband
     stress=sum(exp(-((h-c)/w)**2) for c,w in [(.09,.04),(.28,.047),(.56,.046),(.68,.044)])
     wave=.0036*stress*sin(144*y+34*abs(x)+sin(38*z)+i)
     pt.co.y+=wave
     pt.co.x+=wave*.48*sin(27*z)
    struct.pack_into('<fff',b,start+pt.index*12,pt.co.x,pt.co.z,-pt.co.y)
   bpy.data.meshes.remove(mesh)
 out=Path(target)/('a%d.glb'%i)
 out.write_bytes(b)
 before=set(bpy.context.scene.objects)
 bpy.ops.import_scene.gltf(filepath=str(out.resolve()))
 for obj in set(bpy.context.scene.objects)-before:
  if not obj.parent:obj.location.x+=(i-1)*1.6
bpy.context.scene.frame_set(1)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str((Path(target)/'Cast70.blend').resolve()),compress=True)
