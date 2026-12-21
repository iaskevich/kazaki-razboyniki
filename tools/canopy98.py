# Ground-level species details. One instanced cluster per nearby tree.
# Game coordinates X, height, Z, in metres.
for k in range(3):
 bark=[3,1,15][k]
 for j in range(8):
  a=j*2.399+k; r=.43+.24*sin(5*j+k)**2
  def pt(d,w,y):
   return (cos(a)*d-sin(a)*w,y,sin(a)*d+cos(a)*w)
  for side in [-1,1]:
   quad([pt(.09,side*.105,.012),pt(r,side*.031,.01),pt(r,0,.046),pt(.11,0,.24+.113*cos(a))],bark)
  if j%2==0:
   oval(.67*cos(a),.061,.67*sin(a),.124,.087,.152,35 if j%4 else 13,5,3)
  for h in range(6):
   ang=h*2.4+j
   x0,z0=pt(r+.08,.17*sin(j),0)[::2]
   ax,az=.058*cos(ang),.058*sin(ang)
   length=.111+.14*cos(h+j)**2
   quad([(x0-az*.22,.014,z0+ax*.22),(x0+az*.22,.014,z0-ax*.22),
         (x0+ax*1.84,length,z0+az*1.84),(x0+ax-az*.29,length*.82,z0+az+ax*.29)], [30,31,36,37][(h+j)%4])
  if j%3==1:
   x,z=pt(r+.07,.12,0)[::2]
   tube(x,.01,z,.009,.265,36,n=4)
   for m in range(5):
    a=m*2*pi/5
    quad([(x,.28,z), (x+.039*cos(a-.52),.293,z+.039*sin(a-.52)),(x+.063*cos(a),.288,z+.063*sin(a)),(x+.039*cos(a+.52),.293,z+.039*sin(a+.52))],[5,33,34][k])
 if k==1:
  tube(0,.018,0,.208,2.12,33,.128,10)
  for j in range(29):
   a=2.4*j;y=.08+j*.068;r=.213-y*.037
   def q(t,h):return (r*cos(a+t),y+h,r*sin(a+t))
   quad([q(-.28,0),q(.38,.003),q(.24,.018),q(-.16,.028)],7)
 module('undergrowth'+str(k))
# Repair-zone equipment
for x in (-.68,.68):
 box(x,.45,0,.057,.9,.071,15)
 box(x,.04,0,.16,.075,.48,7)
for j in range(8):box(-.7875+.225*j,.762,0,.225,.255,.091,34 if j%2 else 33)
for x in (-.68,.68):tube(x,.903,0,.074,.11,5,n=7)
module('detour97')
