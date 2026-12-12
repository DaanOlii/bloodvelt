## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Auditoria do jogo: 44.731 arquivos, 138 fontes coletadas, 1.349 GLBs, 43.228 PNGs, zero erros registrados; HEAD 217be52 (11/12 16h19). Renderer ainda acoplado ao patrulheiro; estudar WorldScene.ts, world3D.ts, NpcAppearance.ts, EntityConfiguration.tsx, entityProfile.ts e manifest f283 para futuro catálogo genérico. VeltForge 2.8: 65 ossos, atlas 2K e idle/walk/run por base; três GLBs arma, seis controles anatômicos. Log testes-2.8.log: 16 casos OK antes de interrupção em test_old_poses, não aprovação completa. Atlético: 21.808 vértices fonte, 43.641 triângulos; musculoso 20.932/41.828; robusto 23.082/46.142. Avaliação de distorção por arestas não garante ausência de colisão. VeltFit/IK/integração do jogo não concluídos. Auditoria de licenças: bases próprias Tripo, materiais CC0 selecionados, não incorporar código/dados restritos de terceiros sem validação.

---

# Auditoria técnica do Bloodvelt

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Estado observado na auditoria local de 10/12/2026 às 23h39 (Fortaleza): HEAD e origin/main local 42253f6, checkpoint F.28.5; nenhum arquivo em staging. Cinco arquivos rastreados modificados (124 inserções, 48 remoções), novos arquivos VeltLogic/HUD e documentação não rastreados. F29/F29.2 instaladas segundo sessão; validação integral lint/build, commit e push ainda pendentes. F30 é snapshot, não tag. VeltForge local 1.7; hotfix de testes entregue em pacote cumulativo 1.7.1, instalação desse pacote não confirmada. Vídeo final confirma interface e órbita, não aprovação final nem integração do Orc no jogo. O patrulheiro continua ativo.
Conversão F28.3: `client/docs/F28.3-Recursos.json` registra 19 modelos base, 1.329 elegíveis e exportados, zero falhas no relatório, patrulheiro true com dois skins e idle/run/walk. Isso não é teste de todos os recursos no mapa. R02/R03/R07: 113.418 entradas inventariadas, 8.533 registros OK, 658 erros (329 DAE sem importador, 329 ASCII FBX não suportados); 62.058 hashes únicos, 1.294 registros com rig, 68 assinaturas de topologia; 196 PNGs R07 catalogados. Export compacto não substitui dados brutos de 7 GB. VeltAudit 2.0 e Base-Conhecimento entregues, instalação/validação não confirmadas. Orc FBX 15.058 quads + 2.993 triângulos; GLB 33.109 triângulos/16.756 vértices, sem UV/rig/texturas originais; vestimenta fundida. 1.7 padrão equipado 34.303 triângulos, 20.338 vértices, 23 juntas, 3 clipes e 4 texturas procedurais. Rig e UV são piloto; retarget e Blender real pendentes. Hotfix de testes diferencia modelo desarmado e equipado; seis testes reportados aprovados no ambiente de entrega, não comprovados na máquina local. Exemplos estáticos antigos são 1.6.
Encerramento: preservar todos os originais e bibliotecas. A auditoria local enumera 45.053 caminhos (não inventário físico integral, exclui ignorados), 43.055 sob sprites; 1.391 sob f283. Não remover sprites/fallback por nome/data. Não usar git add . / git clean / reset --hard. Conferir diffs, lint/build/test-core e staging seletivo; manter backup externo verificável de recursos não rastreados, ferramentas, auditorias e dados locais. VeltForge está fora do repositório. Não publicar binários/licenças privadas automaticamente. Limpeza só após verificar dependências diretas/indiretas, backup e autorização. Atualizações cumulativas, passos curtos; exportar histórico Python Blender apenas se houver sessão GUI disponível, preservar scripts/logs.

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
## Diretriz permanente de alta prioridade — limpeza e precisão documental
Decisão expressa do usuário em 07/12/2026, para aplicação a partir da retomada de 08/12/2026 e em todas as atualizações futuras. A limpeza não é opcional nem deve ficar indefinidamente para o fim do projeto: integrar a auditoria de obsolescência a cada entrega e executar limpezas seguras em paralelo à prioridade atual de atualização ambiental.

- Identificar e remover arquivos e pastas sem necessidade técnica, operacional, documental ou legal: instaladores já aplicados e validados, ZIPs extraídos redundantes, temporários, relatórios descartáveis, versões substituídas, cenas/camadas experimentais abandonadas, README/LEIAME sem utilidade e outros resíduos. Não acumular versões antigas dentro do projeto ativo.
- Antes de excluir, verificar referências diretas e indiretas: imports, URLs de assets, IDs, manifests, catálogos, scripts, comandos, configurações, carregamentos dinâmicos, mapas salvos, dados locais e ferramentas Blender/VeltStudio. Ausência de import estático não prova ausência de uso.
- Se houver qualquer ligação necessária, manter o arquivo até que a dependência seja substituída ou desvinculada corretamente, com testes; registrar caminho exato, motivo, referência e condição para remoção na próxima limpeza. Não cortar dependências úteis apenas para apagar arquivos.
- Ao atualizar uma pasta, revisar a versão anterior imediatamente após validar a substituição; eliminar redundâncias comprovadas, preservando somente o necessário. Consolidar backups de segurança em local apropriado; preservar fontes únicas, biblioteca original, licenças/proveniência, documentação útil, histórico Git e checkpoints. Não apagar recursos não rastreados sem cópia recuperável. Não usar git clean indiscriminadamente.
- Fazer inventário prévio com caminho completo, nome literal, versão, data, tamanho, status Git e motivo da decisão. Conferir nomes semelhantes, extensões, maiúsculas/minúsculas, datas de sessão e versões; não confundir data de modificação com data de criação ou versão. Quando necessário comparar hashes e conteúdo. Não renomear, trocar ou excluir por mera semelhança de nomes/datas.
- Classificar cada candidato como remover, preservar ou pendente de desvinculação. Conferir a lista e a raiz correta antes de comandos destrutivos; solicitar autorização específica para exclusões em massa ou incertas. Registrar o que realmente foi removido e o que ficou pendente. Verificar lint, build, carregamento dos recursos e funcionamento no cenário existente após cada lote de limpeza.
- AGENTS.md, DECISIONS.md, CONTINUITY.md e RECOVERY.md passam a registrar esta metodologia na consolidação de 07/12/2026. Não declarar limpeza, alteração documental ou testes realizados sem evidência.

