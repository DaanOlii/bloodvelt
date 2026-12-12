## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Planejamento vigente: seis raças iniciais em três nações (Humanos/Celestiais, Orcs/Infernais, Anões/Elfos). Três corpos masculinos Orc já produzidos para laboratório, futuros femininos e demais raças ainda pendentes. Escolhas de classe por raça e restrições de equipamento por corpo estão em estudo; não transformar sugestões em regras aprovadas. Transmogs cosméticos, sem atributos extras. A adaptação de equipamento entre corpos será testada com VeltFit antes da decisão final. Não há integração desses personagens no jogo principal ainda.

---

# Bloodvelt — Game Design Document

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Direção vigente: fantasia medieval estilizada detalhada, coerente com o patrulheiro e a quarta referência de 10/12 (humanoides infernais estilizados), sem copiar arte externa, sem fotorrealismo ou simplificação geométrica grosseira. Seis bases anatômicas independentes: Humano, Orc robusto único, Infernal, Celestial, Anão, Elfo. Concluir Orc primeiro, depois humano próprio, demais em ordem a definir. Tripo seletivo para geometria; nenhuma despesa automática. Retarget de animações autorizadas, materiais/texturas e equipamentos modulares ajustados por anatomia. Manter 360°, desempenho e LOD; se navegador comprometer significativamente qualidade, fluidez ou mobile, apresentar evidências e alternativas antes de decidir migração.
Planejamento aprovado, não implementação: nações em pares humano/celestial, orc/infernal e anão/elfo; nomes e lore pendentes. Todas as classes acessíveis a todas as nações; duas classes de lançamento limitado ainda sem nomes. Três raças futuras reservadas; vampirismo/licantropia adquiridos de humanos. Cosméticos e transmogrificação sem vantagem paga, drops de masmorras difíceis com raridade, shop cosmético; construção residencial modular em instâncias individuais como ideia futura. NPCs aleatórios coerentes (seed/presets, função e equipamentos), personalização controlada de traços para jogadores. Beta fechado inicial de 100 contas autorizadas após testes internos; simultâneos ainda a definir, expansão gradual por métricas/capacidade/moderação.

Consulte [SESSION_2026-12-10.md](SESSION_2026-12-10.md) e [PROMPT_RETOMADA_2026-12-11.md](PROMPT_RETOMADA_2026-12-11.md). O histórico abaixo permanece intacto; em conflitos de estado e prioridade, este registro tem precedência.


## Atualização prioritária — sessão de 07/12/2026 (Fortaleza), etapa 55.2E

Este registro substitui instruções anteriores conflitantes sobre o estado atual, sem apagar o histórico. Versão oficial conhecida: v0.54.0, `f0e55cb70307f19315bd0a2fad8b9a6318cfb775`. Checkpoint local de código preparado; execução do commit e hash ainda não confirmados. Nenhuma nova tag ou push confirmado.

- 55.1: quatro meshes auxiliares do pack04 sem material ocultadas do catálogo; fontes preservadas; correção de foco de teclado no VeltStudio. Consolidação do manifesto ainda pendente.
- 55.2B–D.4: projeção, rotação, minimapa e controles; a camada Canvas2D experimental provocou regressões de foco, zoom, animação, sobreposição e desempenho. Abordagem abandonada.
- 55.2D.5: integração da câmera ao Phaser por `worldCamera.ts`; retirada da camada experimental do código ativo; usuário aprovou funcionalmente a entrega. Sem novo cenário de teste.
- 55.2E: ordenação visual e seleção por profundidade; usuário observou pedras/troncos com sobreposições/colisões a revisar e NPCs sem animações. Não considerar resolvidos.
- Validação local de encerramento: ESLint e build aprovados; 153 módulos, 2,90 s, JS 2563,45 kB, gzip 566,57 kB; aviso de chunk >500 kB. Não há nova medição de FPS/mobile.
- Staging confirmado por captura: sete arquivos, 732 inserções e 158 remoções; `git diff --cached --check` sem saída. Arquivos: `client/src/components/CreatorStudio.tsx`, `client/src/game/GameCanvas.tsx`, `client/src/game/ambientClassification.ts`, `client/src/game/continuousTerrain.ts`, `client/src/game/isoProjection.ts`, `client/src/game/scenes/WorldScene.ts`, `client/src/game/worldCamera.ts`.
- Recursos não rastreados em `client/public/game/sprites/ambiental-ativo/`, `ambiental-v1/`, tilesets antigos e outros diretórios: inventariar e preservar cópia recuperável. O commit seletivo não constitui backup integral. Não executar `git clean`.
- Histórico Python Blender de 07/12 não exportado nesta sessão; confirmar se houve comandos novos e preservar snapshots existentes.
## Controles e arquitetura vigentes

Rodinha mantida + arraste: rotação livre 360°, sem tecla auxiliar, sentido acompanha o mouse; scroll: zoom; ângulo persistente inclusive após F5; R restaura. Botão direito mantido: seguir cursor; clique rápido: contextual; esquerdo: clique/seleção; WASD/setas: movimentação; Shift: corrida; Espaço: pulo; C: agachamento. Minimapa acompanha orientação; VeltStudio não deve congelar o personagem. Preservar coordenadas canônicas, IDs, mapas, âncoras, colisões e dados locais. Usar o cenário existente como único ambiente de validação; não criar cenas ou camadas experimentais paralelas. Codex reservado a refinamentos/emergências, não desenvolvimento ordinário. Tripo: 3.160 créditos preservados, não gastar sem aprovação.
## Próxima etapa prioritária — 55.2F.1 (retomada 08/12/2026)

1. Conferir HEAD, status, staging, resultado do commit e cópia recuperável dos recursos não rastreados; confirmar estado real antes de alterações.
2. Auditar modelos ambientais originais, IDs, manifestos, fontes FBX/Blend, materiais, dimensões, âncoras, uso e proveniência. Referência anterior: 1.348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens e manifesto.
3. Priorizar árvores, pedras, troncos e estruturas. Proposta inicial: 1–8 perspectivas conforme assimetria; grama/flores reaproveitar quando possível. Renderizar lote pequeno no Blender e validar diretamente em Veltúria antes de ampliar. Preservar estética HD estilizada, escala e IDs.
4. Integrar perspectivas, revisar colisões/âncoras, recuperar animações NPC investigando regressão antes de recriar sprites, medir desempenho e memória. Sombras ambientais projetadas somente após câmera/ambiente. Limpeza segura em paralelo, conforme AGENTS.md.

---

**Versão documental:** 0.2 (consolidação inicial do desenvolvimento)
**Data:** 30/11/2026
**Estado:** planejamento conceitual consolidado; ambiente local preparado; implementação ainda não iniciada.

Este documento consolida as decisões de design disponíveis na minuta anterior e nas decisões posteriores até 30/11/2026. Não representa código implementado, versão jogável ou especificação matemática definitiva. Em caso de divergência, prevalece a última decisão aprovada. Exemplos numéricos não explicitamente aprovados são parâmetros provisórios. As lacunas estão no final.

## 1. Visão do produto

Bloodvelt é um RPG multiplayer persistente para navegador, de fantasia sombria, inspirado no formato de progressão de BiteFight e, em seu sistema de decisões narrativas, no princípio de escolhas e consequências de Cyberpunk 2077. Universo Velt, capital principal Veltúria, personagens, conteúdo e identidade próprios. Nome anterior: BloodClash. Compatibilidade planejada com navegadores de PC e celular. Referências externas são apenas inspirações, nunca modelos a copiar. Competitividade e profundidade acima da extravagância visual.

Pilares: evolução individual; combate estratégico automatizado; exploração regional; economia e profissões interdependentes; liberdade racial e social; cooperação e competição entre clãs; narrativa individual, institucional e mundial. A monetização deve privilegiar conveniência e progressão sem vender superioridade competitiva ou acesso ilimitado a conteúdos restritos.

## 2. Mundo, mapas e deslocamento

