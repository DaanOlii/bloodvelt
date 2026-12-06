
# CHANGELOG — BLOODVELT

Registro oficial das alterações do projeto.

## [Unreleased]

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

