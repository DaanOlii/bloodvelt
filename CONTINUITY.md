# Continuidade do Bloodvelt

> Registro inicial de 03/12/2026, sujeito a complementação após a recuperação histórica.

## Estado atual — 04/12/2026

O novo aventureiro humano sem mochila, de cabelo escuro, roupa verde-azulada e botas marrons, é a referência visual vigente. Estilo 2D de fantasia medieval estilizada, jovem adulto, membros proporcionais e alongados; rejeitar chibi, realismo e semirrealismo. Os 45 PNGs de `client/src/assets/entities/player/animations/` foram substituídos e a calibração foi aprovada pelo proprietário em jogo. Cinco direções-base (E, NE, N, S, SE), com três espelhamentos, nove ações, células de 256 × 256 e ancoragem de pés em 240/256. Preservar os nomes, contagens de quadros e transparência. A mochila fica reservada como equipamento independente. Não há comprovação de produção nativa HD deste conjunto. A prévia V2 foi desativada por padrão (`previewV2 = false`); F8 permanece como alternância experimental.

Creator Studio integrado à interface React, disponível em desenvolvimento (`import.meta.env.DEV`), com painel flutuante e abas Personagens (vazia) e NPCs. O gerenciador cria cópias estáticas do aventureiro reutilizando as texturas Phaser, com IDs individuais, lista sincronizada, seleção por clique ou lista e círculo dourado nos pés. Arrastar reposiciona o NPC; scroll gira em oito direções enquanto selecionado; ESC desmarca e Delete ou botão remove. Sem seleção, o scroll mantém o zoom; o minimapa conserva seus controles. Fechar o painel desativa a edição e mantém os NPCs na cena. A posição inicial é automática, à direita do centro da câmera, com verificação de terreno. Arraste verifica o destino, não todo o trajeto. Não há IA, caminhada animada durante arraste, colisão entre NPCs, persistência após recarregar, nem outros modelos disponíveis.

Validação de 04/12/2026: proprietário relatou funcionamento das animações e calibração final, abertura do painel, criação do NPC e funcionamento dos controles de edição. `npm.cmd --prefix client run build` concluiu em 834 ms, sem erros, com aviso de chunks maiores que 500 kB após minificação. Não houve execução independente nesta revisão nem novo lint ou teste de desempenho. Última referência Git observada: `9974b0d` (HEAD/main e origin/main local); commit/push desta sessão ainda pendentes.

**Próxima etapa proposta: 49.5 — persistência local dos NPCs**, mediante autorização. Depois, modelos adicionais. A integração da estamina à barra React permanece pendente.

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
