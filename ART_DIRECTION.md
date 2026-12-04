# Direção artística do Bloodvelt

## Personagem mestre vigente — etapa 48

O novo aventureiro humano sem mochila, de cabelo escuro, roupa verde-azulada e botas marrons, é a referência visual vigente. Estilo 2D de fantasia medieval estilizada, jovem adulto, membros proporcionais e alongados; rejeitar chibi, realismo e semirrealismo. Os 45 PNGs de `client/src/assets/entities/player/animations/` foram substituídos e a calibração foi aprovada pelo proprietário em jogo. Cinco direções-base (E, NE, N, S, SE), com três espelhamentos, nove ações, células de 256 × 256 e ancoragem de pés em 240/256. Preservar os nomes, contagens de quadros e transparência. A mochila fica reservada como equipamento independente. Não há comprovação de produção nativa HD deste conjunto.

| Ação | Escala X | Escala Y |
|---|---:|---:|
| Repouso (exceto NE/NO) | 0,400 | 0,444 |
| Repouso NE/NO | 0,560 | 0,500 |
| Caminhada | 0,390 | 0,390 |
| Corrida | 0,400 | 0,400 |
| Agachado (parado, caminhada, corrida) | 0,400 | 0,400 |
| Salto, sentado e transição para sentar | 0,400 | 0,400 |

As escalas são calibrações do atlas atual; a referência para NPCs comuns é o porte visual, não a imposição de fatores iguais a artes de dimensões distintas. A transição específica de agachar permanece intacta e aprovada.

## Histórico artístico anterior à etapa 48

> As orientações abaixo são históricas, não instruções de produção vigentes. O aventureiro modular HD e os pilotos V3 foram rejeitados artisticamente; preservar os avanços técnicos reutilizáveis, sem reutilizar a arte rejeitada. A situação física dos arquivos experimentais não foi confirmada nesta revisão.

### Personagem mestre anterior

O aventureiro original é a referência artística oficial do personagem mestre. Preserve o cabelo castanho, o rosto e as proporções estilizadas, a vestimenta medieval, as botas e o cachecol. A variante **sem mochila** é a base aprovada. A mochila, seu rolo e suas alças constituem um equipamento visual independente. O conjunto de repouso em [`base_v2/`](client/src/assets/entities/player/base_v2/) é a referência para silhueta, figurino, perspectiva e leitura das oito direções, e documenta o aspecto da mochila equipada. O mestre [42A](client/src/assets/entities/player/master/LEIA-ME.txt) registra uma geração anterior e complementa a consulta histórica.

A retomada substitui a orientação realista dos pilotos V3. O desenvolvimento artístico de [V3-piloto](experimentos/Bloodvelt-etapa47A-modelo-mestre/Bloodvelt-V3-piloto/) e [V3-revisão](experimentos/Bloodvelt-etapa47A-modelo-mestre/Bloodvelt-V3-revisao/) fica suspenso. Os pacotes e os experimentos continuam preservados. A renderização HD, a estrutura modular, os pivôs, a ordem de camadas, os 22 controles e os recursos de calibração do [laboratório 47A](experimentos/Bloodvelt-etapa47A-modelo-mestre/index.html) são a base técnica reaproveitável. As novas peças do aventureiro exigirão calibração para suas próprias proporções.

### Simplificação da base corporal · 47C.3

A montagem de corpo e cabelo da 47C.2 foi aprovada pelo proprietário como base para continuidade, condicionada a pequenos ajustes de proporção. Priorize simplicidade, beleza e fantasia estilizada. Use definição muscular estilizada onde ela contribuir para a silhueta e a leitura da pose. Prefira volumes claros e transições contínuas ao detalhamento anatômico.

Refine primeiro a composição das peças existentes. Em Leste, aplique a mesma redução inicial de 8% à cabeça e às duas camadas de cabelo. Ajuste pescoço, volume da pelve e encaixe com tronco e coxas. Use as proporções dos braços e pernas aprovadas como referência para a continuidade. A [calibração corporal do laboratório](experimentos/Bloodvelt-etapa47A-modelo-mestre/aventureiro-hd/calibracao-corpo-leste.js) registra os ajustes sobre os PNGs fornecidos.

