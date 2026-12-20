# Executed by city50.py, sharing palette, mesh writer and corner occlusion.
def oval(x,y,z,w,h,d,c,n=7,rows=4):
 def pt(i,j):
  a=i*pi*2/n;b=(j/rows-.5)*3.138
  return (x+w*cos(b)*sin(a),y+h*sin(b),z+d*cos(b)*cos(a))
 for i in range(n):
  for j in range(rows):quad([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],c)
def spoke(x,y,z,r,width,axle,c,n=16):
 for i in range(n):
  def pt(j,t,k):return (x+k*axle,y+t*sin(2*pi*j/n),z+t*cos(2*pi*j/n))
  for s in [-1,1]:
   quad([pt(i,r,s),pt(i+s,r,s),pt(i+s,r-width,s),pt(i,r-width,s)],c)
  quad([pt(i,r,-1),pt(i+1,r,-1),pt(i+1,r,1),pt(i,r,1)],c)
def beam(y,z,v,u,r,c,x=0):
 start=len(verts);box(0,(y+v)/2,x,math.hypot(u-z,v-y),r,r,c,math.atan2(v-y,u-z))
 for j in range(start,len(verts)):
  a,b,h=verts[j];verts[j]=(-b,-(z+u)/2-a,h)
# Low-floor city shuttle and high roof medical vehicle. Forward is +Z.
for bus in [True,False]:
 length=3.71 if bus else 2.55
 w=1.12 if bus else .947
 top=2.91 if bus else 2.51
 body=4 if bus else 33
 box(0,(top+.38)/2,0,w*2,top-.38,length*2,body)
 box(0,top,0,w*1.95,.121,length*1.97,33)
 box(0,top+.123,-.55,1.19,.23,2.24,8)
 for i in range(6):box(0,top+.248,-.99+.17*i,1,.022,.083,2)
 for s in [-1,1]:
  if bus:
   panel(0,2.691,s*(length+.071),1.54,.261,40,s)
   panel(s*1.91,2.719,s*(w+.052),1.45,.193,40,s,True)
   box(w*s,1.196,0,.067,.051,length*2,2)
   box(w*s,.684,0,.073,.073,length*2,7)
   box(0,2.529,length*s,w*1.94,.073,.106,7)
   for k in range(6):box(w*s,.834,-3.19+k*.091,.069,.365,.042,0)
   for k in [-1,1]:
    box(k*.947,.932,length*s,.073,.764,.09,7)
    box(k*.941,.972,(length+.068)*s,.061,.298,.063,12 if s<0 else 32)
    box(k*.571,2.976,s*2.83,.11,.034,.187,29)
  box(0,.43,s*length,w*1.97,.21,.11,0)
  box(0,1.85,s*length,2*w-.142,1.27 if bus else 1,.049,39)
  box(0,.86,s*length,1.15,.34,.054,0)
  for k in range(3):box(0,.762+k*.102,s*(length+.028),.99,.025,.028,2)
  for k in [-1,1]:box(k*(w-.245),.868,s*(length+.048),.303,.174,.071,32 if s>0 else 12)
  box(w*s,.983,0,.049,.275,length*2,29 if bus else 12)
  for a in [-1,1]:
   z=length*(.61 if bus else .638)*a
   spoke(s*(w-.054),.389,z,.397,.39,.134,7)
   spoke(s*(w+.091),.389,z,.242,.236,.017,2,12)
   spoke(s*(w+.111),.389,z,.121,.119,.017,0,8)
  for j in range(6 if bus else 2):
   z=length-.682-j*1.208
   box(s*w,1.94,z,.053,1.29 if bus else .86,1.095,39)
   box(s*(w+.029),2.255,z,.018,.038,1.098,0)
   if bus and j in [1,4]:
    box(s*(w+.032),.85,z,.045,.91,1.087,0)
    box(s*(w+.058),1.503,z,.022,2.079,.039,2)
  box(s*(w+.11),1.91,length-.26,.14,.42,.184,0)
  if not bus:
   box(s*(w+.023),1.851,-1.28,.049,.205,.726,12)
   box(s*(w+.024),1.851,-1.28,.047,.72,.21,12)
   box(s*.56,top+.104,1.84,.52,.177,.288,17)
 if bus:
  box(0,2.69,length,.99,.331,.064,0)
  box(0,1.845,-length-.042,.042,1.31,.049,0)
 module('bus65' if bus else 'medic65')
