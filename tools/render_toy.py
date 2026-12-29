"""Render original TimeLife vinyl-style toy sprites. Distinct key colors allow in-game recoloring."""
import bpy, math, os
from mathutils import Vector
from math import radians
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=128;scene.cycles.use_denoising=False
scene.render.resolution_x=320;scene.render.resolution_y=320;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=0;scene.view_settings.gamma=1
scene.world.color=(0.23,0.23,0.23)
def mat(name,color,rough=.42):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.35
 return m
skin=mat('Skin mask',(.84,.045,.035));hair=mat('Hair mask',(.045,.72,.04),.65);shirt=mat('Clothes mask',(.025,.08,.85),.48)
black=mat('Graphite',(.018,.018,.024),.21);white=mat('Ivory',(.89,.89,.89),.32);pants=mat('Charcoal denim',(.10,.10,.115),.54);sole=mat('Sole',(.32,.32,.33),.44);smile=mat('Expression',(.12,.075,.065),.48);iris=mat('Iris',(.048,.048,.060),.22)
def smooth(o,material):
 o.data.materials.append(material)
 for p in o.data.polygons:p.use_smooth=True
 return o
def ell(name,loc,scale,m,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=loc)
 o=bpy.context.object;o.name=name;o.scale=scale
 if rot:o.rotation_euler=rot
 return smooth(o,m)
def rounded(name,loc,scale,m,bevel=.28,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=2,location=loc);o=bpy.context.object;o.name=name;o.scale=scale
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 b=o.modifiers.new('Rounded sculpt','BEVEL');b.width=bevel;b.segments=10
 sub=o.modifiers.new('Soft contours','SUBSURF');sub.levels=2
 if rot:o.rotation_euler=rot
 return smooth(o,m)
def capsule(name,a,b,r,m,depth=None):
 a,b=Vector(a),Vector(b);v=b-a
 o=ell(name,(a+b)/2,(r,depth or r,v.length*.5+r*.63),m)
 o.rotation_mode='QUATERNION';o.rotation_quaternion=v.to_track_quat('Z','Y');return o
def tube(name,pts,rad,m):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=16;c.bevel_depth=rad;c.bevel_resolution=5
 sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for p,co in zip(sp.bezier_points,pts):
  p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
# Friendly stylized vinyl form, with flatter facial plane, tactile sculpt, big glossy eyes.
rounded('Head',(0,0,2.47),(.88,.63,.82),skin,.53)
ell('Ear left',(-.86,-.005,2.38),(.16,.17,.23),skin);ell('Ear right',(.86,-.005,2.38),(.16,.17,.23),skin)
ell('Neck',(0,0,1.65),(.25,.23,.27),skin)
rounded('Sweatshirt',(0,0,1.23),(.46,.32,.49),shirt,.24)
ell('Collar',(0,-.02,1.57),(.27,.22,.08),shirt)
for x in [-.21,.21]:
 rounded('Leg',(x,.025,.64),(.16,.19,.29),pants,.12)
 rounded('Sneaker',(x,-.115,.29),(.22,.33,.15),white,.13)
 rounded('Sole',(x,-.115,.182),(.22,.33,.05),sole,.05)
 for z in [.31,.37]:tube('Lace',[(x-.095,-.35,z),(x,-.39,z+.018),(x+.095,-.35,z)],.018,white)
capsule('Sleeve left',(-.4,0,1.48),(-.61,-.03,1.21),.17,shirt);capsule('Hand left',(-.63,-.03,1.19),(-.64,-.05,.99),.13,skin)
capsule('Sleeve right',(.4,0,1.48),(.61,-.04,1.29),.17,shirt);capsule('Hand right',(.61,-.04,1.27),(.73,-.22,1.43),.13,skin)
# Solid details, not a branded character.
for x in [-.33,.33]:
 ell('Eye',(x,-.575,2.46),(.205,.082,.227),black)
 ell('Glint',(x-.055,-.653,2.535),(.046,.022,.05),white)
 ell('Little glint',(x+.058,-.647,2.397),(.019,.013,.021),white)
 tube('Brow',[(x-.14,-.553,2.77),(x,-.588,2.81),(x+.12,-.56,2.78)],.038,smile)
ell('Button nose',(0,-.62,2.33),(.10,.095,.11),skin)
tube('Smile',[(-.13,-.63,2.158),(-.065,-.665,2.118),(0,-.675,2.113),(.065,-.665,2.118),(.13,-.63,2.158)],.027,smile)
# Star plaque (cream, original five petal emblem)
ell('Chest badge',(0,-.318,1.3),(.115,.022,.115),white)
# Hair variants built as sculpted solids; all share the same figure and camera.
variants={}
def created(fn):
 before=set(bpy.data.objects);fn();return [o for o in bpy.data.objects if o not in before]
def short():
 ell('Hair crown',(0,.095,3.02),(.86,.64,.44),hair)
 ell('Hair swept left',(-.35,-.40,3.05),(.55,.28,.29),hair,(0,radians(14),0))
 ell('Hair swoop',(.25,-.43,3.13),(.59,.27,.25),hair,(0,radians(-20),0))
 ell('Temple left',(-.76,.03,2.8),(.14,.43,.32),hair);ell('Temple right',(.76,.03,2.8),(.14,.43,.32),hair)
def long():
 short();ell('Hair at back',(0,.39,2.51),(.91,.40,.96),hair);ell('Long lock left',(-.77,-.02,2.43),(.18,.28,.71),hair);ell('Long lock right',(.77,-.02,2.43),(.18,.28,.71),hair)
def curls():
 ell('Curly base',(0,.08,3.04),(.83,.60,.38),hair)
 for j,y in enumerate([-.45,-.03,.35]):
  for i,x in enumerate([-.63,-.32,0,.32,.63]):
   z=3.12+.18*(1-(x/.72)**2)-.08*(j==0)
   ell('Curl',(x,y,z),(.27,.30,.28),hair)
 for x in [-.75,.75]:ell('Side curl',(x,.02,2.79),(.23,.34,.27),hair)
for key,fn in [('curto',short),('longo',long),('cacheado',curls)]:variants[key]=created(fn)
variants['careca']=[]
# Camera and soft, neutral studio lighting.
bpy.ops.object.camera_add(location=(4.7,-14,5.5))
camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,1.78))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=4.03;scene.camera=camera
def light(name,loc,power,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1.6))-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(-3,-4,6.5),470,5);light('Fill',(4,-2,4),270,4);light('Rim',(1,3,5),390,3)
out=os.path.join(os.getcwd(),'assets')
for key,items in variants.items():
 for k,objs in variants.items():
  for o in objs:o.hide_render=k!=key
 scene.render.filepath=os.path.join(out,'toy-'+key+'.png')
 bpy.ops.render.render(write_still=True)
