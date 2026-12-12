## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Checkpoint de oficina: VeltForge 2.8, pasta externa VeltForge-2.6, porta 8770. Launcher Executar.ps1 -Modo studio-test e -Modo start; usar Python do Blender 5.3. Três corpos Orc, VeltAnatomy e VeltWeapons experimentais. Jogo principal segue checkpoint F29.2 conhecido; nenhum novo código do jogo entregue nesta etapa. Instruções detalhadas em PROMPT_RETOMADA_2026-12-12.md e SESSION_2026-12-11.md.

---


# BLOODVELT

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Estado observado na auditoria local de 10/12/2026 às 23h39 (Fortaleza): HEAD e origin/main local 42253f6, checkpoint F.28.5; nenhum arquivo em staging. Cinco arquivos rastreados modificados (124 inserções, 48 remoções), novos arquivos VeltLogic/HUD e documentação não rastreados. F29/F29.2 instaladas segundo sessão; validação integral lint/build, commit e push ainda pendentes. F30 é snapshot, não tag. VeltForge local 1.7; hotfix de testes entregue em pacote cumulativo 1.7.1, instalação desse pacote não confirmada. Vídeo final confirma interface e órbita, não aprovação final nem integração do Orc no jogo. O patrulheiro continua ativo.
Direção vigente: fantasia medieval estilizada detalhada, coerente com o patrulheiro e a quarta referência de 10/12 (humanoides infernais estilizados), sem copiar arte externa, sem fotorrealismo ou simplificação geométrica grosseira. Seis bases anatômicas independentes: Humano, Orc robusto único, Infernal, Celestial, Anão, Elfo. Concluir Orc primeiro, depois humano próprio, demais em ordem a definir. Tripo seletivo para geometria; nenhuma despesa automática. Retarget de animações autorizadas, materiais/texturas e equipamentos modulares ajustados por anatomia. Manter 360°, desempenho e LOD; se navegador comprometer significativamente qualidade, fluidez ou mobile, apresentar evidências e alternativas antes de decidir migração.
Próxima sessão: verificar hotfix e código atual; trabalhar no Orc antes de gerar outras raças. Corrigir machado/pegada, escudo, encaixes e clipping, materiais faciais, pele/roupa/unhas, pesos, simetria, contato dos pés e animações. Usar Blender para UV/bake, sockets e retarget da Biblioteca Universal autorizada. Testar idle/walk/run, órbita e exportação no ambiente experimental; medir desempenho e só integrar após autorização, sem substituir patrulheiro. Depois humano próprio, demais raças, avaliar Tripo para asas/armas/armaduras; NPCs e personalização após bases consolidadas.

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

> Um mundo. Diferentes destinos.

## Sobre o projeto

Bloodvelt é um RPG multiplayer de fantasia sombria,
desenvolvido para navegadores de computadores e
dispositivos móveis.

O jogo acontece no universo de Velt, cuja capital
principal é Veltúria.

## Filosofia

- Identidade artística própria.
- Competitividade acima da extravagância.
- Profundidade estratégica.
- Liberdade de desenvolvimento do personagem.
- Economia persistente.
- Simplicidade visual e técnica.
- Expansão progressiva do conteúdo.

## Características planejadas

- Exploração em mapas 2D.
- Quatro raças e seis classes.
- Combate automático estratégico.
- Árvores de talentos independentes.
- Profissões e economia entre jogadores.
- Masmorras individuais, duplas e trios.
- Raides de clã com cinco participantes.
- Guerras territoriais 6x6.
- Residências e construções territoriais.
- Sistema de criminalidade e reputação.
- Narrativas com escolhas e consequências.

## Tecnologias

### Frontend em uso

- React
- TypeScript
- HTML e CSS
- Vite
- Phaser
- Tiled

### Backend previsto

- Node.js
- Fastify
- PostgreSQL
- Prisma
- WebSocket
- Colyseus (em avaliação)

### Desenvolvimento

