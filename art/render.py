import bpy, math, os, sys
from math import sin,cos,pi,radians
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=10;s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.cycles.diffuse_bounces=1;s.cycles.glossy_bounces=2
s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.3
s.world=bpy.data.worlds.new('World');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.48,.63,.83,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.61
def mat(col,rough=.29,coat=.28,spec=.42):
 m=bpy.data.materials.new(str(col));m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.21;b.inputs['Specular IOR Level'].default_value=spec; return m
gold=mat((1,.63,.014),.32,.28);wing=mat((1,.70,.032),.35,.22);orange=mat((1,.145,.011),.30);lip=mat((1,.231,.008),.25);brown=mat((.24,.016,.004),.41,.01);eye=mat((.009,.008,.015),.16,.38);pink=mat((1,.227,.049),.42,.03);white=mat((1,1,1),.16,.3)
red=mat((.92,.017,.043),.33,.19);red2=mat((.76,.007,.022),.32,.18);red3=mat((1,.03,.025),.37,.11)
def smooth(o,m):
 o.data.materials.append(m)
 for f in o.data.polygons: f.use_smooth=True
 return o
def sph(x,y,z,w,d,h,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);o.rotation_euler=rot;return smooth(o,m)
def shape(name,v,f,m,sub=2):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);smooth(o,m)
 if sub:
  mod=o.modifiers.new('soft','SUBSURF');mod.levels=mod.render_levels=sub
 return o
def rings(name,pts,m):
 vs=[];fs=[];n=28
 for i,(x,y,z,rx,rz) in enumerate(pts):
  for j in range(n):
   a=j*pi*2/n;vs.append((x+rx*cos(a),y,z+rz*sin(a)))
   if i:fs.append(((i-1)*n+j,i*n+j,i*n+(j+1)%n,(i-1)*n+(j+1)%n))
 return shape(name,vs,fs,m)
sph(0,.17,.57,.863,1.07,.67,gold)
sph(0,-.345,1.48,.788,.793,.765,gold)
rings('tail',[(0,.5,.55,0,0),(0,.6,.6,.55,.36),(0,1,.67,.45,.36),(0,1.24,.78,.31,.29),(0,1.42,.94,.183,.22),(0,1.45,1.13,.125,.116),(0,1.44,1.22,0,0)],gold)
for j in (-1,1):
 rings('wing',[(j*.7,-.55,.51,0,0),(j*.756,-.51,.52,.157,.2),(j*.791,-.32,.56,.186,.282),(j*.799,.06,.59,.182,.32),(j*.781,.38,.637,.168,.26),(j*.695,.705,.72,.133,.17),(j*.624,.88,.827,.071,.10),(j*.61,.92,.874,0,0)],wing)
 for yy,zz in ((.46,.62),(.35,.51)):
  sph(j*.888,yy,zz,.037,.204,.04,gold,(.39,0,0))
# squashed mold bill: lower lip, smile and upturned upper bill
rings('lower',[(0,-.885,1.268,0,0),(0,-.928,1.27,.31,.118),(0,-1.13,1.22,.38,.111),(0,-1.325,1.246,.33,.087),(0,-1.478,1.297,.18,.039),(0,-1.49,1.30,0,0)],orange)
rings('smile',[(0,-.923,1.322,0,0),(0,-1.011,1.306,.399,.03),(0,-1.22,1.289,.427,.047),(0,-1.391,1.301,.34,.034),(0,-1.49,1.319,.2,.022),(0,-1.503,1.322,0,0)],brown)
rings('upper',[(0,-.88,1.433,0,0),(0,-.93,1.395,.361,.145),(0,-1.07,1.38,.443,.136),(0,-1.25,1.368,.426,.087),(0,-1.423,1.39,.36,.088),(0,-1.51,1.37,.267,.056),(0,-1.542,1.363,0,0)],lip)
for j in (-1,1):
 sph(j*.105,-1.212,1.47,.023,.042,.010,orange,(-.31,0,0))
 sph(j*.489,-.954,1.606,.112,.087,.15,eye,(0,j*.07,j*.635))
 sph(j*.489+.007,-1.036,1.669,.039,.028,.041,white)
 sph(j*.487+j*.055,-1.026,1.565,.014,.014,.016,white)
 sph(j*.602,-.852,1.38,.126,.025,.072,pink,(.075,0,j*.848))
