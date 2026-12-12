## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Sessão de 11/12 até madrugada de 12/12: VeltForge 1.8–2.4: modularização, UV/texturas, biblioteca 41 receitas, Rig65 e protótipos. 2.5: VeltPreview. 2.6: musculoso Tripo, 2.6.1–2.6.3: pesos/nuca/braços, corrida, peitoral e braceletes. 2.7: robusto independente, quatro tons; corrigida expectativa de título desatualizada do teste Rig65. 2.8: atlético independente, VeltAnatomy experimental (seis controles) e VeltWeapons (espada, machado, cajado GLB). 16 testes individuais OK registrados; bateria completa não confirmada. Nenhum patch do jogo principal entregue nesta sessão de oficina. Ver SESSION_2026-12-11.md e TECHNICAL_AUDIT.md.

---


# CHANGELOG — BLOODVELT

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Estado observado na auditoria local de 10/12/2026 às 23h39 (Fortaleza): HEAD e origin/main local 42253f6, checkpoint F.28.5; nenhum arquivo em staging. Cinco arquivos rastreados modificados (124 inserções, 48 remoções), novos arquivos VeltLogic/HUD e documentação não rastreados. F29/F29.2 instaladas segundo sessão; validação integral lint/build, commit e push ainda pendentes. F30 é snapshot, não tag. VeltForge local 1.7; hotfix de testes entregue em pacote cumulativo 1.7.1, instalação desse pacote não confirmada. Vídeo final confirma interface e órbita, não aprovação final nem integração do Orc no jogo. O patrulheiro continua ativo.
Conversão F28.3: `client/docs/F28.3-Recursos.json` registra 19 modelos base, 1.329 elegíveis e exportados, zero falhas no relatório, patrulheiro true com dois skins e idle/run/walk. Isso não é teste de todos os recursos no mapa. R02/R03/R07: 113.418 entradas inventariadas, 8.533 registros OK, 658 erros (329 DAE sem importador, 329 ASCII FBX não suportados); 62.058 hashes únicos, 1.294 registros com rig, 68 assinaturas de topologia; 196 PNGs R07 catalogados. Export compacto não substitui dados brutos de 7 GB. VeltAudit 2.0 e Base-Conhecimento entregues, instalação/validação não confirmadas. Orc FBX 15.058 quads + 2.993 triângulos; GLB 33.109 triângulos/16.756 vértices, sem UV/rig/texturas originais; vestimenta fundida. 1.7 padrão equipado 34.303 triângulos, 20.338 vértices, 23 juntas, 3 clipes e 4 texturas procedurais. Rig e UV são piloto; retarget e Blender real pendentes. Hotfix de testes diferencia modelo desarmado e equipado; seis testes reportados aprovados no ambiente de entrega, não comprovados na máquina local. Exemplos estáticos antigos são 1.6.
Mudanças desta sessão: VeltLogic F29, HUD F29.2, VeltAudit/R07 e ferramentas externas VeltForge 1.0–1.7.1. Não há nova versão/tag oficial do jogo confirmada.

Consulte [SESSION_2026-12-10.md](SESSION_2026-12-10.md) e [PROMPT_RETOMADA_2026-12-11.md](PROMPT_RETOMADA_2026-12-11.md). O histórico abaixo permanece intacto; em conflitos de estado e prioridade, este registro tem precedência.


Registro oficial das alterações do projeto.

## [Unreleased]

### Atualização prioritária — sessão de 07/12/2026 (Fortaleza), etapa 55.2E

Este registro substitui instruções anteriores conflitantes sobre o estado atual, sem apagar o histórico. Versão oficial conhecida: v0.54.0, `f0e55cb70307f19315bd0a2fad8b9a6318cfb775`. Checkpoint local de código preparado; execução do commit e hash ainda não confirmados. Nenhuma nova tag ou push confirmado.

