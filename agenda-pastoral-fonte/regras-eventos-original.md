# Agenda Pastoral Familiar — Regras de eventos (hierarquia, público, visibilidade, convidados, local e permissões)

Documento de especificação para implementar na Agenda Pastoral Familiar (repo `marceloratto/cifrAmem`).
Público do app: pessoas que usam pouco o celular — a tela precisa ser simples e o resumo final muito claro.

---

## 1. Hierarquia (organograma)

Árvore de unidades, de baixo para cima:

1. Pastoral (dentro de uma paróquia)
2. **Paróquia** (nível a incluir — sem ele faltam filtros)
3. Decanato (reúne paróquias)
4. Diocese (reúne decanatos)
5. Região (reúne dioceses)
6. Coordenação nacional (Brasil)

Papéis (níveis de pessoa):
- Agente
- Coordenador de pastoral
- Coordenador de decanato
- Coordenador diocesano
- Coordenador regional
- Coordenador nacional
- Administrador do sistema

Regras do cadastro:
- Uma pessoa pode ter **vários papéis** ao mesmo tempo (ex.: agente numa pastoral e coordenadora de decanato).
- Cada papel tem **data de início e de fim** — quem saiu do cargo deixa de ser convidado automaticamente.
- Modelo conhecido como controle de acesso **por papel e por escopo** (papel = o que a pessoa é; escopo = em qual unidade).

---

## 2. As perguntas de todo evento (campos separados)

### 2.1 O quê e quando
- Nome, data, horário de início/fim.
- Caixa "Horário a confirmar" (exibir em destaque como estimado).
- Evento de vários dias: início/término próprios em cada dia (já definido antes).

### 2.2 Onde
- Tipo: **Presencial / On-line / Híbrido**.
- Local escolhido de uma **lista de locais cadastrados** (paróquia, salão, casa de retiro…), com endereço e mapa — não texto livre.
- Campo "Sala ou observação" (ex.: "Sala 2, entrada pela secretaria").
- Caixa "Local a confirmar".
- **Link on-line** só aparece para convidados.
- **Casa particular**: endereço só aparece para quem marcou "Vou" (nunca em evento aberto).
- Cadastro de local novo: só coordenador ou administrador; avisar quando o nome for parecido com um existente (evitar "Salão paroquial" / "salão da paróquia" / "Salao NSAD").

### 2.3 Organizado por (a "casa" do evento)
- Uma unidade da hierarquia (pastoral, paróquia, decanato, diocese, região, nacional).
- Só aparecem as unidades que a pessoa coordena (ou abaixo delas).
- **Co-organização**: opção "Organizar junto com outra unidade" — permite escolher unidades **do mesmo nível** (ex.: dois decanatos juntos).

### 2.4 Para quem (público-alvo)
Duas escolhas combinadas:
- **Abrangência**: a unidade organizadora inteira **ou** uma seleção de unidades abaixo dela (ex.: "Escolher decanatos" → marcar 1, 2 ou mais).
  - Regra: a abrangência **nunca pode ser maior** que a unidade organizadora.
- **Níveis**: caixinhas (Agentes, Coord. pastoral, Coord. decanato, Coord. diocesano, Coord. regional).

Exemplo: Diocese de Nova Iguaçu organiza → abrangência: Decanatos São José e Santo Antônio → níveis: agentes e coord. de decanato.

### 2.5 Quem pode ver (visibilidade)
- **Todos da agenda** (missa, encontro de casais, festa).
- **Só o público acima** — **padrão**.
- **Só convidados** (reunião fechada).
- Aviso de segurança: ex. "Evento fechado com mais de 50 pessoas, confere?".
- Coordenadores da unidade organizadora sempre veem o evento, mesmo sem serem convidados.

### 2.6 Convidados (lista nominal)
- Gerada **automaticamente** a partir do público-alvo.
- Pode **incluir** nomes à mão (assessor eclesiástico, casal palestrante) e **retirar** nomes.
- Retirada registra quem retirou; ninguém é avisado da retirada.
- **Lista viva até o dia do evento** (coordenador novo entra; paróquia que mudou de decanato atualiza); **congela depois** do evento para não bagunçar a presença.
- Só convidado vê o botão "Vou" e conta na presença.

