# Auditoria técnica do Bloodvelt

> Registro inicial de 03/12/2026, sujeito a complementação após a recuperação histórica.

Consolidação das auditorias de diagnóstico, recursos gráficos e arquitetura realizadas nesta conversa. Referência do cliente: `62fba4c`. Referência do ponto de segurança com documentação e Studio: `a0c32d3`. Evidências: árvore local, histórico Git, arquivos de configuração, código e recursos indicados abaixo. A análise foi estática. Não mediu desempenho, não validou execução no navegador e não verificou o banco local nem o estado do servidor remoto.

## 1. Diagnóstico e arquitetura

| Caminho | Responsabilidade |
|---|---|
| [client/index.html](client/index.html), [main.tsx](client/src/main.tsx), [index.css](client/src/index.css) | Entrada HTML, montagem React em StrictMode e estilos globais. |
| [App.tsx](client/src/App.tsx), [App.css](client/src/App.css) | Interface responsiva, seleção local de menu, área de mapa e painéis do RPG. Há 8 espaços de habilidades, 14 de equipamentos, 40 de inventário e 10 de consumíveis. Os espaços e textos fixos não comprovam sistemas funcionais. |
| [GameCanvas.tsx](client/src/game/GameCanvas.tsx) | Cria o Phaser dentro do elemento React, com renderizador automático, modo de redimensionamento e Arcade sem gravidade. Destrói a instância ao desmontar. |
| [WorldScene.ts](client/src/game/scenes/WorldScene.ts) | Única cena. Reúne carregamento, setores, terreno, ambiente, entrada, movimento, colisões, estados, animações, estamina, menu contextual no DOM, câmeras, minimapa e HUD. Os listeners próprios são removidos no encerramento da cena. |
| [package.json](client/package.json), [package-lock.json](client/package-lock.json), [vite.config.ts](client/vite.config.ts), [tsconfig.json](client/tsconfig.json), [eslint.config.js](client/eslint.config.js) | Dependências, scripts de desenvolvimento, build, lint e preview, integração React com Vite e configuração de TypeScript e ESLint. |

Versões fixadas no lockfile: React e React DOM 19.3.1, Phaser 4.2.1, Vite 8.4.0, TypeScript 6.0.3, plugin React do Vite 6.3.0 e ESLint 10.16.0. Tiled é usado na autoria dos mapas. O [CHANGELOG.md](CHANGELOG.md) registra Tiled 1.12.2, PostgreSQL 17, pgAdmin 4 e a criação de `bloodvelt_dev`. Fastify, Prisma, PostgreSQL e WebSocket aparecem como planejamento, com Colyseus em avaliação. A árvore auditada não contém backend, autenticação, persistência ou sincronização multiplayer.

O fluxo é `index.html → main.tsx → App → GameCanvas → Phaser.Game → WorldScene`. React monta o canvas e mantém seu próprio estado de menu. A cena mantém o estado do jogo e não publica snapshots para React. Vida, Mana, inventário, equipamentos, habilidades, registro de combate, chat e alvo têm interface de demonstração. Não foram encontrados sistemas de combate, XP, talentos, NPCs com diálogo, missões, profissões, economia, clãs, raides ou residências.

### Mundo, entradas e simulação