## Próxima etapa prioritária — 55.2F.1 (retomada 08/12/2026)

1. Conferir HEAD, status, staging, resultado do commit e cópia recuperável dos recursos não rastreados; confirmar estado real antes de alterações.
2. Auditar modelos ambientais originais, IDs, manifestos, fontes FBX/Blend, materiais, dimensões, âncoras, uso e proveniência. Referência anterior: 1.348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens e manifesto.
3. Priorizar árvores, pedras, troncos e estruturas. Proposta inicial: 1–8 perspectivas conforme assimetria; grama/flores reaproveitar quando possível. Renderizar lote pequeno no Blender e validar diretamente em Veltúria antes de ampliar. Preservar estética HD estilizada, escala e IDs.
4. Integrar perspectivas, revisar colisões/âncoras, recuperar animações NPC investigando regressão antes de recriar sprites, medir desempenho e memória. Sombras ambientais projetadas somente após câmera/ambiente. Limpeza segura em paralelo, conforme AGENTS.md.

---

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


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

- Git: `103b351` (04/12 12:44:21), consolidação até 50.7; `b0f38bc` (05/12 03:14:06), progresso 50.27; `main` alinhada à referência local `origin/main` no diagnóstico. Seis arquivos rastreados modificados fora do índice; arquivos experimentais e diagnósticos não rastreados. Não houve novo commit, push ou tag nesta revisão.
- VeltStudio: painel administrativo local em DEV, abas Personagens, Entidades, Dev, Missões e Economia; laboratório de animações, seleção do Patrulheiro e do aventureiro legado e configuração de entidades. Perfis locais registram modelo, raça prevista, controle, arma prevista e público do equipamento (NPC/jogador/compartilhado); não equipam itens, não transformam raças nem transferem controle.
- Fundação RPG: `foundation.ts` define atributos, ramos raciais/de classe, níveis de árvores, slots, coleções, missões, efeitos, reputações, moedas, títulos, habilidades, calendário e terrenos. Interfaces de consulta e dados demonstrativos, sem progressão ou combate autoritativo. Nove vínculos de habilidades (teclas 1–9), apenas habilidades desbloqueadas e não passivas; seleção de slot não executa combate. Vida e mana continuam fixas.
- Missões administrativas: `adminQuests.ts` e `QuestAdministration.tsx`, persistência local `bloodvelt.admin-quests.v1`, destinatário geral ou ID local; não há concessão de recompensas pelo servidor. Economia: `EconomyAdministration.tsx`, ledger de teste `bloodvelt:economy-admin-v1`, Gold/Cash, entradas/saídas, escopo territorial, motivo obrigatório, saldo não negativo, confirmação para zerar, registros de preços/leilões/pedidos; não é mercado ou economia real.
- Interface: `RpgFoundation.tsx`, `MapStorage.tsx`, `SidebarMinimap.tsx`, `Layout522.css`, `CharacterPortrait.tsx`, `PlayerHud.tsx`; rastreador/diário de missões, calendário, efeitos, coleções, grimório e painéis de desenvolvimento. `worldLocation.ts` publica coordenadas arredondadas. Não presumir que todos os painéis são sistemas funcionais.
- Descanso manual: `WorldScene.ts` contém `startRest`, `standFromSeat` e menu Descansar/Levantar; não há descanso automático identificado. Patrulheiro usa Ground_Sit_Enter/Loop/Exit. Recuperação efetiva no código é de **estamina** (variável `stamina`, 6/s sentado; caminhada comum +1/s, parado em pé sem recuperação); o pedido histórico fala em vigor. Não equiparar vigor e estamina definitivamente: GDD os define separados. Confirmar nomenclatura e regra antes de mudar código. Validação em jogo pendente.

- Manifesto atual do Patrulheiro: 46 ações, oito direções cada, 368 referências de folhas, 12 FPS, célula lógica 256×256, origem (0,5; 0,875), Y=224, escala ortográfica 2,35. O conjunto legado preserva Y=240; não unificar contratos sem validação. O script incremental admite célula maior para casos específicos (MAX_CELL=512).
- `Ground_Sit_Loop` 36 quadros; `Ground_Sit_Enter` e `Ground_Sit_Exit` 18 cada; loop somente no repouso sentado. `exportar_ground_sit.py` e `exportar_sprites.py` preservados no laboratório. Manifestos do laboratório e cliente devem ser sincronizados na integração autorizada.
- Biblioteca universal: `inventario-animacoes.txt` tem 711 linhas (700 Kevin Iglesias, 7 UAL2, 4 UAL); não confundir inventário de caminhos com movimentos. `relatorio-retarget.txt` tem 639 registros OK, 357 nomes-base distintos, 714 identificadores de ações distintos; 282 ocorrências excedentes em relação aos nomes-base. Risco de sobrescrita; recuperar variantes com identificador único e origem do pacote. Não foi recebido `relatorio-variantes.txt` nem arquivo BLEND; recuperação e qualidade visual não confirmadas. Compatibilidade de esqueletos e conversão experimental de mineração ainda requerem teste visual.
- Organização Padrões/Jogadores/Biblioteca geral recuperada parcialmente do contexto; confirmar regra final de categorização antes de implementar. Não substituir animações atuais automaticamente.

