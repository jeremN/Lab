"""Patrons fermés de Mica, relaxation des plis et atlas de teintes UV."""
import numpy as np

def settle(vs,n):
    # La couture intérieure relie les deux bords du patron. Les deux
    # ourlets sont épinglés. Contraintes de chaîne, trame et biais.
    p=np.array(vs,dtype=float)
    rest=p.copy()
    grid=np.arange(len(vs)).reshape(-1,n)
    groups=[]
    for delta,side in [(0,1),(1,0),(1,1),(1,-1),(2,0)]:
        a=grid[:len(grid)-delta].ravel()
        b=np.roll(grid[delta:],side,axis=1).ravel()
        length=np.linalg.norm(p[b]-p[a],axis=1)
        groups.append((a,b,length))
    speed=np.zeros_like(p)
    for _ in range(24):
        prev=p.copy()
        p+=speed
        p[:,2]-=.0011
        for a,b,length in groups:
            edge=p[b]-p[a]
            correction=edge*(.29*(1-length/np.maximum(np.linalg.norm(edge,axis=1),1e-6)))[:,None]
            p[a]+=correction
            p[b]-=correction
        # Enveloppe souple autour du membre.
        p+=.045*(rest-p)
        p[:n]=rest[:n];p[-n:]=rest[-n:]
        speed=.79*(p-prev)
    return p.tolist()

def pigments():
    # Deux zones de l'atlas. Visage en bas, patron de sergé en haut.
    v,u=np.mgrid[0:512,0:512]/511
    x=np.abs(u-.5)*1.12
    z=3.62+v*2.08
    def dab(cx,cy,w,h,angle=0):
        return np.exp(-((x-cx)/w)**2-((z-cy-angle*(x-cx))/h)**2)
    color=np.zeros((512,512,3))+[1.,.884,.796]
    def wash(amount,rgb):
        color[:]+=amount[:,:,None]*(np.array(rgb)-color)
    wash(.76*dab(.23,4.228,.18,.091,.15),[.61,.305,.352])
    wash(.61*dab(.257,4.064,.147,.072,.16),[1.,.417,.404])
    wash(.46*dab(0,4.06,.049,.043),[.98,.49,.42])
    wash(.85*dab(0,4.096,.016,.024),[1.,1.,.959])
    wash(.36*dab(.02,3.951,.083,.045),[.93,.334,.43])
    wash(.51*dab(.34,4.103,.046,.009,.31),[1.,.975,.916])
    wash(.54*dab(.06,3.831,.122,.021),[1.,.969,.906])
    # Coups de pinceau en éventail le long des tensions du tissu.
    fabric=np.zeros_like(color)+[.74,.72,.74]
    z=(v-.5)*2
    for cx,cy,w,h,k in [(.22,.24,.14,.024,.57),(.14,.37,.11,.029,-.52),
                       (.27,.52,.19,.018,-.36),(.12,.62,.086,.013,.78),
                       (.29,.71,.18,.021,.48),(.34,.84,.13,.017,-.88)]:
        fabric-=dab(cx,cy,w,h,k)[:,:,None]*[.29,.257,.17]
        fabric+=dab(cx,cy+.035,w*.91,h*.55,k)[:,:,None]*[.21,.19,.11]
    color[256:]=fabric[256:]
    color[:3,:3]=.74
    image=b.data.images.new('Mica • lavis',512,512,alpha=False)
    image.pixels[:]=np.dstack((np.clip(color,0,1),np.ones_like(v))).astype('f').ravel()
    image.filepath_raw=str(Path('labs/epreuves/mica-lavis.png').resolve())
    image.file_format='PNG'
    image.save();image.pack()
    return image

def unwrap(meshes):
    image=pigments()
    coords=bytearray()
    for o in sorted(meshes,key=lambda obj:obj.get('pose',0)):
        m=o.data
        uv=[]
        for i,v in enumerate(m.vertices):
            x,y,z=v.co
            if o.get('face') and y<-.035:
                st=(.5+x/.493/1.12,min(.485,(.16+(z-4.535)/.567)/2.08))
            elif o.get('fabric'):
                # Repli symétrique aux coutures pour conserver un UV par sommet.
                st=(abs(i%32-16)/16,.519+.46*(i//32)/(len(m.vertices)//32-1))
            else:st=(0,0)
            uv.append(st)
            coords.extend(round(255*min(1,max(0,t))) for t in st)
        if not (o.get('fabric') or o.get('face')):continue
        layer=m.uv_layers.new(name='Lavis')
        for loop in m.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
        mat=m.materials[0].copy()
        m.materials[0]=mat
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        tex=nodes.new('ShaderNodeTexImage');tex.image=image
        tex.location=(-650,200)
        mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=.65;mix.location=(-310,200)
        shader=next(node for node in nodes if node.type=='BSDF_PRINCIPLED')
        mix.inputs[1].default_value=shader.inputs['Base Color'].default_value
        mat.node_tree.links.new(tex.outputs[0],mix.inputs[2])
        mat.node_tree.links.new(mix.outputs[0],shader.inputs['Base Color'])
    return coords
