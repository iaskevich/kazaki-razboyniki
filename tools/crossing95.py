# Landing at z=0, pavement towards +Z. Match crossing95 in play.js.
for i in range(27):
 y=(i+1)*4.95/27
 z=6.5-(i+.5)*.24
 box(0,y-.095,z,1.72,.19,.245,13)
 if i%9==0:box(0,y+.002,z+.093,1.66,.008,.044,5)
for side in (-1,1):
 x=.83*side
 for j in range(7):
  box(x,.52+j*.733,6.39-j*.96,.042,1.1,.047,15)
 beam(1.042,6.39,5.98,-.08,.056,11,x)
 beam(-.049,6.3,4.694,.04,.164,15,x)
 box(x,1.13,3.19,.131,2.35,.18,2)
 box(x,1.93,6.53,.089,3.86,.096,15)
box(0,3.71,6.53,1.89,.51,.138,4)
box(0,3.435,6.53,1.85,.034,.102,32)
for i in range(5):box(-.36+.18*i,3.546+i*.069,6.603,.174,.044,.015,33)
verts[:]=[(x,y+3.25,z) for x,y,z in verts]
module('access95')

# Facade maintenance equipment. A single instance per close apartment building.
for k in range(3):
 h=3.12*(3+k*2)
 for s in (-1,1):
  tube(5.054*s,0,5.016,.066,h,11,n=6)
  for j in range(1,3+k*2,2):
   y=j*3.12+.47
   x=s*3.83
   box(x,y,5.109,.84,.527,.423,33)
   for i in range(5):box(x+.196,y-.152+i*.076,5.325,.296,.019,.028,15)
   for i in range(2):box(x-.23+.13*i,y,5.327,.089,.346,.017,2)
 for x in (-.247,.247):box(x,h*.5+1,5.24,.053,h-.18,.067,15)
 for j in range(int((h-2)/.386)):box(0,2.21+j*.386,5.24,.51,.036,.044,2)
 for j in range(1,3+k*2):
  x=1.28*(-1 if k==0 else 1)
  y=j*3.12+1.51
  box(x,y,5.54,1.34,.221,.239,3)
  for i in range(5):box(x-.49+i*.25,y+.173+.039*sin(i*j),5.54,.264,.205,.217,30+i%2)
 module('service95'+str(k))
# Small illuminated dashboard with a recessed binnacle.
box(-.39,.131,.24,.49,.153,.156,0)
for x in [-.5,-.305]:
 for j in range(9):
  a=j*.51-.45
  box(x+.061*cos(a),.124+.061*sin(a),.157,.016,.009,.008,32,a)
 box(x,.128,.15,.091,.009,.009,12,x*4)
box(.06,.089,.203,.313,.181,.025,7)
box(.06,.089,.186,.287,.156,.012,9)
for j in range(4):box(.05,.052+.022*j,.176,.132+.028*j,.007,.008,14)
module('dash95')
