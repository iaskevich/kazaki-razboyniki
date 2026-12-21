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
    # Work in rest space, keeping material boundaries and bone weights continuous.
    u=abs(x)
    def bell(t,c,r):return exp(-((t-c)/r)**2)
    def ease(t):
     t=max(0,min(1,t));return t*t*(3-2*t)
    # Common cranial envelope includes eyeballs, lids, brows and hair roots.
    face=ease((h-.85)*30)*(1-ease((u-.105)*32))
    pt.co.x*=1+face*[-.027,.019,.036][i]
    pt.co.y-=face*bell(z,-.085,.046)*(
      [.0032,.002,.004][i]*bell(u,.05,.022)*bell(h,.928,.014)
      +.0022*bell(h,.949,.009)-.0016*bell(h,.938,.006)*bell(u,.032,.012)
      +[.003,.001,.004][i]*bell(h,.885,.01)*bell(x,0,.04))
    if name.startswith(('short','pony')):
     pt.co.z+=ease((h-.93)*22)*(.004+.002*sin(85*x+32*z)+.001*sin(177*z-65*x))
    # Relaxed shoulders, taper at waist and gentle padding over upper arm.
    pt.co.x*=1+bell(h,.767,.072)*[.029,.015,.046][i]-.016*bell(h,.591,.04)
    if name.startswith(('male','Red shell','Denim','Jeans')):
     pt.co.y+=z*(.055*bell(h,.708,.067)+.032*bell(h,.26,.05))
     pt.co.y+=.0025*sin(128*y+32*x+sin(z*43))*(bell(h,.25,.042)+bell(h,.525,.038))
    elif name.startswith(('Binding','Ballistic','Reflector')):
     pt.co.y+=.014*bell(h,.69,.11)*ease(z*9)
    elif name.startswith('shoes'):
     pt.co.y-=.008*ease(-z*8)
     pt.co.z+=.005*ease(-z*8)*bell(y,.035,.03)
    elif name.startswith('Body') and .39<h<.59:
     pt.co.x+=.017*(x-(.275 if x>0 else -.275))*ease((u-.19)*20)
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
bpy.ops.wm.save_as_mainfile(filepath=str((Path(target)/'Cast101.blend').resolve()),compress=True)
