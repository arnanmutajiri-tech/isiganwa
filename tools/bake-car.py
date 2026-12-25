# Works out in Blender how much light reaches each part of the car and the road under it (the soft shadow in the seams,
# arches and below the floor).  Needs `pip install bpy`.  python bake-car.py car.json out-folder
import bpy,json,sys,numpy as np
d=json.load(open(sys.argv[1]));out=sys.argv[2];cg=d['cg'];bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=96
W=bpy.data.worlds.new('w');S.world=W;obs=[]
f=lambda p:[(p[i],-p[i+2],p[i+1]+cg) for i in range(0,len(p),3)]
def ob(n,v,t):
    m=bpy.data.meshes.new(n);m.from_pydata(v,[],t);m.update();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);return o
for k,o in enumerate(d['out']):obs.append(ob(f'p{k}',f(o['p']),[tuple(o['i'][j:j+3]) for j in range(0,len(o['i']),3)]))
ground=ob('ground',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)])
body=obs[0];ca=body.data.color_attributes.new('ao','FLOAT_COLOR','POINT');body.data.color_attributes.active_color=ca
m=bpy.data.materials.new('a');body.data.materials.append(m);W.light_settings.distance=1.6
bpy.context.view_layer.objects.active=body;body.select_set(True);S.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='AO')
a=np.zeros(len(body.data.vertices)*4,np.float32);ca.data.foreach_get('color',a);np.save(out+'/body.npy',a[::4])
# the road: seen from above, cars hidden from the camera
for o in obs:o.visible_camera=False
g=bpy.data.materials.new('g');g.use_nodes=True;n=g.node_tree;n.nodes.clear();ao=n.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=1.2;ao.samples=16;e=n.nodes.new('ShaderNodeEmission');o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(ao.outputs['AO'],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0]);ground.data.materials.append(g)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=5.2;co=bpy.data.objects.new('c',c);co.location=(0,-.07,6);S.collection.objects.link(co);S.camera=co
S.render.resolution_x=140;S.render.resolution_y=260;S.view_settings.view_transform='Raw';S.render.filepath=out+'/under.png';S.render.image_settings.color_mode='BW';bpy.ops.render.render(write_still=True)