- Interface híbrida de menus e mapas interativos: mundo → região → cidade/quadrante → local ou estabelecimento. Exploração local jogável em 2D, com movimentação do personagem, NPCs, criaturas, colisões e transições; viagens regionais com cronômetro continuam previstas. Referências de apresentação: Pokémon Crater, Margonem e acabamento ambiental de Age of Empires 2D. A perspectiva e os tamanhos de tiles e sprites serão definidos no protótipo.
- Estrutura inicial: quatro regiões raciais e duas neutras. Cada região pode ser ampliada; regiões neutras divididas em quadrantes conquistáveis independentemente. Quantidade e geometria ainda abertas.
- Viagens a pé ou montadas, rota animada e cronômetro. O servidor registra horários; viagens podem continuar offline. Estamina do personagem e da montaria são independentes, com recuperação, consumíveis e limites próprios.
- Eventos aleatórios dependem de região, ambiente e raridade; alguns opcionais, outros inevitáveis. Mapas podem exibir camadas políticas, de segurança e de atividades legais/clandestinas.
- Dia/noite, fases lunares e eventos ambientais influenciam raças e oportunidades sem exigir disponibilidade em horários específicos do mundo real.

### Interface e direção artística

- Interface desktop com painel esquerdo de personagem e navegação, mapa central, painel direito de equipamentos, inventário e bolsa de consumíveis. Conteúdo central adicional abaixo do mapa com rolagem.
- Barras horizontais de Vida e Mana (sem esferas), indicadores compactos de Vigor, Estamina, Concentração e recurso racial quando aplicáveis; habilidades configuráveis para combate automático.
- Minimapa, painel de alvo com nome, nível, vida e hostilidade, registro de combate compacto e expansível, balões de diálogo sobre NPCs.
- Painel unificado de desenvolvimento com atributos, habilidades, talentos e profissões, preservando suas regras independentes.
- Fantasia medieval sombria, cores sóbrias, acabamento em bronze envelhecido e efeitos controlados. Identidade regional própria. Equipamentos reconhecíveis no sprite por aproximação visual, sem exigir reprodução exata da ilustração do item. Implementar primeiro personagem e equipamento básico visível, depois peças e variações, por último auras discretas por raridade e efeitos. Sem excesso de partículas ou ornamentos. Configurações gráficas não devem proporcionar vantagem competitiva.
- Mobile: interface responsiva, painéis retráteis, controles por toque, mesma conta e servidor. PWA como possibilidade futura.
- Cidades: limite inicial de 15 outros jogadores visíveis por cliente, além do próprio personagem. Área de interesse (AOI) com prioridade para interação direta, grupo, confrontos, clã, amigos e proximidade; em zonas de risco não ocultar adversário capaz de atacar. Limite visual não equivale à capacidade total do servidor; validar em testes.

## 3. Personagem, raças e atributos

Todos começam humanos. Missões de progressão substituem tutorial separado. A partir do nível 15, requisitos e missões regionais permitem tornar-se vampiro, lobisomem, infernal ou consolidar a humanidade. Contaminação e transformação podem ocorrer progressivamente; o processo e suas consequências dependem das escolhas. A raça não define moralidade.

| Raça | Identidade | Ramos raciais | Recurso/manifestação |
|---|---|---|---|
| Humano | Adaptabilidade, Vontade Inabalável | Disciplina, Resiliência, Conhecimento | Determinação; Transcendência Humana |
| Vampiro | Sangue Imortal | Hemomancia, Vitalidade, Predação | Essência Sanguínea; Despertar Ancestral |
| Lobisomem | Instinto Primordial | Ferocidade, Resistência, Instinto | Fúria; Forma Bestial |
| Infernal | Pacto Abissal | Devastação, Corrupção, Domínio | Essência Profana; Ascensão Infernal |

Vampiros possuem vantagens noturnas e vulnerabilidade sagrada; lobisomens têm influência lunar e vulnerabilidade à prata, mantendo compatibilidade mágica; infernais relacionam-se com corrupção, essência profana e locais consagrados. Humanos desenvolvem disciplina e resistência. Estados raciais automáticos configuráveis e aprimoráveis. Eventos raros: eclipse, Lua de Sangue, Convergência Abissal (nomes conceituais).

Mudança racial normalmente indisponível, exceto Relíquia da Origem: preserva nível, ouro, inventário, propriedades e profissões, substitui características raciais. Requisitos finais de mudança a definir.

### Atributos

Oito primários, iniciando com 5 cada (40 no total): Força, Constituição, Destreza, Agilidade, Inteligência, Sabedoria, Percepção e Sorte. Um ponto livre por nível. Eventuais pontos extras de missões especiais devem ser raros e limitados.

Secundários: ataque físico/mágico, chance/dano crítico, penetração física/mágica, defesa física/mágica, bloqueio, esquiva, resistência crítica, tenacidade, precisão, iniciativa, velocidade de ataque.

Especiais: roubo de vida, regeneração, redução de cura, reflexão, resistências/amplificações elementais, eficiência de cura, redução de recarga, resistência a sangramento e veneno. Tipos de dano previstos: físico, fogo, gelo, elétrico, sagrado, sombra, sangue, veneno e profano.

Limites rígidos para estatísticas sensíveis e retornos decrescentes seletivos. Excesso bruto pode ser armazenado, mas não aplicado. Interface informa limite; administração configura parâmetros. Vida e ataque evoluem conforme curvas de progressão, sem teto absoluto conceitual. Relíquia da Redefinição redistribui pontos manuais; alternativas e recargas finais a definir.

## 4. Classes e árvores de talentos

Árvores independentes: racial no nível 15, classe no 20 e universal no 30; moedas e redefinições próprias. Pontos tornam-se mais difíceis de obter. Escolher ramo principal bloqueia os outros até concluir a rota principal; depois há dois pontos adicionais para ramos restantes. Bifurcações excludentes e talentos finais. A árvore universal já foi discutida conceitualmente; cardinalidade e nomenclatura finais devem ser reconciliadas antes da implementação.

Todas as raças podem utilizar todas as classes. Todas as classes devem ter viabilidade solo, habilidades básicas de recuperação e três especializações. Armas podem ser incompatíveis, compatíveis ou especializadas; pontos secundários não concedem acesso automático a outras afinidades.

| Classe | Especializações | Mecânica de classe |
|---|---|---|
| Guerreiro | Berserker, Duelista, Mestre de Armas | Ímpeto Marcial |
| Guardião | Fortaleza, Vingador, Sentinela | Ímpeto Defensivo |
| Assassino | Executor, Sombras, Venenos | Pontos de Oportunidade |
| Atirador | Precisão, Caçada, Armadilhas | Foco |
| Mago | Elementalismo, Domínio Arcano, Controle | Ressonância Arcana |
| Templário | Julgamento, Restauração, Consagração | Convicção |

Supremas por ramo, respectivamente: Ira Suprema / Duelo Perfeito / Arsenal Supremo; Bastião Eterno / Vingança Suprema / Domínio Absoluto; Sentença Final / Sombra Mortal / Peste Silenciosa; Tiro Perfeito / Caçador Supremo / Campo Mortal; Cataclismo Elemental / Supremacia Arcana / Prisão Arcana; Juízo Final / Graça Eterna / Santuário.

Afinidades: Guerreiro usa arsenal físico variado; Guardião privilegia escudos, armas de impacto e hastes; Assassino armas leves, lâminas e venenos; Atirador arcos e bestas; Mago catalisadores arcanos; Templário armas e catalisadores sagrados. Especialização determina os bônus específicos. Templários de qualquer raça podem usar energia sagrada sem sofrer dano próprio por isso.

Afinidade elemental é passiva, condicional e própria da especialização principal, não um sistema universal de manipulação elemental por equipamento. Ativação automática, duração por tempo/ataques, recarga após término, sem acumular ou renovar. Magos mantêm manipulação ativa exclusiva; Elementalismo escolhe fogo, gelo ou eletricidade. Templários usam sagrado de formas distintas. Efeitos exatos e parâmetros por ramo devem ser registrados na ficha técnica.

Redefinição de classe por NPC com ouro ou pagamento, compartilhando limite de uma vez por sete dias; preserva progressão geral, devolve pontos pertinentes e desequipa itens incompatíveis. Redefinição de especialização separada ainda requer especificação final.

## 5. Combate e recursos

