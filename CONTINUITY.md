# Continuidade do Bloodvelt

> Registro inicial de 03/12/2026, sujeito a complementação após a recuperação histórica.

## Estado atual — 04/12/2026

O novo aventureiro humano sem mochila, de cabelo escuro, roupa verde-azulada e botas marrons, é a referência visual vigente. Estilo 2D de fantasia medieval estilizada, jovem adulto, membros proporcionais e alongados; rejeitar chibi, realismo e semirrealismo. Os 45 PNGs de `client/src/assets/entities/player/animations/` foram substituídos e a calibração foi aprovada pelo proprietário em jogo. Cinco direções-base (E, NE, N, S, SE), com três espelhamentos, nove ações, células de 256 × 256 e ancoragem de pés em 240/256. Preservar os nomes, contagens de quadros e transparência. A mochila fica reservada como equipamento independente. Não há comprovação de produção nativa HD deste conjunto. A prévia V2 foi desativada por padrão (`previewV2 = false`); F8 permanece como alternância experimental.

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

A HUD vigente tem equipamentos (14 espaços) acima do menu esquerdo, mapa central, inventário (40 espaços) no topo direito e abas Chat/Combate abaixo dele. Na barra inferior estão retrato, nome, raça, nível, vida, mana, estamina, quatro consumíveis em 2×2 e oito habilidades preservadas em tela larga; o restante permanece livre. O alvo aparece semitransparente no canto inferior direito do mapa somente quando selecionado. Equipamentos, inventário, consumíveis, habilidades e mensagens são representações de interface, não sistemas completos. A estamina real do Phaser é publicada para React por `playerStatus.ts`; a antiga barra sob o minimapa foi retirada. Vida e mana ainda são fixas. Consumo e recuperação foram confirmados pelo proprietário; cobertura individual de salto e exaustão não registrada.

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Build final relatado pelo proprietário em 04/12/2026: `npm.cmd --prefix client run build`, 659 ms, JS 1.660,52 kB (gzip 445,18 kB), aviso Vite de chunks >500 kB; editor 0 erros/0 avisos. Consumo e recuperação da estamina, presets, movimentação, biblioteca, objetos, ferramentas e corrida foram aprovados em conversa; não há relatório individual de todos os testes nem lint ou execução independente nesta atualização. Último commit/push relatado: `e12ecf9`; referência remota, tags e staging atual ainda precisam ser conferidos. Não incluir, nem apagar, `client/src/assets/entities/player/animations/animations.rar`, `experimentos/Bloodvelt-etapa43-laboratorio/previa-artistica.js` e `experimentos/Bloodvelt-etapa47A-modelo-mestre/`. Commit, push e tag dependem de autorização.

**Próximo passo (50.8):** revisar staging e tags, consolidar documentação, confirmar regressões e obter autorização para commit/push. Depois, etapa 51 — sistema universal de atributos (proposta).


Checklist de regressão (procedimento recomendado antes de cada consolidação): build e editor; caminhada/corrida por teclado e cliques, salto, posturas, montaria e estamina; câmera/minimapa; HUD e alvo; biblioteca, colocação, movimento por dois cliques, cancelamento, rotação/espelhamento, exclusão e colisões de NPCs/objetos; presets e persistência após reload; retorno desmontado e carregamento sem valores iniciais fictícios; velocidade/zoom/teleporte Dev e restauração ao fechar; conferir staging seletivo e documentação. Registrar resultados reais, não presumir aprovação individual.

## Histórico de continuidade anterior à etapa 48

> Os estados anteriores abaixo são preservados como registro histórico; em divergências prevalece a seção atual.

