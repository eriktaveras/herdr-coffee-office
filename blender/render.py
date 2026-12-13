import bpy, mathutils, os, json, math, sys
from mathutils import Vector,Matrix
base=os.path.dirname(os.path.abspath(__file__))
data=json.load(open(base+'/studio.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(os.environ.get('SAMPLES','6'))
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.055
s.render.threads_mode='FIXED';s.render.threads=10
s.render.resolution_x=int(os.environ.get('WIDTH','1120'))
s.render.resolution_y=int(s.render.resolution_x*.75)
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.filepath=base+'/'+os.environ.get('SHOT','boceto')+'.png'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Blue hour')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.32,.42,.68,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.47
def vec(x):return Vector((x[0],-x[2],x[1]))
rot=Matrix.Rotation(math.pi/2,4,'X')
def obj(name,d):
 o=bpy.data.objects.new(name,d);s.collection.objects.link(o);return o
mat={};meshes={}
for k,m,c,e in data['objects']:
 key=tuple(c)+(e,)
 if key not in mat:
  a=bpy.data.materials.new('Studio %02d'%len(mat));a.diffuse_color=(*c,1);a.use_nodes=True
  p=a.node_tree.nodes.get('Principled BSDF')
  p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.54
  if e:
   p.inputs['Emission Color'].default_value=(*c,1)
   p.inputs['Emission Strength'].default_value=e*1.55
  mat[key]=a
 if (k,key) not in meshes:
  g=data['geometries'][str(k)];coords=g['p'];idx=g['idx'] or list(range(len(coords)//3))
  mesh=bpy.data.meshes.new('Element');mesh.from_pydata(list(zip(*[iter(coords)]*3)),[],list(zip(*[iter(idx)]*3)));mesh.update()
  mesh.materials.append(mat[key]);meshes[k,key]=mesh
 o=obj('HQ',meshes[k,key]);o.matrix_world=rot@Matrix([m[i:i+4] for i in range(0,16,4)]).transposed()
def light(name,xyz,to,c,pow,size):
 d=bpy.data.lights.new(name,'AREA');o=obj(name,d);o.location=vec(xyz)
 o.rotation_euler=(vec(to)-o.location).to_track_quat('-Z','Y').to_euler()
 d.energy=pow;d.color=c;d.shape='DISK';d.size=size
amb=int(os.getenv('AMBIENTE',1))
if amb==0:
 s.world.node_tree.nodes.get('Background').inputs[1].default_value=.19
 light('Moon',(-2,6.9,3.5),(0,0,0),(.26,.4,1),505,5.2)
 light('Window',(-1.6,2.48,-3.026),(-1,0,1),(.27,.31,1),131,2.2)
 light('Studio',(4.23,4,1.41),(4,0,0),(.13,.81,.82),151,3)
 light('Key',(1,6,4),(0,0,0),(1,.47,.21),182,3.64)
 for x in [-4.42,-1.72,.98]:
  for z in [-1.89,1.21]:
   light('Monitor',(x,1.32,z+.81),(x,.67,z),(.37,.89,1),5.3,.41)
   light('Keyboard',(x,.59,z+1.19),(x,0,z+1.32),(.19,.87,1),3.7,1.32)
elif amb==2:
 s.world.node_tree.nodes.get('Background').inputs[1].default_value=.81
 light('Morning',(1,8,1),(0,0,0),(1,.93,.83),883,6)
 light('Garden',(-3,4,-2.9),(-2,0,0),(.61,.84,1),234,4)
 sun=bpy.data.lights.new('Ray','SUN');sun.energy=2.56;sun.color=(1,.89,.72);sun.angle=.067
 obj('Morning sun',sun).rotation_euler=vec((.67,-1,.71)).to_track_quat('-Z','Y').to_euler()
else:
 light('Softbox',(3,8,4),(0,0,0),(1,.81,.65),610,6)
 light('Skylight',(-4,6,2),(-3,0,1),(.49,.66,1),360,5)
 light('Sunset',(-.4,2.78,-3.03),(0,0,.73),(1,.42,.19),255,3.8)
 light('Lounge',(5,4,1),(4,0,-1),(.36,1,.9),109,2.55)
for x in [-2.1,.63,3.96]:light('Pendant',(x,2.81,-2.77),(x,0,-2.8),(1,.57,.23),[53,29,14][amb],.52)
light('Bar',(8.6,5,1),(9,0,0),[(1,.56,.26),(1,.77,.53),(1,.95,.88)][amb],[186,296,345][amb],3.9)
light('Kitchen fill',(10,4.2,3),(8,1,-2),(.45,.73,1),128,3.5)
for x in [7.05,10.65]:light('Spot',(x,2.65,-1.86),(x,1,-2.48),(1,.6,.21),[21,14,6][amb],.6)
cam=obj('Studio camera',bpy.data.cameras.new('Orthographic'))
s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=data['frame']
v=vec(data['eye']);cam.location=vec(data['center'])+v;cam.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
if os.environ.get('SAVE'):
 filename=os.environ.get('SHOT','Estudio')
 s.render.filepath='//'+filename+'.png'
 bpy.ops.wm.save_as_mainfile(filepath=base+'/'+filename+'.blend',compress=True)
bpy.ops.render.render(write_still=True)