- [Mapas](client/public/game/maps/) e [tilesets](client/public/game/tilesets/). `velturia-iso.json` e `forest-transition-01.json` carregam juntos na mesma cena e são posicionados em `(0,0)` e `(largura de Veltúria,0)` na grade. Cada mapa tem 50×40 células de 128×64. A cena exige dimensões iguais e consulta setores por busca linear. `Ground`, `Road`, `Water`, `Details` e `Collision` têm 2.000 valores por camada. A comparação com os TMX correspondentes confirmou os valores e os estados de visibilidade.
- O atlas ISO está ligado aos tiles Tiled usados no minimapa. A câmera principal exibe sprites por tile do atlas HD, preservando índices e transformações. Cada atlas tem 16 tiles em 4×4. Células ISO medem 128×64 e células HD medem 512×256, desenhadas no tamanho lógico do mapa. Bordas são geradas em canvas a partir do atlas HD. O ambiente registra obstáculos e gera máscaras de base, tronco e copa. O exterior decorativo não estende a área transitável.
- WASD e setas comandam o movimento e têm prioridade sobre o destino por clique. Shift corre, C agacha, X senta, Espaço salta e M alterna a montaria. O menu de contexto atua sobre personagem ou terreno. Clique move em linha direta e desiste se bloqueado. Não há roteamento de contorno.
- Colisões são manuais, apesar da configuração Arcade. O sprite é movido em subpassos de até 3 unidades. Avaliam-se centro e 12 pontos dos pés, com raios 6×6 a pé ou 15×10 montado. A cena verifica chão, água, camada de colisão e elipses em células espaciais de 128 unidades. Em bloqueio tenta os dois eixos separadamente. A travessia assistida valida trajetória e pouso e permite transpor troncos sob condições de elevação. Uma trajetória candidata pode ter até 133 amostras.
- Locomoção é animada pela distância, e saltos e transições pelo progresso temporal. O salto do jogo usa 650 ms. A transição de agachamento reaproveita poses da transição de sentar. A direção combina cinco direções-base com espelhamento. A montaria usa textura única estática, com escala e velocidade próprias. As velocidades no código são 72/120 a pé, 40/65 agachado e 160/220 montado, para movimento normal/corrida.
- Estamina inicia em 100. Movimento correndo consome 4/s, correndo agachado 6/s e andando agachado 2/s. Caminhada comum recupera 1/s. Parado recupera 3/s e sentado 6/s. Saltar custa 5 ou 7 conforme o impulso. A atualização contínua fica suspensa durante montaria e salto, e a transição de assento só redesenha o HUD. A exaustão ativa em zero e libera em 10. A barra React permanece fixa em 100/100.
- A apresentação é responsiva em CSS e usa ponteiro na cena. A cobertura de controles por toque e a experiência em dispositivos móveis ficaram sem validação.

### Documentação e histórico

O README descreve a visão multiplayer e tecnologias previstas. O roadmap de 14 macroetapas ainda marca como pendentes entregas encontradas no cliente. O changelog registra somente a fundação em `[Unreleased]`. O GDD v0.2 foi adicionado em `4695916`, removido em `6f5d35a` e restaurado byte a byte no ponto de segurança. O ZIP `client/src/game/scenes/WorldScene-etapa25.zip`, acrescentado em `b3cb23c` e removido em `e21d22c`, contém somente `WorldScene.ts`. Não foi localizado outro documento de planejamento removido no histórico alcançável pelas referências locais. As fontes e os marcos estão em [CONTINUITY.md](CONTINUITY.md).

## 2. Inventário gráfico

Inventário dos três diretórios auditados. O total é de **111 arquivos, 37.171.810 bytes (35,45 MiB)**. São 91 PNGs, 2 SVGs e 18 arquivos de suporte. Os tamanhos são somas lógicas de arquivos, sem duplicar os bytes de imagens incorporadas.

