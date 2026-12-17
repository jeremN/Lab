"""Rebuild Zénith with blender -b -t 2 -P models/sillage/zenith.py."""
import runpy
from pathlib import Path
base=Path(__file__).resolve().parent
tools=runpy.run_path(str(base/'sections.py'))
bpy,Vector,sweep,axial=(tools[k] for k in ('bpy','Vector','sweep','axial'))

# Rounded cutters stay editable in their own collection. The final bevel
# follows the boolean so its highlight continues down the new opening.
cutters=bpy.data.collections.new('Découpes')
bpy.context.scene.collection.children.link(cutters)
def pocket(part,center,size,radius):
    bpy.ops.mesh.primitive_cube_add(size=1,location=center)
    tool=bpy.context.object
    tool.name='Gabarit • '+part.name
    tool.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for group in list(tool.users_collection):group.objects.unlink(tool)
    cutters.objects.link(tool)
    bevel=tool.modifiers.new('Rayon intérieur','BEVEL')
    bevel.width=radius
    bevel.segments=4
    tool.display_type='WIRE'
    tool.hide_render=True
    tool.hide_set(True)
    tool['cutter']=True
    op=part.modifiers.new('Fraisage','BOOLEAN')
    op.operation='DIFFERENCE'
    op.object=tool
    op.solver='EXACT'
    part.modifiers.move(len(part.modifiers)-1,0)

deck=[(-.78,1),(.78,1),(1,.58),(1,-.38),(.64,-1),(-.64,-1),(-1,-.38),(-1,.58)]
sweep('Citadelle',axial([(-1.45,0,0,.39,.255),(-1.25,0,0,.54,.31),
    (-.59,0,0,.61,.299),(-.22,0,-.02,.58,.29),(.34,0,-.034,.41,.254),
    (.63,0,-.046,.36,.226),(1.36,0,-.036,.208,.169),(1.63,0,-.01,.136,.096)],deck),
    lambda j,i:1 if i==0 else 0 if i==4 else 3,bevel=.014)
# The command deck overhangs its recessed band of observation windows.
sweep('Bloc passerelle',axial([(-1.01,0,.274,.14,.064),(-.757,0,.328,.295,.131),
    (-.503,0,.34,.31,.141),(-.278,0,.33,.198,.104),(-.063,0,.251,.119,.068)],deck),
    lambda j,i: 1 if i==0 else 0 if i in (2,6) else 3)
sweep('Visière',axial([(-.971,0,.444,.126,.023),(-.716,0,.482,.328,.041),
    (-.56,0,.481,.349,.061),(-.337,0,.464,.264,.039),(-.243,0,.436,.154,.018)],deck),
    lambda j,i: 7 if j==1 else 2,bevel=.011)
for s,tag in [(1,'Bâbord'),(-1,'Tribord')]:
    def body(label,stations,colors,profile=deck,bevel=.009,plate=0):
        rings=axial([(x,y*s,z,w,h) for x,y,z,w,h in stations],profile)
        return sweep(tag+' • '+label,rings,lambda j,i:colors[j] if i!=4 else 0,bevel=bevel,plate=plate)
    rail=body('Chemin technique',[(-.447,.263,.209,.118,.053),(-.137,.248,.251,.139,.086),
        (.134,.239,.236,.127,.101),(.402,.221,.209,.121,.078),
        (.737,.174,.159,.072,.054)],[1,3,7,1])
    pocket(rail,(.004,s*.241,.361),(.37,.127,.142),.028)
    body('Poutre de liaison',[(-1.36,.251,.177,.142,.077),(-1.136,.273,.232,.193,.112),
        (-.937,.305,.217,.138,.101),(-.661,.32,.184,.073,.098)],[1,7,3])
    body('Collecteur',[(-1.45,.66,0,.18,.208),(-1.29,.66,0,.251,.253),
        (-1.18,.66,0,.259,.271),(-.79,.641,0,.24,.264),(-.59,.609,0,.215,.198),
        (-.252,.556,0,.127,.106)],[1,4,3,7,0])
    body('Renfort ventral',[(-1.314,.431,-.173,.115,.118),(-.937,.393,-.201,.196,.137),
        (-.33,.342,-.198,.209,.105),(.89,.242,-.092,.083,.061)],[1,7,3])
    body('Galerie',[(-1.242,.665,-.044,.19,.124),(-.724,.61,-.027,.308,.112),
        (-.313,.548,-.02,.343,.088),(.252,.457,-.01,.241,.084),
        (.88,.332,-.015,.181,.08),(1.292,.32,-.022,.119,.055)],[1,0,6,0,1])
    # Each side has six breakaway sections. Two are machined gun cradles.
    body('Épaulement',[(-1.37,.367,.145,.096,.092),(-1.193,.403,.167,.16,.152),
        (-.863,.398,.156,.175,.172),(-.693,.384,.137,.163,.147)],[1,2,7],plate=s)
    body('Contrefort',[(-.92,.47,.105,.168,.104),(-.72,.464,.104,.23,.162),
        (-.559,.428,.121,.257,.153),(-.329,.38,.081,.166,.142)],[2,4,7],plate=s*2)
    for j,(x,y) in enumerate([(-.417,.705),(.103,.529)]):
        mount=body('Casemate '+str(j+1),[(x-.27,y,.092,.147,.117),
            (x-.163,y,.103,.224,.151),(x+.124,y,.103,.219,.151),
            (x+.239,y-.038,.078,.147,.089)],[7,2,3],bevel=.007,plate=s*(3+j))
        if not j:mount.location.z=.108
        lift=.108 if not j else 0
        pocket(mount,(x+.083,s*y,.279+lift),(.429,.252,.32),.041)
        pocket(mount,(x-.045,s*(y+.217),.105+lift),(.158,.078,.083),.016)
    body('Flèche de blindage',[(.204,.318,.041,.218,.14),(.517,.337,.049,.248,.17),
        (.867,.349,.048,.193,.153),(1.054,.348,.015,.154,.107)],[3,2,7],plate=s*5)
    nose=body('Mantelet',[(.858,.336,.014,.187,.134),(1.116,.342,.006,.178,.139),
        (1.355,.344,.004,.152,.122),(1.473,.342,0,.114,.098)],[7,2,3],plate=s*6)
    pocket(nose,(1.396,s*.342,.009),(.376,.181,.139),.027)
    body('Quille axiale',[(.106,.151,.083,.113,.156),(.47,.139,.11,.092,.14),
        (.946,.124,.068,.091,.119),(1.506,.103,.022,.079,.086),(1.749,.089,.0,.057,.062)],[0,7,3,1])
    body('Ailette',[(-1.37,.852,.006,.032,.096),(-1.136,.871,.035,.086,.17),
        (-.671,.845,.007,.084,.144),(-.411,.804,-.017,.074,.064)],[1,2,7])
tools['bridge'](-.55,.505,.245)
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=4.2
        area.spaces.active.shading.color_type='MATERIAL'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Zenith.blend'),compress=True)
runpy.run_path(str(base/'export.py'))