Combate automático no servidor com estratégia configurada: prioridades, condições de uso, habilidades, consumíveis, posicionamento. Pode ocorrer offline conforme regras do mundo. Distâncias abstratas curta/média/longa; deslocamento com custos e recargas evita perseguição ou fuga infinita. Resistência crescente a controle sucessivo é diretriz de balanceamento. Um motor compartilhado para todas as modalidades, com parâmetros específicos quando necessários. Bônus idênticos de ataque/defesa não acumulam integralmente: prevalece o mais forte; escudos têm teto de absorção, reduções de defesa têm teto coletivo, curas de múltiplas fontes respeitam limites, efeitos raciais idênticos não acumulam no mesmo alvo. Parâmetros e categorias exatas serão testados.

Recursos independentes: Vida, Mana, Vigor (habilidades físicas), Estamina (viagem/coleta), recurso racial e Concentração (narrativa). Mecânicas de classe são independentes da raça. Recuperação natural de vida e recursos de combate em áreas seguras; sem regeneração offline natural em área hostil. Consumíveis e habilidades respeitam suas próprias condições.

Preparação: quatro espaços (arma, armadura, elixir, alimento), um efeito por categoria, duração por tempo ou combates. Alquimia, encantamento, ferraria e culinária fornecem preparações dentro de limites.

PvP: residências, sedes e cidades principais protegidas conforme regras legais. Duelo, arena, guerra oficial, autodefesa e captura autorizada não constituem crime. Derrota não elimina experiência nem personagem; pode causar desgaste e perda limitada de recursos carregados. Equipamento vestido não é saque ordinário. Derrota PvP causa mais desgaste que PvE. Armadura esgotada impede iniciar atividades perigosas, sem impedir reparação ou viagem e sem imunidade à lei.

## 6. Ordem, Submundo e criminalidade

Ocupação é independente de raça, classe e profissão. Cidadãos neutros, Ordem (guardas, soldados, patrulhas, caçadores autorizados) e Submundo (criminosos, contrabandistas) têm rotas e oportunidades distintas.

Crime gera histórico e estado de procurado; temporizadores e gravidade crescem com reincidência e não são apagados ao desconectar. Referências conceituais: intervalo de ataque PK de 5 min e estado criminal inicial de 30 min; ajustes finais pendentes. Guardas, inspeções e patrulhas podem interceptar procurados ou portadores de itens ilegais. Notoriedade extrema pode acarretar perdas agravadas. Cartazes registram último avistamento, recompensa e condição legal.

Mercado normal para cidadãos e autoridades; integrantes do Submundo podem ser reconhecidos e sofrer fiscalização. Mercado Negro para cidadãos e criminosos, vedado a autoridades. Mercador clandestino individual acessível também a autoridades, com riscos. Procedência legal, roubada ou proibida registrada pelo servidor. Autoridades que delinquem sofrem as mesmas sanções mais perda de reputação.

Prisão: multa, desgaste, sentença e confisco de bens ilegais. Fuga tem chance, não garantia, relacionada à gravidade da sentença e nível do personagem; falhar pode agravar pena. Serviços sociais podem reduzir sentença dentro de limites; não devem gerar exploração econômica. Transições Ordem ↔ Submundo exigem missões e reputação, tornam-se mais difíceis conforme histórico e retiram privilégios anteriores, preservando histórico.

## 7. Equipamentos, durabilidade e fabricação

14 espaços de combate: elmo, ombreiras, peitoral, manoplas, cinto, calças, botas, amuleto, brinco, dois anéis, manto, arma principal e mão secundária. Arma de duas mãos ocupa ambas. Equipamentos profissionais, montarias e cosméticos separados.

Raridades: Comum, Incomum, Raro, Épico, Lendário, Mítico, Ancestral. Classificação racial, evento e origem são etiquetas independentes. Atributos fundamentais, adicionais, especiais, efeitos exclusivos e bônus de conjunto; qualidade variável dentro da raridade. Origem por NPC, criaturas, chefes, expedições, eventos, missões, fabricação e mercados.

Conjuntos raciais com efeitos de 2/4/6 peças ativos na raça correspondente. Equipamentos e componentes raciais exclusivos não são vendidos no Shop. Nomes conceituais: Vontade, Sangue Ancestral, Lua Primordial, Ruína Profana.

Refinamento proposto até +15 para atributos básicos, risco crescente, possível regressão em níveis elevados e sem destruição do equipamento de combate. Aprimoramento adicional, gemas e reforço de durabilidade são processos separados. Ferraria, Alfaiataria e Joalheria atuam nos itens correspondentes. Carpintaria é civil/estrutural, não refina armas. Equipamentos de combate podem ser reparados indefinidamente; reparo não elimina progressão. Custos dependem de condição, raridade e refinamento.

Vinculação livre, ao equipar ou ao obter. Identificador único, autoria, procedência, melhorias, desgaste e histórico preservados na transferência. Relíquia da Desvinculação proposta para itens vinculados ao equipar, muito cara, consumível individual e limite de 30 dias por conta; não se aplica a itens vinculados ao obter, ilegais, roubados ou chaves.

## 8. Profissões e economia

Duas profissões principais, uma delas foco. Todas as secundárias podem evoluir integralmente, certificar-se e aprender receitas. Ambas as principais recebem pequena eficiência inata; somente o foco recebe benefícios dos equipamentos profissionais e do conjunto. Troca de foco a cada sete dias, de principal a cada 30 dias, preservando progressão.

Qualificações: Aprendiz (Comum/Incomum), Especialista (Raro/Épico), Mestre (Lendário/Mítico/Ancestral). Exigem nível, missões e reconhecimento institucional. Qualificação inferior não permite coleta ou fabricação de raridade superior.

Equipamento profissional: quatro proteções e uma ferramenta, um benefício individual por peça, sem refinamento, gemas, runas ou encantamento. Velocidade vem do conjunto completo funcional. Raridade predominante por contagem; empate entre grupos de duas peças favorece a maior raridade; cinco raridades distintas favorecem a menor. Peça ausente, incorreta ou quebrada desativa conjunto. Ferramentas têm vida finita e até cinco reparos, com perda de capacidade máxima por reparação; equipamento profissional não é equipamento de combate. Valores de desgaste e reparos de proteção pendentes.

Fabricação exige receita, qualificação, materiais, ferramenta, estação, tempo e estamina. Receita aprendida permanentemente; domínio individual de receita evolui com repetição. Fabricação padrão garantida, qualidade variável conforme domínio, nível, materiais, estação e equipamentos aplicáveis. Autoria permanente.

Fabricação racial exige Mestre, receitas, componentes exclusivos de eventos/expedições e treinamento racial de 100%. Raça própria começa com conhecimento natural 100%; outras exigem missões e evolução. Ao trocar raça, conhecimento natural anterior cai a 20% e nova raça não certificada começa a 80%; três missões para cada raça afetada desbloqueiam evolução, não concedem pontos automaticamente. Certificações permanentes previamente conquistadas são preservadas.

Coleta: recursos comuns/incomuns individuais e amplamente distribuídos; raros ou superiores mais localizados e compartilhados; depósitos finitos, reaparecimento variável, descobertas e riscos contextuais. Componentes exclusivos de raides não são substituíveis por coleta comum. Coleta offline até 60 min/dia compartilhados, 30 min/sessão, sem acumular ou extensão paga; consome recursos normais e interrompe por falta de condições, ameaças ou esgotamento.

Guilda de Artesãos: acesso de profissionais ao quadro de encomendas exige reputação e qualificação; qualquer cliente elegível pode encomendar. Reputação institucional distinta da comercial; avaliações apenas de transações reais, clientes qualificados, medidas contra fraude e repetição artificial. Contrato com materiais e ouro em custódia do servidor, negociação, produção e entrega atômicas; expiração devolve recursos via correio protegido. NPCs ofertam encomendas com orçamento e limites; materiais próprios podem elevar pagamento. Mercado de preço fixo, leilão e comércio direto; taxas como sumidouro de ouro. NPCs compram materiais com orçamento e preço dinâmico. Administração monitora economia.

## 9. Masmorras, raides e acesso regional

Masmorras individuais, duplas ou trios (máximo três); raides de clã com cinco participantes. Raides convencionais de até cinco permanecem como conceito anterior, a confirmar na implementação quanto à distinção de modalidade. Masmorras disponíveis 24 horas; raides em múltiplas janelas programadas, sem iniciar novas raides durante guerras oficiais. Raides em andamento podem terminar; horários e antecedência de bloqueio configuráveis. Limites de chaves e entradas continuam independentes do calendário. Cinco dificuldades: Normal, Difícil, Heroica, Pesadelo e Abissal. Desbloqueio individual sequencial pela conclusão da dificuldade anterior e nível mínimo. Caminhos alternativos, criaturas, elites, minichefes, armadilhas, tesouros, santuários de recuperação limitada e segredos condicionados a atributos. Derrota consome entrada e pode perder espólio não consolidado; checkpoints preservam o já consolidado.