## Inventário do aventureiro

Em `client/src/assets/entities/player/`, `base_v2/` e `master/` têm um `human_master_<sufixo>.png` por direção, em 256 × 256 px. Os três pares leste/oeste, nordeste/noroeste e sudeste/sudoeste da V2 têm diferenças de pixels mesmo após espelhamento horizontal. O manifesto do mestre 42A declara os espelhos das vistas ocidentais.

| Vista | Sufixo do repouso | Caminhada e corrida da V2 no cliente | Folhas anteriores e mestre 42A |
|---|---|---|---|
| Leste | `east` | Folhas próprias | Vista própria |
| Nordeste | `northeast` | Recorrem à geração anterior | Vista própria |
| Norte | `north` | Folhas próprias | Vista própria |
| Noroeste | `northwest` | Recorrem à geração anterior | Espelho de nordeste |
| Oeste | `west` | Espelho das folhas leste | Espelho de leste |
| Sudoeste | `southwest` | Recorrem à geração anterior | Espelho de sudeste |
| Sul | `south` | Folhas próprias | Vista própria |
| Sudeste | `southeast` | Recorrem à geração anterior | Vista própria |

| Grupo | Conteúdo e reaproveitamento |
|---|---|
| [Avulsos do personagem](client/src/assets/entities/player/) | `player_base.png` e `player_mounted.png`, ambos **1254 × 1254 px**, são os maiores quadros individuais compatíveis com o aventureiro encontrados no repositório e no histórico Git local. A versão a pé ajuda na leitura de cabelo, rosto, camisa, calça, botas, cintos e mochila. A montada complementa a leitura de materiais e postura. São composições em três quartos, de uma variante sem o cachecol da V2. Para cachecol, colete e leitura direcional, use as vistas V2. A autoria em resolução nativa dos avulsos segue sem confirmação. |
| [Folhas V2](client/src/assets/entities/player/base_v2/) | Seis `human_v2_{walk,run}_{east,north,south}.png`, cada uma com 1024 × 512 px e oito células de **256 × 256 px**. Servem de referência de passada e ritmo nas cardeais. |
| [Folhas anteriores](client/src/assets/entities/player/animations/) | 45 PNGs em cinco direções-base, cobrindo repouso, caminhada, corrida, três ações agachadas, assento, transição de assento e salto. Cada quadro mede 256 × 256 px. Servem de referência de movimento e cobertura. |
| [Prévia artística do Studio 46](experimentos/Bloodvelt-etapa43-laboratorio/previa-artistica.js) | 136 entradas incorporadas de 256 × 256 px, com 88 PNGs binariamente distintos segundo a auditoria. Incluem os oito repousos V2 e quadros reaproveitados das folhas cardeais. A corrida diagonal da prévia usa a caminhada acelerada. |
| [Recortes do rig 42B](client/src/assets/entities/player/rig/) | Oito arquivos independentes a partir do mestre Leste 42A: `head.png` (52 × 52), `body.png` (58 × 75), `hip.png` (50 × 41), `upper_arm.png` (37 × 51), `forearm.png` (29 × 47), `thigh.png` (39 × 48), `shin.png` (30 × 36) e `boot.png` (55 × 25). O JSON contém pivôs e áreas de recorte. São referências técnicas e visuais para juntas e oclusão; vestes e detalhes continuam pintados nos respectivos recortes. |

O tamanho total de uma folha representa vários quadros, cada um com sua própria resolução. O inventário local não revelou um conjunto de oito vistas do traje V2 em alta definição. A recuperação integral do histórico continua pendente. Evidências complementares em [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md).

### Peças a produzir em alta definição

