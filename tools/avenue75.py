# Executed by city50.py. Independent short-range detail layers in metres.
def wire(x,y,z,end,dy,depth,sag=.3):
 def point(t,k):
  return (x+(end-x)*t,y+(dy-y)*t-4*sag*t*(1-t)+k,z+(depth-z)*t)
 for i in range(10):
  u=i*.1;v=u+.1
  quad([point(u,0),point(v,0),point(v,.022),point(u,.022)],7)

def fan(x,y,z,s):
 box(x,y,z,1.01,.54,.38,33)
 for j in range(6):panel(x+.29,y+.16-.066*j,z+s*.197,.23,.031,15,s)
 for i in range(12):
  def pt(k,r):return (x-.14+r*cos(k*pi/6),y+r*sin(k*pi/6),z+s*.202)
  quad([pt(i,.21),pt(i+1,.21),pt(i+1,.025),pt(i,.025)],2 if i%2 else 15)
 for j in range(5):panel(x-.14,y+.136-.068*j,z+s*.207,.335,.012,8,s)
def pot(x,z):
 tube(x,.08,z,.19,.45,3,.263,9)
 for j in range(3):oval(x+.083*(j-1),.57+.11*(j%2),z,.143,.28,.155,[36,37,38][j],5,3)
for style in ['old','court','glass']:
 for k in range(8):
  c=[4,12,7,9,24,3,6,15][k]
  for s in (-1,1):
   side=s*(-1 if k%2 else 1)
   # Retail entrances: projecting awnings, slatted soffits, keystones.
   if style=='old':
    for a in [-1,1]:
     x=2.52*a
     for j in range(9):
      u=x+(j-4)*.29
      quad([(u-.145,2.73,3.18*s),(u+.145,2.73,3.18*s),(u+.145,2.48,3.91*s),(u-.145,2.48,3.91*s)],c if j%2 else 14)
      panel(u,2.422,3.91*s,.29,.12,c if j%2 else 14,s)
    for a in [-1,1]:
     for j in range(6):box(a*4.238,.33+j*.428,3.02*s,.36,.393,.17,8 if k%3 else 14)
   elif style=='glass':
    for a in [-1,1]:
     for j in range(4):box(a*(3.68+j*.164),1.65,s*3.122,.061,2.64,.291,c if j%2 else 2)
     box(a*1.08,1.47,s*3.189,.093,2.91,.13,0)
    for j in range(6):box(0,2.86,s*(3.21+.146*j),2.64,.075,.081,0 if j%2 else c)
    box(0,2.81,4.01*s,2.5,.034,.044,32)
   else:
    for a in [-1,1]:
     x=a*2.14
     box(x,3.51,s*3.237,2.89,.14,.682,35)
     box(x,3.94,s*3.56,2.87,.77,.07,c)
     for j in range(5):box(x+(j-2)*.685,4.01,s*3.61,.049,.964,.049,0)
     box(x,4.487,s*3.61,2.849,.045,.066,33)
   if k in (0,4):
    fan(side*2.136,5.73,3.24*s,s)
    wire(-3.99,5.9,3.23*s,4.04,5.8,3.23*s,.52)
   elif k in (1,5):
    for a in [-1,1]:pot(a*(1.46 if k==1 else 3.81),3.62*s)
   elif k in (2,6):
    # External fire escape on the return wall.
    for a in [-1,1]:box(4.69*s,3.85,.34*a, .047,4.92,.047,7)
    for j in range(15):box(4.69*s,1.58+.324*j,0,.052,.038,.74,2)
    for y in [2,3.85,5.7]:box(4.55*s,y,0,.31,.075,.742,0)
   else:
    for a in [-1,1]:
     x=3.49*a
     box(x,5.63,3.211*s,1.19,.18,.39,3)
     for j in range(5):oval(x+(j-2)*.207,5.763,s*3.275,.149,.13,.129,[36,38,37][j%3],5,2)
   # Separate entry intercom, lamp and articulated blade sign.
   x=1.02*side
   box(x,1.41,s*3.171,.137,.26,.056,0)
   panel(x,1.45,s*3.205,.091,.05,32,s)
   if k>=4:
    box(3.89*side,2.76,3.64*s,.064,.068,1.247,0)
    box(3.89*side,2.327,3.89*s,.112,.75,.731,c)
    for j in [-1,1]:box(3.89*side,2.327+j*.26,3.89*s,.124,.029,.68,32)
  module(style+'Street'+str(k))
# Renovation bay, independent of interactive entrance.
for a in [-1,1]:
 for z in [-.51,.51]:tube(a*2.4,.02,z,.037,5.4,2,n=6)
for j in range(3):
 y=.36+j*2
 box(0,y,0,5,.113,1,3)
 for s in [-1,1]:
  box(0,y+.83,.49*s,4.96,.052,.061,2)
  box(0,y+.955,.495*s,5.151,.042,.043,2,.357*s)
for j in range(4):box(0,.81+.43*j,0,4.8,.41,.019,4)
module('scaffold75')
# Small pavement bistro with outdoor tables and canvas sunshade.
for a in [-1,1]:
 x=a*1.34
 tube(x,.066,0,.065,.78,0)
 tube(x,.814,0,.57,.06,3,n=14)
 for s in [-1,1]:
  box(x,.49,s*.83,.43,.065,.46,3)
  for k in [-1,0,1]:box(x+.146*k,.746,s*1.025,.083,.522,.056,3)
  box(x,1.016,s*1.025,.456,.059,.068,3)
  for k in [-1,1]:box(x+.17*k,.26,s*.83,.04,.486,.32,0)
 tube(x+.24,.877,.067,.061,.142,1)
tube(0,.012,0,.046,2.54,0)
for i in range(12):
 def canopy(j,r,h):return (r*cos(pi*j/6),h,r*sin(pi*j/6))
 quad([canopy(i,.046,2.51),canopy(i+1,.046,2.51),canopy(i+1,1.631,2.018),canopy(i,1.631,2.018)],4 if i%2 else 8)
 quad([canopy(i,1.631,2.018),canopy(i+1,1.631,2.018),canopy(i+1,1.631,1.91),canopy(i,1.631,1.91)],4 if i%2 else 8)
module('bistro75')