- 55.1: quatro meshes auxiliares do pack04 sem material ocultadas do catálogo; fontes preservadas; correção de foco de teclado no VeltStudio. Consolidação do manifesto ainda pendente.
- 55.2B–D.4: projeção, rotação, minimapa e controles; a camada Canvas2D experimental provocou regressões de foco, zoom, animação, sobreposição e desempenho. Abordagem abandonada.
- 55.2D.5: integração da câmera ao Phaser por `worldCamera.ts`; retirada da camada experimental do código ativo; usuário aprovou funcionalmente a entrega. Sem novo cenário de teste.
- 55.2E: ordenação visual e seleção por profundidade; usuário observou pedras/troncos com sobreposições/colisões a revisar e NPCs sem animações. Não considerar resolvidos.
- Validação local de encerramento: ESLint e build aprovados; 153 módulos, 2,90 s, JS 2563,45 kB, gzip 566,57 kB; aviso de chunk >500 kB. Não há nova medição de FPS/mobile.
- Staging confirmado por captura: sete arquivos, 732 inserções e 158 remoções; `git diff --cached --check` sem saída. Arquivos: `client/src/components/CreatorStudio.tsx`, `client/src/game/GameCanvas.tsx`, `client/src/game/ambientClassification.ts`, `client/src/game/continuousTerrain.ts`, `client/src/game/isoProjection.ts`, `client/src/game/scenes/WorldScene.ts`, `client/src/game/worldCamera.ts`.
- Recursos não rastreados em `client/public/game/sprites/ambiental-ativo/`, `ambiental-v1/`, tilesets antigos e outros diretórios: inventariar e preservar cópia recuperável. O commit seletivo não constitui backup integral. Não executar `git clean`.
- Histórico Python Blender de 07/12 não exportado nesta sessão; confirmar se houve comandos novos e preservar snapshots existentes.
### Controles e arquitetura vigentes

Rodinha mantida + arraste: rotação livre 360°, sem tecla auxiliar, sentido acompanha o mouse; scroll: zoom; ângulo persistente inclusive após F5; R restaura. Botão direito mantido: seguir cursor; clique rápido: contextual; esquerdo: clique/seleção; WASD/setas: movimentação; Shift: corrida; Espaço: pulo; C: agachamento. Minimapa acompanha orientação; VeltStudio não deve congelar o personagem. Preservar coordenadas canônicas, IDs, mapas, âncoras, colisões e dados locais. Usar o cenário existente como único ambiente de validação; não criar cenas ou camadas experimentais paralelas. Codex reservado a refinamentos/emergências, não desenvolvimento ordinário. Tripo: 3.160 créditos preservados, não gastar sem aprovação.


### 05/12/2026 — Biblioteca Universal V3 (checkpoint intermediário, sem versão nova)

- Biblioteca Universal 3D V3: 639 origens FBX, 520 recursos binariamente distintos no catálogo, 1.040 ações T1/T2 (corpo e roupas, não masculino/feminino). Conversão integral: 514 novos recursos mais seis do piloto, zero falhas registradas. Após reabrir o checkpoint, proprietário confirmou 2.491 ações totais, 1.040 V3 e todas as 1.040 protegidas por fake user.
- Sete amostras definitivas aprovadas pelo proprietário: ataque 2H, disparo de arco, corrida, magia, arremesso, mineração e dança. Aprovação por amostragem, não revisão individual de 520 movimentos.
- Exportador 2D 0.1: 3 recursos × 8 direções, 24/24 PNGs, saída normal após cerca de 3min17s. Exportador 0.2: execução integral em andamento, reaproveita piloto. Último progresso informado pelo proprietário às 17h33: 93/520 recursos completos (17,88%); contagem exata de PNGs e pendências nesse instante não informadas. Meta teórica 4.160 folhas, sujeita a pendências de enquadramento.
- Primeira execução integral encerrou com código 1 ao gravar `_frame.png` (OpenImageIO), 519 folhas e 64 recursos completos, zero pendências naquela consulta. Unidade E: 517,41 GiB livres, teste de gravação OK. Remoção exclusiva do temporário e retomada autorizadas; causa exata não confirmada. Se recorrente, implementar temporários exclusivos e tentativas limitadas, sem sobrescrever folhas válidas.
- Nenhum sprite universal foi integrado ao cliente nesta sessão. Preservar 368 folhas do Patrulheiro e recursos legados. Próximo passo: finalizar renderização, auditar manifesto/PNGs, tratar pendências, integrar automaticamente catálogo e arquivos ao VeltStudio e ao motor, carregar sob demanda, validar dentro do jogo; não repetir rodadas manuais de Blender sem necessidade técnica concreta.
- Último Git relatado: `b0f38bc` (50.27), estado local com alterações pendentes; não reconferido agora. Sem novo build, lint, commit, push, tag ou mudança de versão nesta atualização documental.

Planejamento futuro: mobile web, portal e aplicativos Android/iOS; sombras projetadas/dinâmicas. Ver IDEAS e DECISIONS.