- **Cabeça e pescoço:** produzir cabeça com rosto e cabelo característicos, nuca e pescoço com junção sob o cachecol. O recorte de cabeça 42B serve de referência.
- **Tronco e pelve:** produzir base do tronco, ombros e pelve, com continuidade nas regiões descobertas pelo movimento. Separar camisa, colete, cinto e bolsa de cintura conforme os encaixes e a oclusão. Os recortes de tronco e quadril existentes são composições.
- **Braços e mãos:** produzir braço superior, antebraço e mão para cada lado anatômico. Prever continuidade nos ombros, cotovelos e punhos, e separar mangas e braçadeiras conforme a montagem exigir. O recorte de antebraço 42B inclui a mão e a braçadeira em uma peça.
- **Pernas e botas:** produzir coxas, canelas e pés ou bases de encaixe em pares anatômicos. Separar os volumes da calça e produzir as botas esquerda e direita com parte superior, tornozelo e sola coerentes com cada vista. O rig antigo fornece um recorte de bota para o ensaio lateral.
- **Cachecol e mochila:** produzir cachecol em camada própria, mochila com o rolo preso e tiras separadas onde cruzam o torso. Usar as vistas traseiras e diagonais da V2 para guiar as partes encobertas e os cruzamentos. Não foram localizados PNGs independentes desses acessórios para o aventureiro.

Os recortes antigos e as composições existentes podem orientar a produção, o alinhamento e testes de movimento. A arte final deve ser produzida originalmente em HD, com separação e margens de sobreposição próprias para as articulações, sem ampliar os PNGs antigos.

Na 47C.1, produza camisa e colete com peito, ombros e costas completos na ausência das alças. Para Leste, a mochila com o rolo fica atrás do corpo. As duas alças acompanham o encaixe do tronco e têm posições de desenho próprias. A seleção visual deve inserir ou remover as três camadas em conjunto. O [manifesto e as instruções de autoria](experimentos/Bloodvelt-etapa47A-modelo-mestre/aventureiro-hd/LEIA-ME.md) registram os encaixes iniciais.

## Padrão de produção HD

**Aprovado pelo proprietário.** A referência de produção artística do Bloodvelt é **1024 × 1024 px**. Aplique o padrão progressivamente, considerando a finalidade, as proporções e as dimensões de cada recurso. A aprovação orienta a produção e a adoção gradual do padrão. Os recursos existentes permanecem em uso conforme sua função e as entregas autorizadas.

| Qualidade | Resolução de referência | Estado |
|---|---:|---|
| Baixa | 256 × 256 px | Nível aprovado |
| Média | 512 × 512 px | Nível aprovado |
| Alta | 1024 × 1024 px | Referência de produção |
| Ultra | 2048 × 2048 px | Reservada para avaliação futura |

Produza os recursos originalmente em alta definição e evite ampliar artificialmente imagens de baixa resolução. A suavização deve respeitar a identidade estilizada vigente, sem realismo ou semirrealismo. A preparação de versões otimizadas para a qualidade selecionada pelo jogador fica prevista para uma etapa futura.

A resolução gráfica é independente das coordenadas lógicas, da escala física, das colisões e da biomecânica. Um nível de qualidade altera a definição da imagem e preserva as proporções, os pivôs e as regras que regem o personagem.

## Aplicação no laboratório 47B.2

O Modelo Modular V3 usa o nível **Alta** por padrão. A comparação em 256 × 256 px usa a mesma pose para avaliar a diferença de definição. O laboratório desenha a partir das peças disponíveis em resolução nativa. A célula lógica permanece em 256 × 256 e a prévia de jogo mantém 0,48×, com densidade ajustada à tela.

Antes da integração definitiva ao jogo, valide consumo de memória, carregamento e desempenho com múltiplos personagens simultâneos. A seleção atual no laboratório controla a resolução da renderização. As variantes otimizadas dos recursos e a seleção de qualidade no jogo fazem parte do trabalho futuro.

A aprovação está registrada em [DECISIONS.md](DECISIONS.md).

## Personalização futura — aprovação de 04/12/2026

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

A calibração NE/NO foi corrigida documentalmente conforme o WorldScene.ts entregue na 50.1 revisada (0,40 × 1,40 e 0,40 × 1,25); a tabela anterior registrava 0,520/0,488. Preservar os PNGs vigentes, sincronizar camadas por quadro/direção e validar ancoragem e silhueta antes de integrar novas artes. A HUD atual é organização funcional, não referência de acabamento definitivo.

As árvores, pedras e troncos da biblioteca reutilizam as artes existentes; árvores mantêm base, tronco e folhas separados. Objetos naturais usam espelhamento horizontal, não atlas direcional novo.
