import json,unicodedata,re
B='https://mineracaoterranova.com.br/portal/'
T='''Âmbar|argila-ambar|1222|1245|6 e 7|3|14|15
Azul Netuno|argila-azul-netuno|1222|1245|6 e 7|6|16|17
Branca Duna|argila-branca-duna|1280|1300|9 e 10|5|12|13
Branca Everest|argila-branca-everest|1222|1245|6 e 7|10|13|14
Branca Premium|argila-branca-premium|1222|1245|6 e 7|20|14|15
Canela|argila-canela|1222|1245|6 e 7|4|14|16
Cappuccino|argila-cappuccino|1222|1245|6 e 7|11|14|15
Creme Areia|argila-creme-areia|1280|1300|9 e 10|6|13|14
Baunilha|argila-baunilha|1222|1245|6 e 7|5|14|15
Damasco|argila-damasco|1222|1245|6 e 7|13|14|15
Egito|argila-egito|1222|1245|6 e 7|10|12|13
Fendi|argila-fendi|1222|1245|6 e 7|10|14|15
Fênix|argila-fenix|1222|1245|6 e 7|6|14|15
Flocos|argila-flocos|1222|1245|6 e 7|10|14|15
Fogo Direto|argila-fogo-direto|980|1020|06|14|14|
Havaí|argila-havai|1222|1245|6 e 7|19|14|15
Londres|argila-londres|1222|1245|6 e 7|10|14|15
Lótus|argila-lotus|1222|1245|6 e 7|5|14|15
Marrocos|argila-marrocos|1222|1245|6 e 7|5|14|15
Ocre||1222|1245|6 e 7|5|14|15
Preta Vesúvio|argila-preta-vesuvio|1222|1245|6 e 7|10|14|15
Raku|argila-raku|998|1020|06|20|7|
Saara|argila-saara|1222|1245|6 e 7|10|13|15
Sépia|argila-sepia|1222|1245|6 e 7|10|14|16
Sibéria|argila-siberia|1222|1245|6 e 7|8|12|13
Terracota|argila-terracota-2|1222|1245|6 e 7|10|12|13
Toscana|argila-toscana|1222|1245|6 e 7|10|13|14
Verde Amazônia|argila-verde-amazonia|1222|1245|6 e 7|6|13|14'''
it=[]
for l in T.split('\n'):
    n,u,a,b,c,ch,r,r2=l.split('|');s=re.sub(r'\W+','-',unicodedata.normalize('NFD',n).encode('ascii','ignore').decode().lower())
    i='tn-'+s
    if len(i)<8:i='tn-argila-'+s
    if n=='Raku':a0='1000'  # etiqueta do saco: 1000 °C, cone 06
    else:a0=a
    o=dict(g='a',k='Argila Terra Nova',c='',n=n+' (Terra Nova)',t=a+'/'+b,u=u,id=i,q=a0,cone=c,ch=int(ch),r=float(r) if '.' in r else int(r))
    if r2:o['r2']=int(r2)
    it.append(o)
assert len(it)==28 and len({x['id'] for x in it})==28
d=dict(fonte='Mineração Terra Nova',site=B+'massas-ceramicas/',base=B+'produto/',espec=B+'wp-content/uploads/2026/02/ESPEC-TECNICA-MASSAS.pdf',revisao='2026-01-14',atualizado='2026-12-28',itens=it)
open('terranova.json','w').write('{'+',\n '.join(json.dumps(k)+': '+(json.dumps(v,ensure_ascii=False) if k!='itens' else '[\n  '+',\n  '.join(json.dumps(x,ensure_ascii=False) for x in v)+'\n ]') for k,v in d.items())+'}\n')
json.load(open('terranova.json'))