### 2.7 Janela de confirmação (obrigatória antes de criar)
Depois das seleções, ao tocar em "Criar evento", abre uma janela "Confira antes de criar" mostrando **exatamente o que foi escolhido**:

1. **Resumo discursivo** (texto corrido, gerado a partir das escolhas), ex.:
   > "A Diocese de Nova Iguaçu está marcando a Reunião de coordenadores de decanato no domingo, 14 de março de 2027, das 19h30 às 21h30, no salão da Paróquia N. Sra. do Amor Divino (sala 2). Serão convidados os coordenadores de decanato dos decanatos São José e Santo Antônio, além do Pe. João e do Casal Silva. O evento só aparece para os convidados e para a coordenação diocesana. Os agentes e as outras pastorais não vão ver."
   - Sempre dizer também **quem NÃO vai ver** quando a visibilidade for restrita.
   - Mencionar "horário a confirmar" / "local a confirmar" quando marcados.
2. **Convidados (N)**: agrupados por unidade, com contagem, + "Incluídos à mão" + "Retirados" (se houver); "Ver todos os nomes".
3. **Também podem ver, sem convite (N)**: quem visualiza sem ser convidado (coordenação da unidade organizadora, unidades acima, administrador; em evento aberto: "Todos da agenda").
4. **Podem editar**: lista de quem edita.
5. Botões: **"Voltar e corrigir"** e **"Criar evento"**.

A mesma janela aparece ao **salvar uma edição** que mude público, visibilidade, convidados, data, hora ou local — mostrando o que mudou.

---

## 3. Permissões — editar e apagar

Escada: **ver ⊂ confirmar ⊂ editar ⊂ apagar**.

### Quem pode criar
- Só na unidade que coordena ou abaixo dela (coord. de decanato não cria evento "da diocese").
- Agente não cria evento oficial (no máximo sugere).

### Quem pode editar
- Quem criou.
- Coordenadores da **unidade organizadora** (evento não fica preso se quem criou sair).
- Coordenadores das unidades **acima**.
- Administrador.
- **Co-organizadores** nomeados: editam horário/local, mas **não** público nem visibilidade.
- Coordenadores das unidades que são só **público** (ex.: os decanatos convidados pela diocese) **não** editam, a menos que sejam incluídos como co-organizadores.

### Quem pode apagar
- Quem criou — **só enquanto ninguém confirmou "Vou"**.
- Depois de haver confirmações: só coordenadores da unidade organizadora ou administrador, e o sistema avisa os confirmados.
- Preferir **"Cancelar evento"**: fica visível como CANCELADO (riscado) para os convidados. Apagar é para erro de cadastro.
- **Evento cancelado permanece na agenda como CANCELADO até que um administrador o apague.** Só o administrador pode apagar um evento cancelado (nem quem criou, nem coordenadores).
  - No evento cancelado: "Vou" desativado, mostrar quem cancelou e quando, e o motivo (opcional).
  - Área do administrador: lista "Eventos cancelados" para revisar e apagar.
- Evento apagado vai para a área do administrador, com quem apagou e quando, e opção de desfazer (regra já existente).

### Transparência
- **Histórico de alterações** no evento (ex.: "Horário alterado por Fulana em 29/11, 14:30 → 15:00").
- **Aviso aos convidados** quando mudar data, hora, local ou houver cancelamento.
- Botões Editar/Apagar só aparecem para quem pode.

---

## 4. Exibição no cartão do evento

Linha fixa:
> Diocese de Nova Iguaçu · Para: Coord. de decanato · Restrito

- Evento de unidade superior aparece na agenda das unidades do público com a marca "da Diocese" (ou da unidade organizadora).
- Num toque: lista de convidados com contagem ("18 convidados · 12 vão").

---

## 5. Janela "Novo evento" (ordem dos blocos)

1. O quê e quando
2. Onde
3. Organizado por
4. Para quem (abrangência + níveis)
5. Quem pode ver
6. Convidados (contagem + incluir/retirar)
7. Quem pode editar (+ incluir co-organizador)
8. Botão "Criar evento" → abre a janela de confirmação (item 2.7)

