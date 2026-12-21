"""blender -b -t 3 --python tools/city50.py -- /path/to/city.blend
Build editable, metre-scale street modules and game geometry from the same meshes.
Game coordinates are X, height, depth. Faces use swatch_XX material names.
"""
import bpy, math, sys, struct, json, base64
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
out=Path(__file__).resolve().parents[1]/'city-kit.js'
palette='343e42 e5dac4 7e8686 996443 236664 d7b263 985139 393339 c6c2ae 536f7b d6ab80 afbbb8 b55a42 728c8f e7cfa8 495c60 476374 395d71 324951 6a8390 612e21 3e4541 6b4536 253c49 1a5a50 854634 2a404d 7a5736 203536 d9a444 647635 52682e fbe8af d1d9d5 e66528 9b9890 31593c 1b4034 638052 243e51 182922 183759 854634 8e3432 2e4b65 fff7dd cd2221 1e2226'.split()
materials=[]
for i,c in enumerate(palette):
 m=bpy.data.materials.new('swatch_%02d'%i)
 m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 materials.append(m)
verts=[];faces=[];slots=[];kit={}
def quad(points,c):
 i=len(verts)
 verts.extend((x,-z,y) for x,y,z in points)
 faces.append((i,i+1,i+2,i+3));slots.append(c)
