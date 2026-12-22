"""Outer districts, metric Z-up. The seaward facade faces -Y.
Run through shipyard.py so all enamel and glass slots match the city."""
for variant in range(3):
    start(':gallery'+str(variant))
    colour=['paint_verm','paint_teal','paint_mustard'][variant]
    # Cantilever and diagonal load paths into two deck shoes.
    for x in (-.68,.22,.69):
        box(x,-1.34,.04,.16,.48,.13,'iron',.026)
        box(x,-1.39,.16,.071,.074,1.58,'slate')
        beam((x,-1.22,.19),(x,-1.93,.89),.049,'bronze')
        beam((x,-1.39,1.68),(x,-1.95,.96),.022,'iron')
    box(0,-1.59,.879,1.65,.78,.073,'iron',.085)
    for k in range(5):box(0,-1.686-.062*k,.954,1.53,.056,.028,'oak')
    # Lower landing and knee braces extend beyond the circular hull.
    box(-.752,-1.774,.041,.508,.711,.069,'iron',.05)
    for i in range(6):
        box(-.752,-1.483-i*.115,.111,.476,.106,.022,'oak')
    for x in (-.96,-.55):
        beam((x,-1.388,-.33),(x,-2.066,.054),.037,'slate')
    beam((-.978,-1.526,.13),(-.978,-1.526,.435),.024,'iron')
    beam((-.978,-2.047,.13),(-.978,-2.047,.435),.024,'iron')
    beam((-.978,-1.526,.435),(-.978,-2.047,.435),.024,'mustard')
    # Nine treads and sloping handrails reach the gallery from the quay.
    for i in range(9):
        x=-.74+.101*i
        box(x,-1.932,.134+.096*i,.108,.223,.037,'pine')
        if not i%2:box(x,-2.035,.162+.096*i,.019,.019,.236,'iron')
    for y in (-2.029,-1.843):beam((-.807,y,.104),(.108,y,.954),.036,'slate')
    beam((-.74,-2.035,.40),(.068,-2.035,1.168),.021,'mustard')
    rail(.493,-1.933,.979,.52)
    # Ribbed suspended cabin with a projecting window bay.
    bottom=.986
    body_h=[.595,.752,.675][variant]
    top=bottom+body_h
    prism(-.268,-1.445,1.01,.508,[(bottom,.89),(bottom+.075,1),(top,1)],'ivory',.083)
    for x in (-.693,-.419,-.145,.128):
        box(x,-1.709,bottom+.116,.047,.048,body_h-.082,'bronze')
    for i in range(3):
        x=-.555+.274*i
        box(x,-1.715,bottom+.152,.22,.053,.292,'iron',.018)
        box(x,-1.747,bottom+.187,.171,.016,.218,'aqua' if (i+variant)%3==0 else 'warm')
        box(x,-1.762,bottom+.184,.018,.02,.224,'slate')
        box(x,-1.77,bottom+.16,.246,.084,.024,'oak')
    for s in (-1,1):
        for u in (-.117,.106):
            box(-.268+s*.508,-1.445+u,bottom+.17,.02,.135,.257,'glass')
            box(-.268+s*.519,-1.445+u,bottom+.19,.011,.094,.207,'warm')
    for x in (-.713,.177):
        beam((x,-1.69,.955),(x,-1.69,top+.248),.029,'iron')
        beam((x,-1.69,top+.215),(x,-1.306,top+.414),.021,'bronze')
    # Seamed barrel roof, shed or stepped cap.
    for j in range(7):
        x=-.736+.156*j
        z=top+[.21*(1-((j-3)/3)**2),j*.033,.165-.054*abs(j-3)][variant]
        box(x,-1.453,top-.012,.16,.634,z-top+.062,colour)
        box(x+.062,-1.453,z+.049,.018,.651,.019,'copper')
    pipe(-.59,-1.347,top+.076,.056,.293,'iron',8)
    pipe(-.59,-1.347,top+.342,.072,.054,'copper',8)
    # Pressure and water feeds, running from the deck to the cabin.
    for i,c in enumerate(('copper','teal')):
        x=-.67+i*.13
        conduct([(x,-1.612,.089),(x,-1.612,.52+i*.15),(.18,-1.612,.52+i*.15),(.18,-1.612,1.011)],.034,c)
    # Separate service risers on the lift's exposed flank.
    for i,colour2 in enumerate(('copper','teal')):
        x=.804+i*.086
        conduct([(x,-1.42,.018),(x,-1.718,.208),(x,-1.718,1.176),(.736,-1.718,1.277+i*.098)],.031,colour2)
        for z in (.37,.658,.921):pipe(x,-1.718,z,.044,.036,'ivory',8)
        box(x,-1.728,1.464,.081,.073,.146,'iron',.013)
    tank(-.218,-1.382,.098,.179,.743)
    # Lift shaft, sheaves and upper cable run.
    for x in (.365,.749):
        box(x,-1.427,.06,.062,.075,1.84,'iron')
        box(x,-1.481,.071,.02,.03,1.82,'mustard')
        beam((x,-1.4,1.787),(x,-1.725,1.787),.053,'slate',8)
        pipe(x,-1.669,.103,.012,1.686,'rubber',5)
    box(.558,-1.523,1.869,.563,.48,.081,colour,.043)
    wire((-.696,-1.726,top+.235),(.719,-1.727,1.929),.182,.01,4)
    finish()
    part('cage',(.554,-1.63,.127))
    box(.554,-1.63,.127,.352,.337,.048,'iron',.036)
    box(.554,-1.63,.172,.31,.277,.233,'mustard',.032)
    box(.554,-1.63,.41,.285,.248,.197,'glass',.037)
    for x in (.439,.554,.669):box(x,-1.755,.41,.023,.032,.224,'bronze')
    box(.554,-1.63,.606,.352,.329,.038,'ivory',.037)
    pipe(.554,-1.63,.645,.043,.063,'warm',6)
    finish()