Limites: ZIP não contém a árvore Git, configuração completa de build, arquivos FBX/BLEND ou folhas públicas do Patrulheiro. Não comprova existência física de todas as 368 folhas, desempenho, licenças, execução ou estado remoto atual. O arquivo animations.rar aparece adicionado no diff histórico; revisar tamanho e necessidade, sem remover automaticamente.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Biblioteca Universal 3D V3: 639 origens FBX, 520 recursos binariamente distintos no catálogo, 1.040 ações T1/T2 (corpo e roupas, não masculino/feminino). Conversão integral: 514 novos recursos mais seis do piloto, zero falhas registradas. Após reabrir o checkpoint, proprietário confirmou 2.491 ações totais, 1.040 V3 e todas as 1.040 protegidas por fake user.
- Sete amostras definitivas aprovadas pelo proprietário: ataque 2H, disparo de arco, corrida, magia, arremesso, mineração e dança. Aprovação por amostragem, não revisão individual de 520 movimentos.
- Exportador 2D 0.1: 3 recursos × 8 direções, 24/24 PNGs, saída normal após cerca de 3min17s. Exportador 0.2: execução integral em andamento, reaproveita piloto. Último progresso informado pelo proprietário às 17h33: 93/520 recursos completos (17,88%); contagem exata de PNGs e pendências nesse instante não informadas. Meta teórica 4.160 folhas, sujeita a pendências de enquadramento.
- Primeira execução integral encerrou com código 1 ao gravar `_frame.png` (OpenImageIO), 519 folhas e 64 recursos completos, zero pendências naquela consulta. Unidade E: 517,41 GiB livres, teste de gravação OK. Remoção exclusiva do temporário e retomada autorizadas; causa exata não confirmada. Se recorrente, implementar temporários exclusivos e tentativas limitadas, sem sobrescrever folhas válidas.
- Nenhum sprite universal foi integrado ao cliente nesta sessão. Preservar 368 folhas do Patrulheiro e recursos legados. Próximo passo: finalizar renderização, auditar manifesto/PNGs, tratar pendências, integrar automaticamente catálogo e arquivos ao VeltStudio e ao motor, carregar sob demanda, validar dentro do jogo; não repetir rodadas manuais de Blender sem necessidade técnica concreta.
- Último Git relatado: `b0f38bc` (50.27), estado local com alterações pendentes; não reconferido agora. Sem novo build, lint, commit, push, tag ou mudança de versão nesta atualização documental.

- Mapeamento de 52 ossos entre origem e alvo de 65 ossos. T1/T2 correspondem ao corpo e vestimentas. V3 usa nomes `BV3__<40 caracteres do SHA-256>__T1/T2`, preservando variantes e ações anteriores. Perfil A normaliza escala/rotação do root e objeto; B preserva transformação de origem; A-RM corrige também deslocamento de root. Não aplicar normalização indiscriminadamente.
- Conferência direta dos dois JSONs de conversão: 520 IDs únicos, 1.040 nomes de ações distintos, 158 A, 310 B, 52 A-RM; FPS de origem 25 (210), 30 (274), 60 (36); 15.317 quadros-fonte somados (não quantidade de PNGs). Erro máximo de root registrado zero; quadril 2,980232238769531e-7 em `HumanF@Sprint01_ForwardLeft [RM]`. Métricas não comprovam qualidade de todas as articulações.
- Cena confirmada pelo proprietário: EEVEE, Bloodvelt_Camera ORTHO, escala original 2,10; exportador fixa 2,35 na célula base, câmera 25°, oito direções, 12 FPS de saída conforme FPS de origem. 12 malhas autorizadas, quatro esferas excluídas apenas no processo; luzes AREA principal 650, preenchimento 250, contorno 400. Célula base 256×256, âncora (128,224); padding simétrico até 512 preserva densidade, folhas limitadas a 4096 por eixo; validar suporte runtime. Root Motion horizontal centralizado no render, deslocamento original registrado; não confundir movimento visual com física.
- Exportador 0.2 valida PNG RGBA8, dimensões, CRC e SHA-256, quadros vazios/bordas, manifesto e pares; checkpoints por direção; lock exclusivo e saída separada. Política de loop de parte da biblioteca provisória. Falha de gravação ainda pode encerrar processo; recuperação não significa garantia de conclusão.
- Reutilização de movimentos para homens/mulheres e outras estruturas humanoides compatíveis é objetivo; PNGs atuais são do Patrulheiro e não mudam aparência por si só. Novos modelos/vestes exigirão renderização/adaptação. Disponibilidade por classe, arma, habilidade ou profissão é regra futura, não sistema implementado.

Laboratório: `experimentos/Bloodvelt-Laboratorio-3D/` (raiz Windows `E:\PROJETO\002 BloodVelt`).
- Checkpoint final: `projetos/conversao-retarget-v3-20261205-140411-711756/BV3-Checkpoint-520-150028-705050.blend`.
- Catálogo: `projetos/manifesto-biblioteca-universal.json` (SHA-256 `503dd1c8c01610c5af897d252309f8f64e821fc96e8a638e1ac4589b5f8f5dfa`).
- Auditoria: `projetos/auditoria-retarget-v3-20261205-134241/relatorio.json`.
- Conversão piloto: `projetos/conversao-retarget-v3-20261205-135859-042538/relatorio-conversao.json`; integral: `projetos/conversao-retarget-v3-20261205-140411-711756/relatorio-conversao.json`.
- Saída 2D: `sprites/universal_v3_piloto_20261205-152514-538420/manifest.json`; backup do manifesto piloto `manifest-piloto-v0.1.json`.
- Scripts: `auditar_retarget_v3.py`, `retarget_universal_v2.py`, `retarget_universal_v3.py`, `exportar_biblioteca_universal.py`, `exportar_biblioteca_universal_v02.py`, além dos exportadores anteriores, em `scripts/`.
- Históricos: `historicos/console-retarget-v3-20261205-133935.txt`, `historicos/console-retarget-v3-20261205-135838.txt`, `historicos/exportacao-universal-piloto-20261205-152507.log` e logs integrais/retomada com data. A captura final da sessão ainda deve ser feita no Blender local; não confundir o histórico antigo enviado com o atual.