- Visual Studio Code
- Git
- GitHub
- pgAdmin 4

## Documentação

- GDD.md — Documento de design do jogo.
- ROADMAP.md — Etapas de desenvolvimento.
- CHANGELOG.md — Histórico de alterações.
- IDEAS.md — Ideias e propostas futuras.

## Status

Protótipo local jogável de exploração isométrica (04/12/2026). Multiplayer, combate e economia persistente continuam planejados.

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

A HUD vigente tem equipamentos (14 espaços) acima do menu esquerdo, mapa central, inventário (40 espaços) no topo direito e abas Chat/Combate abaixo dele. Na barra inferior estão retrato, nome, raça, nível, vida, mana, estamina, quatro consumíveis em 2×2 e oito habilidades preservadas em tela larga; o restante permanece livre. O alvo aparece semitransparente no canto inferior direito do mapa somente quando selecionado. Equipamentos, inventário, consumíveis, habilidades e mensagens são representações de interface, não sistemas completos. A estamina real do Phaser é publicada para React por `playerStatus.ts`; a antiga barra sob o minimapa foi retirada. Vida e mana ainda são fixas. Consumo e recuperação foram confirmados pelo proprietário; cobertura individual de salto e exaustão não registrada.

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Para executar a partir da raiz: `npm.cmd --prefix client run dev`. Para verificar a compilação: `npm.cmd --prefix client run build`.

O Creator Studio experimental 46 continua separado: `experimentos/Bloodvelt-etapa43-laboratorio/Teste-biomecanica.html` (Live Server).

Data de início: 30/11/2026.

## Direitos

Projeto privado. Todos os direitos reservados.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

- Git: `103b351` (04/12 12:44:21), consolidação até 50.7; `b0f38bc` (05/12 03:14:06), progresso 50.27; `main` alinhada à referência local `origin/main` no diagnóstico. Seis arquivos rastreados modificados fora do índice; arquivos experimentais e diagnósticos não rastreados. Não houve novo commit, push ou tag nesta revisão.
- VeltStudio: painel administrativo local em DEV, abas Personagens, Entidades, Dev, Missões e Economia; laboratório de animações, seleção do Patrulheiro e do aventureiro legado e configuração de entidades. Perfis locais registram modelo, raça prevista, controle, arma prevista e público do equipamento (NPC/jogador/compartilhado); não equipam itens, não transformam raças nem transferem controle.
- Fundação RPG: `foundation.ts` define atributos, ramos raciais/de classe, níveis de árvores, slots, coleções, missões, efeitos, reputações, moedas, títulos, habilidades, calendário e terrenos. Interfaces de consulta e dados demonstrativos, sem progressão ou combate autoritativo. Nove vínculos de habilidades (teclas 1–9), apenas habilidades desbloqueadas e não passivas; seleção de slot não executa combate. Vida e mana continuam fixas.
- Missões administrativas: `adminQuests.ts` e `QuestAdministration.tsx`, persistência local `bloodvelt.admin-quests.v1`, destinatário geral ou ID local; não há concessão de recompensas pelo servidor. Economia: `EconomyAdministration.tsx`, ledger de teste `bloodvelt:economy-admin-v1`, Gold/Cash, entradas/saídas, escopo territorial, motivo obrigatório, saldo não negativo, confirmação para zerar, registros de preços/leilões/pedidos; não é mercado ou economia real.
- Interface: `RpgFoundation.tsx`, `MapStorage.tsx`, `SidebarMinimap.tsx`, `Layout522.css`, `CharacterPortrait.tsx`, `PlayerHud.tsx`; rastreador/diário de missões, calendário, efeitos, coleções, grimório e painéis de desenvolvimento. `worldLocation.ts` publica coordenadas arredondadas. Não presumir que todos os painéis são sistemas funcionais.
- Descanso manual: `WorldScene.ts` contém `startRest`, `standFromSeat` e menu Descansar/Levantar; não há descanso automático identificado. Patrulheiro usa Ground_Sit_Enter/Loop/Exit. Recuperação efetiva no código é de **estamina** (variável `stamina`, 6/s sentado; caminhada comum +1/s, parado em pé sem recuperação); o pedido histórico fala em vigor. Não equiparar vigor e estamina definitivamente: GDD os define separados. Confirmar nomenclatura e regra antes de mudar código. Validação em jogo pendente.

