# Decisões do Bloodvelt

> Registro inicial de 03/12/2026, sujeito a complementação após a recuperação histórica.

Este registro documenta aprovações explícitas desta conversa. A fonte normativa das regras de trabalho é o [AGENTS.md](AGENTS.md), aprovado pelo proprietário e preservado em `a0c32d3`. A conversa original do ChatGPT ainda não foi recuperada integralmente.

| Decisão aprovada | Alcance | Evidência verificável |
|---|---|---|
| Adotar o AGENTS.md consolidado como documento vigente. | O agente consulta as fontes pertinentes, identifica incoerências e riscos com autonomia analítica e comunica-se em português brasileiro com explicações técnicas e, quando necessário, instruções passo a passo. A documentação oficial é a fonte compartilhada entre ChatGPT, Codex e outras ferramentas. | Mensagem de aprovação da versão consolidada e autorização de criação. `AGENTS.md`, seções 3, 4 e 10. |
| Separar discussão de execução. | Sugestões e aprovação conceitual não autorizam implementação automática. A execução depende do escopo da etapa. As propostas das auditorias permanecem em avaliação. Lacunas históricas não devem ser preenchidas por suposição. | Diretrizes complementares aprovadas. `AGENTS.md`, seções 3 a 5. |
| Trabalhar incrementalmente e preservar o que já existe. | Preservar comportamento, trabalho pendente e padrões artísticos aprovados. Validar pela entrada normal, registrar limites e avaliar dependências de recursos antes de propor remoção. Alterar identidade artística ou excluir recursos gráficos exige autorização específica. | `AGENTS.md`, seções 5 e 6. |
| Manter documentação permanente e registrar divergências. | Registrar aprovações relevantes e substituições em `DECISIONS.md`, atualizar a continuidade por etapa validada e revisar os demais documentos no encerramento, conforme escopo. Informar fontes e efeitos quando código e documentação divergirem. | `AGENTS.md`, seções 4 e 8. |
| Controlar commits, pushes, tags e versões. | Conferir branch, árvore e índice. Prever commits intermediários de segurança mediante autorização, sem incrementar versões por alterações isoladas. Push, tags, versões e operações destrutivas exigem autorização nos termos do AGENTS.md. | `AGENTS.md`, seção 7. |
| Relatar cada implementação e preservar continuidade entre conversas. | Apresentar arquivos, validação, limitações, pendências e operações Git. Registrar contexto e próximo passo autorizado na passagem entre sessões. | `AGENTS.md`, seções 8 a 10. |
| Restaurar o GDD v0.2 como base documental histórica. | Recuperar integralmente `4695916:GDD.md`, sem revisão editorial ou atualização de regras. O arquivo permanece como base histórica enquanto se recuperam decisões posteriores. | Autorização específica de restauração. Objeto Git `7965e8d13a7fb6cbe1de76b3019b0f1dfc6944b5` confirmado no ponto de segurança. |
| Estabelecer um ponto de segurança local para a documentação e o Studio. | O commit autorizado contém somente `AGENTS.md`, `GDD.md` e os sete arquivos do laboratório, com pasta e conteúdo preservados. | Autorização específica e confirmação do commit `a0c32d3ed6967f0e0cc4bd7e6af4fc45e42a5caf`. |
| Criar os registros iniciais de continuidade, auditoria e decisões. | Autorização limitada aos três novos documentos na raiz, em UTF-8, sujeitos à complementação após a recuperação histórica. As demais etapas terão autorização própria. | Pedido atual do proprietário. |
| Adotar 1024 × 1024 px como referência de produção artística do Bloodvelt. | Qualidade baixa em 256 × 256, média em 512 × 512 e alta em 1024 × 1024. Ultra em 2048 × 2048 fica em avaliação futura. Produzir arte originalmente em alta definição, com suavização adequada ao estilo semirrealista e aplicação progressiva conforme a finalidade e as dimensões do recurso. Preservar a independência entre resolução, coordenadas lógicas, escala física, colisões e biomecânica. Versões otimizadas por qualidade são trabalho futuro. A integração definitiva depende de validação de memória, carregamento e desempenho com múltiplos personagens simultâneos. A execução aprovada nesta etapa abrange o laboratório 47B.2. | Aprovação explícita do proprietário em **Bloodvelt — Aprovação do padrão gráfico HD**. Diretrizes em [ART_DIRECTION.md](ART_DIRECTION.md). |
| Retomar o aventureiro estilizado como identidade artística do personagem mestre. | Usar os recursos existentes do aventureiro de cabelo castanho, vestimenta medieval, botas, cachecol e mochila como referência oficial. Esta decisão substitui a orientação realista dos pilotos V3 e suspende seu desenvolvimento artístico. Preservar os arquivos V3 e os avanços técnicos, incluindo renderização HD de 1024 × 1024, estrutura modular e 22 controles biomecânicos. Produzir a futura arte na resolução de origem adequada. | Decisão explícita do proprietário em **Bloodvelt — Retomada da identidade artística original**. Referências e inventário em [ART_DIRECTION.md](ART_DIRECTION.md). |
| Adotar a variante do aventureiro sem mochila como base e separar a mochila com suas alças como equipamento. | A aparência base aprovada é a variante sem mochila. Bolsa de costas, rolo e alças correspondentes são camadas independentes, equipadas ou removidas como um conjunto visual. A aprovação da 47C.1 abrange a preparação dos recursos e a seleção visual no laboratório. Inventário e atributos do jogo ficam fora desta etapa. | Aprovação visual e autorização explícita do proprietário em **Bloodvelt — Etapa 47C.1: Preparação do Aventureiro Modular HD**. |