Limites: relatórios e scripts inspecionados nesta atualização; arquivos BLEND, PNGs finais e ambiente Windows não acessados diretamente. Progresso 93 é relato do proprietário.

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

Evidência nesta atualização: leitura programática do manifesto exportado e manifesto ambiental, relatórios de auditoria enviados, inspeção do ZIP final e configuração Vite. Não houve acesso aos PNGs locais nem execução do jogo independente. Aprovação geral é relato do proprietário; build/lint e estado atual do Git pendentes.


## Adendo vigente — 06/12/2026 — etapa 52.3

Auditoria ambiental final confirmada no Blender: 1348 registrados/válidos, zero problemas, 19 PNG extras. Verificação assinatura hexadecimal, SHA256, dimensões, RGBA8, CRC, IEND e IDAT. Manifesto 1348 IDs, 1347 hashes, zero texturas ausentes registradas, 63 pendências de licença; 1336 aguardam validação visual. Build/lint da etapa 52 não confirmado. Histórico completo em SESSION_2026-12-06.md.

Consulte SESSION_2026-12-06.md.

## 06/12/2026 - Consolidacao ambiental e terreno

- Terreno continuo com texturas de grama e terra V3.
- Pincel de terreno integrado ao VeltStudio.
- Chunks logicos de 16x16 celulas.
- Blocos graficos de terreno de 512x512 pixels.
- Biblioteca ambiental centralizada em ambiental-ativo.
- 1348 recursos ambientais, 1348 IDs unicos e nenhum PNG ausente.
- Biblioteca ativa com aproximadamente 99,26 MB.
- Auditoria ambiental integral concluida.
- Exportador ambiental V2 e refinamentos V2.1 e V2.2.
- 39 recursos graficos corrigidos e integrados.
- Correcoes de compatibilidade TypeScript.
- Backup local criado antes do sistema de sombras.
- Recursos antigos preservados ate a desvinculacao definitiva.
- PNGs ambientais protegidos localmente e fora do Git neste marco.
- 63 recursos com procedencia de licenca pendente.
- Avaliacao artistica complementar permanece pendente.
- Proxima etapa: 52.7A - Motor de sombras.
- Iluminacao dinamica, montarias e gerador procedural de NPCs permanecem planejados.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

