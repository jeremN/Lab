"""Stroke paths in the same model space as the portrait. Loaded after finition."""
def comb():
 r=random.Random(519)
 for o in list(S.objects):
  if not o.name.startswith('Ruban de cheveux'):continue
  vs=o.data.vertices
  assert len(vs)==435
  tip=vs[-8].co.copy()
  fringe=R and -.12<tip.z<.27 and tip.y<-.46
  if R and tip.z>.55:
   o.name='Plume'
   continue
  long=tip.z<-.78
  for i in range(29):
   t=i/28
   row=vs[i*15:i*15+15]
   mid=row[7].co.copy()
   for j,v in enumerate(row):
    u=j/7-1
    v.co.y=mid.y+.55*(v.co.y-mid.y)
    if fringe:
     # Locks finish with sloping, broken edges, not a row of triangular tips.
     q=vs[24*15+j].co-vs[24*15+7].co
     w=max(0,(t-.82)/.18)**1.4
     v.co.x+=q.x*w*.49-.046*t*t
     v.co.z+=w*(.016*u*sin(tip.x*23)+.003*sin(j*4))+(.059-.027*gauss(tip.x,.02,.16))*t**3
    if long and R:
     v.co.x+=copysign(1,tip.x)*(.07*sin(8*t+tip.x*2)*sin(pi*t)+.06*t*t)
     v.co.y+=.046*sin(6*t+tip.x*8)*sin(pi*t)
  # Separate pen strokes along a ribbon, including a few longer loose ends.
  for j in (1,11):
   if r.random()<.39:continue
   control=[vs[i*15+j].co.copy() for i in (0,5,12,19,24,28)]
   control[-1].x+=r.uniform(-.067,.067)
   control[-1].z-=r.uniform(.018,.133) if long else r.uniform(.008,.045)
   for pt in control:pt.y-=.009
   radius=r.uniform(.0014,.0031)
   tube('Trait',lambda t:bez(control,t),lambda t:radius*(.01+sin(pi*t)**.68),hair[r.choice([0,1,1,5])],21,4)
 if not R:
  for o in list(S.objects):
   if o.name.startswith(('Mesh_1','Mesh_2','Mica ·','Atelier • Frange','Atelier • Fibre','Ruban de cheveux','Trait')):
    for v in o.data.vertices:
     x,y,z=v.co
     weight=gauss(abs(x),.89,.37)*gauss(z,.72,.44)
     v.co.x-=.056*weight*x
     v.co.z-=.054*weight
     if y<-.48 and -.06<z<.77:
      v.co.x+=.057*tanh(x*18)*gauss(z,.28,.19)*gauss(x,0,.24)
 if R:
  for o in S.objects:
   if o.name.startswith(('Béret','Biais','Ganse')):
    for v in o.data.vertices:
     x,y,z=v.co
     band=gauss(z,.81-.57*x*x,.115)*gauss(y,-.98,.54)
     v.co.y+=.043*band+.017*sin(11*x+4*z)*band
     v.co.z+=.044*cos(x*3.4+.22)*gauss(y,-.9,.45)
   if o.name.startswith('Trait') and min(v.co.z for v in o.data.vertices)>.55:
    o.name='Plumet'
  for o in S.objects:
   if o.name.startswith('Trait') and min(v.co.z for v in o.data.vertices)>-.11:
    for v in o.data.vertices:v.co.z+=.063*gauss(v.co.z,.04,.16)
  for j in range(8):
   h=j*3
   line([(203+h,87,.859),(184+h,118,.944),(216+h,178,.904),(205+h,172+.26*h,.824)],.0021,ink[2+j%3])
 else:
  # Lower tie and temple on the viewer's right.
  for o in S.objects:
   if o.name.startswith(('Mesh_1','Mesh_2','Mica ·','Ruban de cheveux','Trait')):
    for v in o.data.vertices:
     x,y,z=v.co
     v.co.z-=.043*gauss(x,.88,.25)*gauss(z,.75,.36)
 for side in (-1,1):
  def path(points):return [(210+side*x,y,d) for x,y,d in points]
  if R:
   for j in range(6):
    h=r.uniform(-9,9)
    line(path([(56,98,.693),(122+h,174,.55),(65+h,282,.63),(147+h,357,.645),(164+h,418,.344)]),r.uniform(.0014,.0032),ink[j%4])
   lock(path([(51,82,.69),(68,153,.844),(74,228,.739),(91,297,.715),(68,394,.995)]),5,3)
  else:
   for j in range(4):
    h=r.uniform(-8,8)
    line(path([(75,128,.571),(167+h,13,.44),(80+h,14,.32),(72,86,.292)]),r.uniform(.0014,.0032),wheat[j%5])
    line(path([(72,165,.525),(143+h,227,.549),(53+h,267,.686),(112+h,313,.754)]),.0025,wheat[j%5])
   for j in range(4):
    h=r.uniform(-8,8)
    line(path([(93,106,.29),(170+h,92,.42),(130+h,155,.32),(176+h,164,.29)]),.0035,wheat[1+j])
comb()