# tuft
for j in [-1,1]:
 sph(j*.097,-.295+(j+1)*.044,2.208,.106,.24,.115,wing,(.33,-j*.16,j*.24))
before=set(bpy.data.objects)
# sports ribbon
vs=[];fs=[]
for i,z0 in enumerate([1.794,1.79,1.803,1.835,1.948,1.968,1.982,1.978]):
 for j in range(84):
  a=j*pi*2/84;z=z0+.043*cos(a)+.047*sin(a);r=(1-((z-1.48)/.765)**2)**.5
  margin=[.002,.032,.049,.05,.052,.052,.038,0][i]
  vs.append(((.788*r+margin)*sin(a),-.345-(.793*r+margin)*cos(a),z))
  if i:fs.append(((i-1)*84+j,(i-1)*84+(j+1)%84,i*84+(j+1)%84,i*84+j))
shape('band',vs,fs,red)
sph(.58,.044,1.88,.147,.153,.142,red2)
rings('r1',[(.557,.07,1.909,0,0),(.593,.095,1.911,.060,.113),(.73,.373,1.891,.061,.115),(.78,.592,1.78,.056,.119),(.902,.866,1.808,.043,.119),(.97,1.11,1.94,.034,.087),(.98,1.20,2.002,.007,.002)],red)
rings('r2',[(.54,.05,1.90,0,0),(.58,.093,1.868,.056,.095),(.64,.34,1.756,.067,.083),(.7,.521,1.581,.056,.12),(.79,.679,1.489,.051,.123),(.81,.866,1.48,.046,.121),(.81,.94,1.524,0,0)],red2)
# two diagonal white speed stripes on fabric
for x in [.25,.392]:
 a=x;verts=[];faces=[]
 for i in range(7):
  for j in [-1,1]:
   theta=x+j*.027+i*.017;z=1.821+.022*i+.043*cos(theta)+.047*sin(theta);r=(1-((z-1.48)/.765)**2)**.5;verts.append(((.788*r+.055)*sin(theta),-.345-(.793*r+.055)*cos(theta),z))
  if i:faces.append(((i-1)*2,i*2,i*2+1,(i-1)*2+1))
 shape('stripe',verts,faces,white,0)
decor=set(bpy.data.objects)-before
def point(o,tar):
 o.rotation_euler=(Vector(tar)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,power,size,col):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=col;point(o,(0,0,1))
light((-4,-4.3,6.5),610,5,(1,.94,.79));light((3.8,-3,4),265,4,(.86,.95,1));light((2.7,3,4.2),820,3.2,(1,.83,.54));light((-2.8,2.4,2),220,2.4,(.26,.88,1))
bpy.ops.object.camera_add();cam=bpy.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=3.47
def render(deg,elev,res,name,samples=8):
 a=radians(deg);cam.location=(10*sin(a),-10*cos(a),1.07+10*math.tan(radians(elev)));point(cam,(0,0,1.07));s.render.resolution_x=s.render.resolution_y=res;s.cycles.samples=samples;s.render.filepath=os.path.abspath(name+'.png');bpy.ops.render.render(write_still=True)
render(39,11,924,'hero',32)
for i in [120,135,150,165,180,195,210,225,240]:render(i,22,312,'p'+str(i),6)
for o in decor:o.hide_render=True
for i in [0,24,47,68,90,115,135,150,165,180]:render(i,19,272,'d'+str(i),6)
