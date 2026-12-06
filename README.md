
# BLOODVELT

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
