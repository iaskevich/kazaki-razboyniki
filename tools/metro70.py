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
for model in range(7):
 truck=model==6; sport=model==5
 track,r,f,b={1:(.772,.317,1.4875,-1.1925),2:(.848,.343,1.43,-1.37),4:(.848,.343,1.43,-1.37),6:(.739,.293,1.604,-1.324)}.get(model,(.859,.347,1.475,-1.355))
 w=track+.108
 belt,top,back,front=[(.925,1.493,-1.56,1.22),(.97,1.54,-1.68,1.25),(.998,1.665,-1.97,1.21),(1.07,1.81,-1.96,1.21),(1.09,1.8,-.52,1.24),(.826,1.32,-1.54,1.12),(1.21,2.19,.54,2.11)][model]
 # Rounded belt line and curved greenhouse. Four quarter ellipses share
 # vertex order so the sill, glass and roof stay aligned.
 def section(y,a,l,t,cut):
  points=[]
  for i,(sx,sz) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1)]):
   for j in range(5):
    angle=pi+i*pi/2+j*pi/8
    u=sx*(a-cut)+cut*cos(angle)
    v=(l if sz<0 else t)-sz*cut+cut*sin(angle)
    # Rolled shoulders, arched roof header and a lower leading edge on the coupe.
    k=max(0,min(1,(y-.47)/.34))
    crown=(1-(u/a)**2)*(.052 if y>belt else .022)
    points.append((u,y+k*(crown-max(0,v-1.48)*(.085 if sport else .04)),v))
  return points
 def band(low,high,c):
  for k in range(len(low)):
   quad([low[k-1],high[k-1],high[k],low[k]],43 if c==44 and k%5 in (2,3) else c)
 def cap(ring,c):
  y=ring[0][1];z=(ring[0][2]+ring[10][2])/2
  for k in range(len(ring)):
   def inner(p):return (p[0]*.001,p[1]+.018,z+(p[2]-z)*.001)
   quad([ring[k],ring[k-1],inner(ring[k-1]),inner(ring[k])],c)
 prev=section(.158,w-.083,-2.009,2.02,.235)
 # Different haunch widths and bumper overhangs for each wheelbase.
 bulge=[.025,.019,.031,.035,.022,.054,.009][model]
 beltInset=[.069,.078,.051,.034,.043,.105,.027][model]
 for y,a,l,t,d,c in [(.236,w-.037,-2.11,2.13,.25,7),(.321,w-.013,-2.17,2.164,.278,43),(.49,w-.009,-2.191,2.19,.275,43),(.54,w+bulge,-2.182,2.172,.304,43),(belt-.159,w,-2.175,2.162,.26,43),(belt-.069,w-.014,-2.127,2.06,.301,43),(belt,w-beltInset,-2.043,1.965,.326,43)]:
  curr=section(y,a,l,t,d);band(prev,curr,c);prev=curr
 cap(prev,43)
 rake=[.694,.609,.245,.23,.109,.802,.15][model]
 nose=[.68,.661,.59,.49,.554,.72,.21][model]
 low=section(belt,w-beltInset,back,front,.209)
 mid=section(top-.137,w-.157,back+.766*rake,front-.806*nose,.179)
 roof=section(top-.064,w-.196,back+rake,front-nose,.173)
 band(low,mid,44);band(mid,roof,44)
 upper=section(top-.013,w-.253,back+rake+.104,front-nose-.092,.202)
 band(roof,upper,43);cap(upper,43)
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
  x=s*(w-.047)
  z=(front+back)*.5
  if not truck:
   quad([(x,belt,z-.087),(x,belt,z+.05),(s*(w-.184),top-.06,z+.092),(s*(w-.184),top-.06,z-.065)],7)
  oval(s*(w+.029),belt+.132,front-.35,.149,.079,.112,43)
  box(s*.59,belt-.188,2.174,.48,.084,.052,45)
  box(s*.6,belt-.178,-2.173,.43,.137,.057,46)
  box(s*w,belt-.125,z+.16,.026,.045,.19,33)
  for split in ([z-.054,front-.288] if not truck else [.55,1.61]):
   for lo,hi,d0,d1 in [(.261,.5,.034,.008),(.5,belt-.159,.008,0),(belt-.159,belt,0,.044)]:
    quad([(s*(w-d0+.003),lo,split),(s*(w-d0+.003),lo,split+.01),(s*(w-d1+.003),hi,split+.01),(s*(w-d1+.003),hi,split)],15)
  box(s*(w-.012),.251,0,.036,.066,1.77,0)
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
 # Window seals, split grille, arch trim and two-piece mirrors
 for s in [-1,1]:
  x=s*(w-.051)
  box(x,belt+.003,(front+back)/2,.029,.037,front-back-.28,7)
  box(s*(w+.045),belt+.139,front-.441,.151,.078,.028,11)
  for z in [b,f]:
   def arch(t,rad):return (s*(w+.011),r+rad*sin(t),z+rad*cos(t))
   for j in range(12):
    l=j*pi/12;u=l+pi/12
    quad([arch(l,r+.014),arch(u,r+.014),arch(u,r+.048),arch(l,r+.048)],7)
  if model in (2,3):
   box(s*.58,top+.05,-.392,.056,.057,1.98,2)
   for z in (-1.18,.39):box(s*.58,top,z,.071,.14,.131,0)
  if model==1:
   for j in range(15):box(s*(w+.006),.785+.054*(j%2),-.98+j*.139,.018,.056,.124,7)
  if not truck:
   box(s*.38,belt+.079,back+.46,.49,.241,.152,0)
   box(s*.392,belt+.286,back+.46,.24,.148,.12,7)
 if model==1:
  box(0,top+.077,0,.562,.157,.213,29)
  for j in range(6):panel(-.188+j*.074,top+.083,.111,.046,.079,7)
 if model in (0,2,5):
  for j in range(8):box(-.275+j*.078,.49,2.23,.031,.213,.021,2)
 # Projector housings, lower grille, side skirts and a divided rear valance.
 for s in (-1,1):
  box(s*.572,belt-.185,2.194,.529,.135,.053,7)
  for j in range(3):
   box(s*(.407+j*.157),belt-.171,2.23,.132,.055,.037,45,.059*s)
  box(s*.744,.416,2.203,.276,.105,.034,7)
  box(s*.744,.425,2.223,.207,.022,.026,45)
  box(s*.573,belt-.256,-2.196,.52,.039,.041,46)
  box(s*.576,.308,-2.175,.263,.084,.052,15)
  box(s*.576,.308,-2.203,.208,.051,.032,7)
  box(s*(w-.012),.277,.021,.04,.031,1.94,15)
  for z in [b,f]:
   # Stationary calipers sit inside each rim.
   box(s*(track+.076),r+.053,z-.122,.049,.167,.082,12)
 if model in (2,3,4):
  for s in (-1,1):
   box(.51*s,top+.064,(front+back)/2,.054,.069,(front-back)*.59,15)
   for d in [-1,1]:box(.51*s,top+.008,(front+back)/2+d*(front-back)*.276,.066,.12,.121,7)
 for s in [-1,1]:
  # Swept running lights and polished lower sill.
  quad([(s*.29,belt-.121,2.226),(s*.29,belt-.103,2.226),(s*.791,belt-.065,2.156),(s*.81,belt-.094,2.156)],45)
  quad([(s*w,.33,-.89),(s*w,.354,-.89),(s*(w+.013),.313,.94),(s*(w+.013),.305,.94)],33)
  if not truck:
   for j in range(3):
    x=s*(.35+j*.156)
    panel(x,belt-.129,-2.21,.116,.027,46,-1)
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