| Grupo | Arquivos | Bytes | Uso |
|---|---:|---:|---|
| `client/src/assets/`, arquivos na raiz | 3 | 25.892 | `hero.png` (343×361), `react.svg` e `vite.svg`. Sem referência localizada. |
| `client/src/assets/entities/player/`, avulsos | 2 | 1.439.525 | `player_base.png` e `player_mounted.png`, ambos 1254×1254, usados nos estados inicial/de transição e montado. |
| `client/src/assets/entities/mounts/` | 1 | 922.575 | `horse_mount.png`, 1254×1254, carregado e preparado sem consumidor de exibição encontrado. |
| `client/src/assets/entities/player/animations/` | 45 | 7.211.114 | Folhas anteriores, carregadas e selecionadas pela cena conforme ação e direção. |
| `client/src/assets/entities/player/base_v2/` | 15 | 2.006.551 | Oito `human_master_<direção>.png`, seis folhas `human_v2_{walk,run}_{east,north,south}.png` e `human_master.json`. A cena lê os 14 PNGs diretamente. |
| `client/src/assets/entities/player/master/` | 10 | 242.464 | Oito vistas anteriores de 256×256, JSON de referência e README. |
| `client/src/assets/entities/player/rig/` | 11 | 142.171 | Oito recortes, `human_rig_east.json`, `Teste-rig.html` e `LEIA-ME.txt`. |
| **Subtotal `client/src/assets/`** | **87** | **11.990.292** | |
| `client/public/game/maps/` | 5 | 154.558 | Dois pares isométricos TMX/JSON e `velturia-test.tmx`, ortogonal. |
| `client/public/game/tilesets/` | 3 | 4.258.779 | `bloodvelt-terrain-iso.png` 512×256, `bloodvelt-terrain-hd.png` 2048×1024 e `bloodvelt-terrain-transitions-hd.png` 1448×1086, este último sem referência localizada. |
| `client/public/game/sprites/environment/` | 9 | 13.997.071 | Oito PNGs carregados e a variante `oak-adult.png.png` sem referência localizada. |
| **Subtotal `client/public/game/`** | **17** | **18.410.408** | |
| `experimentos/Bloodvelt-etapa43-laboratorio/` | 7 | 6.771.110 | Entrada, quatro scripts, configuração e README do Studio 46. |

| Sprite ambiental | Dimensão | Bytes |
|---|---:|---:|
| `oak-adult.png` | 232×232 | 108.386 |
| `oak-adult.png.png` | 1254×1254 | 2.365.121 |
| `oak-young.png` | 1254×1254 | 1.232.322 |
| `pine.png` | 1024×1536 | 2.478.915 |
| `bush.png` | 1254×1254 | 1.652.811 |
| `rock.png` | 1254×1254 | 1.634.356 |
| `rock-large.png` | 1254×1254 | 1.974.061 |
| `fallen-log.png` | 1448×1086 | 1.233.699 |
| `ground-plants.png` | 1254×1254 | 1.317.400 |

Os recortes de rig são `head.png` (52×52), `body.png` (58×75), `hip.png` (50×41), `upper_arm.png` (37×51), `forearm.png` (29×47), `thigh.png` (39×48), `shin.png` (30×36) e `boot.png` (55×25). O JSON guarda pivôs e retângulos de origem. O demonstrador contém cópias incorporadas. Alterar um recorte avulso ou o JSON não atualiza automaticamente o HTML.

`velturia-test.tmx` tem 50×40 células de 32×32 e referencia `../tilesets/velt-terrain.png`, removido em `1051ec9`. O mapa e o tileset histórico são candidatos a arquivamento em conjunto, sujeito a autorização.

### Folhas de animação

As folhas anteriores registram 226 quadros de 256×256, em até quatro colunas e leitura por linha. Para oeste, noroeste e sudoeste, a cena usa espelhamento. Repouso usa o primeiro quadro no fluxo atual.

| Ação | Leste | Norte | Nordeste | Sul | Sudeste |
|---|---:|---:|---:|---:|---:|
| `idle` | 4 | 4 | 4 | 4 | 4 |
| `walk` | 8 | 4 | 4 | 6 | 6 |
| `run` | 8 | 8 | 8 | 8 | 8 |
| `crouch_idle` | 4 | 1 | 1 | 1 | 1 |
| `crouch_walk` | 8 | 4 | 3 | 4 | 3 |
| `crouch_run` | 8 | 4 | 3 | 4 | 3 |
| `sit` | 1 | 1 | 1 | 1 | 1 |
| `sit_transition` | 8 | 8 | 8 | 8 | 8 |
| `jump` | 8 | 8 | 8 | 8 | 8 |