for bike in [True,False]:
 r=.334 if bike else .132
 for k in [-1,1]:
  spoke(0,r,k*.55,r,.053,.04,7,18)
  spoke(0,r,k*.55,r-.05,.016,.022,8,18)
  for i in range(5):
   y=(r-.05)*sin(pi*i/5);z=(r-.05)*cos(pi*i/5)
   beam(r-y,k*.55-z,r+y,k*.55+z,.009,2)
 if bike:
  for a in [(.334,-.55,.33,0),(.334,-.55,.817,-.23),(.33,0,.853,.421),(.817,-.23,.853,.421),(.33,0,.949,-.28)]:
   beam(*a,.052,34)
  oval(0,.945,-.28,.132,.048,.171,0)
  spoke(.062,.33,0,.114,.041,.023,2,10)
 else:box(0,.166,0,.218,.086,1.12,4)
 beam(r,.55,1.17,.353,.064,0)
 box(0,1.176,.353,.68,.039,.04,2)
 for s in [-1,1]:box(.267*s,1.177,.353,.15,.052,.052,7)
 module('cycle65' if bike else 'kick65')
# Stone water feature, two tiers.
tube(0,0,0,1.89,.22,2,1.82,24)
tube(0,.22,0,1.82,.103,1,1.9,24)
tube(0,.323,0,1.706,.018,9,n=24)
tube(0,.34,0,.394,.882,8,.19)
tube(0,1.2,0,.302,.287,1,.924,16)
tube(0,1.49,0,.89,.037,9,n=16)
tube(0,1.53,0,.162,.259,5,.086)
module('basin65')
for cat in [True,False]:
 oval(0,.31,0,.128,.142,.281,7 if cat else 3)
 oval(0,.465,.237,.133,.136,.146,7 if cat else 3)
 oval(0,.415,.36,.082,.071,.092,1,6,3)
 for k in [-1,1]:
  tube(k*.083,.515,.244,.069,.153 if cat else .079,7,.005,5)
  oval(.059*k,.478,.363,.019,.019,.018,5,4,2)
  for side in [-1,1]:tube(.084*k,.014,.164*side,.028,.246,7,.049,5)
 beam(.348,-.234,.581 if cat else .423,-.456,.048,7)
 module('cat65' if cat else 'dog65')
oval(0,.128,0,.088,.097,.16,9)
oval(0,.239,.094,.056,.071,.062,4)
oval(0,.232,.164,.018,.015,.04,29,4,2)
for s in [-1,1]:tube(.035*s,.004,0,.009,.072,6,n=4)
module('bird65')
for s in [-1,1]:
 pts=[(0,0,.089),(.153*s,.037,.116),(.314*s,.068,-.118),(0,0,-.126)]
 quad(pts,9);quad(pts[::-1],0)
module('wings65')
# A layered spruce and a mixed hedge. Many copies share these two meshes.
tube(0,0,0,.19,5.46,3,.03)
for j in range(8):
 for i in range(11):
  a=i*2*pi/11+j*2.4
  y=1.05+j*.623+.185*sin(i*9+j)
  r=(1.65-.127*j)*(.95+.14*cos(31*i+j))
  def b(t,k,h):return (r*k*cos(a+t),y+h,r*k*sin(a+t))
  pts=[b(0,.01,1.41),b(.48,.644,.167),b(0,1,-.223),b(-.48,.66,.062)]
  quad(pts,36+i%3);quad([pts[0],pts[3],pts[2],pts[1]],37)
module('spruce65')
for i in range(9):oval(.67*cos(i*7),.322+.132*sin(i*2),.28*sin(i*7),.342,.37,.322,36+i%3,6,3)
module('hedge65')