Cada região deverá ter uma raide regional e aproximadamente cinco masmorras distribuídas no território. Acesso à raide exige concluir as masmorras regionais na dificuldade correspondente, vencer a dificuldade anterior da própria raide e satisfazer nível e condições individuais. A quantidade cinco é referência de planejamento, não mapa final.

Limites independentes: obtenção semanal de chaves, estoque simultâneo e entradas por conteúdo. Duas entradas semanais por masmorra, compartilhadas entre dificuldades, como parâmetro inicial aprovado; mesmas duas por raide como parâmetro de referência. Convites não contornam limites. Chaves específicas do conteúdo, convencionais (Normal/Difícil), lendárias (Heroica), míticas (Pesadelo/Abissal); nomes e categorias de chave aprovados conceitualmente, números de obtenção/estoque convencionais pendentes de balanceamento. Chaves não comerciáveis, não desvinculáveis nem vendidas no Shop. Entrada consumida ao iniciar expedição, não durante qualificação; falha/abandono não devolvem; falha comprovada do servidor pode restaurar acesso. Estoque pode atravessar semanas dentro do limite.

### Território soberano NPC

Clã solicita missão ao soberano competente, comprova confiança/reputação, derrota chefe de qualificação com pelo menos cinco membros elegíveis e entrega troféu. Soberano concede decreto institucional e primeira Chave Soberana. Chaves seguintes por missões variadas, chefes/eventos elegíveis conforme regras de origem. Máximo de duas chaves obtidas e armazenadas por semana/raide; primeira chave conta. Uma chave coletiva por entrada; participantes também cumprem limites pessoais. Autorização pode ser suspensa por conflito político; chaves preservadas, porém inutilizáveis até regularização. A chave pertence exclusivamente ao clã e à raide correspondente; fundador, líder ou vice custodiam, com transferências internas auditadas. Não é patrimônio pessoal, saque, moeda ou item de comércio. Política de autorização configurável (centralizada, delegada, consensual) é proposta; dissolução elimina chaves.

### Território neutro

Conteúdos jamais podem ser bloqueados permanentemente por clãs jogadores. Quadrante sem domínio ou sem defesa funcional: guardião natural com dificuldade de qualificação equivalente; derrotá-lo concede chave, sem autorização soberana. Quadrante defendido: derrota dos guardas/patrulhas concede entrada forçada única, sem chave nem autorização, para equipe registrada. Todos os requisitos de nível, dificuldade, masmorras e limites continuam valendo. Detalhar distribuição da chave quando uma equipe derrota guardião natural.

Defesa por jogadores na entrada de raide: cinco contra cinco, todos os dez online, presentes e confirmando individualmente em até cinco minutos. Equipe incompleta cancela evento; pode iniciar outro ou invasores escolherem desafio NPC sem atrasos sucessivos. A expedição de clã possui cinco integrantes; o confronto de acesso 5×5 é distinto da guerra territorial 6×6 e sua regra será revisada na implementação se necessário. PvP de acesso substitui guardas, não conquista quadrante nem destrói fortificações. Hall territorial registra tentativas, participantes, resultado e local. Teto de força das defesas impede bloqueio econômico. Desafios de acesso não gastam entradas antes do começo efetivo da raide.

### Combate coletivo e espólios

Composição livre em masmorras e raides, sem obrigação de tanque/curador; a exigência de tanks é específica das guerras territoriais. Líder define formação; cada jogador configura suas ações e consumíveis. Chefes em fases. Contribuição considera ações úteis, atividade, mecânicas, suporte e sobrevivência, não só dano. Estratégia continua offline conforme condições da expedição. Espólio normal individual; sorteio especial adicional entre classes com pelo menos três participantes elegíveis, ponderado pela quantidade da classe, depois escolha aleatória do integrante elegível. A regra de sorteio especial por classe foi concebida para grupos maiores e será recalibrada para cinco participantes; não aplicar automaticamente os antigos exemplos de grupos de dez. Espólio normal individual permanece. Critério mínimo B de contribuição como proposta de referência aceita genericamente; escala numérica e probabilidade de ocorrência pendentes. Recompensas de raides de clã superiores em conteúdo equivalente, sem monopolizar o melhor poder do jogo. Piedade individual por conteúdo/dificuldade/categoria de recompensa; parâmetros em aberto.

Morte na raide permanece até encerramento, exceto ressurreição por consumível próprio ou aliado. Máximo individual de uma ressurreição; reserva coletiva anterior de duas para cinco jogadores, sujeita a revisão durante a implementação após redução dos grupos; regra antiga de oito a dez descontinuada. Sem renovação entre chefes ou aumento pelo Shop. Raridade do consumível modifica recuperação, não quantidade de usos. Líder autoriza uso com consentimento do proprietário; regras de automação e derrota total pendentes. Menor tempo ativo afeta contribuição e recompensas. Rankings por eficiência, velocidade, sobrevivência e progressão, sem poder automático.

## 10. Clãs, política, guerras e infraestrutura

Quatro regiões raciais com três clãs soberanos NPC cada (12), principal e capitais protegidos; subclãs e clãs jogadores podem obter reconhecimento, missões e alianças. Guerras oficiais administradas pelo servidor/GM. Regiões neutras não subordinadas a soberanos. Domínio de quadrantes independentes; manutenção cresce com expansão. Regras completas de alianças e elegibilidade ainda precisam de especificação.

| Modalidade | Tamanho | Calendário |
|---|---|---|
| Disputa de influência soberana | 6×6 | Duas janelas por semana |
| Guerra de quadrante neutro | 6×6 | Uma janela por semana |
| Defesa de entrada de raide | 5×5 | Independente do calendário |

Dias e horários administráveis, ainda não escolhidos. Guerras territoriais padronizadas em 6×6. Cada equipe exige pelo menos dois tanks com especialização defensiva válida na primeira linha; quatro vagas restantes livres. Segunda linha para alcance médio, terceira para DPS à distância e suporte conforme alcance/função; DPS corpo a corpo não é automaticamente retaguarda. Líder configura formação e cada integrante sua própria estratégia. Critérios exatos de elegibilidade e posição das vagas livres serão definidos na implementação. Durante janelas oficiais de guerra, não iniciar novas raides; masmorras continuam disponíveis. Conquista territorial somente em evento oficial; PvP de acesso não transfere domínio. Clãs com domínio neutro não disputam áreas soberanas menores; devolução de áreas antigas, elegibilidade após perda (30 dias propostos) e prevenção de clãs satélites a detalhar. Clãs pequenos são autônomos em administração, economia e recrutamento; influência não ameaça soberania NPC. Construções de áreas soberanas simples, dificuldade fácil/moderada; quadrantes neutros difíceis e fortificações avançadas, com capacidade limitada por relevância. Disputas regulamentadas não constituem crime automaticamente.

Sede permanente do clã, acessível pela interface, independente do mapa e protegida das guerras: Hall, tesouraria, depósito e instalações institucionais. Níveis e patrimônio principal não são perdidos em derrotas territoriais. QG territorial é posto avançado exclusivo de território neutro, máximo de um ativo por clã, pequenos benefícios locais de manutenção, construção, recuperação e afins, não bônus militares expressivos. Clã vencedor pode incorporar QG se não possuir outro, preservar desativado ou destruir. Fortificações têm integridade, podem ser danificadas/destruídas em guerras oficiais e incorporadas sobreviventes; não podem ser destruídas em confrontos pela entrada de raides. Construções e guardas exigem custo, tempo, materiais e manutenção. Sem reparos durante guerra oficial. Construções podem ser alvos das prioridades configuradas de combate, consumindo ações normais; dano, integridade e destruição são registrados sem animação de desmoronamento em tempo real. Benefícios locais pequenos e proporcionais à integridade: 100% intacta, 1–99% danificada, 0% destruída e benefício desativado. Três representações gráficas por estrutura, atualizadas no mapa após a batalha. Muralha/barricada: proteção; torre: vigilância e alertas; quartel: guardas/patrulhas; portão: acesso e proteção; QG: administração e benefícios locais. Valores, custos e alvos elegíveis finais pendentes. Reparar com materiais e recursos do clã, reconstruir estruturas destruídas; vencedor recebe as estruturas nas condições finais. Carpintaria fornece componentes civis. Sede permanente permanece protegida. Mecânicas de conquista, cerco, declaração, proteção pós-guerra e administração interna serão detalhadas futuramente.