A caminhada sul e sudeste tem duas células vazias ao fim de cada folha. Repouso leste normal e agachado têm uma imagem visualmente distinta em quatro células. Corrida agachada leste tem quatro imagens distintas em oito células, e salto norte e sul têm sete distintas em oito. O último pixel não transparente normalmente está em `y=239`, perto da âncora `(128,240)`. O limite chega a `y=242` nos agachamentos diagonais e a `y=238` na caminhada antiga norte e nordeste. É uma medida da silhueta, incluindo vestes e acessórios.

V2 usa oito repousos individuais e seis folhas cardeais de 1024×512, com oito quadros por folha e espelhamento leste para oeste em movimento. A prévia começa ativa, alternável por F8, com escala 0,48 e apoio em `(128,240)`. Diagonais em movimento e demais ações recorrem à arte anterior, que tem escalas por ação e direção. O recorte antigo valida dimensões em código, enquanto o recorte V2 pressupõe a grade esperada. As transições entre gerações precisam de avaliação visual.

### Duplicação e classificação preliminar

- SHA-256 não encontrou arquivos avulsos binariamente idênticos. A comparação RGBA não encontrou imagens inteiras iguais em 90 PNGs decodificados. `hero.png` teve dimensões e hash verificados, mas seu formato não foi decodificado pelo método usado. Os dois carvalhos adultos e os mestres homônimos de `master/` e `base_v2/` têm conteúdo distinto.
- `Teste-rig.html` contém cópias binariamente idênticas aos oito recortes avulsos e ao mestre leste de `master/`. No Studio, `previa-artistica.js` contém 136 entradas PNG 256×256, com 88 imagens binariamente distintas. Os PNGs decodificados somam 5.016.005 bytes contando repetições. O JavaScript ocupa 6.692.533 bytes, cerca de 98,8% do pacote do Studio. A comparação de pixels com alfa zero desconsiderado confirmou reaproveitamento dos oito repousos V2 e de 48 quadros V2 de locomoção leste, norte e sul. As listas de corrida e caminhada de cada diagonal do Studio são iguais, com quatro quadros distintos entre oito entradas.
- **Manter:** recursos ativos, mapas e seus arquivos de autoria, fallback das animações e pacote autônomo do Studio.
- **Reaproveitar ou aprimorar:** contratos de quadro, âncora e direção, empacotamento da prévia, metadados V2 e avaliação do sprite avulso de montaria.
- **Arquivar, sob aprovação:** mapa ortogonal com seu tileset histórico e teste lateral do rig.
- **Candidatos a descarte, sob aprovação:** `react.svg` e `vite.svg`, marcas do template sem consumidor localizado.
- **Pendente de avaliação artística:** `hero.png`, `oak-adult.png.png`, `bloodvelt-terrain-transitions-hd.png` e vistas em `master/`. Ausência de referência direta não comprova obsolescência.

## 3. Creator Studio 46

Diretório: [experimentos/Bloodvelt-etapa43-laboratorio/](experimentos/Bloodvelt-etapa43-laboratorio/). Aplicação HTML/CSS/JavaScript com Canvas 2D. A entrada `Teste-biomecanica.html` concentra DOM, teclado, projeção, sequência de demonstração, persistência do rascunho e laço de execução. A página carrega quatro scripts locais:

| Script | Papel |
|---|---|
| `biomecanica.js` | `BloodveltRig` calcula pose e marcha por fase, interpolação de postura, cinemática inversa planar de dois segmentos por membro e salto. Extensões no protótipo adicionam ações contextuais e descanso. |
| `aparencia.js` | `BloodveltAppearance` projeta a silhueta, ordena membros, desenha contornos, rosto, pele, cabelo, anatomia e vestes. |
| `iluminacao.js` | `BloodveltLighting` desenha fundo, guia e sombra da pose num canvas auxiliar. O ângulo da luz é relativo ao mundo, e a altura afeta o comprimento da projeção. |
| `previa-artistica.js` | `BloodveltPreview` escolhe quadro incorporado por ação, direção e fase. Na prévia em sprite, a sombra continua vindo do rig. |