### Simplificação recomendada: modelos de evento
Para não assustar quem usa pouco o celular:
- Modelos prontos: "Reunião de coordenação", "Encontro aberto", "Formação de agentes"…
- O modelo já vem com público e visibilidade marcados; a pessoa preenche só nome, data e local.
- Blocos avançados (4 a 7) ficam **recolhidos** ("Mais opções").
- Prioridade 1 de implementação: **modelos + resumo claro no final**.

---

## 6. Riscos conhecidos (checar na implementação)

1. Janela longa demais → modelos e blocos recolhidos.
2. Confusão entre "Para quem" e "Quem pode ver" → padrão "Só o público" + resumo.
3. Evento fechado que devia ser aberto (ou o contrário) → aviso de confirmação.
4. Cadastro/organograma desatualizado → papéis com data de início/fim; manutenção periódica.
5. Lista viva vs. congelada → viva até o dia, congela depois.
6. Constrangimento ao retirar convidado → retirada silenciosa, com registro.
7. Locais duplicados → cadastro restrito e alerta de nome parecido.
8. Endereço de casa particular exposto → só para quem marcou "Vou".
9. Eventos de várias unidades → co-organização do mesmo nível, ou organização pela unidade de cima com abrangência parcial.

---

## 7. Relação com as agendas (camadas de cor do calendário)

### Decisão: agendas simplificadas
O app é só para quem é da Pastoral Familiar, então:
- **Sem o prefixo "PF ·"** em nenhuma agenda.
- **Sem agenda paroquial geral** (missas, secretaria etc.) — só confunde.

Agendas finais: **Paróquia · Decanato · Diocese · Regional · Brasil (CNPF) · Particular (só eu vejo)**.

### Migração (fazer nesta ordem)
1. Revisar os eventos que estão hoje em "Paróquia (geral)": manter só os que interessam à PF; apagar os demais.
2. Mover todos os eventos de "PF · Paróquia" para "Paróquia (geral)" — por script, trocando o identificador da agenda (não recriar à mão).
3. Conferir que nenhum evento ficou em "PF · Paróquia" e apagar essa agenda.
4. Renomear "Paróquia (geral)" para **"Paróquia"**; subtítulo passa a ser a paróquia da pessoa (ex.: "N. Sra. do Amor Divino").
5. A agenda "Paróquia" passa a seguir todas as regras deste documento (organizador = coordenação paroquial da PF; público, visibilidade, convidados, edição).
6. Renomear as demais: "PF · Decanato" → "Decanato", "PF · Diocese" → "Diocese", "PF · Regional" → "Regional", "PF · Brasil (CNPF)" → "Brasil (CNPF)".
7. Escolher a cor final da agenda Paróquia (a marrom da antiga geral ou a azul da antiga PF · Paróquia).
8. Atualizar a ajuda do app e qualquer texto que cite "PF ·" ou "Paróquia (geral)".

Evento da paróquia que interessa à PF (festa do padroeiro com barraca da PF, missa das famílias): a PF cria na agenda Paróquia, normalmente com visibilidade "Todos da agenda".

### Regras gerais
Princípio: **agenda = nível de quem organiza** (cor + filtro de exibição). As regras de visibilidade/convidados/edição continuam por evento.

- A agenda do evento é definida **automaticamente** pelo campo "Organizado por" (não é escolhida à mão).
- Marcar/desmarcar uma agenda **só mostra ou esconde** na tela daquela pessoa — nunca dá acesso a eventos que as regras não permitem.
- Subtítulo personalizado com a unidade da pessoa (ex.: em "Decanato": "Decanato São José"); quem tem papéis em várias unidades pode ter uma agenda por unidade.
- Filtro extra **"Onde sou convidado"** (ou selo "Convidado" no cartão), porque a agenda diz "de quem" e não "para quem".
- **Particular**: fora das regras; ao escolher, esconder os blocos Para quem, Quem pode ver, Convidados e Co-organizador.
- **Co-organização entre níveis diferentes** (ex.: diocese + região): o evento vai para a agenda do **nível mais alto**.
- **Cancelados** ficam na própria agenda, na mesma cor, riscados, até o administrador apagar.