Laboratório Blender: `experimentos/Bloodvelt-Laboratorio-3D/`; scripts `scripts/exportar_sprites.py` e `scripts/exportar_ground_sit.py`. Manifesto de runtime em `client/public/game/sprites/ranger/manifest.json`. Consultar CONTINUITY e TECHNICAL_AUDIT para limites e retomada.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Biblioteca Universal 3D V3: 639 origens FBX, 520 recursos binariamente distintos no catálogo, 1.040 ações T1/T2 (corpo e roupas, não masculino/feminino). Conversão integral: 514 novos recursos mais seis do piloto, zero falhas registradas. Após reabrir o checkpoint, proprietário confirmou 2.491 ações totais, 1.040 V3 e todas as 1.040 protegidas por fake user.
- Sete amostras definitivas aprovadas pelo proprietário: ataque 2H, disparo de arco, corrida, magia, arremesso, mineração e dança. Aprovação por amostragem, não revisão individual de 520 movimentos.
- Exportador 2D 0.1: 3 recursos × 8 direções, 24/24 PNGs, saída normal após cerca de 3min17s. Exportador 0.2: execução integral em andamento, reaproveita piloto. Último progresso informado pelo proprietário às 17h33: 93/520 recursos completos (17,88%); contagem exata de PNGs e pendências nesse instante não informadas. Meta teórica 4.160 folhas, sujeita a pendências de enquadramento.
- Primeira execução integral encerrou com código 1 ao gravar `_frame.png` (OpenImageIO), 519 folhas e 64 recursos completos, zero pendências naquela consulta. Unidade E: 517,41 GiB livres, teste de gravação OK. Remoção exclusiva do temporário e retomada autorizadas; causa exata não confirmada. Se recorrente, implementar temporários exclusivos e tentativas limitadas, sem sobrescrever folhas válidas.
- Nenhum sprite universal foi integrado ao cliente nesta sessão. Preservar 368 folhas do Patrulheiro e recursos legados. Próximo passo: finalizar renderização, auditar manifesto/PNGs, tratar pendências, integrar automaticamente catálogo e arquivos ao VeltStudio e ao motor, carregar sob demanda, validar dentro do jogo; não repetir rodadas manuais de Blender sem necessidade técnica concreta.
- Último Git relatado: `b0f38bc` (50.27), estado local com alterações pendentes; não reconferido agora. Sem novo build, lint, commit, push, tag ou mudança de versão nesta atualização documental.

- Mobile web: aprovado para etapa futura. Primeiro acesso Android pela rede local Vite confirmado por capturas (mapa, personagem, HUD, minimapa); layout desktop exige rolagem e ocupa área útil. Controles touch, FPS, memória e estabilidade não validados. Priorizar paisagem, HUD compacto, menu/chat recolhíveis, toque/joystick, habilidades acessíveis e qualidade adaptativa, preservando desktop.
- Portal oficial com cadastro/login, seleção de personagem e botão Entrar no jogo, solicitando tela cheia mediante gesto; fallback em navegadores que limitam fullscreen. Aplicativos Android/iOS também desejados. PWA e Capacitor são opções técnicas a avaliar, não decisões de tecnologia definitivas. Uma base compartilhada e mesmo mundo/conta/progresso dependem de backend futuro; não há autenticação ou sincronização multi-dispositivo comprovada.
- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.
- Personalização anatômica localizada (barriga, proporções etc.) discutida e explicitamente deixada de lado; não é tarefa atual nem autorização para sliders livres. Preservar decisões anteriores sobre presets.