A pose tem seis pontos centrais — cabeça, pescoço, peito, meio do tronco, lombar e pelve — e oito por lado — clavícula, ombro, cotovelo, punho, quadril, joelho, tornozelo e ponta do pé. Os modos interpolam flexão, comprimento da passada, período do ciclo, inclinação e elevação do pé. A cabeça e o tronco recebem ajustes sobre a pose-base. Os braços podem assumir alvos manuais após a aplicação dos gestos automáticos. Ações contextuais podem sobrepor esses alvos gradualmente. Dormir reduz a influência dos comandos manuais de braço.

Cabelo, capa e faixa têm respectivamente 3, 6 e 4 segmentos. Peso, flexibilidade, resposta ao vento, amortecimento e limite angular alteram suas cadeias. O deslocamento cria vento aparente. Inventário, segurança e cenário são simulados para ações e descanso em banco, cama, saco de dormir ou chão. Não há consumo de itens ou efeitos no jogo.

A prévia de sprites cobre repouso, caminhada e corrida do masculino com roupa simples, articulações ocultas e sem ação contextual ou descanso. As diagonais reaproveitam caminhada acelerada para corrida. Demais estados retornam à renderização procedural. Em cada direção há uma entrada de repouso e oito entradas de caminhada e de corrida. O Studio não lê diretamente as folhas do cliente em execução.

A configuração aceita esquemas 2 e 3, valida 22 controles e preenche valores de espera para o esquema 2. O núcleo trata modos, materiais, vento e espera. A extensão adiciona contexto, e o HTML envolve a importação e exportação para aparência e iluminação. O arquivo `Configuracao-Bloodvelt.json` é importável e não é carregado automaticamente. Há exportação, rascunho em `localStorage` e padrões de fábrica. O formato não guarda a sessão inteira, como fase, teclas pressionadas e seleções manuais de membros. A inspeção do ponto de segurança não encontrou indicadores de credenciais nem dependências externas incorporadas nesses arquivos.

## 4. Achados e impactos

| Classificação | Natureza | Achado |
|---|---|---|
| **Crítico para multiplayer autoritativo** | Limitação futura | Posição, estamina, simulação e colisões pertencem ao cliente e dependem de objetos Phaser. Faltam autoridade de servidor, protocolo, snapshots e reconciliação. Isso é um bloqueador do escopo multiplayer, não um incidente observado no protótipo local. |
| **Importante** | Comprovado | `WorldScene.ts` combina regra de jogo, apresentação, ciclo de vida e estado do sprite. Isso dificulta reutilizar e testar a simulação de forma isolada. |
| **Importante** | Comprovado | Estamina fixa em React diverge da calculada no Phaser. Teclado e menu executam montagem por caminhos diferentes, com reinicialização distinta dos contadores de animação. |
| **Importante** | Limitação futura | O mapa contínuo atual reúne dois setores fixos e residentes. Faltam catálogo de setores, carregamento, descarregamento e sincronização espacial para expansão. |
| **Importante** | Limitação futura | Equipamento visível e personalização precisam de ligação entre itens e apresentação, pontos de encaixe, camadas, direções e oclusão. Sprites compostos e controles procedurais do Studio ainda não formam um contrato compartilhado. |
| **Importante** | Comprovado | A configuração do Studio está distribuída entre núcleo, extensões de protótipo e wrappers no HTML. A validação da aparência e da luz depende do DOM. |
| **Melhoria futura** | Trabalho observado, impacto não medido | `horse_mount.png` é preparado sem consumidor encontrado. Pausar o Studio suspende o passo do rig, mas mantém leitura de controles e desenho de quadros. O movimento por clique não contorna obstáculos. |
| **Pendente de validação** | Risco não medido | Sprites por tile, máscaras de árvores, bordas em canvas, buscas durante distribuição ambiental e varredura de opacidade podem aumentar o custo com mais setores. Medir inicialização, memória e tempo por quadro em dispositivos representativos. |
| **Pendente de validação** | Risco não medido | Amostragem da travessia assistida pode causar picos de custo. Trocas de escala, apoio e geração de arte, assim como o alinhamento entre sombra e sprite, exigem observação em movimento. |