### Estado confirmado e limites
- Raiz Windows `E:\PROJETO\002 BloodVelt`; cliente `client`; laboratório `experimentos/Bloodvelt-Laboratorio-3D` (LAB); fontes originais `LAB/Biblioteca-Ambiental` (ROOT); biblioteca ativa `client/public/game/sprites/ambiental-ativo` (ACTIVE). Ambiente React/TypeScript/Phaser 4.2.1/Vite, VS Code/PowerShell, Blender 5.3.0/Python 3.13. Não confundir comandos de shell com Python.
- Capturas finais: 1348 entradas, 1348 PNGs, 1348 IDs únicos e zero divergências SHA-256. Biblioteca ativa íntegra; isso não prova aprovação artística integral, colisões, licenças ou funcionamento de todos os recursos. Os 19 PNGs extras pertencem à saída anterior do laboratório, não à biblioteca ativa. 63 pendências de procedência de licença permanecem até comprovação documental. Não somar automaticamente os 39 recursos corrigidos no marco anterior aos 77 deste lote, pois pode haver sobreposição.
- 77 publicações desta rodada: pacote 02 63/63 (60 V5, 3 V6), pacote 10 11/11, opacidade 4x 3/3. Usuário confirmou funcionamento no jogo; testes individuais não documentados para todos os assets. Manifesto pode continuar com status pending_game_review; não marcar todos aprovados.
- Quatro malhas auxiliares identificadas e registradas; ainda NÃO filtradas no VeltStudio. Não excluir nem renomear os PNGs/IDs. Integração adiada para amanhã.
- Build Vite 3,10 s com sucesso; aviso de chunks >500 kB, não bloqueante. Lint final não visível na captura; confirmar saída/código de retorno antes do commit. Não há validação de FPS/mobile desta entrega.
- Git visto às 23h49: main HEAD `ba52432` tag `v0.53.0` (docs: ajuste de formatação do changelog); anterior `3c169e2` (consolidação ambiental V2, terreno contínuo e chunks); referência local `origin/main` em `f499f97`, tag v0.52.0. Dois commits locais à frente dessa referência; estado remoto real requer verificação. Seis arquivos rastreados modificados, 978 inserções/504 remoções; não rastreados incluem código, texturas, scripts, ZIPs e arquivos temporários. Nenhum novo commit/tag/push confirmado após esse ponto. Não usar git add . / git clean / reset --hard.
### Terreno, floresta, interface e sombras
- 52.4A–E: floresta inicial entre setores conectados; tentativa de atlas HD e correção de halos não resolveu as divisões diamante/linhas. Separar apresentação visual da grade lógica Tiled. Terreno contínuo com mistura de estrada/grama por coordenadas de mundo e pincel visual, chunks lógicos 16×16 células e blocos gráficos 512×512; `continuousTerrain.ts`, `worldChunks.ts`. Preservar água, estradas, quatro lotes, colisões, coordenadas, NPCs e pintura salva (`bloodvelt:world:velturia:terrain-paint:v1`). Não reintroduzir bordas artificiais de tiles.
- 52.5C–E: migração biblioteca ambiental ativa e V2/V2.1/V2.2, 39 correções no marco anterior; manter originais e histórico. Catálogo paginado e filtros por categoria/pacote, carregamento sob demanda; não pré-carregar 1348 PNGs. 52.6A chunks e VeltStudio.
- 52.7AB–AB.2: sombras dos personagens e NPCs. Versões iniciais: NPCs sem sombra em qualidade baixa, silhueta pequena e diferença de modelo entre níveis. Revisão final usa a mesma silhueta projetada em todos os níveis, opacidade baixa 12%, média 23%, alta 40%, off sem sombra. Sem círculo de sombra (anel de seleção distinto). Projeção a partir do frame atual, transformada em canvas, suavização 1 px, cache por ator/frame/origem/escala/flip; NPCs próximos da câmera; destruir texturas não usadas. `characterShadows.ts`, `shadowSettings.ts`, `WorldScene.ts`; preservar animações, montagem e preview. Sem sol móvel ainda.
- AB.2–AB.4: configuração fecha ao deslocar por WASD/setas/clique no mapa; fechar HUD do alvo não deve roubar foco; clique no chão desmarca alvo; editor seleciona com dois cliques (400 ms/12 px no patch), posicionamento/confirmação continuam em um clique; botão direito e ESC cancelam seleção; ESC fecha painel. Apóstrofo entra no modo administrador e alterna painel quando ativo; botão Sair desativa modo editor. Fora do editor seleção de NPC permanece um clique. Preservar esses comportamentos e não interceptar digitação em campos. Arquivos `App.tsx`, `GameCanvas.tsx`, `TargetHud.tsx`, `CreatorStudio.tsx`, `WorldScene.ts`.
- AB.3–AB.5: grama inicial parecia pintura; V5 usou referências de folhas; V6 base mais discreta com elementos reais de vegetação, não apenas textura. `forestLayout.ts` distribui árvores comuns/pinheiros, rochas, troncos, samambaias, flores e tufos de modo determinístico, respeitando estrada, água, lotes e colisões. Tufos não bloqueantes com ordenação Y podem cobrir pés. Candidatos do teste 50×40: 121 árvores, 76 rochas/troncos, 420 plantas, 1500 gramíneas (2117 candidatos, não contagem final). 25 IDs verificados. Snapshot forest-v2 recompõe primeiro setor; edições antigas desse setor não migradas, mas snapshot forest-v1/legado preservado; demais setores preservam IDs/posições. Nunca limpar localStorage.
- AB.6: integração visual para retirar efeito de figurinha: sombra suave de contato e manchas difusas de copa, textura compartilhada, sem PNG novo; segue qualidade, off desativa, acompanha movimentação/escala/remoção no editor, sem colisão ou seleção. Não é projeção de silhuetas ambientais completa.
- Referências verificadas em WorldScene.ts do ZIP de diagnóstico B12: `bloodvelt-terrain-grass-continuous-v6.png`, `bloodvelt-terrain-dirt-continuous-v3.png`, `bloodvelt-terrain-stylized-v4-hd.png`, `bloodvelt-terrain-stylized-v1-iso.png`, em `client/public/game/tilesets/`. V6 é nova dependência não rastreada na captura. Preservar anteriores localmente; não adicioná-los indiscriminadamente ao Git. Conferir referências do código atual antes de staging.
### Recuperação ambiental — decisões e erros resolvidos
- Sintoma: árvores/plantas brancas/cinzentas no VeltStudio, bordas quadradas e pinheiros translúcidos. Auditoria de cores V3 (`auditar_cores_v3.py`) e inspeção de fontes, sem pintar PNGs cegamente. Distinguir geometria auxiliar, cor branca intencional, textura perdida, shader alpha e resolução baixa. Usar o pacote de origem e nome exato, evitar associação global de texturas por semelhança.
- Pack02 Ultimate Stylized Nature Pack: 63 BLEND e 63 FBX correspondentes; 21 arquivos em Textures. DeadTree_6 original marrom, `MapleTree_Bark` usa `NormalTree_Bark.png` e normal map; referências TreeBark_basecolor desconectadas não são falhas ativas. Flower_1 azul usa Flowers.png e Bush_Leaves.png (1024); PineTree_1 usa PineTree_Bark/Leaves e alias de normal ausente `PineTree_Normal.png` → `PineTree_Bark_Normal.png` (2048, Non-Color). Preservar UV, cores e alpha do material; não tornar planos de folhas opacos.
- `recuperar_pack02.py`, `_v3.py`, `_v4.py`, `_v5.py`, `_v6.py`: render piloto e lote; V4 chegou a 62/63 por divergência de dimensões Flower_4_Clump; V5 aplicou correção uniforme 0,75 nessa fonte, 63/63 candidatos; V6 piloto seletivo tratou recortes/alpha em três recursos (Bush_Large, Flower_1, Flower_4_Clump), galeria V5/V6 aprovada. Usar relatórios para identificar versões exatas; não reprocessar o lote. `publicar_pack02.py` simulação/aplicação com hashes e backup; 63/63 publicados (60 V5, 3 V6). Primeiro navegador ainda mostrava branco/0 de 63 por publicação não refletida; posteriormente confirmação de 63/63 e funcionamento pelo usuário. Não confundir candidato renderizado com arquivo ativo.
- Multipacotes: 03 150/150, 04 105/105, 10 91/92 e 12 102/102 correspondências BLEND/glTF para 449 recursos; exceção pack10 Character_Animated FBX/OBJ, preservar e revisar separadamente se necessário. `recuperar_multipacotes.py` piloto, `recuperar_multipacotes_v2.py` correções; `--mushroom` e `--all`. Pack03 bétulas brancas/seca/neve são plausivelmente intencionais: 10 originais preservados. Pack04 Grass_1/2_Mesh e SingleSided_Mesh têm UV mas nenhum material/textura no glTF; 16 variantes Color1 com 1 material/1 textura/UV; atlas `forest_texture.png` 1024×1024. Não inventar material, classificar quatro auxiliares. Pack10 Bush_1x1, Bush_2x1, Bush_2x2, Bush_Large, Bush_Round, DeadTree_1–3, Tree_1–3 recuperaram textura e recorte via fontes originais. Pack12 Mushroom_Harvested tinha hide_render=True no BLEND; habilitar somente objetos exportados; materiais Mushroom1/Red com cores próprias sem nós de imagem, referência antiga Texture.png não usada. V2 renderizou corretamente, original preservado pois visualmente equivalente.
- Lote prioritário 26/26, zero erros: 21 candidatos (9 bétulas, 11 pack10, 1 cogumelo), 5 preservados inicialmente (4 auxiliares, 1 bétula). Decisão final: publicar 11 pack10, preservar 15 originais. `publicar_pack10.py` validado posteriormente 11/11 pelo publicador 4x. Relatório/galeria em `historico_ambiental/recuperacao_multipacotes_v2_20261206-225444-064573/`.
- Opacidade: Cobweb (pack11, 208², alpha max .7569, 4062 visíveis), Flower_1 (pack12, 64², .7059, 70), Rice_1 (pack12, 96², .8863, 166), zero pixels >=.99 antes. BLEND originais com hide_render=False, materiais Cobweb/DarkGreen2/Green, Principled alpha 1 sem ligação, geometria fina; não forçar alpha. `testar_opacidade_4x.py` renderizou 832²/256²/384², máximos 1, pixels opacos 1855/54/380; redução ao tamanho antigo voltou a reduzir alpha. Alertas de redução da silhueta analisados na galeria, fios e folhas mais nítidos; usuário aprovou continuidade. Pasta `historico_ambiental/opacidade_4x_20261206-231948-032621`.
- `publicar_opacidade_4x.py` verifica relatório e hashes exatos, catálogo e escala, PNG RGBA8, âncora 4x e origem normalizada; simulação padrão, `--apply` com backup e rollback. Catálogo TypeScript `ambientProduction.ts` mantém altura lógica 83,2/25,6/38,4 e foot normalizado; `WorldScene.ts` usa `visual.height / sprite.height * variation` e equivalente ghost, `setOrigin(0.5, visual.foot)`. Manifesto atualiza width/height/anchor, logicalWidth/logicalHeight, pixelDensity=4, hash, bounds, renderRevision. Sem aumento físico de objetos. Não multiplicar tamanho no jogo nem regenerar catálogo sem considerar logicalHeight/pixelDensity. Publicação confirmada 3/3, pack10 11/11.
- Erros operacionais: `npm.cmd` na raiz sem package.json; `npm.cdm`, `lit` e `buildnpm.cmd` erros de digitação (usuário pratica manualmente); `cd`/caminhos digitados no console errado, `ssimport`, vírgula após `from datetime import datetime` corrigidos. `git tag` repetido já existia; não recriar à força. Avisos LF→CRLF não são falhas; blank line EOF corrigida no changelog anterior. `DeprecationWarning Material.use_nodes` não é falha atual. Distinguir retorno de processo 0 de sucesso de todos os recursos; conferir relatório, hashes, galeria e jogo. Não repetir renderização por erro de consulta.
### Registros, backup e pendências
- Todos os caminhos abaixo são relativos a LAB/historico_ambiental: `publicacao_pack02_20261206-222312-686652`, `publicacao_opacidade_4x_20261206-232620-962452`, `classificacao_auxiliares_20261206-233701-557735/malhas_auxiliares.json`, `sessoes_python/sessao_20261206-234404-773269.txt` (169 comandos, 22784 caracteres informados), `backup_encerramento_20261206-234539-118927/ambiental-ativo` (1348 PNGs, 0 divergências) e `/scripts` (cópia realizada, hashes dos scripts não conferidos). Mesmo disco, não backup externo. Histórico disponível do console principal, não saídas completas ou instâncias fechadas. Cena experimental não precisa salvar. Preservar relatórios, originais e snapshots.
- Auxiliares: `Grass_1_Mesh` bva-04-aa9275458aea4e3fef7d; `Grass_1_SingleSided_Mesh` bva-04-7751ce8f8979f6534a42; `Grass_2_Mesh` bva-04-76c4242f0e79f859b4e2; `Grass_2_SingleSided_Mesh` bva-04-764090b147cd52339461. Registro externo classification=auxiliary_mesh, reason=original_sem_material, preserve=true; não aplicado ao manifesto/catálogo. Amanhã integrar filtro de posicionamento sem invalidar entidades salvas, oferecer acesso auxiliar separado se pertinente.
- Opacidade IDs: Cobweb bva-11-2b33fb8b19a119fe18e0; Flower_1 bva-12-313799c60f4172b14a1a; Rice_1 bva-12-c22b3464432ea4442b70. Não confundir Flower_1 pack02.
- Git: seis modificados: manifest.json ativo, App.tsx, CreatorStudio.tsx, TargetHud.tsx, GameCanvas.tsx, WorldScene.ts. Novos: characterShadows.ts, forestLayout.ts, shadowSettings.ts, grama V6, scripts e JSONs ambiental_v2. Revisar diff/staging, licenças e dependências antes de publicar. PNGs ativos são não rastreados (não necessariamente ignorados); manter fora do Git enquanto procedência pendente e documentar restauração via backup, não afirmar clone autossuficiente. ZIPs/LEIA-ME antigos e renders experimentais não devem entrar por acidente. Não apagar originais, backups ou localStorage. Não mudar .gitignore sem revisão.
- Encerramento ainda pendente: confirmar lint final, instalar docs, revisar staging, commit autorizado, tag v0.54.0 se aprovada, push se autorizado e verificação remota; registrar hash/tag/resultados reais. Cópia externa recomendada. Não iniciar novas funcionalidades hoje.
- Próxima sessão: primeiro checar fechamento efetivo (não repetir auditoria integral se sem mudanças); integrar classificação auxiliar pendente; depois motor de sombras ambientais projetadas. Planejar sombra de silhueta por objeto com direção global compatível com personagens, âncora base, escala, cache/chunks/culling, níveis de qualidade e off, conservar sombra de contato existente; testar árvores, rochas, plantas, editor, zoom, sobreposição, FPS/mobile. Só depois iluminação dinâmica, ciclo dia/noite e clima. Não implementar tudo junto. Patrulheiro/humanoides preservados; água, HUD, mobile e demais decisões do GDD/ROADMAP continuam válidas.
### Metodologia de trabalho e retomada
- Responder em português brasileiro, direto e preciso. Daniel pratica digitação de comandos; corrigir erros de digitação sem transformar a sessão em aula. Fornecer comandos separados, indicar PowerShell (raiz ou client), Blender Python ou navegador. Se arquivo necessário, solicitar diretamente a versão atual. Não adivinhar fontes nem fingir acesso ao Windows. Inspecionar ZIP e caminhos, manter estrutura relativa à raiz, validar sintaxe e declarar limites de testes. Não produzir imagens ilustrativas quando pedido é código.
- Ler AGENTS, CONTINUITY, RECOVERY, SESSION, DECISIONS, TECHNICAL_AUDIT, ROADMAP, ART_DIRECTION, GDD, README e IDEAS conforme tarefa. Adendos mais recentes prevalecem para estado; instruções do proprietário prevalecem. Não refazer exportações ou testes aprovados sem razão; preservar IDs, âncoras, escala, colisões, mapas, storage, materiais e código já validado. Backup datado antes de mudança arriscada; scripts validados separados; histórico Python exportado ao fim de sessão. Não executar histórico bruto como script (contém erros, diagnósticos e publicações).
- Verificar comportamento real, não declarar sucesso só por sintaxe/returncode. `npm.cmd run lint`, `npm.cmd run build`, `npm.cmd run dev` em client; Ctrl+F5 após mudar recursos. Git na raiz: status --short, log -3 --oneline --decorate, diff --stat, diff --cached --stat, diff --cached --check; staging seletivo. Não commit/push/tag sem autorização específica; documentação após cada marco. Não prometer trabalho em background. Separar fato confirmado, inferência, proposta, pendência e aprovação visual.

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