Documentos adicionais: `RECOVERY.md` (retomada) e `SESSION_2026-12-05.md` (checkpoint técnico datado).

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

Estado atual: protótipo local validado pelo proprietário em teste geral; exportação V3 concluída, VeltStudio reorganizado. Para iniciar dev: `npm.cmd --prefix client run dev` (LAN opcional `-- --host 0.0.0.0`). Biblioteca local exige pasta original do laboratório. Produção V3 pendente.


## Adendo vigente — 06/12/2026 — etapa 52.3

Estado atual: 52.3, ambiente completo catalogado; rodar `cd client` e `npm.cmd run dev`. Rota ambiental local depende de `../experimentos/Bloodvelt-Laboratorio-3D/sprites/ambiental_v1/producao_v1`. Não é distribuição de produção. Ver SESSION_2026-12-06.md; build/lint atual pendente. Último Git confirmado v0.51.0/0207c9c; fechamento 52 proposto.

Consulte SESSION_2026-12-06.md.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

### Estado confirmado e limites
- Raiz Windows `E:\PROJETO\002 BloodVelt`; cliente `client`; laboratório `experimentos/Bloodvelt-Laboratorio-3D` (LAB); fontes originais `LAB/Biblioteca-Ambiental` (ROOT); biblioteca ativa `client/public/game/sprites/ambiental-ativo` (ACTIVE). Ambiente React/TypeScript/Phaser 4.2.1/Vite, VS Code/PowerShell, Blender 5.3.0/Python 3.13. Não confundir comandos de shell com Python.
- Capturas finais: 1348 entradas, 1348 PNGs, 1348 IDs únicos e zero divergências SHA-256. Biblioteca ativa íntegra; isso não prova aprovação artística integral, colisões, licenças ou funcionamento de todos os recursos. Os 19 PNGs extras pertencem à saída anterior do laboratório, não à biblioteca ativa. 63 pendências de procedência de licença permanecem até comprovação documental. Não somar automaticamente os 39 recursos corrigidos no marco anterior aos 77 deste lote, pois pode haver sobreposição.
- 77 publicações desta rodada: pacote 02 63/63 (60 V5, 3 V6), pacote 10 11/11, opacidade 4x 3/3. Usuário confirmou funcionamento no jogo; testes individuais não documentados para todos os assets. Manifesto pode continuar com status pending_game_review; não marcar todos aprovados.
- Quatro malhas auxiliares identificadas e registradas; ainda NÃO filtradas no VeltStudio. Não excluir nem renomear os PNGs/IDs. Integração adiada para amanhã.
- Build Vite 3,10 s com sucesso; aviso de chunks >500 kB, não bloqueante. Lint final não visível na captura; confirmar saída/código de retorno antes do commit. Não há validação de FPS/mobile desta entrega.
- Git visto às 23h49: main HEAD `ba52432` tag `v0.53.0` (docs: ajuste de formatação do changelog); anterior `3c169e2` (consolidação ambiental V2, terreno contínuo e chunks); referência local `origin/main` em `f499f97`, tag v0.52.0. Dois commits locais à frente dessa referência; estado remoto real requer verificação. Seis arquivos rastreados modificados, 978 inserções/504 remoções; não rastreados incluem código, texturas, scripts, ZIPs e arquivos temporários. Nenhum novo commit/tag/push confirmado após esse ponto. Não usar git add . / git clean / reset --hard.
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

Checkpoint local 55.2F.16; versão oficial e commit final a confirmar. Consulte SESSION_2026-12-08.md e PROMPT_RETOMADA_2026-12-09.md. Execução em client via npm.cmd run dev; F8 diagnóstico. Não carregar toda biblioteca ambiental.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Acesso de desenvolvimento canônico: http://localhost:5173/ (npm.cmd run dev em client). F8 deve indicar 3D ativo F28.5 após instalação. Não é necessário escolher modo por parâmetro. Consulte SESSION_2026-12-09.md e PROMPT_RETOMADA_2026-12-10.md para estado e recuperação.