## 5. Propostas em avaliação

- Unificar comandos de teclado e menu, começando pela montaria. Publicar snapshot tipado de estamina e postura para React, atualizado conforme o valor exibido mudar.
- Extrair da cena a simulação do personagem, consultas de colisão, conversão isométrica e catálogo de setores. Manter a cena como responsável por montagem, ciclo de vida e apresentação. Preservar o comportamento local durante a separação.
- Separar atlas, animação, ambiente, câmeras e HUD em adaptadores conforme o escopo exigir. Introduzir protocolo de rede, validação autoritativa, carregamento de setores e sincronização em etapas próprias, após estabelecer limites verificáveis.
- Separar no Studio o cálculo da pose, a política contextual, a validação do esquema, o editor e os renderizadores. Preservar a capacidade de abrir autonomamente.
- Avaliar manifesto compartilhado de ações, direções, frames, âncoras, espelhamento e fallback. A correspondência já verificada com a V2 permite estudar exportação ou empacotamento comum. Equipamentos visíveis podem acrescentar encaixes e oclusão ao contrato. Usar rig em tempo real no jogo exigiria avaliação separada de qualidade e custo por ator.

Os itens desta seção são propostas técnicas. As aprovações verificáveis estão em [DECISIONS.md](DECISIONS.md).

## 6. Validação técnica inicial em 03/12/2026

Validação registrada sobre o ponto de segurança `a0c32d3`. O diagnóstico das seções anteriores foi estático. Os resultados abaixo acrescentam evidência de execução sem mudar a classificação das propostas.

| Verificação | Resultado | Evidência |
|---|---|---|
| Dependências instaladas | Aprovada | `npm.cmd --prefix client ls --depth=0` saiu com código 0. Node.js v24.22.3 e npm 11.19.1. |
| Lint | Aprovada | `npm.cmd --prefix client run lint` saiu com código 0 e sem diagnósticos. |
| TypeScript | Aprovada | `tsc -b`, executado no script de build, terminou sem erros. |
| Build de produção | Aprovada | `npm.cmd --prefix client run build` gerou `client/dist/`. Vite avisou que o pacote JS excedeu 500 kB após minificação. O maior pacote ficou em 1.631,25 kB minificados e 437,90 kB em gzip. |
| Servidor local | Aprovada | `npm.cmd --prefix client run dev -- --host 127.0.0.1 --port 5173 --strictPort` iniciou o Vite. A entrada, os dois mapas e o atlas HD responderam com HTTP 200. O servidor foi encerrado ao final. |

### Jogo principal

| Resultado | Verificação e limites |
|---|---|
| Aprovada | Carregamento dos dois mapas. O Phaser instanciou os setores de 50×40 nas origens esperadas. A travessia completa entre setores não foi executada. |
| Aprovada | Movimento nas quatro direções cardeais e nas quatro diagonais. Caminhada e corrida ativaram os modos e as texturas correspondentes. |
| Aprovada | Agachar e voltar à postura em pé com C. Sentar e levantar com X. |
| Aprovada | Montar, deslocar-se montado e desmontar com M em teste isolado. |
| Aprovada | F8 alternou, a pé, entre a textura V2 e `human-idle` e restaurou a V2. |
| Parcialmente validada | Colisão ambiental. A cena bloqueou um obstáculo real. Água, bordas e outros obstáculos não foram cobertos por essa verificação. |
| Parcialmente validada | Salto. Espaço ativou a animação, consumiu 5 pontos de estamina e o salto terminou. A travessia assistida de troncos não foi executada. |
| Parcialmente validada | Estamina. A corrida reduziu o valor de 100 para cerca de 98,13, houve recuperação e o salto também consumiu estamina. Exaustão e recuperação a partir de zero não foram testadas. A barra React continua fixa em 100/100, divergindo do HUD Phaser. |
| Parcialmente validada | Câmera e minimapa acompanharam a posição. Zoom e enquadramento visual ficaram fora do teste. |