Nenhuma decisão conceitual da conversa antiga ou substituição específica de regra de jogo foi confirmada nesta etapa. As sugestões técnicas estão em [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md).

## Aprovações de 03–04/12/2026 — etapas 48 e 49

- Substituir a orientação artística anterior pelo novo aventureiro estilizado sem mochila. O proprietário confirmou a troca dos 45 PNGs e aprovou a aparência e a calibração final após testes no mapa. Os pilotos realistas/semirrealistas e o aventureiro modular HD não são referências artísticas vigentes. Preservar a capacidade técnica de rig e calibração.
- Adotar o porte visual do aventureiro como padrão de humanos e NPCs comuns, com liberdade de variação intencional. As compensações específicas do atlas atual constam em ART_DIRECTION.md.
- Integrar Creator Studio ao jogo, reservando a aba Personagens vazia e priorizando adicionar/remover NPCs. Aprovação dos controles por clique, arraste e scroll; o proprietário confirmou funcionamento em jogo.
- Persistência, modelos adicionais, comportamento e colisões de NPCs permanecem pendentes; não são entregas aprovadas como concluídas.

As decisões desta seção substituem as orientações artísticas incompatíveis das entradas anteriores, sem apagar seu histórico.

## Aprovações posteriores — 04/12/2026

- 49.5–49.8: persistência local, colisões, exclusão individual, seleção de alvos e biblioteca visual com posicionamento pelo mouse. Aprovação relatada pelo proprietário nesta conversa; substitui a pendência anterior.
- Personalização: corpo/cabelo em camadas, paletas e estilos predefinidos, três portes e três alturas, sem sliders livres; aprovada conceitualmente, execução artística adiada explicitamente. Reutilizar no Creator Studio e criador do jogador.
- 50.1 revisada: manter dimensões da barra inferior e habilidades; mover informações do jogador para a esquerda e alvo semitransparente para canto inferior direito do mapa. Substitui a proposta anterior de alvo superior central.
- 50.2: equipamentos acima do menu esquerdo, inventário acima das abas Chat/Combate à direita, consumíveis 2×2 junto ao HUD inferior. Aprovação visual por captura de tela e confirmação do proprietário. Refinamento estético reservado para fase própria.
- Consolidar documentação e Git antes de novas funcionalidades; sem autorização automática para commit/push/tag.

## Aprovações posteriores — etapas 50.3–50.7 (04/12/2026)

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

