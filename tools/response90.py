# Street-scale incident equipment. All translations in metres, front +Z.
for k in range(3):
 fire=k==1;police=k==0
 length=[2.24,3.46,2.77][k];roof=[1.65,2.71,2.28][k]
 paint=[33,12,34][k];belt=[.95,1.34,1.22][k]
 box(0,.485,0,1.98,.26,2*length,0)
 box(0,(belt+.46)/2,0,2.01,belt-.46,2*length-.09,paint)
 if police:
  for i in range(12):
   a=2*pi*i/12;b=a+pi/6
   def pt(t,y,r,d):return (.96*r*math.copysign(abs(sin(t))**.5,sin(t)),y,-.2+d*math.copysign(abs(cos(t))**.5,cos(t)))
   quad([pt(a,belt,1,1.49),pt(b,belt,1,1.49),pt(b,roof,.81,.889),pt(a,roof,.81,.889)],9)
  box(0,roof,-.2,1.37,.07,1.58,33)
 else:
  box(0,(roof+belt)/2,length-1,1.98,roof-belt,1.94,9)
  box(0,roof,length-1,2.03,.119,2.04,paint)
  box(0,(roof+belt)/2,-1.04,2.08,roof-belt,2*length-2.08,paint)
  for s in [-1,1]:
   box(.945*s,(roof+belt)/2,length-.052,.084,roof-belt,.071,paint)
   for j in range(3):
    z=-length+.17+(j+.5)*(2*length-2.36)/3
    box(1.047*s,1.67,z,.056,1.38 if fire else .93,(2*length-2.54)/3,11 if fire else 15)
    for m in range(6):box(1.082*s,1.41+.112*m,z,.024,.019,(2*length-2.61)/3,2)
   if fire:
    box(.36*s,roof+.18,-.29,.078,.13,5.93,11)
  if fire:
   for j in range(14):box(0,roof+.18,-3+.414*j,.712,.056,.058,15)
 for s in [-1,1]:
  for z in [length-.87,-length+.89]:
   spoke(.964*s,.39,z,.382,.151,.129,7,14)
   spoke(.964*s,.39,z,.239,.237,.133,11,12)
   spoke(1.08*s,.39,z,.109,.106,.022,15,8)
  box(1.016*s,belt-.16,0,.034,.18,2*length-.36,9 if police else 1)
  box(1.034*s,belt+.088,length-1.32,.24,.14,.163,0)
  box(.69*s,belt-.19,length,.48,.121,.053,32)
  box(.82*s,belt-.17,-length,.189,.181,.067,12)
  box(.44*s,roof+.135,0 if police else length-.92,.74,.146,.237,12 if s>0 else 9)
 for i in range(4):box(0,.596+.063*i,length+.016,.79,.036,.047,7)
 box(0,.51,length+.053,.417,.104,.032,1)
 module(['patrol90','engine90','repair90'][k])
for k in range(3):
 for s in [-1,1]:
  box(s*1.16,.763,0,.089,1.56,.089,15)
  box(s*1.16,.116,0,.472,.223,.434,0)
 for j in range(2):
  box(0,.553+.616*j,0,2.74,.29,.118,5 if k==1 else 1)
  for i in range(9):box(-1.194+i*.297,.553+.616*j,.069,.139,.261,.026,[12,7,34][k],-.35)
 module('fence90'+str(k))
# Perforated hoist, jib, counterweight and glass cab.
for s in (-1,1):
 for d in (-1,1):box(s*.633,9,d*.633,.125,18,.125,5)
 for i in range(10):
  beam(i*1.8,.633*(-1)**i,i*1.8+1.8,-.633*(-1)**i,.092,5,.633*s)
  box(0,i*1.8+.9,.633*s,2.19,.099,.096,5,(-1)**i*.954)
module('crane90')
for s in [-1,1]:
 box(0,17.18,s*.48,11.31,.134,.14,5)