### Creator Studio 46

| Resultado | Verificação e limites |
|---|---|
| Aprovada | A interface local abriu, criou o canvas e iniciou a simulação. A prévia em sprite carregou e o indicador do Studio mostrou o repouso artístico. |
| Aprovada | Caminhada confirmada nos oito ângulos, de 0° a 315° em passos de 45°. |
| Aprovada | Importação de `Configuracao-Bloodvelt.json` e exportação temporária de JSON válido com esquema 3, 22 controles e seções de aparência e iluminação. |
| Parcialmente validada | Manequim técnico e renderização procedural foram selecionados e executaram sem exceção capturada. A aparência, anatomia e oclusão ficaram sem inspeção visual. |
| Parcialmente validada | A pose retornou 22 pontos. O teste não percorreu cada ponto e articulação. |
| Parcialmente validada | Giro da cabeça e elevação do braço esquerdo responderam. Demais combinações e acessórios flexíveis ficaram fora da verificação. |
| Parcialmente validada | O perfil noturno aplicou seus parâmetros com sombra habilitada. Qualidade e alinhamento da projeção ficaram sem inspeção visual. |

A indisponibilidade do canal nativo de controle visual levou ao uso de Chrome headless via DevTools Protocol para comandos e leitura de estado. Nenhuma exceção JavaScript foi capturada nos fluxos testados. Permanecem pendentes a avaliação visual de animações e transições, o enquadramento, os controles móveis, a qualidade das sombras e a medição de desempenho em dispositivos representativos. A recuperação integral do histórico do ChatGPT continua pendente.

## 7. Atualização de evidências — 04/12/2026

Validação de 04/12/2026: proprietário relatou funcionamento das animações e calibração final, abertura do painel, criação do NPC e funcionamento dos controles de edição. `npm.cmd --prefix client run build` concluiu em 834 ms, sem erros, com aviso de chunks maiores que 500 kB após minificação. Não houve execução independente nesta revisão nem novo lint ou teste de desempenho. Última referência Git observada: `9974b0d` (HEAD/main e origin/main local); commit/push desta sessão ainda pendentes.

Creator Studio integrado à interface React, disponível em desenvolvimento (`import.meta.env.DEV`), com painel flutuante e abas Personagens (vazia) e NPCs. O gerenciador cria cópias estáticas do aventureiro reutilizando as texturas Phaser, com IDs individuais, lista sincronizada, seleção por clique ou lista e círculo dourado nos pés. Arrastar reposiciona o NPC; scroll gira em oito direções enquanto selecionado; ESC desmarca e Delete ou botão remove. Sem seleção, o scroll mantém o zoom; o minimapa conserva seus controles. Fechar o painel desativa a edição e mantém os NPCs na cena. A posição inicial é automática, à direita do centro da câmera, com verificação de terreno. Arraste verifica o destino, não todo o trajeto. Não há IA, caminhada animada durante arraste, colisão entre NPCs, persistência após recarregar, nem outros modelos disponíveis.

Arquivos de integração: `client/src/App.tsx`, `client/src/components/CreatorStudio.tsx`, `client/src/components/CreatorStudio.css`, `client/src/game/GameCanvas.tsx`, `client/src/game/scenes/WorldScene.ts`. Comunicação React/Phaser por eventos personalizados no window; lista baseada nos IDs da cena. A calibração foi aprovada visualmente, não medida por análise automatizada dos 45 PNGs. O arquivo `previa-artistica.js` aparece modificado no Git, mas não foi comprovada sua sincronização com o novo aventureiro. O laboratório 47A aparece não rastreado; não foi auditado nesta sessão. Revisar limpeza de eventos, reinicialização da cena, sobreposição de NPCs e desempenho antes de ampliar o editor.