O jogo principal em `client/` é um protótipo local de exploração isométrica. A interface React monta uma cena Phaser, com Veltúria e um setor florestal contíguos. Há movimento por teclado e clique, câmera, minimapa, colisões, corrida, salto, posturas, montaria estática e estamina local. Esses fluxos foram identificados no código. A etapa atual de documentação não incluiu validação interativa. Vida, Mana, inventário, equipamentos, habilidades, chat e registro de combate têm representação na interface sem os sistemas correspondentes. A estamina funcional aparece no HUD Phaser, enquanto a barra React tem valor fixo. Multiplayer, persistência, combate e progressão permanecem no planejamento histórico. Fontes: [App.tsx](client/src/App.tsx), [GameCanvas.tsx](client/src/game/GameCanvas.tsx) e [WorldScene.ts](client/src/game/scenes/WorldScene.ts).

A prévia semirrealista V2 do cliente está ativa por padrão e pode ser alternada com F8. O repouso tem oito vistas e a caminhada e a corrida usam arte V2 nas direções cardeais. As diagonais em movimento e as demais ações usam a arte anterior. O [modelo mestre](client/src/assets/entities/player/master/LEIA-ME.txt) e o [teste lateral de rig](client/src/assets/entities/player/rig/LEIA-ME.txt) são referências e experimentos independentes.

O Creator Studio 46 está versionado em `experimentos/Bloodvelt-etapa43-laboratorio/`. A entrada é [Teste-biomecanica.html](experimentos/Bloodvelt-etapa43-laboratorio/Teste-biomecanica.html). O nome da pasta conserva a etapa 43, e a interface e o [LEIA-ME.txt](experimentos/Bloodvelt-etapa43-laboratorio/LEIA-ME.txt) identificam a prévia como etapa 46. O Studio simula um rig humano de 22 controles, locomoção, gestos, acessórios flexíveis, aparência, sombra e ações contextuais com inventário fictício. Tem prévia por sprites, desenho procedural, manequim, importação e exportação JSON e rascunho no navegador. A validação do ponto de segurança conferiu a sintaxe dos scripts, importação da configuração, pose de 22 pontos e leitura dos 136 PNGs incorporados. A execução visual no navegador permanece pendente. O Studio funciona como laboratório separado do jogo.

## Validação técnica inicial em 03/12/2026

As dependências instaladas, o lint, a compilação TypeScript, o build de produção e a inicialização do servidor local foram aprovados. O Vite emitiu um aviso de tamanho para o maior pacote JavaScript, com 1.631,25 kB minificados e 437,90 kB em gzip. O build foi concluído.

No jogo, o Phaser carregou os dois mapas. Foram aprovados os testes de movimento nas oito direções, caminhada, corrida, agachar, sentar e levantar, montar e desmontar e alternar a V2 com F8. Colisão ambiental, salto, estamina, câmera e minimapa tiveram validação parcial. A estamina consumiu e recuperou no HUD Phaser, e a barra React continua com valor fixo.

No Studio 46, foram aprovadas a inicialização, a seleção da prévia artística, a caminhada nas oito direções e a importação e exportação de configuração. Manequim, renderização procedural, cobertura dos 22 pontos, movimentos secundários e iluminação e sombras tiveram validação parcial. O Chrome headless permitiu testar comandos e ler estados, com inspeção visual pendente. Nenhuma exceção JavaScript foi capturada nos fluxos testados. Os resultados e limites por item constam de [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md).

## Etapas e marcos recuperados

- O [ROADMAP.md](ROADMAP.md) organiza 14 macroetapas, da fundação à preparação para lançamento. Suas marcações ainda não refletem várias entregas já rastreadas.
- `4695916` registra a fundação e o GDD v0.2. `6f5d35a` introduz a interface e remove o GDD da árvore naquele momento. `fe3c990` e `6a85f69` registram o primeiro cenário Phaser e o minimapa.
- `dc2f17e` até `2526aa7` registram o tileset, a formação dos mapas isométricos, a corrida, os dois setores, as colisões ambientais e o terreno HD.
- `1051ec9` até `b011fc6` registram personagem animado, estamina, salto com impulso, interações, posturas e movimento em oito direções.
- `62fba4c` registra a prévia semirrealista V2, a escala e os recursos de referência. O README do modelo mestre menciona a etapa 41 como contexto, a 42A como referência e a 42B como trabalho subsequente de articulação. A numeração do laboratório e a etapa 46 constam de seus próprios arquivos. Não foi recuperada uma sequência completa das etapas 41 a 46.
- `a0c32d3ed6967f0e0cc4bd7e6af4fc45e42a5caf` é o ponto de segurança local com `AGENTS.md`, `GDD.md` e os sete arquivos do Studio. O GDD restaurado tem os mesmos bytes de `4695916:GDD.md` e permanece como base histórica.