## 11. Residências individuais

Uma propriedade por região, urbana OU selvagem. No mapa inicial de seis regiões, até seis propriedades. Escolha entre locais elegíveis; não precisa corresponder à raça. Urbana segura; selvagem exposta somente a PvE, com risco ambiental conforme criaturas. Construção, melhorias, instalações e defesas próprias: cercas, grades, barricadas, muros, portões e demais estruturas limitadas. Ataques de NPCs danificam/destruem construções; nível conquistado e bens armazenados preservados, funcionamento suspenso até restaurar. Limitar ataques offline e suspender quando inoperante. Frequências e resistência são provisórias.

Melhorias e benefícios aplicam-se exclusivamente à residência correspondente. Jogador precisa viajar até ela para iniciar construção, melhoria ou reparo, com materiais, ouro e tempo próprios. Domínio do quadrante pelo próprio clã concede bônus locais pequenos de produção/recuperação/manutenção; perda do domínio remove apenas bônus. Novo dominante não pode expulsar, tributar arbitrariamente, capturar nem destruir residência. Jogadores não atacam residências.

Não existe transferência residencial preservando evolução. Para mudar dentro da região, retirar bens, abandonar/demolir e construir nova residência no nível inicial; instalações, níveis e investimentos anteriores não migram. Sem transferência paga pelo Shop. Recuperação de materiais de demolição, se existente, exige definição posterior e não implica preservar melhorias.

## 12. Missões e narrativa

Categorias: progressão, secundárias, diárias, semanais, raciais, classe, profissionais, regionais/soberanas, clã, ocultas/especiais. Ordem e Submundo são origens/contextos adicionais. Missões de progressão ensinam funcionalidades naturalmente. Narrativa ramificada transversal, prioritária em secretas, raciais, soberanas, clã, regionais e secundárias; rotina mais objetiva. Não criar categoria separada só para decisões.

Três escopos: individual altera jornada do personagem; institucional altera relações e histórico do clã; mundial apenas por eventos GM previamente roteirizados, testados e com consequências planejadas no mapa, economia e política, podendo introduzir expansões. Consequências de missões não contornam regras de guerra. Diário de Jornada, Crônica do Clã e Crônicas de Velt preservam os respectivos históricos. Confiança com NPC é distinta de reputação institucional.

### Concentração e interpretação

Recurso independente, voluntário, para análise de decisões narrativas. Percepção observa detalhes, Sabedoria interpreta motivações, Inteligência relaciona informações. Atributos não são gastos; definem profundidade possível. Intensidades graduais custam Concentração, compartilhada entre os três atributos. Aprofundar paga apenas diferença; nenhuma análise necessária para decidir. Sabedoria e Inteligência influenciam capacidade máxima como proposta aprovada genericamente. Recuperação natural em segurança, descanso, residência/hospedaria e consumíveis; não durante decisão ativa. Sem restaurar por sair e voltar ao diálogo.

Consequências futuras e probabilidades não são exibidas. Pistas vêm do que o personagem pode observar, nunca uma previsão garantida. Mesmo em profundidade máxima há chance de falha e interpretação equivocada; resultados possíveis: excepcional, sucesso, parcial, falha, falha crítica. Interface não revela categoria do resultado. Repetir análise não sorteia novamente; aprofundar ou usar outro atributo pode complementar ou contradizer sem garantia. Sem Shop que revele desfechos. Atributos, conhecimentos raciais/profissionais e reputação também podem desbloquear opções de diálogo. Clãs podem usar conhecimento institucional para pistas políticas, sem certeza futura.

### Acesso, execução e distribuição

Requisitos configuráveis por missão: nível, raça, classe, especialização, profissão/qualificação, reputação, confiança, atributos, pré-requisitos, conquistas, local, condições ambientais, história e instituição. Visibilidade: disponível, bloqueada conhecida, oculta, inacessível (última pode ficar apenas no servidor). Cadeias podem ramificar, aguardar acontecimentos ou requisitos e não reiniciar decisões passadas.

Quadros públicos nas praças das cidades principais: caça, serviços gerais (não profissionais), procurados e regionais. Quadro na sede permanente dos clãs: missões institucionais e atividades públicas. Mercado Negro oferece as mesmas atividades convencionais elegíveis por acesso clandestino; sem duplicação de recompensa, limites e progresso sincronizados entre quadros. Cidadãos e Submundo podem acessar Mercado Negro, autoridades não; procurado pode se arriscar em praça, sujeito à fiscalização. Entrega por intermediário clandestino quando aplicável. Contratos profissionais exclusivos da Guilda de Artesãos; mestres, palácios, Ordem e contratantes clandestinos mantêm suas missões próprias. Missões secretas não publicadas. Melhorias do quadro de clã podem ampliar conveniência, não limites.

Diário de missões gerencia objetivos conhecidos, estado, prazo e rastreamento sem necessariamente revelar localização exata. Estados: disponível, aceita, em andamento, objetivos cumpridos, concluída, fracassada, abandonada, expirada, suspensa. Limites simultâneos por categoria; valores propostos: progressão 3, secundárias 10, diárias 4, semanais 5, raciais 3, classe 3, profissionais 5, regionais/soberanas 5, secretas 3, coletivas 5 por clã. Missões com prazo seguem tempo real mesmo offline. A mesma atividade pode progredir várias missões ativas; itens entregues são consumidos e não duplicados. Missões de clã pertencem à instituição e são geridas por liderança autorizada; recompensa individual depende de contribuição.

### Recompensas, renovação e fracasso

Recompensas fixas, selecionáveis, variáveis e narrativas ocultas. Ouro, XP, equipamento, materiais, reputação, conhecimento, chaves, títulos e oportunidades conforme natureza. Dificuldade conceitual: simples, moderada, difícil, extrema, excepcional. Renovação periódica (diária/semanal) e dinâmica por acontecimentos locais, sem alterar arbitrariamente narrativa mundial. Contratos individuais, compartilhados, exclusivos disputados e coletivos regionais. Caçadas a NPCs criminosos podem envolver investigação, rastreamento e captura disputada. PvP contra procurados depende de autorização legal.

Limites recorrentes e orçamento regional reservado na aceitação para garantir pagamento; redução em tarefas repetíveis muito abaixo do nível é proposta aceita genericamente. Sem renovação comprável. Missões concluídas no prazo preservam recompensa pendente, salvo se entrega também for objetivo com prazo; excesso de inventário vai ao correio protegido.

Fracasso significa ZERO recompensa da missão, sem recuperar valor integral em nova tentativa. Apenas duas alternativas: nova tentativa com recompensa reduzida, quando permitido, ou encerramento irreversível sem repetição. Histórico de fracasso impede restaurar recompensa abandonando/reaceitando. Recursos normais obtidos pelas atividades são independentes do pagamento da missão. Redução e número de tentativas pendentes.

## 13. Conquistas e títulos

Conquistas reconhecem feitos e trajetória, não são fonte direta de atributos. Categorias de progressão, PvE/PvP, exploração, profissões, economia, raça, expedições, Ordem/Submundo, patrimônio, clã, históricas e secretas. Modalidades progressivas, específicas, secretas, históricas e pioneiras; servidor registra automaticamente. Conquistas institucionais ficam com clã, participantes recebem reconhecimento próprio sem retroatividade para novos membros. Histórico permanece após perda da condição atual; fraude não conta.

Sete raridades comuns ao sistema de equipamentos. Pontos de conquista não comercializáveis nem conversíveis em poder; rankings individuais/coletivos. Recompensas podem incluir equipamentos, armas, acessórios, cosméticos, títulos, troféus, ouro, materiais e missões; sem atributos diretos, inclusive Mítica e Ancestral. Esta decisão substitui proposta anterior de bônus por conquista.

