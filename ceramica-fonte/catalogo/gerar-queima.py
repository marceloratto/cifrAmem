import json,math,numpy as np
from scipy.optimize import least_squares
def L(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)];return np.array([x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v])
def Hx(a):
    return '#'+''.join('%02x'%round(255*(12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055)) for x in np.clip(a,0,1))
K1,K2=.04,.4
def km(K,S,X,Rg):
    a=1+K/S;b=np.sqrt(np.maximum(a*a-1,1e-12));z=b*S*X;ct=1/np.tanh(np.clip(z,1e-6,40));return (1-Rg*(a-b*ct))/(a-Rg+b*ct)
sa=lambda R:(1-K1)*(1-K2)*R/(1-K2*R)
def pred(K,S,X,rg):return sa(km(K,S,X,np.clip(rg,.01,.97)))
def lab(a):
    X=(0.4124*a[0]+.3576*a[1]+.1805*a[2])/.9505;Y=.2126*a[0]+.7152*a[1]+.0722*a[2];Z=(.0193*a[0]+.1192*a[1]+.9505*a[2])/1.089
    f=lambda t:t**(1/3) if t>.008856 else 7.787*t+16/116
    return np.array([116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))])
dE=lambda a,b:float(np.linalg.norm(lab(a)-lab(b)))
# cor da argila sem esmalte quando a foto não mostra o pé
REF=dict(Marfim='c8a981',Tabaco='ab9480',Creme='b98256',Bianca='d5bfa4',Shiro='cbbfae',Terracota='9a5a45',Pintas='b9a48d')
# código(s) | faixa | efeito | brilho | encobre (0 a 1, palpite) | pontos: argila:pé:cor[:queima]
D='''EABA0004|1240|transp|mate|.1|Marfim:d4b27e:c7af81;Tabaco:a68675:bfad9f;Marfim::8a7862;Creme::675244
EABA5107|1240|reativo|acetinado|.5|Bianca:d7c3a6:7d8077;Tabaco:c39e87:928367
EABA7042|1240|liso|acetinado|.9|Bianca:e4cdae:4c453d;Tabaco:b58f73:2f2725
EAB2066|1000/1240|liso|brilhante|.8|Bianca:d3b692:4a60a4;Tabaco:a79a8c:3e4a7d;Creme:8c6136:586589;Shiro::3e4d76:b;Creme::2e4272:b
EABA5100|1240|reativo|brilhante|.35|Bianca:dab177:bc9875;Marfim:dbc2a6:e1c4a5;Marfim::85705f;Creme::5e5251
EABB9034,EAB9034|1000/1240|liso|brilhante|.8|Marfim:9c8378:a5401f;Creme:7d694e:7d3419
EAB4012,EABB4012|1000/1240|liso|brilhante|.85|Bianca:d2c0aa:d5a303;Tabaco:b8a99d:d6ac11
EAB6027,EABB6027|1000/1240|liso|brilhante|.7|Creme:c1844f:4d7369
EABA3013|1240|translucido|brilhante|.25|Tabaco:d0c8c3:ab7027;Tabaco:9b7d59:764809;Shiro::b09b58;Creme::6b5331
EABA8401|1240|liso|mate|.9|Marfim:b09a5b:843322
EABA5102|1240|reativo|brilhante|.4|Bianca:d3b898:7c8472;Marfim:e7bc74:989865;Marfim::594b42;Creme::635745
EABA8402|1240|liso|mate|.8|Tabaco:b6957a:6a5a75
EABA5113|1240|cristal|brilhante|.45|Bianca:e1caaa:8fa489;Marfim:bfb09d:67827b
EABA3023|1240|reativo|brilhante|.45|Creme:b2825f:6b7371;Tabaco:6d4820:6e5f3d;Shiro:ada384:4c433f;Shiro::89887e;Creme::7b807b
EABA3043|1240|liso|brilhante|.9|Bianca:dcd9cc:2c1e20;Tabaco:f7da96:50433c
EAB2810,EABB2810|1000/1240|cometa|brilhante|.75|Tabaco:81807a:55a5d9;Marfim:ba995d:708b9b;Tabaco:d6966f:82a0ac:b;Shiro:c19b77:7fb0cb:b
EABA5114|1240|cristal|brilhante|.35|Bianca:d2b388:c5af87;Marfim:ad9b88:a9a69d
EAB9810,EABB9810|1000/1240|cometa|brilhante|.85|Creme:c6a999:82252b;Tabaco:a89793:84231e;Marfim:dba290:962627:b
EABA4003|1240|translucido|brilhante|.3|Bianca:ccc6bc:9a9b92;Tabaco:bea999:c4a164
EAB6006,EABB6006|1000/1240|liso|brilhante|.7|Bianca:c9c3b1:87b58e;Marfim:c9a074:8f8c63;Creme:cf8865:a9a349:b
EAB2014,EABB2014|1000/1240|liso|brilhante|.75|Tabaco:a28b79:689299;Tabaco:95897f:617870;Shiro::3b6a78:b;Creme::39626e:b;Shiro:bd9774:76a0a3:b
EABA2301|1240|liso|mate|.8|Tabaco:bba088:6474ad
EABA9301|1240|liso|mate|.8|Tabaco:b2a89f:c69660
AT715|1240|reativo|brilhante|.5|Marfim::675536;Pintas::5c4926;Tabaco::5c4834
AT703|1240|reativo|brilhante|.45|Marfim::7f460b;Pintas::9a520e;Shiro:a6a6a0:5a3621;Tabaco::7a5026;Terracota:6e4738:744525;Creme:767368:6d431d
AT706|1240|reativo|brilhante|.75|Marfim::587c8d;Pintas::6a848f;Shiro:c0c0b7:5ca0ba;Tabaco:958771:719db0;Terracota:8e462d:5a92ad;Creme:8e7f67:75a8bf
AT582|1240|reativo|acetinado|.4|Marfim::b49a78;Marfim::c9bda1;Pintas::bba47d;Tabaco::947d57;Shiro:c2c2be:b3b6ab;Tabaco:a39785:a5a597;Terracota:955744:acb3a8;Creme:978b7b:abb5b1'''
PINTAS={'EAB2810':['#26366f','#6e2f33','#5d7d3f','#e6eef2'],'EAB9810':['#33262b','#7d8474','#c99a4a','#4a5f8c'],'EABA2301':['#2b3052','#39406b'],'EABA9301':['#6b4a26','#8a6233']}
OPS=lambda op:op*2.2+.05   # S×X de partida
CAT={x['c']:x['u'] for x in json.load(open('artebrasil.json'))['itens']}
CC=dict(AT715='at715_cafe_mocha',AT703='at703-corten',AT706='at706-azul-jeans',AT582='at582-branco-caramelo')
def link(cs):
    for c in cs:
        if c in CAT:return 'https://artebrasilmateriais.com.br/produto/'+CAT[c]+'/'
        if c in CC:return 'https://www.casadoceramista.com.br/'+CC[c]
    raise SystemExit(cs)