def box(x,y,z,w,h,d,c,angle=0):
 pts=[(x+a*w*.5*cos(angle)-b*h*.5*sin(angle),y+a*w*.5*sin(angle)+b*h*.5*cos(angle),z+e*d*.5)
      for e in [-1,1] for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 for order in [(4,5,6,7),(3,2,1,0),(1,2,6,5),(0,4,7,3),(2,3,7,6),(0,1,5,4)]:
  quad([pts[i] for i in order],c)
def panel(x,y,z,w,h,c,side=1,axis=False):
 pts=[(x+a*w*side/2,y+b*h/2,z) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 if axis:pts=[(z,b,-a) for a,b,z in pts]
 quad(pts,c)
def tube(x,y,z,r,h,c,top=None,n=10):
 t=top if top is not None else r
 for j in range(n):
  a=j*2*pi/n;b=(j+1)*2*pi/n
  def pt(u,v,q):return (x+q*sin(u),v,z+q*cos(u))
  quad([pt(a,y,r),pt(b,y,r),pt(b,y+h,t),pt(a,y+h,t)],c)
  quad([pt(a,y+h,t),pt(b,y+h,t),pt(b,y+h,.001),pt(a,y+h,.001)],c)
def module(name):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 for m in materials:mesh.materials.append(m)
 for p,c in zip(mesh.polygons,slots):
  if 20<=c<=23:assert name.startswith(('old','glass','court')) and name[-1].isdigit(),name
  p.material_index=c
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 obj.location=(len(kit)%5*13,len(kit)//5*11,0)
 # Pack four independent vertices per face. Bake soft contact shading into corners.
 tree=BVHTree.FromPolygons(verts,faces)
 buf=bytearray()
 for p in mesh.polygons:
  normal=p.normal
  for j in p.vertices:
   a=mesh.vertices[j].co
   origin=a.lerp(p.center,.045)+normal*.016
   ao=1.
   for dr in [(1,.37,.6),(-.8,.6,.7),(.4,-1,.58),(-.45,-.5,-1)]:
    direction=Vector(dr).normalized()
    if normal.dot(direction)<0:direction.negate()
    dist=tree.ray_cast(origin,direction,.62)[3]
    if dist is not None:ao-=.115*(1-dist/.62)
   if name.startswith(("counter80","shop85")):
    illumination=0
    for side in (-1,1):
     ray=Vector((side*2.55,-2.71,2.29) if name.startswith("shop85") else (side*.86,.32,1.98))-origin
     if tree.ray_cast(origin,ray.normalized(),max(.001,ray.length-.23))[0] is None:
      illumination+=max(0,normal.dot(ray.normalized()))/(.28+ray.length_squared)
    ao=max(.45,min(1,ao*.81+.25*illumination))
   buf+=struct.pack('<hhhBB',round(a.x*1200),round(a.z*1200),round(-a.y*1200),p.material_index,round(ao*255))
 kit[name]=base64.b64encode(buf).decode()
 verts.clear();faces.clear();slots.clear()

# Street fronts. Four bays on both faces, glazing on the returns.
for style in ['court','old','glass']:
 modern=style=='glass';old=style=='old'
 for v in range(4):
  floors=3+v if modern else 2
  high=11+4*v if modern else 6.12
  step=(high-3.14)/(floors-1)
  body=15 if modern else (10,14,12,8)[v] if old else (12,11,8,13)[v]
  # Ground floor setback with solid piers around the recessed displays.
  box(0,high/2+1.22,0,8.88,high-2.44,5.86,body)
  box(0,1.22,0,8.88,2.44,3.82,body)
  box(0,1.22,0,1.91,2.44,5.86,body)
  for side in [-1,1]:box(side*4.27,1.22,0,.34,2.44,5.86,body)
  box(0,.19,0,8.98,.38,5.96,0)
  box(0,high,0,9.08,.21,6.05,0 if modern else 1)
  box(0,high+.14,0,9.16,.09,6.15,0)
  if old:
   for s in [-1,1]:
    # Mansard, with two sloping metal faces.
    quad([(a*4.5*s,high+h,z*s) for a,h,z in [(-1,.16,3),(1,.16,3),(1,1.53,1.99),(-1,1.53,1.99)]],7)
    box(s*4.4,high+.82,0,.12,1.36,4.2,7)
    box(s*3.25,high+1.21,.36,.68,2.24,.65,6)
    box(s*3.25,high+2.37,.36,.82,.14,.8,1)
   box(0,high+1.53,0,8.96,.08,4,7)
  else:
   box(.5,high+.55,.22,3.65,1.1,2,2)
   box(.5,high+1.1,.22,3.8,.12,2.15,0)
  for s in [-1,1]:
   panel(4.197*s,2.092,3.101*s,.364,.334,41,s)
   panel(0,1.1,4.49*s,1.46,.713,42,s,True)
   box(0,3.06,2.99*s,9.04,.19,.22,0 if modern else 1)
   for floor in range(1,floors):
    y=3.14+(floor-.5)*step
    for j in range(4):
     x=(j-1.5)*2.14;w=2.01 if modern else 1.37
     h=step-.34 if modern else 1.78 if old else 1.62
     panel(x,y,2.946*s,w,h,16+(v+j+floor)%2,s)
     if not modern:
      box(x,y-h/2-.075,2.98*s,w+.26,.13,.29,1)
      if old:box(x,y+h/2+.08,2.996*s,w+.31,.14,.18,1)
    for j in [-1,0,1]:
     panel(j*1.86,y,4.453*s,1.72 if modern else 1.14,h,17,s,True)
    if modern:box(0,y+step/2-.08,0,8.97,.14,5.97,2)
   for j in [-1,1]:
    panel(j*2.55,1.48,1.933*s,3.09,1.99,18,s)
    box(j*2.55,1.48,3*s,.07,2.06,.073,0)
    panel(j*1.52,1.46,4.46*s,2.32,2,18,s,True)
    box(j*.849,1.26,3*s,.115,2.55,.16,0)
   panel(0,1.26,2.954*s,1.63,2.47,19,s)
   box(0,2.485,3.095*s,1.82,.11,.3,0)
   box(0,2.78,3.04*s,8.49,.55,.24,24+v)
   panel(0,2.78,3.17*s,5.92,.49,20+v,s)
   if not modern:
    for x in [-4.23,4.23]:
     box(x,high/2,s*2.992,.28,high,.17,1 if old else 2)
   if modern:
    for j in range(-2,3):box(j*2.14,high/2,s*2.99,.097,high,.21,5 if v==1 else 0)
  module(style+str(v))
# Balconies, vents, rolled awnings, frames and external fire stair.
for style in ['court','old','glass']:
 for s in [-1,1]:
  for j in [-3,-1,1,3]:
   x=j*1.07
   if style!='glass':
    for a in [-1,0,1]:box(x+a*.672,4.64,2.99*s,.054,1.78,.067,1 if style=='old' else 0)
    box(x,5.04,2.985*s,1.36,.056,.064,0)
   if style=='old':
    box(x,6.82,2.73*s,1.02,1.13,.56,1)
    panel(x,6.83,3.02*s,.81,.89,16,s)
    box(x,7.41,2.73*s,1.17,.12,.69,7)
  box(4.04*s,3,3.091*s,.089,6,.091,0)
  for y in [.43,2.23,4.12,5.8]:box(4.04*s,y,3.09*s,.14,.056,.16,2)
  if style=='old':
   for j in range(-8,9):box(j*.504,5.862,3.065*s,.168,.171,.22,1)
   box(0,5.993,s*3.056,9.18,.114,.29,1)
   for edge in [-1,1]:
    for k in range(12):box(edge*4.222,.39+k*.458,s*3.079,.415 if k%2 else .518,.41,.115,1)
  if style!='glass':
   x=1.07*s
   box(x,3.65,3.35*s,1.91,.125,.91,1)
   box(x,4.49,3.78*s,1.94,.058,.058,0)
   for k in range(-5,6):box(x+k*.187,4.07,3.78*s,.025,.84,.027,0)
   for k in [-1,1]:box(x+k*.932,4.49,3.39*s,.047,.05,.77,0)
   box(-3.23*s,3.47,3.15*s,.83,.49,.36,11)
   for k in range(6):box(-3.23*s,3.29+k*.068,3.34*s,.64,.029,.025,0)
  for k in [-1,1]:
   box(k*2.55,2.48,3.39*s,3.19,.078,.95,24 if style=='old' else 0)
   for i in range(-4,5):box(k*2.55+i*.35,2.385,3.855*s,.348,.16,.051,1 if i%2 else 25 if style=='old' else 24)
  # Planters, fan grille, recessed brass entry, rain canopy and tie rods.
  if style!='glass':
   box(x,4.16,3.817*s,1.32,.222,.21,6)
   for j in range(9):
    tube(x-.54+j*.135,4.262,3.84*s,.086,.09+.08*sin(4*j),30+j%2,.044,5)
   for j in [-1,1]:box(x+.88*j,4.49,3.36*s,.05,.05,.84,0)
  for k in [-1,1]:
   box(k*.94,1.22,s*3.064,.071,2.45,.16,5)
   box(k*.82,2.51,s*3.37,.038,.076,.84,2)
  box(0,2.546,s*3.445,2.03,.043,.923,9)
  box(0,2.55,s*3.916,2.055,.076,.042,5)
  box(0,.045,s*3.243,2.02,.083,.66,2)
  box(0,.093,s*3.352,1.48,.012,.363,0)
 for y in [1.56,4.56]:
  box(-4.76,y,.47,.86,.089,2.3,0)
  box(-5.16,y+.71,.47,.042,.042,2.3,0)
  for k in [-1,0,1]:box(-5.16,y+.35,.47+k*1.09,.043,.71,.043,0)
 for i in range(14):box(-4.74,1.6+i*.215,-.65+i*.16,.72,.058,.18,2)
 for i in [-1,1]:
  for j in range(4):box(-4.75+i*.34,1.97+.86*j,-.65+.64*j,.04,.77,.04,0)
  for j in range(18):box(-4.75+i*.34,2.31+.161*j,-.66+.12*j,.056,.21,.14,0)
 module(style+'Trim')

# Machines, insulated pipes, roof tanks and safety cages for workshops.
for s in [-1,1]:
 for j in [-1,1]:
  x=3.4*j
  box(x,4.09,3.02*s,1.31,1.12,.32,0)
  for k in range(8):box(x,3.66+k*.123,s*3.22,1.23,.058,.16,2)
  box(x,2.13,3.08*s,.19,3.71,.18,29)
  for k in range(4):box(x,.55+k*.82,s*3.08,.242,.092,.25,7)
 for k in range(3):box(4.63*s,4.43+k*.32,0,.18,.18,5.7,29 if k==1 else 0)
tube(2.92,6,0,.64,2.77,2)
for j in range(4):tube(2.92,6.4+j*.68,0,.67,.12,34)
module('works')
# Pavement furniture in a narrow frontage strip.
box(0,.029,0,8.71,.062,2.45,3)
for i in range(12):box(0,.067,.194*i-1.06,8.67,.024,.183,27 if i%3 else 3)
for x in [-2.23,2.23]:
 tube(x,0,0,.065,.76,0);tube(x,.746,0,.46,.06,3)
 for s in [-1,1]:
  a=x+.69*s
  box(a,.46,0,.447,.062,.48,3)
  for k in [-1,1]:
   box(a+k*.16,.223,.16,.033,.45,.033,0)
   box(a+k*.16,.223,-.16,.033,.45,.033,0)
   box(a+s*.204,.65,k*.16,.044,.48,.039,0)
  for k in range(2):box(a+s*.21,.72+k*.115,0,.07,.083,.46,3)
 tube(x,0,0,.029,2.74,0)
 tube(x,2.29,0,1.08,.31,25,.083,16)
 tube(x,2.19,0,1.08,.105,25,None,16)
 tube(x+.19,.81,0,.058,.101,1)
for x in [-3.91,3.91]:
 tube(x,0,0,.22,.49,6,.33)
 for k in range(36):
  a=k*2.4
  dx=sin(a);dz=cos(a);h=.69+.28*(.5+.5*sin(k*.79))
  pts=[(x,.46,0),(x+.23*dx+.086*dz,h,.23*dz-.086*dx),(x+.39*dx,h-.068,.39*dz),(x+.23*dx-.086*dz,h,.23*dz+.086*dx)]
  quad(pts,30+k%2);quad(pts[::-1],30+k%2)
  if k%6==1:box(x+.16*dx,h+.014,.16*dz,.087,.103,.102,12 if k%4 else 5,a)
module('terrace')
for j in range(3):
 x=(j-1)*1.66
 box(x,.37,0,1.54,.39,.48,34)
 for s in [-1,1]:
  box(x+s*.58,.53,0,.063,1.06,.078,0)
  box(x+s*.58,.073,0,.33,.14,.68,7)
 box(x,.88,0,1.64,.28,.08,1)
 for i in [-1,0,1]:box(x+i*.47,.88,0,.19,.34,.093,34,-.59)
for x in [-2.86,2.85]:
 box(x,.043,0,.44,.086,.44,0);tube(x,.086,0,.206,.64,34,.041)
 tube(x,.35,0,.148,.127,1,.115)
for j in range(7):box(1,.1+j*.15,-.74,2.11,.134,.52,2)
for j in [-1,0,1]:
 for k in [-1,1]:box(j*.92-.47,.095,-.69+k*.41,.118,.18,.119,3)
for j in range(5):box(-.47,.18,-.69+(j-2)*.21,2.14,.056,.187,3)
for j in range(3):
 for k in range(4):box(-1.267+k*.37,.298+j*.16,-.67,.34,.147,.57,6)
module('repair')
box(0,1.21,0,1.23,2.42,.16,0)
for s in [-1,1]:panel(0,1.33,s*.09,1.12,1.97,28,s)
box(0,.057,0,1.43,.114,.47,2)
module('poster')
for j in range(10):
 x=sin(j*64)*1.1;z=cos(j*11)*.24
 box(x,.025,z,.112+.068*sin(j),.017,.12,1 if j%3 else 3)
module('paper')
# Movable shop hardware. Panels share the baked palette.
for a in [-1,1]:
 box(.39*a,1.23,0,.034,2.41,.058,0)
 box(0,1.23+1.134*a,0,.79,.095,.057,2)
box(0,1.17,0,.78,.047,.05,1)
box(.29,1.2,.052,.033,.54,.045,5)
module('slider')
box(0,.042,0,.4,.08,.4,0)
tube(0,.08,0,.183,.594,34,.042)
tube(0,.31,0,.134,.136,1,.103)
module('cone')
for k in range(-5,6):
 box(k*.555,.035,0,.55,.07,.45,0 if k%2 else 29)
 for a in [-1,1]:box(k*.555,.02,a*.39,.55,.041,.34,0 if k%2 else 29)
module('hump')
for k in [-1,1]:
 box(.61*k,.96,0,.066,1.92,.36,0)
 box(0,.95+k*.869,0,1.25,.123,.373,2)
 for i in range(3):
  box(0,.36+i*.46,k*.154,1.16,.033,.07,5)
  for j in range(-2,3):tube(.209*j,.383+i*.46,k*.079,.066,.16+.033*cos(j+i),[3,4,6,10,1][j+2],.051,4)
box(0,1,0,1.16,1.61,.02,7)
module('kiosk')
for j in range(12):
 a=j*pi/6;b=a+pi/6
 def rib(t,r,h):return (r*sin(t),h,r*cos(t))
 for r,h,q,y in [(.001,.29,.45,.21),(.45,.21,.72,0)]:
  pts=[rib(a,r,h),rib(a,q,y),rib(b,q,y),rib(b,r,h)]
  quad(pts,4 if j%3 else 9)
  quad(pts[::-1],0)
tube(0,-.83,0,.014,1.18,2)
module('umbrella')
box(0,-.225,0,.306,.333,.17,3)
for j in [-1,1]:box(.09*j,-.057,0,.016,.133,.016,7)
box(0,.008,0,.181,.017,.016,7)
module('bag')
tube(0,-.092,0,.043,.166,1,.057)
tube(0,.074,0,.06,.018,7)
tube(0,-.052,0,.05,.083,3,.055)
module('coffee')
box(.59,.55,0,1.18,.064,.06,0)
box(.59,.12,0,1.18,.054,.06,0)
for j in range(10):box(.05+j*.12,.42,0,.03,.8,.03,2)
box(.59,.86,0,1.18,.046,.061,5)
module('wicket')
detail=Path(__file__).with_name("district65.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("metro70.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("avenue75.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("block80.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("quarter85.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("response90.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("crossing95.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("canopy98.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("life104.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("courtyard106.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
detail=Path(__file__).with_name("rooms112.py")
exec(compile(detail.read_text(encoding="utf8"),str(detail),"exec"))
out.write_text('// Generated in Blender by tools/city50.py\nexport const palette='+json.dumps(palette)+';\nexport default '+json.dumps(kit,separators=(',',':'))+';\n')
if '--' in sys.argv:
 bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[-1]).resolve()),compress=True)