- 55.2F.1–F.5: auditoria ambiental e produção 32 perspectivas; 1348 entradas, 1214 publicados (38848 PNGs), 19 falhas (alpha totalmente transparente em pelo menos um ângulo, retry não resolveu), 115 protegidos por materiais/transparência. Preservar originais e correções. Biblioteca client/public/game/sprites/ambiental-multidirecional32. Script scripts/ambiental_v3/gerenciar_biblioteca32.py. Não refazer exportação. Pinheiro pack03 bva-03-d789bf234da6e7737cfc testado visualmente.
- F.6–F.7: sincronização e câmera orbital; 360 graus com mouse. F.8: aldeia sobre cenário antigo falhou; preload/prefetch de todos os 38848 ângulos provocou saturação de RAM (13,8/16 GB observados), revertido seletivamente; aldeia não aprovada. Nunca carregar biblioteca completa. F.9: substituição por mapa-base de teste, 32x32, um setor, 26 objetos planejados/19 modelos, arquivos base-map-01.json, testBaseMap.ts, continuousTerrain.ts, WorldScene.ts e worldCamera.ts. Floresta antiga desvinculada da inicialização; exclusão física ainda não comprovada. Mapa não é definitivo, usuário autoriza substituição e limpeza auditada.
- F.10–F.11: câmera sem espera de textura, resposta direta ao mouse, antecipação e suavização; ainda havia atraso visual. F.12: uploads GPU limitados por quadro, cache LRU, piloto 128; F.13: VeltLOD angular 8/16/32/64/128, tamanho projetado, integração lógica com chunks, hysteresis, orçamento em bytes. Não confundir com descarregamento físico completo por chunks. Renderizar-Mapa128.ps1 falhou por agrupamento de IDs no Windows PowerShell; corrigidas duas expressões @( ... | ConvertFrom-Json) para ( ... | ConvertFrom-Json). Publicação confirmada 21:45: 19 modelos no catálogo, último Crate_Wooden 128/128, zero falhas no último, MAPA 128 PUBLICADO. Total esperado 2432 imagens. Não renderizar novamente. Conferir catálogo ambientMultidirectional128.ts e caminhos nele, não presumir que todos os PNGs foram auditados individualmente.
- F.14: painel F8, forçar 128 e mesclagem, orçamento experimental 512 MiB. Vídeo 22:03:12: painel reportou 60 FPS, p95 16,9–17,2 ms, até 24 objetos sem ângulo desejado, erro máximo 90,41 graus, ~387 MiB estimados, zero falhas; com cache atualizado 0 ausentes, erro 5,44 graus. Não confundir FPS médio com fluidez angular. F.15: 32 ângulos residentes por modelo ativo (608 meta), 128 complementares, seleção próxima, cancelamento obsoleto, antecipação pela velocidade, cache protegido. Usuário confirmou melhoria muito grande. Hotfix TypeScript linha 3259: view: typeof pair.a -> view: NonNullable<typeof pair>["a"]. Hotfix whitespace NBSP e gravação UTF-8; evitar Get-Content sem Encoding em arquivos UTF-8 sem BOM. F.16 incorpora hotfixes, mesclagem ambiental off por padrão, principal opaco, preload Idle/Walk/Sprint direções usadas, sombra canônica e atualização após NPCs. Vídeo final novo de 22:31:47 (60 FPS, ~21 s); transparência não evidente na amostra, personagem/sombra e naturalidade da câmera ainda precisam de revisão. Não afirmar inversão angular confirmada. Vídeo 22:19:36(1) duplicado do anterior.
## Próximo passo 55.2F.17 — NÃO implementado
Auditoria matemática primeiro: examinar worldCamera.ts, isoProjection.ts, WorldScene.ts, characterShadows.ts, ambientMultidirectionalPilot.ts, ambientMultidirectional128.ts, veltLOD.ts, worldChunks.ts e scripts de render/publicação. Comparar sinal, offset, eixos, projeção e convenção Blender em 0/90/180/270 e ângulos intermediários; orientação física do ator independente da visual; sombra coerente com luz fixa no mundo. Testar personagem parado, objetos assimétricos (carroça/cerca), minimapa, movimento e rotação nos dois sentidos. Opção de inverter mouse é preferência de controle, não correção da projeção. Preservar cache residente, mapa e 128 vistas. Usar F8 e medir FPS/p95, erro angular, cache, transparência. Não gerar 256 vistas nem refazer Blender sem evidência. Personagens ainda 8 direções, meta 32 depois da auditoria. Pendentes: colisões, regressão NPC anterior, sombras ambientais, LOD resolução, streaming físico chunks, mobile, compressão/atlas (estudos, não implementados), 1195 modelos restantes de 128, combate/interações.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