out={};tot=[];loo=[]
def ajusta(pts,op,s0=None):
    T=[(L(f),L(c)) for f,c in pts]
    def par(p):return np.exp(p[:3]),np.exp(p[3])
    # partida: K que dá a cor média sobre o fundo médio
    S0=OPS(op);c=np.mean([t[1] for t in T],0);R=np.clip(c/((1-K1)*(1-K2)+K2*c),.004,.96);k0=S0*(1-R)**2/(2*R);p0=np.log(np.r_[np.clip(k0,1e-3,40),S0])
    def f(p):
        K,S=par(p);r=[]
        for rg,o in T:r+=list(np.maximum(pred(K,S,1,rg),0)**(1/2.2)-o**(1/2.2))
        w=.045 if len(T)>1 else .12
        return np.r_[np.array(r),w*(p[3]-p0[3]),.008*(p[:3]-p0[:3])]
    r=least_squares(f,p0,bounds=(np.r_[p0[:3]-5,p0[3]-2.2],np.r_[p0[:3]+5,p0[3]+2.2]));return par(r.x)
def final(K,S,pts,rg,H=16.,lam=.35):
    """modelo + correção pelas fotos com argila parecida (mesma conta do app)"""
    p=np.maximum(pred(K,S,1,rg),0)**(1/2.2);a=np.zeros(3);w=lam
    for f,c in pts:
        g=np.exp(-dE(L(f),rg)**2/(2*H*H));a+=g*(L(c)**(1/2.2)-np.maximum(pred(K,S,1,L(f)),0)**(1/2.2));w+=g
    return np.clip(p+a/w,0,1)**2.2
for l in D.split('\n'):
    cods,t,ef,br,op,ps=l.split('|');A=[];B=[]
    for p in ps.split(';'):
        x=p.split(':');q=x[3] if len(x)>3 else 'a';(B if q=='b' else A).append((x[0],x[1] or REF[x[0]],x[2]))
    e=dict(cods=cods.split(','),t=t,ef=ef,br=br,u=link(cods.split(',')))
    for nome,P in(('alta',A),('baixa',B)):
        if not P:continue
        pts=[(f,c) for _,f,c in P];K,S=ajusta(pts,float(op));er=[dE(final(K,S,pts,L(f)),L(c)) for f,c in pts];tot+=er
        if len(pts)>1:
            for i in range(len(pts)):
                o=pts[:i]+pts[i+1:];k,s=ajusta(o,float(op));loo.append((dE(final(k,s,o,L(pts[i][0])),L(pts[i][1])),cods,P[i][0]))
        e[nome]=dict(K=[round(float(v),4) for v in K],S=round(float(S),4),pts=[[n,'#'+f,'#'+c] for n,f,c in P])
        print(f"{cods.split(',')[0]:9}{nome:6} S={S:5.2f} erro {np.mean(er):4.1f}  |",' '.join(f"{n}:{c}→{Hx(final(K,S,pts,L(f)))[1:]}" for n,f,c in P))
    k=cods.split(',')[0]
    if k in PINTAS:e['pintas']=PINTAS[k]
    out[k]=e
print('fotos',len(tot),'erro médio nas fotos ΔE %.1f'%np.mean(tot),'| escondendo a foto que ele tenta prever: ΔE médio %.1f, mediana %.1f'%(np.mean([x[0] for x in loo]),np.median([x[0] for x in loo])))
for x in sorted(loo,reverse=True)[:8]:print('  pior',x)
json.dump(dict(fonte='Cores medidas nas fotos de peças queimadas publicadas pela Arte Brasil Cerâmica e pela Casa do Ceramista',medido='2026-12-28',esmaltes=out),open('queima.json','w'),ensure_ascii=False,separators=(',',':'))
TN='''ÂMBAR 955a36; EVEREST cabbb0; CAPPUCCINO 8c6d5d; DAMASCO 764437; FÊNIX 79655b; HAVAÍ 352a33; MARROCOS 634842; SAARA 8f7260; TERRACOTA 934e3d; NETUNO 315475; PREMIUM d2dfdd; AREIA c0a78f; EGITO b29886; FLOCOS 8c6e5d; LONDRES 786158; VESÚVIO 342a34; SÉPIA ae9788; TOSCANA 7c4940; DUNA d8cbc1; CANELA 9c6d5b; BAUNILHA d2beac; FENDI ae8568; FOGO b5957a; LÓTUS 503a36; RAKU d6ccc4; SIBÉRIA c0b2a6; AMAZÔNIA 635954'''