### 04/12/2026 — Etapas 50.3–50.7 e correções de integração

#### Adicionado
- Presets de altura e porte por NPC, integrados ao posicionamento e persistência.
- Movimento por dois cliques, biblioteca de ambiente, edição e persistência dos objetos com colisões.
- Persistência de posição, orientação e estamina do jogador; retorno desmontado.
- Alvo de objetos no editor; velocidade Dev 1×/3×/5×, teleporte por mouse, coordenadas ou ID, zoom 25%–300% e coordenadas atuais.
- Editor compacto com abas e categorias; corrida por cliques consecutivos (300 ms).

#### Corrigido
- Regressões de posicionamento e presets ao integrar versões do editor.
- HUD aguarda carregamento do snapshot; vida e mana ainda provisórias.

#### Validação e pendências
- Build final 659 ms; editor 0 erros/0 avisos; aviso de bundle >500 kB permanece. Aprovações de funcionamento relatadas pelo proprietário; checklist individual não executado nesta revisão.
- Etapa 50.8: documentação, revisão do staging e tags, commit/push pendentes. Sem nova versão atribuída. Arte modular e acabamento da HUD adiados.


### 04/12/2026 — Etapas 49.5–50.2

#### Adicionado
- Persistência local, colisões de NPCs e exclusão individual na lista.
- Seleção de alvo independente da edição e painel flutuante de informações.
- Biblioteca visual de entidades, pesquisa, prévia válida/inválida, giro e posicionamento repetido.
- Ponte de estamina Phaser–React e indicador de postura/exaustão.
- Abas Chat/Combate (conteúdo provisório), quatro espaços rápidos de consumíveis.

#### Alterado
- HUD inferior compacto, alvo no canto inferior direito do mapa, equipamentos acima do menu esquerdo, inventário acima das abas à direita.
- Removida barra provisória de estamina sob o minimapa e painel antigo de alvo vazio.
- Função antiga `removeNpc` removida pelo proprietário no editor.

#### Validação e pendências
- Build de 842 ms antes da última correção; aviso de chunks >500 kB. HUD 50.2 e biblioteca 49.8 aprovadas pelo proprietário. Registro histórico: build posterior e consumo/recuperação confirmados na atualização acima.
- Personalização visual e refinamento da HUD adiados; piloto 49.9A ainda não consolidado naquele momento; integrado posteriormente.
- Sem versão/tag nova atribuída; commit/push ainda pendentes.

### 03–04/12/2026 — Etapas 48 e 49.1–49.4

#### Adicionado

- Creator Studio integrado ao jogo em modo de desenvolvimento, com abas Personagens e NPCs.
- Criação e remoção de NPCs estáticos, seleção no mapa e na lista, arraste, rotação pelo scroll, ESC e Delete.
- Sincronização da lista ao reabrir o painel.

#### Alterado

- Substituição das 45 folhas de animação do aventureiro por modelo estilizado sem mochila.
- Calibração de escala por ação e correção específica das diagonais de repouso; prévia V2 desativada por padrão.

#### Validação e pendências

- Build concluído sem erros; aviso de chunks acima de 500 kB.
- Validação visual e funcional relatada pelo proprietário.
- Persistência, outros modelos, criador de personagens e integração da estamina React pendentes.
- Sem nova versão ou tag atribuída nesta revisão.


### 30/11/2026 — Fundação do projeto

#### Adicionado

- Definição oficial do nome Bloodvelt.
- Definição do universo Velt.
- Definição da capital principal Veltúria.
- Preparação do ambiente de desenvolvimento.
- Instalação do Node.js e NPM.
- Instalação do PostgreSQL 17.
- Instalação do pgAdmin 4.
- Instalação do Tiled 1.12.2.
- Criação do banco de dados bloodvelt_dev.
- Inicialização do repositório Git local.
- Criação do repositório privado no GitHub.
- Configuração do .gitignore.
- Criação da documentação inicial.

#### Pendente

- Inicialização do frontend.
- Inicialização do motor gráfico.
- Estruturação do backend.
- Integração com o banco de dados.
- Primeiro protótipo funcional.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

### Progresso observado entre 04 e 05/12 — 50.27 (sem nova versão)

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

Unreleased — conclusão de sessão: exportação integral V3, auditorias PNG, catálogo unificado, painel VeltStudio reorganizado, integração local dos movimentos básicos, recuperação de estamina, Grimório, HUD compacta, chat fixo e proteção Git. Nenhuma versão/tag atribuída nesta entrega.