# Bloodvelt — sessão 09/12/2026 (Fortaleza) — F.28.5

## Estado e evidências
- F.17–F.25: auditoria de código, projeção visual 25°, unificação espacial e refinamento angular. Mapa canônico 128×64, 32×32 células. Mudanças intermediárias de câmera e cache tiveram ganhos, mas não resolveram integralmente a naturalidade da rotação.
- F.26: expansão 128 cancelada pelo proprietário. Último relatório mostrado: 244/1348 publicados, 116 protegidos, 0 conflitos, 0 falhas, 988 pendentes; lote 226–230 interrompido. Foram retirados os excedentes e recuperados 19 modelos/2432 PNGs da pasta dist; Test-Path do histórico F26 retornou False. Catálogo anterior restaurado. Não repetir produção angular massiva.
- F.27: auditoria de Habbo/Habbu e Nitro Renderer 1.5.0/Nitro React 2.1.1 (versões distintas; não presumir compatibilidade). VeltLogic foi entregue, mas NÃO instalado, conforme declaração expressa do usuário. Relatórios anexos são referência, não implementação. Estudar arquitetura, automações, interação, cache, composição e ferramentas; implementar independentemente quando licença desconhecida ou incompatível. Não copiar recursos/código sem autorização adequada.
- F.28: Three.js integrado como compositor 3D, Phaser ainda responsável pelo terreno e lógica, React pela interface. 19 GLBs ambientais; primeiros vídeos mostraram deslocamento e cores erradas; F.28.1 corrigiu tamanho/ancoragem do compositor e aproximou paleta. F.28.2 refinou orientação de sprites, cache, texturas até 1024 e resolução da camada até 1920×1080; aprovada visualmente.
- F.28.3: suporte a patrulheiro esquelético idle/walk/run e NPCs compatíveis, sombras projetadas, refino de terreno, prévia/rotação 3D do VeltStudio, conversão incremental da biblioteca e cache. Proprietário aprovou movimento/câmera e relatou escurecimento. Quantidade final convertida e falhas precisam ser lidas em client/docs/F28.3-Recursos.json; não presumir 1348 modelos convertidos. Outros atores, montarias e poses especiais ainda usam sprites.
- F.28.4: ajuste luz hemisférica 1,65, solar 1,65, ambiente 0,45; sombras alta 16%, média 10%; ajustes metálicos e AO. Vídeo 23:03 mostrou modo antigo por falta de parâmetro de URL, não prova regressão 3D. Após abrir endereço 3D, usuário confirmou melhora. Preservar iluminação F.28.4, sem aplicar os valores alternativos sugeridos antes da confirmação.
- F.28.5: patch preparado para ativar 3D independentemente de parâmetro de URL e aplicar o mesmo refinamento de terreno na raiz. Endereço canônico http://localhost:5173/; antigo parâmetro f28 deixa de selecionar motor. Fallback interno permanece para falhas/recursos não convertidos; não remover sprites ainda utilizados. Não modifica iluminação, geometria, texturas, física nem câmera. Instalação, validação visual, backup final, commit e push locais ainda dependem da execução pelo usuário.