Títulos de combate, raciais, profissionais, regionais, soberanos, notoriedade, expedições, narrativos, históricos e pioneiros. Podem ser permanentes, condicionais, temporários ou exclusivos. Coleção ilimitada, não comercializável/transferível; um exibido individualmente e um institucional por clã. Separação aprovada: título visual livremente selecionável/ocultável e título ativo para bônus, independente do visual. Somente Míticos e Ancestrais podem ter pequenos atributos/benefícios coerentes com feito, não obrigatórios; apenas um bônus de título ativo por vez. Não trocar título ativo durante combate, expedição, atividade profissional ou decisão narrativa em andamento. Privilégios institucionais dependem de cargo/reputação/certificação, não do título visual. Indicadores de crime não podem ser ocultados com título. Títulos históricos não vendidos posteriormente; antiguidade não deve garantir vantagem competitiva. Valores finais em aberto.

## 14. Diretrizes técnicas e arquitetura prevista

- Servidor autoritativo para tempo, combate, deslocamento, recompensas, sorteios, inventário, dinheiro, permissões, chaves, limites e guerras.
- Histórico persistente e auditável para decisões narrativas, clãs, transações, procedência, trocas de custódia, conquistas e ações administrativas.
- Operações econômicas e de consumo de acesso atômicas; prevenção de duplicação e processamento repetido.
- Configuração de parâmetros de balanceamento separada das regras estruturais; ferramenta administrativa com permissões e registros.
- Pistas, resultados internos de análise e ramificações futuras mantidos no servidor, sem envio prévio ao cliente.
- Frontend: React, TypeScript, HTML/CSS, Vite e Phaser; Tiled para autoria de mapas. Backend: Node.js, Fastify, PostgreSQL, Prisma e WebSocket; Colyseus em avaliação antes de decidir a implementação multiplayer definitiva.
- Instâncias de mapa/combate independentes logicamente, sincronização seletiva, reconexão e testes progressivos de carga. Não depender de horários de eventos como solução de desempenho.
- Ambiente local verificado: VS Code, Node.js 24.22.3, npm 11.19.1 (usar npm.cmd no PowerShell), Git 2.56.1, PostgreSQL 17, pgAdmin 4 e Tiled 1.12.2. Banco local bloodvelt_dev criado, porta 5432. Git local e origin configurados; primeiro push pendente. Credenciais fora do Git; usuário de aplicação com privilégios limitados a configurar. Bibliotecas do projeto ainda não instaladas.
- Nenhum protótipo de conversa é código de produção. Esquema de dados, contratos e parâmetros detalhados serão definidos incrementalmente.

## 15. Pendências para especificação, não reabertura de conceitos aprovados

1. Verificar registro detalhado das árvores universais e especializações: quantidade de ramos, talentos, armas por especialização e afinidades passivas, especialmente a do Mago.
2. Curvas de XP/nível, fórmulas de combate, caps, recargas, recuperação, efeitos de ambiente, penalidades e custos. Parâmetros ilustrativos não são compromissos finais.
3. Catálogo de profissões, receitas, itens, materiais, estações, slots de equipamento profissional, desgaste e certificações; regras exatas de conhecimento natural versus certificação racial permanente.
4. Mapa final, nomes, história do universo, identidade visual, distribuição de criaturas, cidades, quadrantes e estabelecimentos.
5. Limites globais de expedições por categoria versus por conteúdo; estoque/obtenção por chave convencional; chaves de guardião natural em equipe, acesso do clã dominante e de aliados; critérios de qualificação por dificuldade e regras dos consumíveis de ressurreição.
6. Administração dos clãs, cargos, alianças, tamanho/elegibilidade, mecanismos contra clãs satélites, conquista inicial, cerco, horários, proteção e manutenção.
7. Catálogo e parâmetros das residências, localizações disponíveis, construção, reparos, limites de ataques e eventual recuperação de materiais na demolição.
8. Detalhes de prazos, recompensas, contratos disputados, orçamento regional, probabilidades de Concentração e limites de missões; valores de títulos ativos.
9. Catálogo de conteúdo de lançamento, escopo mínimo jogável, decisão sobre Colyseus, infraestrutura, modelo de dados, testes, segurança, custos operacionais e monetização específica.
10. Revisão contra as discussões originais, especialmente tabelas numéricas e detalhes finos das etapas anteriores que esta minuta resume. Não considerar esta versão uma transcrição exaustiva das conversas.

## 16. Roteiro de desenvolvimento

O ROADMAP.md é a referência para a ordem de implementação. README.md apresenta o projeto, CHANGELOG.md registra alterações e IDEAS.md guarda ideias sem interromper a etapa corrente. Commits intermediários de segurança; revisão e testes antes de marcar versões relevantes.

Primeiro marco: estrutura React/TypeScript/Vite, interface principal e Phaser; primeiro mapa com personagem, movimentação, colisões e câmera; teste multiplayer cedo com dois clientes; combate autoritativo básico; testes progressivos de capacidade. Expandir sistemas e acabamento conforme a ordem do ROADMAP. Não confundir o protótipo inicial com o escopo completo de lançamento.

**Fim da consolidação documental v0.2.**

## Adendo de design aprovado — 04/12/2026 (etapas 48–49)

O texto v0.2 acima é a base histórica de 30/11/2026, preservada; este adendo atualiza somente a direção artística e o padrão de porte aprovados nesta sessão, sem alterar regras de jogo anteriores.

O novo aventureiro humano sem mochila, de cabelo escuro, roupa verde-azulada e botas marrons, é a referência visual vigente. Estilo 2D de fantasia medieval estilizada, jovem adulto, membros proporcionais e alongados; rejeitar chibi, realismo e semirrealismo. Os 45 PNGs de `client/src/assets/entities/player/animations/` foram substituídos e a calibração foi aprovada pelo proprietário em jogo. Cinco direções-base (E, NE, N, S, SE), com três espelhamentos, nove ações, células de 256 × 256 e ancoragem de pés em 240/256. Preservar os nomes, contagens de quadros e transparência. A mochila fica reservada como equipamento independente. Não há comprovação de produção nativa HD deste conjunto.

O porte do novo aventureiro é a referência dos personagens humanos e NPCs comuns. Variações corporais intencionais e escalas próprias de criaturas e chefes são permitidas. A calibração técnica consta em ART_DIRECTION.md. O editor interno de NPCs é ferramenta de desenvolvimento, não funcionalidade de jogador. Ver CONTINUITY.md para estado implementado.

## Adendo vigente — etapas 49.5–50.7 (04/12/2026)

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

A HUD vigente tem equipamentos (14 espaços) acima do menu esquerdo, mapa central, inventário (40 espaços) no topo direito e abas Chat/Combate abaixo dele. Na barra inferior estão retrato, nome, raça, nível, vida, mana, estamina, quatro consumíveis em 2×2 e oito habilidades preservadas em tela larga; o restante permanece livre. O alvo aparece semitransparente no canto inferior direito do mapa somente quando selecionado. Equipamentos, inventário, consumíveis, habilidades e mensagens são representações de interface, não sistemas completos. A estamina real do Phaser é publicada para React por `playerStatus.ts`; a antiga barra sob o minimapa foi retirada. Vida e mana ainda são fixas. Consumo e recuperação foram confirmados pelo proprietário; cobertura individual de salto e exaustão não registrada.

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Este adendo substitui somente a disposição de interface descrita na seção 2 e atualiza o estado do protótipo, sem alterar as regras históricas de combate, recursos, progressão ou mundo. Os quatro espaços rápidos atuais não definem a capacidade final da bolsa de consumíveis.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

### Regras e planos recuperados

- Água acessível (aprovação recuperada): terreno normal, água rasa com caminhada lenta, água profunda com nado automático e velocidade própria, água bloqueada/decorativa; impedir montaria na água e desmontar com segurança; transição automática ao sair; zonas editáveis no Studio. Correnteza, mergulho, pesca, barcos, combate aquático, estamina aquática e passagens secretas reservados para futuro. Contrato `TerrainKind` existe; execução física não comprovada.
- Clima regional para eventos, futuramente integrado a cabelo, capa, faixa e vestes ao vento.
- Clãs: capacidade I–V de 6/10/15/20/25 incluindo liderança; evolução coletiva da sede permanente independente de perda territorial. Aprovação recuperada de memória, confrontar com histórico integral se disponível. Não alterar regras de guerra ou raide.
- HUD futura: rastreador recolhível de missões/campanhas, calendário, hora do servidor, coordenadas e marcadores no minimapa, efeitos positivos/negativos/debilitantes com duração e stacks, janela de personagem com modelo e slots/atributos. Parte possui interface local; acabamento e sistemas completos não comprovados.