box(0,18.03,0,11.32,.134,.12,5)
for j in range(15):box(-5.28+j*.75,17.58,0,1.146,.079,.079,5,.86*(-1)**j)
box(0,18.97,0,.395,2.34,.423,5)
for s in [-1,1]:box(s*2.38,18.91,0,5.21,.062,.047,15,-s*.46)
box(-4.81,16.38,0,1.41,1.48,1.36,13)
box(1.36,16.14,0,1.32,1.82,1.64,9)
box(1.36,15.24,0,1.38,.195,1.73,5)
tube(4.91,9.72,0,.028,7.56,7,n=4)
box(4.91,9.56,0,.366,.44,.32,34)
module('jib104')
# Half spans meet over the street, high enough for all vehicles.
box(0,4.79,0,10.52,.318,2.27,13)
for s in (-1,1):
 for a,b in ([(-5.25,.08), (1.8,5.25)] if s>0 else [(-5.25,5.25)]):box(s*(a+b)/2,5.91,s*1.07,b-a,.079,.079,15)
 for a,b in ([(-5.25,.08), (1.8,5.25)] if s>0 else [(-5.25,5.25)]):box(s*(a+b)/2,5.38,s*1.07,b-a,.054,.054,15)
 for j in range(14):
  if s<0 or abs(-4.93+.765*j-.94*s)>.86:box(-4.93+.765*j,5.43,s*1.07,.056,1.02,.056,15)
 box(4.78,2.31,.74*s,.38,4.62,.373,13)
box(0,4.598,0,8.9,.081,.131,32)
module('span90')
# District entrance and lift details
for s in [-1,1]:
 box(1.25*s,1.28,0,.165,2.66,.41,15)
box(0,1.26,-.184,2.35,2.54,.041,0)
for j in range(7):
 box(-.96+.32*j,1.31,-.143,.305,2.37,.016,2 if j%2 else 35)
box(0,1.02,-.092,2.23,.047,.075,11)
box(0,2.48,-.124,1.92,.073,.061,32)
box(0,.042,-.006,2.27,.073,.331,15)
box(0,2.68,0,2.72,.162,.438,0)
box(0,2.69,.23,.473,.117,.042,32)
box(1.424,1.14,0,.159,.381,.081,7)
panel(1.42,1.18,.049,.072,.067,32)
module('lift90')
box(0,1.27,0,1.148,2.54,.127,11)
box(0,1.37,.067,.988,.895,.045,9)
box(0,1.37,.093,.936,.814,.019,15)
box(0,.146,.069,1.11,.174,.016,2)
for s in [-1,1]:box(.544*s,1.27,.081,.022,2.51,.037,15)
module('liftDoor95')
for j in range(10):
 box(0,.075+.141*j,1.48-.288*j,1.69,.143,.298,35)
 box(0,.15+.141*j,1.607-.288*j,1.69,.014,.043,5)
for s in [-1,1]:
 beam(.91,1.56,2.24,-1.18,.056,15,.79*s)
 for j in range(4):box(.788*s,.494+.421*j,1.48-.864*j,.041,.818,.042,15)
module('stairs90')
for s in [-1,1]:
 for d in [-1,1]:beam(0,d*.947,2.49,0,.093,4,1.52*s)
 box(.68*s,.59,0,.663,.073,.382,6)
 for d in (-1,1):tube(.68*s+.28*d,.61,0,.017,1.85,2,n=4)
box(0,2.49,0,3.29,.144,.134,4)
module('swing90')
# Front-end trim for the city bus
for s in [-1,1]:
 box(1.168*s,2.08,3.29,.287,.36,.091,0)
 box(.88*s,.696,3.76,.374,.074,.064,32)
 box(.81*s,1.595,3.756,.034,.984,.056,7,-.26)
 box(1.124*s,2.95,0,.071,.11,6.89,15)
for j in range(6):box(0,.505+.069*j,3.76,1.19,.034,.045,15)
module('bus90')