## Diretrizes vigentes (substituem metas angulares anteriores)
Jogo simples, bonito, fluido, estilizado; rotação contínua 360° e estabilidade são prioridades, não realismo extremo. Usar fontes 3D e animações esqueléticas, modelos leves, texturas compartilhadas, LOD/cache/carregamento seletivo. Não exigir 128 perspectivas ambientais ou 32/128 direções de personagens; preservar fontes e fallback até auditar dependências. Não carregar biblioteca inteira na RAM/VRAM. Priorizar decisões precisas, correções integradas e teste direto no mapa; solicitar arquivos necessários, evitar experimentos repetitivos e acumular instaladores. Preservar IDs, coordenadas, dados localStorage e interfaces. Nunca declarar teste, exportação, commit ou push não executado.

## Próxima sessão
Confirmar checkpoint local, HEAD e relatório de conversão; preservar a base gráfica aprovada. Priorizar F.27/VeltLogic: comparar patch com código F.28.5, adaptar sem regressão, integrar seleção de objetos/estados/gatilhos e testar no mapa. Depois evoluir sistemas funcionais da auditoria (servidor, persistência, economia, NPCs, interação, administração) segundo dependências reais. Refinamentos gráficos restantes apenas se necessários: materiais, oclusão, mobile, montarias e animações especiais. Não reabrir arquitetura de câmera sem evidência. Limpeza seletiva após verificar referências diretas/indiretas; não usar git clean ou excluir sprites indiscriminadamente.

## Fechamento local
Executar lint/build, testar raiz em navegador e F8 3D ativo F28.5. Preservar backup externo datado em D:\Bloodvelt-Backups com recursos ignorados pelo Git. Dados editados no navegador ficam no localStorage e não entram automaticamente no backup de arquivos; manter perfil/origem e exportar se houver ferramenta validada. Blender background já encerrou; preservar scripts/relatórios, não inventar console histórico. Se houver console GUI ainda aberto, exportar histórico pelo procedimento do RECOVERY.md antes do backup. Revisar staging seletivo, commit e push autorizados pelo usuário nesta sessão; confirmar HEAD e remoto após executar. Não considerar arquivos licenciados ou binários grandes automaticamente autorizados para publicação.
