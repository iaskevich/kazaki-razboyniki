# Loaded by city50.py. Swatches 43..47 encode vehicle finishes.
for style in ['old','court','glass']:
 for v in range(4):
  h=11+4*v if style=='glass' else 6.12
  c=[3,8,15,0][v]
  # Screened rooftop plant, stairwell lantern, parapet flashing
  a=(-1)**v*2.3
  box(a,h+.52,-.65,2.16,1.04,1.68,c)
  box(a,h+1.06,-.65,2.32,.09,1.84,0)
  for j in range(5):box(a,h+.22+j*.135,.204,1.76,.065,.06,15)
  for s in [-1,1]:
   box(0,h+.065,s*2.93,8.98,.13,.135,2)
   if style=='glass':
    for k in [-1,1]:
     box(k*4.29,(h+3)/2,s*3.02,.126,h-3,.25,33)
     box(k*4.04,(h+3)/2,s*3.05,.043,h-3,.16,0)
   elif style=='old':
    for k in [-1,1]:
     x=k*2.44
     box(x,3.39,3.22*s,2.33,.14,.68,8)
     box(x,4.18,3.52*s,2.3,.055,.054,7)
     for j in range(9):box(x-1.1+j*.275,3.79,3.52*s,.03,.79,.04,7)
   else:
    for k in [-1,1]:
     x=3.94*k
     tube(x,.12,3.09*s,.046,5.9,2,n=6)
     for y in [.7,3.2,5.74]:box(x,y,3.07*s,.15,.06,.18,0)
    box(0,2.93,s*3.22,2.46,.075,.79,[4,6,9,3][v])
  if v%2:
   for j in range(2):
    tube(-a+j*.43,h,0,.154,.81,2)
    tube(-a+j*.43,h+.79,0,.204,.064,0)
  else:
   for j in range(4):box(-a,h+.16+j*.083,-.95+.43*j,2.26,.06,.404,41)
  module(style+'Crown'+str(v))
# Garage forecourt variants
for i in range(3):
 for s in [-1,1]:
  x=s*2.44
  if i==0:
   box(x,.89,0,.734,1.78,.72,33)
   box(x,1.35,.372,.608,.496,.04,0)
   box(x,1.39,.396,.466,.218,.03,32)
   for j in [-1,1]:tube(x+j*.59,0,.4,.059,.81,29)
  elif i==1:
   tube(x,.19,0,.32,2.53,4)
   for j in range(13):tube(x,.25+j*.18,0,.345,.067,9)
  else:
   box(x,1.49,0,.24,2.98,.65,29)
   for j in range(6):box(x,.36+j*.4,.33,.24,.17,.04,7)
 box(0,3.1,0,5.52,.26,1.13,[6,4,0][i])
 box(0,3.1,.58,5.33,.046,.06,32)
 module('bay70'+str(i))
for model in [3,4,5,6]:
 truck=model==6; sport=model==5
 track,r,f,b={4:(.848,.343,1.43,-1.37),6:(.739,.293,1.604,-1.324)}.get(model,(.859,.347,1.475,-1.355))
 w=track+.108
 belt,top,back,front=[(1.07,1.81,-1.96,1.21),(1.09,1.8,-.52,1.24),(.826,1.32,-1.54,1.12),(1.21,2.19,.54,2.11)][model-3]
 # Polygonal sections around the bumper, shoulder and sill
 def section(y,a,l,t,cut):
  return [(-a+cut,y,l),(a-cut,y,l),(a,y,l+cut),(a,y,t-cut),(a-cut,y,t),(-a+cut,y,t),(-a,y,t-cut),(-a,y,l+cut)]
 def band(low,high,c):
  for k in range(8):quad([low[k-1],high[k-1],high[k],low[k]],c if k%2 else (43 if c==44 else c))
 prev=section(.196,w-.09,-2.03,2.02,.23)
 for y,a,l,t,d,c in [(.315,w-.016,-2.17,2.156,.18,7),(.49,w,-2.191,2.2,.15,43),(belt-.126,w,-2.15,2.16,.19,43),(belt,w-.058,-2.04,2.11,.23,43)]:
  curr=section(y,a,l,t,d);band(prev,curr,c);prev=curr
 box(0,belt-.029,0,1.71,.052,3.99,43)
 roof=section(top-.05,w-.193,back+(.46 if sport else .143),front-(.21 if truck else .59),.113)
 band(section(belt,w-.064,back,front,.17),roof,44)
 upper=section(top,w-.23,roof[0][2]+.07,roof[4][2]-.06,.062)
 band(roof,upper,43)
 quad([upper[j] for j in [0,7,4,3]],43)
 for s in [-1,1]:
  for z in [b,f]:
   x=s*track
   spoke(x,r,z,r,.098,.119,47,24)
   spoke(x,r,z,r-.096,.044,.123,33)
   spoke(x,r,z,r-.13,r-.13,.061,15)
   for j in range(7):
    def point(t,a):return (x+s*.125,r+t*sin(a),z+t*cos(a))
    a=j*2*pi/7
    quad([point(.02,a),point(.02,a+.69),point(.211,a+.43),point(.211,a+.21)],33)
  x=s*(w-.06)
  z=(front+back)*.5
  if not truck:
   quad([(x,belt,z-.087),(x,belt,z+.05),(s*(w-.19),top,z+.05),(s*(w-.19),top,z-.087)],7)
  oval(s*(w+.029),belt+.132,front-.35,.149,.079,.112,43)
  box(s*.59,belt-.188,2.174,.48,.084,.052,45)
  box(s*.6,belt-.178,-2.173,.43,.137,.057,46)
  box(s*w,belt-.125,z+.16,.026,.045,.19,33)
  box(s*.41,belt+.116,front-.77,.429,.336,.21,7)
  oval(s*.41,belt+.35,front-.77,.154,.114,.079,0)
 for j in range(4):box(0,.378+j*.06,2.204,.86,.044,.033,0)
 for s in [-1,1]:
  box(0,.49,s*2.23,.459,.124,.032,33)
  for j in range(7):box(-.159+j*.05,.49,s*2.25,.024,.064,.009,0)
 if truck:
  box(0,1.83,-.86,1.88,1.65,2.55,33)
  for j in range(9):box(0,1.176+j*.16,-2.15,1.74,.013,.029,2)
 if model==4:
  box(0,belt+.015,-1.32,1.62,.034,1.43,0)
  for s in [-1,1]:box(s*.857,belt+.112,-1.33,.126,.23,1.53,43)
  box(0,belt+.116,-2.04,1.68,.22,.12,43)
 module('motor70'+str(model))
for s in [-1,1]:
 spoke(0,.31,s*.731,.31,.093,.092,7,22)
 spoke(0,.31,s*.731,.204,.202,.056,15)
 beam(.31,.731*s,.74,.36*s,.085,2,.104*s)
beam(.41,.701,1.12,.439,.074,0)
box(0,1.11,.439,.79,.058,.069,7)
oval(0,.55,0,.212,.218,.419,0)
oval(0,.81,.195,.23,.171,.327,12)
oval(0,.793,-.316,.206,.083,.42,7)
oval(0,.944,.602,.145,.139,.067,32)
module('moto70')