## Git e documentação

Em 03/12/2026, antes da criação destes registros, `main` estava limpa em `a0c32d3`, um commit à frente da referência local `origin/main` em `62fba4c`. Essa comparação é com o clone local. Esta etapa deixa apenas `CONTINUITY.md`, `TECHNICAL_AUDIT.md` e `DECISIONS.md` como novos arquivos não rastreados.

A raiz contém [AGENTS.md](AGENTS.md) vigente, [GDD.md](GDD.md) histórico, [README.md](README.md), [ROADMAP.md](ROADMAP.md), [CHANGELOG.md](CHANGELOG.md) e [IDEAS.md](IDEAS.md). O [README do cliente](client/README.md) ainda é o texto do template. Há instruções próprias do mestre, do rig e do Studio. [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) reúne a evidência técnica, e [DECISIONS.md](DECISIONS.md) registra somente aprovações verificáveis. `ART_DIRECTION.md` ainda não existe na árvore verificada.

## Pendências e próximos passos

1. Recuperar a exportação integral da conversa original do ChatGPT. Conferir decisões posteriores com suas fontes antes de completar o GDD, registrar substituições ou consolidar padrões artísticos.
2. Revisar, quando autorizado, as divergências do README, as marcações do roadmap e a defasagem do changelog. Preservar o GDD v0.2 como cópia histórica.
3. Quando houver autorização, completar as verificações parciais do jogo e do Studio e realizar a avaliação visual no navegador, incluindo controles móveis, transições de animação e sombra da prévia artística.
4. Submeter à decisão do proprietário as pendências técnicas já inventariadas: HUD de estamina divergente, regras de montaria em dois caminhos, recursos sem consumidor, dependência ausente do mapa ortogonal histórico e avaliação de custo da cena. As propostas de modularização, rede, streaming e composição visual estão em avaliação.
5. Validar os três registros com o proprietário. Qualquer etapa seguinte, atualização, commit ou integração depende de seu próprio escopo autorizado.

## Registro histórico da etapa 49.4 (substituído pelo estado acima)

Creator Studio integrado à interface React, disponível em desenvolvimento (`import.meta.env.DEV`), com painel flutuante e abas Personagens (vazia) e NPCs. O gerenciador cria cópias estáticas do aventureiro reutilizando as texturas Phaser, com IDs individuais, lista sincronizada, seleção por clique ou lista e círculo dourado nos pés. Arrastar reposiciona o NPC; scroll gira em oito direções enquanto selecionado; ESC desmarca e Delete ou botão remove. Sem seleção, o scroll mantém o zoom; o minimapa conserva seus controles. Fechar o painel desativa a edição e mantém os NPCs na cena. A posição inicial é automática, à direita do centro da câmera, com verificação de terreno. Arraste verifica o destino, não todo o trajeto. Não há IA, caminhada animada durante arraste, colisão entre NPCs, persistência após recarregar, nem outros modelos disponíveis.

Validação de 04/12/2026: proprietário relatou funcionamento das animações e calibração final, abertura do painel, criação do NPC e funcionamento dos controles de edição. `npm.cmd --prefix client run build` concluiu em 834 ms, sem erros, com aviso de chunks maiores que 500 kB após minificação. Não houve execução independente nesta revisão nem novo lint ou teste de desempenho. Última referência Git observada: `9974b0d` (HEAD/main e origin/main local); commit/push desta sessão ainda pendentes.

**Próxima etapa proposta: 49.5 — persistência local dos NPCs**, mediante autorização. Depois, modelos adicionais. A integração da estamina à barra React permanece pendente.