Consolidar na etapa 50.8 antes de iniciar atributos. O proprietário prefere comandos encadeados com resultados esperados e prints somente em divergências ou validação visual.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

### Decisões recuperadas de contexto parcial (não transcrição integral)

- Água acessível (aprovação recuperada): terreno normal, água rasa com caminhada lenta, água profunda com nado automático e velocidade própria, água bloqueada/decorativa; impedir montaria na água e desmontar com segurança; transição automática ao sair; zonas editáveis no Studio. Correnteza, mergulho, pesca, barcos, combate aquático, estamina aquática e passagens secretas reservados para futuro. Contrato `TerrainKind` existe; execução física não comprovada.
- Clima regional para eventos, futuramente integrado a cabelo, capa, faixa e vestes ao vento.
- Clãs: capacidade I–V de 6/10/15/20/25 incluindo liderança; evolução coletiva da sede permanente independente de perda territorial. Aprovação recuperada de memória, confrontar com histórico integral se disponível. Não alterar regras de guerra ou raide.
- HUD futura: rastreador recolhível de missões/campanhas, calendário, hora do servidor, coordenadas e marcadores no minimapa, efeitos positivos/negativos/debilitantes com duração e stacks, janela de personagem com modelo e slots/atributos. Parte possui interface local; acabamento e sistemas completos não comprovados.

- Remover descanso automático e restaurar Descansar manual com Ground_Sit_Enter/Loop/Exit; recuperação solicitada de vigor, implementação observada de estamina. Não resolver por suposição.
- Priorizar finalização do personagem e animações antes de recursos ambientais; preservação de variantes e adiamento da otimização de equipamentos/VeltStudio. Escopo exato das aprovações intermediárias permanece em recuperação.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Mobile web: aprovado para etapa futura. Primeiro acesso Android pela rede local Vite confirmado por capturas (mapa, personagem, HUD, minimapa); layout desktop exige rolagem e ocupa área útil. Controles touch, FPS, memória e estabilidade não validados. Priorizar paisagem, HUD compacto, menu/chat recolhíveis, toque/joystick, habilidades acessíveis e qualidade adaptativa, preservando desktop.
- Portal oficial com cadastro/login, seleção de personagem e botão Entrar no jogo, solicitando tela cheia mediante gesto; fallback em navegadores que limitam fullscreen. Aplicativos Android/iOS também desejados. PWA e Capacitor são opções técnicas a avaliar, não decisões de tecnologia definitivas. Uma base compartilhada e mesmo mundo/conta/progresso dependem de backend futuro; não há autenticação ou sincronização multi-dispositivo comprovada.
- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.
- Personalização anatômica localizada (barriga, proporções etc.) discutida e explicitamente deixada de lado; não é tarefa atual nem autorização para sliders livres. Preservar decisões anteriores sobre presets.

- Aprovado: encerrar novas rodadas de validação visual Blender após amostragem; auditoria automática e revisão no jogo. Durante a rodada de sete testes, “próximo” significou aprovação da amostra anterior. Não generalizar essa convenção para outras autorizações.
- Integração automática, sem transferência manual de milhares de arquivos; preservar recursos anteriores e separar saída do laboratório.
- Histórico do console Blender atualizado diariamente, sem apagar versões anteriores; RECOVERY.md atualizado com prompt de retomada ao encerrar sessão.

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

Decisões explícitas: painel aprovado com navegação por áreas; unificar animações por função; mapa máximo proporcional; chat fixo; mercado físico; montaria sem painel animado por ora; Ultimate RPG Pack adiado até conceito de equipamentos. Decisões de implementação provisórias: taxas de estamina e acesso local Vite.


## Adendo vigente — 06/12/2026 — etapa 52.3

Usuário decidiu priorizar biblioteca ambiental, aprovou lote piloto, pediu substituição efetiva do chão (não filtros), correção de miniaturas e foco de teclado. Aprovou evolução visual do terreno 52.3. Adiou três frentes finais e testes repetidos para amanhã. Decisões técnicas provisórias: paginação 48, rota Vite local, escala/colisões por categoria, extras preservados.

Consulte SESSION_2026-12-06.md.