### Divergência de recursos

O pedido de descanso manual recuperado cita vigor; código atual recupera estamina. Preservar independência dos recursos definida na seção 5 até resolução expressa.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Mobile web: aprovado para etapa futura. Primeiro acesso Android pela rede local Vite confirmado por capturas (mapa, personagem, HUD, minimapa); layout desktop exige rolagem e ocupa área útil. Controles touch, FPS, memória e estabilidade não validados. Priorizar paisagem, HUD compacto, menu/chat recolhíveis, toque/joystick, habilidades acessíveis e qualidade adaptativa, preservando desktop.
- Portal oficial com cadastro/login, seleção de personagem e botão Entrar no jogo, solicitando tela cheia mediante gesto; fallback em navegadores que limitam fullscreen. Aplicativos Android/iOS também desejados. PWA e Capacitor são opções técnicas a avaliar, não decisões de tecnologia definitivas. Uma base compartilhada e mesmo mundo/conta/progresso dependem de backend futuro; não há autenticação ou sincronização multi-dispositivo comprovada.
- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.
- Personalização anatômica localizada (barriga, proporções etc.) discutida e explicitamente deixada de lado; não é tarefa atual nem autorização para sliders livres. Preservar decisões anteriores sobre presets.

- Reutilização de movimentos para homens/mulheres e outras estruturas humanoides compatíveis é objetivo; PNGs atuais são do Patrulheiro e não mudam aparência por si só. Novos modelos/vestes exigirão renderização/adaptação. Disponibilidade por classe, arma, habilidade ou profissão é regra futura, não sistema implementado.

Regras de água, clima, clãs e HUD dos adendos anteriores permanecem vigentes.

## Consolidação de encerramento — sessão de 05/12/2026 (Fortaleza)

Este adendo prevalece sobre checkpoints anteriores quanto ao estado atual. Não atribui nova versão ou tag. O proprietário informou que instalou e testou a última atualização e que está tudo OK para prosseguir posteriormente; refinamentos permanecem. Não há saída de build/lint final nem inspeção independente do workspace instalado.

### Biblioteca humanoide
- Conversão V3: 639 FBX de origem, 520 recursos, 1.040 ações para corpo/vestes. Checkpoint final: `projetos/conversao-retarget-v3-20261205-140411-711756/BV3-Checkpoint-520-150028-705050.blend`.
- Exportação interrompida anteriormente por erro OpenImageIO no `_frame.png`; retomada concluída com status 0, 520/520 recursos, 4.160/4.160 folhas, zero pendências. Causa do erro não confirmada.
- Pasta de saída relativa ao laboratório: `sprites/universal_v3_piloto_20261205-152514-538420`. 2.174,05 MiB. Auditorias locais enviadas: `auditoria-final-exportacao-v3.json` e `auditoria-integridade-v3.json`: 4.160 válidos, zero falhas, zero sem canal alfa, 4.160 hashes distintos. Não equivale à inspeção visual de todos os quadros ou verificação de transparência efetiva.
- Manifesto original v0.2.0: 520 IDs, 357 nomes, 32 categorias, 53.480 quadros direcionais, 12 FPS, oito direções, 23 dimensões de folhas, células 256/288/320/352/384/416 px (406/86/18/2/4/4 recursos). Zero edgeFrames registrados. 16 loops e 504 once no manifesto original; política de reprodução deve ser validada por função, sem modificar originais.
- Catálogo unificado entregue: 520 V3 + 46 Patrulheiro legado + 9 Aventureiro = 575 entradas, não necessariamente movimentos semanticamente distintos. Filtros por função/origem, busca, direção, velocidade, loop, quadro e prévia temporária no Patrulheiro em repouso. Movimento encerra teste. V3 local para repouso, andar e correr; fallback legado. Agachar, sentar, levantar e salto preservados. Outros movimentos não vinculados automaticamente a combate/coleta.
- Vite serve PNGs sob demanda exclusivamente em desenvolvimento, caminho `/game/sprites/universal-v3/`; sem duplicar biblioteca. Build de produção mantém movimentos básicos legados; distribuição produtiva/mobile ainda pendente. Preservar manifesto de produção e originais; avaliar licença de distribuição antes de publicar.

### VeltStudio e HUD
- Estrutura aprovada Creator & Game Master: navegação lateral compacta/recolhível; Visão geral, Mundo e mapas, Ambientes, Entidades, Personagens, Animações, Itens e recursos, Missões e eventos, Combate, Economia, Game Master, Diagnóstico, Configurações. Ferramentas futuras indicadas como planejadas; não confundir protótipo com sistemas ativos. Permissões de administração e desenvolvimento separadas futuramente.
- Painel flutuante interno ao navegador, não popup externo; abre desacoplado pelo atalho habitual (`"`), acoplamento pela seta. Preservar ferramentas existentes. Chat fixo, sem cadeado/redimensionamento; painel do jogador à direita, menu abaixo; cabeçalho compacto; priorizar maior área jogável proporcional. Barra de habilidades com nove colunas, inferiores 36 px e superiores 24 px, fundo 50% transparente; consumíveis laterais removidos. Painel animado de montaria retirado da HUD, sistema preservado. Grimório ao lado da mochila; mercado sem atalho, acesso físico na cidade planejado. Foco do mapa mantido até clique externo, sem prisão física do cursor.
- Estamina: recuperação em pé/agachado parado 3/s, sentado 6/s, caminhada normal 1/s; consumo corrida/salto preservado conforme patch. Calibração posterior.

### Ambiental e versionamento
- 12 pacotes adquiridos e organizados em `Biblioteca-Ambiental` no laboratório; 8.610 arquivos e 1.521 FBX conforme inventário relatado; 1.348 entradas no manifesto ambiental V1, 173 variantes Unity, zero duplicidades binárias FBX segundo auditoria relatada. Identidade geométrica e classificação visual pendentes. Licenças CC0 informadas nos relatórios; pacote 02 com texto trocado, confirmação oficial relatada (guardar evidência). Ultimate RPG Pack adiado para conceito de equipamentos; Platformer não adquirir agora. 3.160 créditos Tripo preservados segundo relato.
- `.gitignore` da raiz protege bibliotecas brutas, sprites/renders experimentais, arquivos .blend e backups do laboratório e pacote de auditoria. Último diagnóstico antes dos patches: 110 não rastreados, 17 modificados, zero staging, nenhum não rastreado acima de 10 MiB. Não tratar como estado atual. Último commit conhecido `b0f38bc`; conferir HEAD/remoto/staging novamente.
- Não fazer commit indiscriminado, nem push/tag sem autorização. Ignorar não é backup. Backup independente dos originais, biblioteca exportada e checkpoint final ainda não confirmado. Salvar histórico final Blender datado, scripts e relatórios; revisar build, lint, status e diff; staging seletivo, documentação e commit após autorização.

### Orientação específica deste documento

Estado de implementação: protótipo local de exploração; catálogo e prévia não equivalem a combate, habilidades funcionais, economia online ou administração com permissões. Mercado físico e sistemas de equipamentos são planejamento. Preservar decisões anteriores de água, clima, clãs, mobile e sombras.


## Adendo vigente — 06/12/2026 — etapa 52.3

Ambiente: catálogo de 1348 recursos estáticos de 12 pacotes, seleção por categoria/pacote e posicionamento no VeltStudio. Implementação local, não multiplayer ou persistência no servidor. Novo kit de chão estilizado preserva layout. Futuro: editor de terreno, sombras, iluminação, água e clima; sem declarar funcionalidades futuras implementadas.

Consulte SESSION_2026-12-06.md.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