## 8. Atualização de evidências — etapas 49.5–50.7

Esta seção prevalece sobre os estados históricos das seções anteriores.

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

A HUD vigente tem equipamentos (14 espaços) acima do menu esquerdo, mapa central, inventário (40 espaços) no topo direito e abas Chat/Combate abaixo dele. Na barra inferior estão retrato, nome, raça, nível, vida, mana, estamina, quatro consumíveis em 2×2 e oito habilidades preservadas em tela larga; o restante permanece livre. O alvo aparece semitransparente no canto inferior direito do mapa somente quando selecionado. Equipamentos, inventário, consumíveis, habilidades e mensagens são representações de interface, não sistemas completos. A estamina real do Phaser é publicada para React por `playerStatus.ts`; a antiga barra sob o minimapa foi retirada. Vida e mana ainda são fixas. Consumo e recuperação foram confirmados pelo proprietário; cobertura individual de salto e exaustão não registrada.

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Build final relatado pelo proprietário em 04/12/2026: `npm.cmd --prefix client run build`, 659 ms, JS 1.660,52 kB (gzip 445,18 kB), aviso Vite de chunks >500 kB; editor 0 erros/0 avisos. Consumo e recuperação da estamina, presets, movimentação, biblioteca, objetos, ferramentas e corrida foram aprovados em conversa; não há relatório individual de todos os testes nem lint ou execução independente nesta atualização. Último commit/push relatado: `e12ecf9`; referência remota, tags e staging atual ainda precisam ser conferidos. Não incluir, nem apagar, `client/src/assets/entities/player/animations/animations.rar`, `experimentos/Bloodvelt-etapa43-laboratorio/previa-artistica.js` e `experimentos/Bloodvelt-etapa47A-modelo-mestre/`. Commit, push e tag dependem de autorização.

Arquivos entregues consultados: WorldScene.ts (50.1 revisada), playerStatus.ts, App.tsx (50.2), componentes PlayerHud/TargetHud e HudLayout.css. `WorldScene.ts` publica estamina inteira por snapshot com deduplicação; não é estado autoritativo de servidor. A biblioteca usa eventos window, e a persistência é local. Revisar regressões de salto/colisão, sobreposição preexistente, limpeza de eventos, viewport estreito e estado após reload. A pesquisa `git grep` não inclui arquivos não rastreados por padrão; não comprova ausência de outras referências. Verificar `NpcAppearance.ts` e seus consumidores sem presumir que a modularização está finalizada.

## 9. Regressões e verificações da etapa 50.8

Checklist de regressão (procedimento recomendado antes de cada consolidação): build e editor; caminhada/corrida por teclado e cliques, salto, posturas, montaria e estamina; câmera/minimapa; HUD e alvo; biblioteca, colocação, movimento por dois cliques, cancelamento, rotação/espelhamento, exclusão e colisões de NPCs/objetos; presets e persistência após reload; retorno desmontado e carregamento sem valores iniciais fictícios; velocidade/zoom/teleporte Dev e restauração ao fechar; conferir staging seletivo e documentação. Registrar resultados reais, não presumir aprovação individual.

Foram corrigidas regressões de posicionamento e presets causadas por substituição de versões do Creator Studio. Usar a última base validada; mesclar funcionalidades, não restaurar versões antigas integralmente. Evidência consultada: ZIP 50.2 da documentação, WorldScene.ts do ZIP 50.7, CreatorStudio.tsx do ZIP 50.6, NpcAppearance.ts do ZIP de integração dos presets e relatos/capturas do proprietário. Não se trata de auditoria do workspace instalado.