## Adendo vigente — 06/12/2026 — etapa 52.3

Etapa 51: v0.51.0, commit 0207c9c, push/tag confirmados. Etapa 52 (Unreleased até confirmação Git): piloto V1/V2, correção de texturas, recuperação WoodLog, miniaturas 72px, foco WASD/setas, produção 1348, recuperação 19, auditoria corrigida 1348/1348, catálogo completo e novos atlas. v0.52.0 proposta para fechamento; build/lint adiado.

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

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

- 55.2F.1–F.5: auditoria ambiental e produção 32 perspectivas; 1348 entradas, 1214 publicados (38848 PNGs), 19 falhas (alpha totalmente transparente em pelo menos um ângulo, retry não resolveu), 115 protegidos por materiais/transparência. Preservar originais e correções. Biblioteca client/public/game/sprites/ambiental-multidirecional32. Script scripts/ambiental_v3/gerenciar_biblioteca32.py. Não refazer exportação. Pinheiro pack03 bva-03-d789bf234da6e7737cfc testado visualmente.
- F.6–F.7: sincronização e câmera orbital; 360 graus com mouse. F.8: aldeia sobre cenário antigo falhou; preload/prefetch de todos os 38848 ângulos provocou saturação de RAM (13,8/16 GB observados), revertido seletivamente; aldeia não aprovada. Nunca carregar biblioteca completa. F.9: substituição por mapa-base de teste, 32x32, um setor, 26 objetos planejados/19 modelos, arquivos base-map-01.json, testBaseMap.ts, continuousTerrain.ts, WorldScene.ts e worldCamera.ts. Floresta antiga desvinculada da inicialização; exclusão física ainda não comprovada. Mapa não é definitivo, usuário autoriza substituição e limpeza auditada.
- F.10–F.11: câmera sem espera de textura, resposta direta ao mouse, antecipação e suavização; ainda havia atraso visual. F.12: uploads GPU limitados por quadro, cache LRU, piloto 128; F.13: VeltLOD angular 8/16/32/64/128, tamanho projetado, integração lógica com chunks, hysteresis, orçamento em bytes. Não confundir com descarregamento físico completo por chunks. Renderizar-Mapa128.ps1 falhou por agrupamento de IDs no Windows PowerShell; corrigidas duas expressões @( ... | ConvertFrom-Json) para ( ... | ConvertFrom-Json). Publicação confirmada 21:45: 19 modelos no catálogo, último Crate_Wooden 128/128, zero falhas no último, MAPA 128 PUBLICADO. Total esperado 2432 imagens. Não renderizar novamente. Conferir catálogo ambientMultidirectional128.ts e caminhos nele, não presumir que todos os PNGs foram auditados individualmente.
- F.14: painel F8, forçar 128 e mesclagem, orçamento experimental 512 MiB. Vídeo 22:03:12: painel reportou 60 FPS, p95 16,9–17,2 ms, até 24 objetos sem ângulo desejado, erro máximo 90,41 graus, ~387 MiB estimados, zero falhas; com cache atualizado 0 ausentes, erro 5,44 graus. Não confundir FPS médio com fluidez angular. F.15: 32 ângulos residentes por modelo ativo (608 meta), 128 complementares, seleção próxima, cancelamento obsoleto, antecipação pela velocidade, cache protegido. Usuário confirmou melhoria muito grande. Hotfix TypeScript linha 3259: view: typeof pair.a -> view: NonNullable<typeof pair>["a"]. Hotfix whitespace NBSP e gravação UTF-8; evitar Get-Content sem Encoding em arquivos UTF-8 sem BOM. F.16 incorpora hotfixes, mesclagem ambiental off por padrão, principal opaco, preload Idle/Walk/Sprint direções usadas, sombra canônica e atualização após NPCs. Vídeo final novo de 22:31:47 (60 FPS, ~21 s); transparência não evidente na amostra, personagem/sombra e naturalidade da câmera ainda precisam de revisão. Não afirmar inversão angular confirmada. Vídeo 22:19:36(1) duplicado do anterior.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

F.17–F.25: auditoria e unificação da projeção. F.26: expansão cancelada e excedentes retirados. F.27: auditoria externa, VeltLogic não instalada. F.28–F.28.4: integração 3D, correção de composição, texturas, atores esqueléticos, sombras e iluminação. F.28.5: acesso 3D padrão, independente de URL, preserva F.28.4; instalação/validação final pendentes no momento da redação.
