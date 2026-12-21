"""Public works. Executed inside atelier.py before the boulevard kit."""
previous=catalog
catalog={}
# Greenhouses on an irrigation spine with raised nutrient tanks.
verts,faces,roles=[],[],[]
for j in (-1,0,1):
    x=j*.255
    box(x,.02,0,.243,.57,.032,9)
    box(x,.02,.032,.221,.54,.11,2)
    loft(x,.02,.221,.54,[(.142,1,0,0),(.191,.81,0,0),(.22,.38,0,0)],2,4)
    for i in range(-2,3):
        y=.02+i*.099
        for sign in (-1,1):
            box(x+sign*.111,y,.032,.009,.009,.111,1)
            beam((x+sign*.111,y,.143),(x,y,.231),.009,1)
    box(x,.02,.215,.024,.50,.017,1)
    box(x,-.265,.032,.081,.039,.084,4)
    for sign in (-1,1):
        deck(x+sign*.069,.334,0,.083,.083,.131,6)
        deck(x+sign*.069,.334,.131,.083,.083,.021,4,8,.64)
save('hothouse')
# Solar collector rows with central thermal tower.
verts,faces,roles=[],[],[]
deck(0,0,0,.23,.23,.05,9)
deck(0,0,.05,.106,.106,.49,1,10,.64)
deck(0,0,.54,.082,.082,.09,3)
deck(0,0,.63,.089,.089,.015,0)
for i in range(-2,3):
    for j in range(-2,3):
        if i==0 and j==0:continue
        x,y=i*.157,j*.142
        deck(x,y,0,.027,.027,.068,0,6)
        box(x,y,.068,.142,.124,.011,6)
        box(x,y,.079,.135,.117,.008,8)
save('heliostat')
# Civic academy with a pair of flanking libraries and circular reading room.
verts,faces,roles=[],[],[]
for s in (-1,1):
    x=s*.269
    box(x,0,0,.188,.513,.265,2)
    for i in range(7):
        box(x,0,i*.044,.207,.536,.009,1)
    for i in range(-4,5):
        box(x+s*.092,i*.059,0,.012,.008,.258,7)
    box(x,0,.273,.178,.49,.01,4)
    box(x,-.272,.077,.152,.055,.012,5)
deck(0,.1,0,.44,.44,.158,9,16)
deck(0,.1,.158,.46,.46,.108,2,16)
deck(0,.1,.266,.48,.48,.016,7,16)
loft(0,.1,.428,.428,[(.282,1,0,0),(.335,.84,0,0),(.372,.38,0,0)],2,16)
for j in range(12):
    a=j*pi/6
    deck(.233*cos(a),.1+.233*sin(a),0,.017,.017,.266,1,6)
box(0,-.17,0,.23,.155,.091,2)
box(0,-.187,.091,.268,.181,.015,7)
save('academy')
write_catalog('labs/emergence/public-works.js','models/emergence/charter.py',publicWorks=catalog)
for name in catalog:bpy.data.objects[name].location.y+=18
catalog=previous
