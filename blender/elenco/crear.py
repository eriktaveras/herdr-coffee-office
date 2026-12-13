"""Taveras HQ. Character workshop. Coordinates in metres, Y up, forward +Z."""
import bpy, math, os
from math import pi,cos,sin,copysign
from mathutils import Vector,Matrix
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def point(v):return Vector((v[0],-v[2],v[1]))
def lin(c):
 v=tuple(int(c[i:i+2],16)/255 for i in (0,2,4))
 return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in v)
def finish(name,color,rough=.39,metal=0,glow=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*lin(color),1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=m.diffuse_color
 bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 if glow:bs.inputs['Emission Color'].default_value=m.diffuse_color;bs.inputs['Emission Strength'].default_value=glow
 return m
ink=finish('Ink','101c32',.32);glass=finish('Visor','071529',.18,.23);graph=finish('Graphite','304361',.34,.35)
snow=finish('Pearl','edf6ff',.24,.13);ivory=finish('Linen','ffe9ba',.67);silver=finish('Satin steel','8ca6c8',.29,.55)
azure=finish('Cobalt','1f51d2',.26,.16);indigo=finish('Indigo','182b70',.31);sky=finish('Ion blue','4ccaff',.29,.08,2.1)
gleam=finish('Glint','e2fbff',.3,0,1.35);reflection=finish('Horizon','3e638a',.26,.22)
gold=finish('Champagne','ffbb3e',.28,.54);lemon=finish('Sunlight','ffe28c',.29,.26);fire=finish('Lantern','ffe989',.34,0,2.0)
grape=finish('Amethyst','6a3dc0',.32,.17);plum=finish('Mulberry','35235d',.55);lav=finish('Wisteria','b892ff',.46)
teal=finish('Turquoise','16beaf',.56);jade=finish('Sea glass','057b82',.48);aqua=finish('Jewel','40ffdf',.19,.12,.64)
copper=finish('Terracotta','ec7546',.53);peach=finish('Apricot','ffac70',.64);rust=finish('Burnt sienna','a03924',.6)
red=finish('Paprika','d34c25',.76);stitch=finish('Saffron','ffb33e',.52);denim=finish('Denim','26405d',.69)
hide=finish('Saddle leather','9b4b2c',.49);sole=finish('Rubber','182334',.77);rose=finish('Blush','df4837',.6)
def spawn(name,data,parent,at):
 o=bpy.data.objects.new(name,data);col.objects.link(o);o.parent=parent;o.location=point(at)
 if not data:o.empty_display_type='PLAIN_AXES';o.empty_display_size=.06
 return o
def pivot(parent,name,at):return spawn(prefix+'_'+name,None,parent,at)
def mesh(parent,name,at,verts,faces,m,smooth=True):
 d=bpy.data.meshes.new(name);d.from_pydata([point(v) for v in verts],[],faces);d.update()
 d.materials.append(m)
 for f in d.polygons:f.use_smooth=smooth
 return spawn(name,d,parent,at)
def signed(v,p):return copysign(abs(v)**p,v)
def shell(p,at,size,m,power=.68,n=20,k=10,name='Shell',taper=0):
 a,b,c=[x*.5 for x in size]
 verts=[(0,-b,0)];faces=[]
 for j in range(1,k):
  ang=-pi*.5+pi*j/k;y=signed(sin(ang),power);s=cos(ang)**power*(1+taper*y)
  for i in range(n):
   phi=2*pi*i/n
   verts.append((a*s*signed(sin(phi),power),b*y,c*s*signed(cos(phi),power)))
 verts.append((0,b,0));end=len(verts)-1
 for i in range(n):
  nex=(i+1)%n;faces.append((0,1+nex,1+i));faces.append((end,end-n+i,end-n+nex))
  for j in range(k-2):
   v=1+j*n;faces.append((v+i,v+nex,v+nex+n,v+i+n))
 return mesh(p,name,at,verts,faces,m)
def dot(p,at,size,m):return shell(p,at,size,m,1,12,8,'Bead')
def spin(o,axis,a):
 o.rotation_mode='QUATERNION';o.rotation_quaternion=Matrix.Rotation(a,3,point(axis)).to_quaternion()@o.rotation_quaternion
 return o
def angle(o,r):return spin(o,(0,0,1),r)
def rod(p,a,b,r,m,tip=None,n=16):
 v=Vector(b)-Vector(a);h=v.length*.5;u=r if tip==None else tip
 verts=[(rr*sin(2*pi*j/n),y,rr*cos(2*pi*j/n)) for rr,y in [(r,-h),(u,h)] for j in range(n)]
 faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 faces.extend([tuple(reversed(range(n))),tuple(range(n,n*2))])
 o=mesh(p,'Ferrule',(Vector(a)+Vector(b))*.5,verts,faces,m)
 for f in o.data.polygons[-2:]:f.use_smooth=False
 o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference(point(v).normalized());return o
def line(p,pts,r,m,cyclic=False):
 d=bpy.data.curves.new('Piping','CURVE');d.dimensions='3D';d.resolution_u=4;d.bevel_depth=r;d.bevel_resolution=2;d.use_fill_caps=True
 sp=d.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for bp,pt in zip(sp.bezier_points,pts):
  bp.co=point(pt);bp.handle_left_type=bp.handle_right_type='AUTO'
 sp.use_cyclic_u=cyclic;d.materials.append(m)
 return spawn('Piping',d,p,(0,0,0))
def badge(p,y,z,size):
 mat=finish('Mark '+prefix,'ffffff')
 nodes=mat.node_tree.nodes;image=nodes.new('ShaderNodeTexImage');image.image=bpy.data.images.load(D+'/marcas/'+prefix+'.png');image.image.pack()
 mat.node_tree.links.new(image.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
 t=size*.5;o=mesh(p,'Insignia',(0,y,z),[(-t,-t,0),(t,-t,0),(t,t,0),(-t,t,0)],[(0,1,2,3)],mat,False)
 uv=o.data.uv_layers.new()
 for i,v in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=v
def body(root,coat,trim,boot,glove):
 c=prefix=='codex';h=prefix=='hermes'
 shell(root,(0,.431,0),(.447,.395,.352),coat,.64,24,12,'Jacket',-.08)
 shell(root,(0,.276,0),(.411,.116,.341),ink if c else hide,.51)
 shell(root,(0,.563,0),(.32,.129,.27),graph,.52)
 shell(root,(0,.406,-.177),(.327,.304,.144),indigo if c else hide,.47)
 shell(root,(0,.415,-.245),(.228,.163,.041),trim,.46)
 if c:
  for i in range(3):shell(root,(0,.382+.035*i,-.268),(.145,.015,.012),ink,.39,12,6)
  for s in [-1,1]:line(root,[(s*.181,.551,.077),(s*.162,.448,.153),(s*.174,.32,.131)],.018,indigo)
 elif h:
  angle(shell(root,(0,.425,.176),(.052,.46,.035),hide,.5),-.89)
 else:
  for s in [-1,1]:
   angle(shell(root,(s*.139,.474,.144),(.061,.238,.061),denim,.47),-s*.12)
   dot(root,(s*.139,.454,.18),(.036,.036,.027),gold)
  shell(root,(0,.355,.149),(.374,.169,.076),denim,.52)
  for j in range(8):shell(root,((j-3.5)*.036,.302,.183),(.02,.007,.007),stitch,.65,8,4)
 shell(root,(0,.410,.183),(.196,.18,.055),trim,.45)
 shell(root,(0,.41,.206),(.172,.156,.03),ink,.39)
 badge(root,.409,.222,.13)
 for j,s in enumerate([-1,1]):
  side=str(j)
  arm=pivot(root,'arm'+side,(s*.265,.508,0))
  dot(arm,(0,-.018,0),(.137,.131,.141),graph)
  shell(arm,(0,-.084,0),(.148,.173,.168),coat if h else (snow if c else ivory),.78)
  shell(arm,(0,-.113,0),(.15,.034,.17),trim,.57,16,8)
  lower=pivot(arm,'elbow'+side,(0,-.162,0))
  dot(lower,(0,0,0),(.115,.108,.117),graph)
  shell(lower,(0,-.063,0),(.139,.117,.152),trim if c else coat,.63)
  shell(lower,(0,-.108,0),(.153,.052,.164),ink if c else trim,.52)
  hand=pivot(lower,'hand'+side,(0,-.132,0))
  shell(hand,(0,-.043,.013),(.148,.142,.161),glove,.76,16,8)
  dot(hand,(-s*.047,-.026,.082),(.078,.087,.077),glove)
  for k in range(3):dot(hand,(s*.021,-.084,.055-.046*k),(.104,.066,.053),glove)
  leg=pivot(root,'leg'+side,(s*.116,.255,0))
  shell(leg,(0,-.046,0),(.158,.137,.167),denim if not c else indigo,.69)
  knee=pivot(leg,'knee'+side,(0,-.111,0))
  shell(knee,(0,-.029,0),(.158,.108,.157),coat if c else boot,.68)
  shell(knee,(0,-.018,.011),(.171,.04,.178),trim,.54,16,8)
  shell(knee,(0,-.076,.033),(.202,.129,.255),boot,.58)
  shell(knee,(0,-.119,.033),(.208,.05,.267),sole,.45)
  shell(knee,(0,-.086,.15),(.136,.029,.019),trim,.52,12,6)
def code(root):
 body(root,azure,sky,snow,snow)
 h=pivot(root,'head',(0,.865,0))
 shell(h,(0,0,-.014),(.712,.584,.573),snow,.74,36,20,'Orbital helmet')
 shell(h,(0,-.012,.091),(.688,.51,.437),silver,.69,56,32)
 shell(h,(0,-.012,.109),(.679,.49,.426),indigo,.72,56,32)
 shell(h,(0,-.014,.135),(.654,.462,.406),glass,.71,56,32,'Optical glass')
 line(h,[(-.245,.09,.267),(-.183,.145,.276),(-.072,.172,.28)],.009,reflection)
 line(h,[(-.239,.082,.272),(-.209,.116,.277)],.006,gleam)
 line(h,[(.166,-.151,.292),(.214,-.125,.285),(.246,-.089,.27)],.006,reflection)
 for s in [-1,1]:
  angle(shell(h,(-.091,-.024+s*.041,.338),(.162,.042,.029),sky,.67,16,8),-s*.659)
  rod(h,(s*.316,0,-.015),(s*.383,0,-.015),.139,indigo,n=32)
  rod(h,(s*.38,0,-.015),(s*.392,0,-.015),.115,sky,n=32)
  rod(h,(s*.392,0,-.015),(s*.408,0,-.015),.094,azure,n=32)
  rod(h,(s*.408,0,-.015),(s*.414,0,-.015),.047,snow,n=20)
  for i in range(3):
   shell(h,(s*(.118+.036*i),-.208,-.148),(.019,.048,.103),graph,.56,10,6)
 cur=pivot(h,'cursor',(.116,-.087,.334))
 shell(cur,(0,0,0),(.139,.042,.032),sky,.72,16,8)
 line(h,[(-.215,.173,-.081),(-.257,.276,-.082),(-.275,.341,-.084)],.016,indigo)
 dot(h,(-.279,.355,-.084),(.089,.089,.089),sky)
 for j in range(3):shell(h,(0,.286,-.104+j*.041),(.115,.017,.017),azure,.62,12,6)
def feather(wing,s,start,tip,w,mat):
 # Curved, tapered quills; the outer edges sweep upward.
 verts=[];faces=[];n=9;k=12
 for j in range(n+1):
  t=j/n;x=start[0]+(tip[0]-start[0])*t;y=start[1]+(tip[1]-start[1])*(.64*t+.36*t*t)
  d=.007+w*max(0,sin(pi*t))**.67*(1.3-.69*t)
  for i in range(k):
   a=i*2*pi/k;verts.append((s*(x-d*.49*sin(a)),y+d*.77*sin(a),start[2]-.078*t+.031*cos(a)*d/w))
 for j in range(n):
  for i in range(k):
   u=j*k+i;v=j*k+(i+1)%k
   face=(u,v,v+k,u+k);faces.append(face if s>0 else face[::-1])
 faces.extend([tuple(range(k)),tuple(range(n*k,(n+1)*k))])
 ob=mesh(wing,'Flight feather',(0,0,0),verts,faces,mat)
 import bmesh
 bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free()
def messenger(root):
 body(root,plum,gold,grape,lemon)
 head=pivot(root,'head',(0,.865,0))
 shell(head,(0,.01,-.011),(.635,.623,.561),grape,.84,36,20,'Flight hood')
 shell(head,(0,-.037,.105),(.581,.499,.393),lav,.81,56,32)
 shell(head,(0,-.04,.123),(.552,.468,.39),plum,.78,56,32)
 shell(head,(0,-.043,.145),(.516,.427,.382),glass,.8,56,32)
 for j,s in enumerate([-1,1]):
  eye=pivot(head,'eye'+str(j),(s*.103,-.037,.33))
  shell(eye,(0,0,0),(.065,.13,.031),fire,.86,16,10)
  dot(eye,(-.008,.035,.017),(.028,.029,.014),gleam)
  line(head,[(s*.045,.158,.257),(s*.149,.192,.193),(s*.271,.154,.084),(s*.31,.099,0)],.025,gold)
  wing=pivot(head,'wing'+str(j),(s*.279,.03,-.035))
  for k in range(3):
   feather(wing,s,(0,-.037+.041*k,.019-.013*k),(.202+.025*k,.048+.126*k),.059,[gold,lemon,gold][k])
  dot(wing,(s*.047,0,.039),(.149,.161,.106),gold)
  dot(wing,(s*.053,0,.083),(.079,.096,.044),teal)
 line(head,[(-.039,-.127,.322),(0,-.141,.321),(.039,-.127,.322)],.008,fire)
 angle(shell(head,(0,.165,.259),(.126,.126,.051),gold,.32),pi/4)
 angle(shell(head,(0,.166,.283),(.079,.079,.042),aqua,.4),pi/4)
 line(head,[(0,.179,.219),(0,.299,.114),(0,.321,-.06),(0,.231,-.19)],.018,gold)
 angle(shell(root,(0,.573,.004),(.549,.117,.44),jade,.72),.09)
 angle(shell(root,(0,.603,.023),(.531,.096,.457),teal,.79),-.105)
 scarf=pivot(root,'scarf',(-.179,.567,-.14))
 line(scarf,[(0,0,0),(-.072,-.075,-.14),(-.12,-.061,-.28),(-.186,-.12,-.356)],.053,teal)
 line(scarf,[(0,0,0),(-.052,-.147,-.125),(-.131,-.209,-.211)],.049,jade)
def maker(root):
 body(root,denim,stitch,hide,copper)
 h=pivot(root,'head',(0,.847,0))
 shell(h,(0,-.015,0),(.654,.483,.497),copper,.53,32,18,'Ceramic face')
 for j,s in enumerate([-1,1]):
  eye=pivot(h,'eye'+str(j),(s*.126,-.026,.246))
  shell(eye,(0,0,0),(.066,.111,.038),ink,.53,16,10)
  dot(eye,(-.012,.028,.019),(.021,.024,.009),gleam)
  angle(shell(h,(s*.129,.057,.248),(.089,.021,.026),rust,.69,16,8),-s*.095)
  dot(h,(s*.196,-.086,.223),(.088,.049,.027),rose)
  for k in range(3):dot(h,(s*(.159+k*.028),-.088+.01*(k%2),.244-.006*k),(.014,.014,.014),ivory)
  rod(h,(s*.312,-.031,-.021),(s*.359,-.031,-.021),.128,ink,n=32)
  rod(h,(s*.355,-.031,-.021),(s*.392,-.031,-.021),.101,hide,n=24)
  rod(h,(s*.391,-.031,-.021),(s*.399,-.031,-.021),.078,stitch,n=24)
  rod(h,(s*.398,-.031,-.021),(s*.402,-.031,-.021),.055,denim)
 line(h,[(-.052,-.102,.241),(0,-.126,.242),(.058,-.096,.242)],.011,ink)
 shell(h,(0,.177,-.026),(.678,.364,.538),rust,.74,32,16)
 for j in range(30):
  a=j*2*pi/30
  xx=signed(sin(a),.74);zz=signed(cos(a),.74)
  line(h,[(.337*xx,.17,.264*zz-.026),(.311*xx,.268,.247*zz-.026),(.197*xx,.334,.159*zz-.026),(.063*xx,.356,.05*zz-.026)],.016,red)
 shell(h,(0,.15,0),(.731,.139,.573),red,.51,36,14,'Hat cuff')
 for j in range(28):
  a=j*2*pi/28;x=.364*signed(sin(a),.51);z=.287*signed(cos(a),.51)
  line(h,[(x,.126,z),(x,.171,z)],.0065,rust)
 shell(h,(.151,.146,.285),(.106,.081,.021),ivory,.49,16,8)
 for k in range(3):angle(shell(h,(.128+k*.022,.147,.299),(.01,.043,.007),rust,.48,8,4),-.32)
 # The carpenter's pencil, tucked under the headphone band.
 rod(h,(.315,-.004,.043),(.387,.349,-.127),.021,stitch,n=8)
 rod(h,(.387,.349,-.127),(.398,.395,-.152),.021,ivory,.007,n=8)
 rod(h,(.398,.395,-.152),(.402,.414,-.161),.007,ink,.001,n=8)
 dot(h,(0,.351,-.037),(.102,.049,.083),red)
actors=[]
for prefix,make in [('codex',code),('hermes',messenger),('claude',maker)]:
 col=bpy.data.collections.new(prefix.title());sc.collection.children.link(col)
 root=pivot(None,'body',(0,0,0));make(root);actors.append(root)
 bpy.context.view_layer.update()
 bpy.ops.object.select_all(action='DESELECT')
 for ob in col.objects:ob.select_set(True)
 bpy.context.view_layer.objects.active=root
 bpy.ops.export_scene.gltf(filepath=D+'/'+prefix+'.glb',export_format='GLB',use_selection=True,export_apply=True,export_animations=False,export_yup=True,export_cameras=False,export_lights=False,export_image_format='AUTO')
col=bpy.data.collections.new('Estudio');sc.collection.children.link(col)
def ctrl(root,name):return bpy.data.objects[root.name.split('_')[0]+'_'+name]
for i,o in enumerate(actors):
 o.location.x=(i-1)*1.54;o.rotation_euler.z=[.24,-.07,-.23][i]
 for j,s in enumerate([-1,1]):
  ctrl(o,'arm'+str(j)).rotation_euler.y=-s*(.22 if i!=1 else .39)
  ctrl(o,'elbow'+str(j)).rotation_euler.x=-.31
  ctrl(o,'leg'+str(j)).rotation_euler.x=-s*.11
ctrl(actors[0],'arm1').rotation_euler.x=-.91
ctrl(actors[0],'elbow1').rotation_euler.x=-.48
ctrl(actors[1],'head').rotation_euler.y=-.094
ctrl(actors[2],'head').rotation_euler.y=.10
ctrl(actors[2],'arm1').rotation_euler.y=-1.91
ctrl(actors[2],'elbow1').rotation_euler.y=-.53
base=finish('Porcelain','303e61',.47,.12)
for i,m in enumerate([sky,aqua,stitch]):
 x=(i-1)*1.54
 rod(None,(x,-.126,0),(x,-.048,0),.648,base,n=96);rod(None,(x,-.063,0),(x,-.048,0),.65,m,n=96)
 rod(None,(x,-.049,0),(x,-.006,0),.648,base,.618,n=96)
shell(None,(0,-.31,0),(30,.36,30),finish('Backdrop','152238',.6),.17,24,12)
def area(name,xyz,power,clr,size,target=(0,.58,0)):
 d=bpy.data.lights.new(name,'AREA');o=spawn(name,d,None,xyz);o.rotation_euler=(point(target)-o.location).to_track_quat('-Z','Y').to_euler()
 d.energy=power;d.color=clr;d.shape='DISK';d.size=size
area('Warm softbox',(-3,4,3),335,(1,.86,.73),3.2)
area('Polar fill',(2,2.5,3.7),212,(.68,.82,1),2.1)
area('Edge light',(.7,2.8,-2.1),402,(.55,.74,1),2.3)
area('Apricot rim',(3,1,-1),94,(1,.36,.13),1.4)
sc.world=bpy.data.worlds.new('Studio');sc.world.color=lin('425176')
cam=spawn('Portrait',bpy.data.cameras.new('Portrait'),None,(0,1.95,7.86));sc.camera=cam
cam.rotation_euler=(point((0,.593,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.86
sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv('SAMPLES',6));sc.cycles.max_bounces=4;sc.cycles.use_denoising=True
sc.render.threads_mode='FIXED';sc.render.threads=10
sc.render.resolution_x=int(os.getenv('WIDTH',1200));sc.render.resolution_y=int(sc.render.resolution_x*.48);sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=D+'/'+os.getenv('SHOT','prueba')+'.png'
if os.getenv('SAVE'):
 sc.render.filepath='//Personajes.png'
 for screen in bpy.data.screens:
  for a in screen.areas:
   if a.type=='VIEW_3D':
    a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.overlay.show_overlays=False
    a.spaces.active.shading.color_type='MATERIAL'
 bpy.ops.wm.save_as_mainfile(filepath=D+'/Personajes.blend',compress=True)
bpy.ops.render.render(write_still=True)

if os.getenv('PORTRAITS'):
 sc.render.resolution_x=sc.render.resolution_y=448
 sc.render.film_transparent=True;sc.cycles.samples=14
 for ob in col.objects:
  if ob.type=='MESH':ob.hide_render=True
 for i,root in enumerate(actors):
  for j,actor in enumerate(actors):
   for ob in actor.users_collection[0].objects:ob.hide_render=(j!=i)
  root.rotation_euler.z=[.29,-.22,-.29][i]
  cam.location=point((root.location.x,1.36,6))
  cam.rotation_euler=(point((root.location.x,.815,0))-cam.location).to_track_quat('-Z','Y').to_euler()
  cam.data.ortho_scale=1.09
  sc.render.filepath=D+'/'+root.name.split('_')[0]+'.png'
  bpy.ops.render.render(write_still=True)
