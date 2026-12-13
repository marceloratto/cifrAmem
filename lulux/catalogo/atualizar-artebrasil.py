"""Monta catalogo/artebrasil.json com os esmaltes, engobes, corantes, argilas e matérias-primas
da loja Arte Brasil (artebrasilmateriais.com.br), lidos da lista pública de produtos da loja.

Uso:  python atualizar-artebrasil.py            (baixa a lista e grava artebrasil.json ao lado)
      python atualizar-artebrasil.py pasta/     (usa páginas p1.json, p2.json… já baixadas nessa pasta)
Não guarda preço nem estoque, que mudam toda hora. Só nome, código, tipo, linha, queima e endereço.
"""
import html, json, os, re, sys, time, urllib.request

API = 'https://artebrasilmateriais.com.br/wp-json/wc/store/v1/products?per_page=100&page=%d'
BASE = 'https://artebrasilmateriais.com.br/produto/'
AQUI = os.path.dirname(os.path.abspath(__file__))

# categoria da loja -> (tipo no app, grupo mostrado na lista)
#   tipo: e = esmalte/engobe/corante líquido (vai para Esmaltes), a = argila, m = matéria-prima ou pigmento
CAT = {
    'alta-temperatura-1240oc': ('e', 'Esmalte alta temperatura'), 'gaia-1240oc': ('e', 'Esmalte Gaia'),
    'baixa-temperatura': ('e', 'Esmalte baixa temperatura'), 'baixo-esmalte-1000-1240-c': ('e', 'Baixo esmalte'),
    'temperatura-mista': ('e', 'Esmalte temperatura mista'), 'reativos': ('e', 'Esmalte reativo'),
    'cobertura-reativa': ('e', 'Cobertura reativa'), 'cometas': ('e', 'Esmalte cometa'), 'pedra-sabao': ('e', 'Esmalte pedra-sabão'),
    'lustres-720-740-c': ('e', 'Lustre'), 'fusing-vidro-800c': ('e', 'Fusing (vidro)'), 'lancamento': ('e', 'Esmalte'),
    'esmaltes': ('e', 'Esmalte'),
    'engobe-agreste': ('e', 'Engobe agreste'), 'engobe-reativo': ('e', 'Engobe reativo'), 'engobe-alto-relevo': ('e', 'Engobe alto-relevo'),
    'subcategoria-engobe': ('e', 'Engobe'), 'engobes': ('e', 'Engobe'),
    'liquido': ('e', 'Corante líquido'), 'mineral-po': ('m', 'Corante mineral (pó)'), 'po': ('m', 'Corante mineral (pó)'), 'corantes': ('e', 'Corante'),
    'farias': ('a', 'Argila Nova Farias'), 'pascoal': ('a', 'Argila Pascoal'), 'barbotinas': ('a', 'Barbotina'), 'massas-argilas': ('a', 'Argila'),
    'materias-primas': ('m', 'Matéria-prima'),
}
ORDEM = list(CAT)  # a categoria mais específica vem primeiro


def texto(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))).strip()


def queima(*fontes):
    for s in fontes:
        s = s.replace('º', '°').replace('ºC', '°C')
        m = re.search(r'(\d{3,4})\s*(?:°|\.)?\s*C?\s*(?:/|–|-|à|até|a)\s*(\d{3,4})\s*(?:°|\.)\s*C', s)
        if m:
            return m.group(1) + '/' + m.group(2)
        m = re.search(r'(\d{3,4})\s*(?:°\s*C|\.C|°C|°|C\b)', s)
        if m and 600 <= int(m.group(1)) <= 1400:
            return m.group(1)
    return ''


def limpa_nome(n):
    n = texto(n).replace('–', '-').replace('—', '-').replace('º', '°')
    n = re.sub(r'\s*-\s*\d{3,4}(?:\s*°?C?\s*/\s*\d{3,4})?\s*(?:\.?\s*°?\s*C)(?=\s*(?:-\s*\d+\s*(?:g|ml|kg)\s*)?$)', '', n)   # tira "– 1240.C" do fim
    n = re.sub(r'\s+\d{3,4}(?:/\d{3,4})?\s*(?:\.C|°C)\s*$', '', n)
    n = re.sub(r'\s*-\s*$', '', n)
    return re.sub(r'\s{2,}', ' ', n).strip(' -')


def baixar():
    paginas, i = [], 1
    while True:
        req = urllib.request.Request(API % i, headers={'User-Agent': 'Mozilla/5.0 (catalogo de ceramica)'})
        with urllib.request.urlopen(req, timeout=90) as r:
            total = int(r.headers.get('X-WP-TotalPages') or 1)
            paginas += json.loads(r.read().decode('utf-8'))
        if i >= total:
            return paginas
        i += 1
        time.sleep(1)


def ler_pasta(p):
    out = []
    for f in sorted(os.listdir(p)):
        if re.fullmatch(r'p\d+\.json', f):
            out += json.load(open(os.path.join(p, f), encoding='utf-8'))
    return out


def main():
    prods = ler_pasta(sys.argv[1]) if len(sys.argv) > 1 else baixar()
    itens, vistos = [], set()
    for p in prods:
        slugs = [c['slug'] for c in p.get('categories', [])]
        cat = next((c for c in ORDEM if c in slugs), None)
        if not cat or p['id'] in vistos:
            continue
        vistos.add(p['id'])
        tipo, grupo = CAT[cat]
        nome = limpa_nome(p['name'])
        if tipo == 'm' and re.search(r'esmalte|transparente', nome, re.I):
            tipo, grupo = 'e', 'Esmalte em pó'
        t = queima(texto(p['name']), texto(p.get('short_description')), texto(p.get('description')), grupo)
        slug = p['permalink'].rstrip('/').split('/')[-1]
        itens.append({'g': tipo, 'k': grupo, 'c': (p.get('sku') or '').strip(), 'n': nome, 't': t, 'u': slug})
    itens.sort(key=lambda x: (x['g'], x['k'], x['n'].lower()))
    out = {'fonte': 'Arte Brasil Cerâmica', 'site': 'https://artebrasilmateriais.com.br', 'base': BASE,
           'atualizado': time.strftime('%Y-%m-%d'), 'itens': itens}
    dest = os.path.join(AQUI, 'artebrasil.json')
    with open(dest, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    cont = {}
    for x in itens:
        cont[x['k']] = cont.get(x['k'], 0) + 1
    print(len(itens), 'itens ->', dest)
    for k, v in sorted(cont.items()):
        print('  ', k, v)


if __name__ == '__main__':
    main()