### Terreno, floresta, interface e sombras
- 52.4A–E: floresta inicial entre setores conectados; tentativa de atlas HD e correção de halos não resolveu as divisões diamante/linhas. Separar apresentação visual da grade lógica Tiled. Terreno contínuo com mistura de estrada/grama por coordenadas de mundo e pincel visual, chunks lógicos 16×16 células e blocos gráficos 512×512; `continuousTerrain.ts`, `worldChunks.ts`. Preservar água, estradas, quatro lotes, colisões, coordenadas, NPCs e pintura salva (`bloodvelt:world:velturia:terrain-paint:v1`). Não reintroduzir bordas artificiais de tiles.
- 52.5C–E: migração biblioteca ambiental ativa e V2/V2.1/V2.2, 39 correções no marco anterior; manter originais e histórico. Catálogo paginado e filtros por categoria/pacote, carregamento sob demanda; não pré-carregar 1348 PNGs. 52.6A chunks e VeltStudio.
- 52.7AB–AB.2: sombras dos personagens e NPCs. Versões iniciais: NPCs sem sombra em qualidade baixa, silhueta pequena e diferença de modelo entre níveis. Revisão final usa a mesma silhueta projetada em todos os níveis, opacidade baixa 12%, média 23%, alta 40%, off sem sombra. Sem círculo de sombra (anel de seleção distinto). Projeção a partir do frame atual, transformada em canvas, suavização 1 px, cache por ator/frame/origem/escala/flip; NPCs próximos da câmera; destruir texturas não usadas. `characterShadows.ts`, `shadowSettings.ts`, `WorldScene.ts`; preservar animações, montagem e preview. Sem sol móvel ainda.
- AB.2–AB.4: configuração fecha ao deslocar por WASD/setas/clique no mapa; fechar HUD do alvo não deve roubar foco; clique no chão desmarca alvo; editor seleciona com dois cliques (400 ms/12 px no patch), posicionamento/confirmação continuam em um clique; botão direito e ESC cancelam seleção; ESC fecha painel. Apóstrofo entra no modo administrador e alterna painel quando ativo; botão Sair desativa modo editor. Fora do editor seleção de NPC permanece um clique. Preservar esses comportamentos e não interceptar digitação em campos. Arquivos `App.tsx`, `GameCanvas.tsx`, `TargetHud.tsx`, `CreatorStudio.tsx`, `WorldScene.ts`.
- AB.3–AB.5: grama inicial parecia pintura; V5 usou referências de folhas; V6 base mais discreta com elementos reais de vegetação, não apenas textura. `forestLayout.ts` distribui árvores comuns/pinheiros, rochas, troncos, samambaias, flores e tufos de modo determinístico, respeitando estrada, água, lotes e colisões. Tufos não bloqueantes com ordenação Y podem cobrir pés. Candidatos do teste 50×40: 121 árvores, 76 rochas/troncos, 420 plantas, 1500 gramíneas (2117 candidatos, não contagem final). 25 IDs verificados. Snapshot forest-v2 recompõe primeiro setor; edições antigas desse setor não migradas, mas snapshot forest-v1/legado preservado; demais setores preservam IDs/posições. Nunca limpar localStorage.
- AB.6: integração visual para retirar efeito de figurinha: sombra suave de contato e manchas difusas de copa, textura compartilhada, sem PNG novo; segue qualidade, off desativa, acompanha movimentação/escala/remoção no editor, sem colisão ou seleção. Não é projeção de silhuetas ambientais completa.
- Referências verificadas em WorldScene.ts do ZIP de diagnóstico B12: `bloodvelt-terrain-grass-continuous-v6.png`, `bloodvelt-terrain-dirt-continuous-v3.png`, `bloodvelt-terrain-stylized-v4-hd.png`, `bloodvelt-terrain-stylized-v1-iso.png`, em `client/public/game/tilesets/`. V6 é nova dependência não rastreada na captura. Preservar anteriores localmente; não adicioná-los indiscriminadamente ao Git. Conferir referências do código atual antes de staging.
### Registros, backup e pendências
- Todos os caminhos abaixo são relativos a LAB/historico_ambiental: `publicacao_pack02_20261206-222312-686652`, `publicacao_opacidade_4x_20261206-232620-962452`, `classificacao_auxiliares_20261206-233701-557735/malhas_auxiliares.json`, `sessoes_python/sessao_20261206-234404-773269.txt` (169 comandos, 22784 caracteres informados), `backup_encerramento_20261206-234539-118927/ambiental-ativo` (1348 PNGs, 0 divergências) e `/scripts` (cópia realizada, hashes dos scripts não conferidos). Mesmo disco, não backup externo. Histórico disponível do console principal, não saídas completas ou instâncias fechadas. Cena experimental não precisa salvar. Preservar relatórios, originais e snapshots.
- Auxiliares: `Grass_1_Mesh` bva-04-aa9275458aea4e3fef7d; `Grass_1_SingleSided_Mesh` bva-04-7751ce8f8979f6534a42; `Grass_2_Mesh` bva-04-76c4242f0e79f859b4e2; `Grass_2_SingleSided_Mesh` bva-04-764090b147cd52339461. Registro externo classification=auxiliary_mesh, reason=original_sem_material, preserve=true; não aplicado ao manifesto/catálogo. Amanhã integrar filtro de posicionamento sem invalidar entidades salvas, oferecer acesso auxiliar separado se pertinente.
- Opacidade IDs: Cobweb bva-11-2b33fb8b19a119fe18e0; Flower_1 bva-12-313799c60f4172b14a1a; Rice_1 bva-12-c22b3464432ea4442b70. Não confundir Flower_1 pack02.
- Git: seis modificados: manifest.json ativo, App.tsx, CreatorStudio.tsx, TargetHud.tsx, GameCanvas.tsx, WorldScene.ts. Novos: characterShadows.ts, forestLayout.ts, shadowSettings.ts, grama V6, scripts e JSONs ambiental_v2. Revisar diff/staging, licenças e dependências antes de publicar. PNGs ativos são não rastreados (não necessariamente ignorados); manter fora do Git enquanto procedência pendente e documentar restauração via backup, não afirmar clone autossuficiente. ZIPs/LEIA-ME antigos e renders experimentais não devem entrar por acidente. Não apagar originais, backups ou localStorage. Não mudar .gitignore sem revisão.
- Encerramento ainda pendente: confirmar lint final, instalar docs, revisar staging, commit autorizado, tag v0.54.0 se aprovada, push se autorizado e verificação remota; registrar hash/tag/resultados reais. Cópia externa recomendada. Não iniciar novas funcionalidades hoje.
- Próxima sessão: primeiro checar fechamento efetivo (não repetir auditoria integral se sem mudanças); integrar classificação auxiliar pendente; depois motor de sombras ambientais projetadas. Planejar sombra de silhueta por objeto com direção global compatível com personagens, âncora base, escala, cache/chunks/culling, níveis de qualidade e off, conservar sombra de contato existente; testar árvores, rochas, plantas, editor, zoom, sobreposição, FPS/mobile. Só depois iluminação dinâmica, ciclo dia/noite e clima. Não implementar tudo junto. Patrulheiro/humanoides preservados; água, HUD, mobile e demais decisões do GDD/ROADMAP continuam válidas.

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

Mapa atual apenas experimental. Raças e famílias de criaturas citadas são possibilidades, não lore aprovado.
Todo recurso visual novo do mundo preparado para câmera 360 graus: fontes 3D preservadas; meta 128 vistas estáticas e 32 direções animadas (sujeitas a testes), âncoras/escala/iluminação consistentes, LOD/cache/chunks, armas/armaduras/acessórios alinhados. Não exigir a mesma quantidade para elementos simétricos sem necessidade. Biblioteca Universal de Criaturas por família anatômica: humanoide, canino, felino, equino, javali, urso, aracnídeo, dracônico, serpentino etc.; rig/animações reutilizáveis após teste de compatibilidade; extensões asas/caudas/garras; vampiros, infernais, lobisomens e demais raças como possibilidades, não decisões de lore. Modelos gratuitos/licenças verificadas primeiro; não comprar nem gastar créditos sem aprovação. Editor de criaturas VeltStudio (conceito futuro), atributos/IA/loot/respawn/montaria. Não implementar agora. Prioridade base gráfica estável antes de mundo definitivo e mecânicas.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Arquitetura gráfica atual: mundo híbrido 3D com câmera ortográfica contínua; terreno Phaser e compositor Three.js. Patrulheiro idle/walk/run esquelético quando GLB disponível; demais poses e modelos usam fallback. Estética e fluidez acima de detalhe extremo. Mecânicas existentes preservadas; VeltLogic F.27 ainda não instalada.
