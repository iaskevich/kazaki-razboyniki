# Street-facing extension modules. All dimensions in metres, origin at grade.
for variant in range(3):
 x=(-1.07,1.07,-3.21)[variant]
 c=(7,15,2)[variant]
 # Cast slab, drip edge and inset guardrail
 box(x,3.54,3.422,1.938,.13,.989,8)
 box(x,3.508,3.92,1.961,.038,.028,2)
 box(x,4.52,3.87,1.89,.052,.058,c)
 for s in (-1,1):
  box(x+s*.91,4.52,3.41,.05,.052,.93,c)
  box(x+s*.91,4.036,3.87,.055,.926,.052,c)
  box(x+s*.91,4.036,3.36,.039,.926,.04,c)
  box(x+s*.668,3.328,3.32,.091,.36,.64,0)
 for j in range(13):
  u=x-.826+j*.137
  panel(u,4.05,3.867,.024,.907,c)
 if variant==0:
  for s in (-1,1):
   box(x+.46*s,4.29,3.952,.72,.197,.248,6)
   for j in range(4):
    u=x+.46*s+.175*j-.254
    oval(u,4.411,3.95,.112,.094,.124,31)
    panel(u,4.492,4.042,.084,.087,12 if j%2 else 1)
 elif variant==1:
  for j in range(6):box(x-.76+j*.303,4.051,3.86,.28,.836,.036,9)
 else:
  box(x,4.498,3.92,.76,.064,.136,1)
  box(x,4.188,3.991,.752,.651,.036,1)
  for j in range(3):panel(x,3.933+.052*j,4.012,.75,.022,16)
 # Condenser casing, fan, conduits and storm drain.
 u=-2.89 if x>0 else 2.93
 box(u,3.64,3.205,.729,.452,.377,8)
 box(u,3.64,3.403,.682,.392,.02,2)
 for j in range(8):panel(u,3.483+j*.044,3.419,.655,.015,1)
 tube(4.26,.18,3.118,.063,5.81,2,n=7)
 for j in range(4):box(4.26,.57+j*1.61,3.097,.17,.042,.161,0)
 for j in range(4):
  xx=(j-1.5)*2.14
  for s in (-1,1):box(xx+s*.708,4.63,3.023,.056,1.87,.18,1)
  box(xx,5.54,3.027,1.57,.088,.243,1)
 module('balcony106'+str(variant))
# Climbable ladder station on the side with the actual roof action.
for s in (-1,1):
 tube(.382*s,.126,.27,.031,6.8,15,n=6)
 for j in range(4):box(.382*s,.49+1.71*j,.12,.059,.062,.318,2)
for j in range(20):box(0,.264+j*.298,.27,.782,.039,.043,2)
box(0,6.096,.218,1.19,.081,.744,15)
for j in range(7):panel(-.39+.13*j,1.665,.299,.056,.106,29)
module('ladder106')
# Impact fragments and kerbside clutter are instanced.
for j in range(6):
 box(-.18+j*.074,.021,.061*sin(j*3),.067,.029,.018,11,j*.56)
module('grit108')
for j in range(9):
 x=sin(j*92)*.44;z=cos(j*5)*.35
 quad([(x-.049,.009,z),(x,.026,z+.036),(x+.056,.011,z+.008),(x,.012,z-.032)],(29,6,30)[j%3])
module('litter107')
for j in range(3):
 a=j*2.1
 for k in range(6):
  x=.54*sin(a)+k*.031;z=.46*cos(a)+.1*sin(k*4)
  quad([(x,.011,z),(x+.028,.01,z),(x+.138,.25+.08*sin(k),z+.025),(x+.102,.193,z+.025)],31 if k%2 else 30)
module('tuft107')
