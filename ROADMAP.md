## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Orc: musculoso/robusto aprovados visualmente; atlético integrado e demonstrado, checklist restante. Próximo: validar os três físicos e controles/armas, desenvolver piloto VeltFit de uma armadura nos três corpos, medir interseções e verificar poses. Depois: expansão modular de equipamentos, NPCs, catálogo genérico no mundo, feminino e demais raças em ordem a definir. Não migrar motor nem integrar GLBs no jogo sem testes de escala, animações, performance e compatibilidade. Decisão de restrições por físico/raça após VeltFit.

---


# ROADMAP — BLOODVELT

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Estado observado na auditoria local de 10/12/2026 às 23h39 (Fortaleza): HEAD e origin/main local 42253f6, checkpoint F.28.5; nenhum arquivo em staging. Cinco arquivos rastreados modificados (124 inserções, 48 remoções), novos arquivos VeltLogic/HUD e documentação não rastreados. F29/F29.2 instaladas segundo sessão; validação integral lint/build, commit e push ainda pendentes. F30 é snapshot, não tag. VeltForge local 1.7; hotfix de testes entregue em pacote cumulativo 1.7.1, instalação desse pacote não confirmada. Vídeo final confirma interface e órbita, não aprovação final nem integração do Orc no jogo. O patrulheiro continua ativo.
Próxima sessão: verificar hotfix e código atual; trabalhar no Orc antes de gerar outras raças. Corrigir machado/pegada, escudo, encaixes e clipping, materiais faciais, pele/roupa/unhas, pesos, simetria, contato dos pés e animações. Usar Blender para UV/bake, sockets e retarget da Biblioteca Universal autorizada. Testar idle/walk/run, órbita e exportação no ambiente experimental; medir desempenho e só integrar após autorização, sem substituir patrulheiro. Depois humano próprio, demais raças, avaliar Tripo para asas/armas/armaduras; NPCs e personalização após bases consolidadas.
Planejamento aprovado, não implementação: nações em pares humano/celestial, orc/infernal e anão/elfo; nomes e lore pendentes. Todas as classes acessíveis a todas as nações; duas classes de lançamento limitado ainda sem nomes. Três raças futuras reservadas; vampirismo/licantropia adquiridos de humanos. Cosméticos e transmogrificação sem vantagem paga, drops de masmorras difíceis com raridade, shop cosmético; construção residencial modular em instâncias individuais como ideia futura. NPCs aleatórios coerentes (seed/presets, função e equipamentos), personalização controlada de traços para jogadores. Beta fechado inicial de 100 contas autorizadas após testes internos; simultâneos ainda a definir, expansão gradual por métricas/capacidade/moderação.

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
## Próxima etapa prioritária — 55.2F.1 (retomada 08/12/2026)

1. Conferir HEAD, status, staging, resultado do commit e cópia recuperável dos recursos não rastreados; confirmar estado real antes de alterações.
2. Auditar modelos ambientais originais, IDs, manifestos, fontes FBX/Blend, materiais, dimensões, âncoras, uso e proveniência. Referência anterior: 1.348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens e manifesto.
3. Priorizar árvores, pedras, troncos e estruturas. Proposta inicial: 1–8 perspectivas conforme assimetria; grama/flores reaproveitar quando possível. Renderizar lote pequeno no Blender e validar diretamente em Veltúria antes de ampliar. Preservar estética HD estilizada, escala e IDs.
4. Integrar perspectivas, revisar colisões/âncoras, recuperar animações NPC investigando regressão antes de recriar sprites, medir desempenho e memória. Sombras ambientais projetadas somente após câmera/ambiente. Limpeza segura em paralelo, conforme AGENTS.md.
## Diretriz permanente de alta prioridade — limpeza e precisão documental
Decisão expressa do usuário em 07/12/2026, para aplicação a partir da retomada de 08/12/2026 e em todas as atualizações futuras. A limpeza não é opcional nem deve ficar indefinidamente para o fim do projeto: integrar a auditoria de obsolescência a cada entrega e executar limpezas seguras em paralelo à prioridade atual de atualização ambiental.

- Identificar e remover arquivos e pastas sem necessidade técnica, operacional, documental ou legal: instaladores já aplicados e validados, ZIPs extraídos redundantes, temporários, relatórios descartáveis, versões substituídas, cenas/camadas experimentais abandonadas, README/LEIAME sem utilidade e outros resíduos. Não acumular versões antigas dentro do projeto ativo.
- Antes de excluir, verificar referências diretas e indiretas: imports, URLs de assets, IDs, manifests, catálogos, scripts, comandos, configurações, carregamentos dinâmicos, mapas salvos, dados locais e ferramentas Blender/VeltStudio. Ausência de import estático não prova ausência de uso.
- Se houver qualquer ligação necessária, manter o arquivo até que a dependência seja substituída ou desvinculada corretamente, com testes; registrar caminho exato, motivo, referência e condição para remoção na próxima limpeza. Não cortar dependências úteis apenas para apagar arquivos.
- Ao atualizar uma pasta, revisar a versão anterior imediatamente após validar a substituição; eliminar redundâncias comprovadas, preservando somente o necessário. Consolidar backups de segurança em local apropriado; preservar fontes únicas, biblioteca original, licenças/proveniência, documentação útil, histórico Git e checkpoints. Não apagar recursos não rastreados sem cópia recuperável. Não usar git clean indiscriminadamente.
- Fazer inventário prévio com caminho completo, nome literal, versão, data, tamanho, status Git e motivo da decisão. Conferir nomes semelhantes, extensões, maiúsculas/minúsculas, datas de sessão e versões; não confundir data de modificação com data de criação ou versão. Quando necessário comparar hashes e conteúdo. Não renomear, trocar ou excluir por mera semelhança de nomes/datas.
- Classificar cada candidato como remover, preservar ou pendente de desvinculação. Conferir a lista e a raiz correta antes de comandos destrutivos; solicitar autorização específica para exclusões em massa ou incertas. Registrar o que realmente foi removido e o que ficou pendente. Verificar lint, build, carregamento dos recursos e funcionamento no cenário existente após cada lote de limpeza.
- AGENTS.md, DECISIONS.md, CONTINUITY.md e RECOVERY.md passam a registrar esta metodologia na consolidação de 07/12/2026. Não declarar limpeza, alteração documental ou testes realizados sem evidência.

---

## Metodologia de desenvolvimento

- Trabalhar em uma etapa por vez.
- Priorizar funcionalidades antes do acabamento definitivo.
- Testar cada funcionalidade antes de avançar.
- Realizar commits intermediários de segurança.
- Registrar novas ideias no IDEAS.md.
- Atualizar o GDD.md quando uma regra for aprovada ou alterada.
- Atualizar o CHANGELOG.md ao encerrar uma etapa relevante.
- Criar versões e tags somente após mudanças relevantes e validadas.

## Etapa 01 — Fundação

- [x] Definição conceitual do jogo.
- [x] Definição da identidade visual.
- [x] Escolha das tecnologias.
- [x] Preparação do ambiente.
- [x] Instalação das ferramentas.
- [x] Criação do banco de dados local.
- [x] Inicialização do Git.
- [x] Criação do repositório privado.
- [x] Configuração do .gitignore.
- [ ] Finalização da documentação inicial.
- [x] Primeiro commit e push.

## Etapa 02 — Estrutura inicial

- [x] Organização dos diretórios.
- [x] Configuração do React.
- [x] Configuração do TypeScript.
- [x] Configuração do Vite.
- [x] Instalação do Phaser.
- [x] Criação da interface principal.
- [ ] Adaptação inicial para dispositivos móveis.
- [x] Teste de funcionamento no navegador.

## Etapa 03 — Motor gráfico e exploração

- [x] Primeiro mapa de testes.
- [x] Integração entre Tiled e Phaser.
- [x] Primeiro personagem controlável.
- [x] Movimentação por teclado.
- [ ] Movimentação por toque.
- [x] Sistema de colisões.
- [x] Câmera e minimapa.
- [ ] Transição entre mapas.
- [x] Primeiros NPCs.
- [ ] Balões de diálogo.

## Etapa 04 — Servidor e multiplayer

- [ ] Configuração do backend.
- [ ] Configuração do Fastify.
- [ ] Avaliação e teste do Colyseus.
- [ ] Comunicação por WebSocket.
- [ ] Integração com PostgreSQL e Prisma.
- [ ] Configuração segura das credenciais.
- [ ] Cadastro e autenticação.
- [ ] Criação e persistência de personagens.
- [ ] Sincronização entre jogadores.
- [ ] Reconexão e recuperação de sessão.
- [ ] Área de interesse (AOI).
- [ ] Limite visual de jogadores nas cidades.
- [ ] Testes progressivos de carga.

## Etapa 05 — Fundamentos do personagem

- [ ] Atributos primários.
- [ ] Atributos secundários.
- [ ] Atributos especiais.
- [ ] Recursos vitais.
- [ ] Experiência e níveis.
- [ ] Inventário.
- [ ] Bolsa de consumíveis.
- [ ] Equipamentos.
- [ ] Raridades.
- [ ] Painel de desenvolvimento.

## Etapa 06 — Motor de combate

- [ ] Motor de combate autoritativo.
- [ ] Cálculos de dano e defesa.
- [ ] Estratégias automáticas.
- [ ] Prioridades e condições de habilidades.
- [ ] Efeitos positivos e negativos.
- [ ] Limites de acumulação de efeitos.
- [ ] Combate PvE.
- [ ] Combate PvP.
- [ ] Registro de combate.
- [ ] Derrotas e recompensas.
- [ ] Testes de balanceamento.

## Etapa 07 — Raças e classes

- [ ] Humanos.
- [ ] Vampiros.
- [ ] Lobisomens.
- [ ] Infernais.
- [ ] Transformações raciais.
- [ ] Guerreiro.
- [ ] Guardião.
- [ ] Assassino.
- [ ] Atirador.
- [ ] Mago.
- [ ] Templário.
- [ ] Especializações.
- [ ] Árvores raciais.
- [ ] Árvores de classe.
- [ ] Árvore universal.
- [ ] Afinidades elementais.

## Etapa 08 — Progressão visual

- [ ] Sprites raciais.
- [ ] Animações básicas.
- [ ] Representação visual das armaduras.
- [ ] Representação visual das armas.
- [ ] Capas, escudos e elmos.
- [ ] Auras discretas por raridade.
- [ ] Configurações gráficas.
- [ ] Identidade artística das regiões.

## Etapa 09 — Profissões e economia

- [ ] Coleta de recursos.
- [ ] Profissões de produção.
- [ ] Qualificações profissionais.
- [ ] Especialização profissional.
- [ ] Receitas e fabricação.
- [ ] Equipamentos profissionais.
- [ ] Refinamento.
- [ ] Durabilidade e reparação.
- [ ] Mercado entre jogadores.
- [ ] Central de Encomendas.
- [ ] Reputação comercial.
- [ ] Controle econômico.

## Etapa 10 — Mundo e sociedade

- [ ] Regiões do universo Velt.
- [ ] Capital Veltúria.
- [ ] Cidades e estabelecimentos.
- [ ] Viagens regionais.
- [ ] Montarias.
- [ ] Eventos ambientais.
- [ ] Sistema de Ordem.
- [ ] Sistema de Submundo.
- [ ] Criminalidade.
- [ ] Mercado negro.
- [ ] Procurados e autoridades.
- [ ] Prisões.
- [ ] Residências.

## Etapa 11 — Masmorras e raides

- [ ] Masmorras individuais.
- [ ] Masmorras em dupla.
- [ ] Masmorras em trio.
- [ ] Raides de clã com cinco participantes.
- [ ] Formação estratégica.
- [ ] Dificuldades.
- [ ] Chaves e limites semanais.
- [ ] Calendário de raides.
- [ ] Ressurreições.
- [ ] Distribuição de recompensas.
- [ ] Equipamentos raciais exclusivos.

## Etapa 12 — Clãs e guerras

- [ ] Criação e administração de clãs.
- [ ] Sedes permanentes.
- [ ] Clãs soberanos.
- [ ] Alianças e reputação política.
- [ ] Territórios e quadrantes.
- [ ] QG territorial.
- [ ] Guerras territoriais 6x6.
- [ ] Formação com tanks obrigatórios.
- [ ] Calendário oficial de guerras.
- [ ] Construções territoriais.
- [ ] Ataques e integridade das estruturas.
- [ ] Estados intacto, danificado e destruído.
- [ ] Reparação e reconstrução.

## Etapa 13 — Narrativa e conquistas

- [ ] Sistema de missões.
- [ ] Missões ramificadas.
- [ ] Requisitos e consequências.
- [ ] Sistema de Concentração.
- [ ] Diário individual.
- [ ] Crônicas dos clãs.
- [ ] Crônicas de Velt.
- [ ] Conquistas.
- [ ] Títulos.
- [ ] Rankings.

## Etapa 14 — Preparação para lançamento

- [ ] Segurança e prevenção de trapaças.
- [ ] Testes de carga e estabilidade.
- [ ] Balanceamento geral.
- [ ] Otimização gráfica.
- [ ] Compatibilidade com celulares.
- [ ] Painel administrativo e GM.
- [ ] Monetização.
- [ ] Backups e recuperação de dados.
- [ ] Ambiente de produção.
- [ ] Testes Alpha.
- [ ] Testes Beta.
- [ ] Lançamento oficial.

## Regra de prioridade

Não iniciar sistemas de etapas futuras sem necessidade
técnica comprovada ou conclusão dos requisitos atuais.

Este roteiro poderá ser ajustado conforme os testes,
sem abandonar os objetivos principais do projeto.

## Atualização de execução — 04/12/2026

As etapas 48 e 49 são marcos incrementais do protótipo, dentro das macroetapas acima, não novas macroetapas de lançamento.

- [x] 48 — Substituição dos 45 sprites e calibração visual aprovada.
- [x] 49.1–49.3 — Creator Studio integrado, duas abas e criação/remoção de NPCs.
- [x] 49.4 — Seleção, arraste, rotação, remoção e sincronização da lista (validação relatada pelo proprietário).
- [x] 49.5 — Persistência local dos NPCs (validada pelo proprietário).
- [x] 49.6 — Colisões e exclusão individual de NPCs.
- [x] 49.7 — Seleção de alvos e painel de informações.
- [x] 49.8 — Biblioteca visual e posicionamento pelo mouse (validação relatada).
- [x] 49.9A — Presets corporais integrados e validados.
- [ ] 49.9B/C — Camadas gráficas e paletas; adiadas.
- [x] 50.1 — Estamina integrada ao HUD React; consumo e recuperação confirmados.
- [x] 50.2 — Distribuição funcional da HUD, equipamentos à esquerda, inventário à direita, abas Chat/Combate e consumíveis 2×2; visual aprovado.
- [x] 50.3A–C — Movimento por dois cliques, biblioteca e manipulação de objetos.
- [x] 50.3D–50.4 — Persistência local do cenário e jogador.
- [x] 50.5 — Retorno desmontado, HUD sem valores provisórios na carga, alvo de objetos, velocidade e teleporte Dev.
- [x] 50.6 — Editor compacto, categorias, zoom ampliado e teleporte direto.
- [x] 50.7 — Corrida por cliques.
- [ ] 50.8 — Consolidação: documentação entregue, conferir staging/tags e regressões, commit/push mediante autorização.
- [ ] 51 — Sistema universal de atributos (próxima proposta).
- [ ] Modelos adicionais, criador de personagens, IA e diálogos.
- [ ] Refinamento definitivo da HUD.
- [ ] Otimização de chunks e avaliação de desempenho.

Na macroetapa 03 existem NPCs estáticos com seleção de alvo e persistência local; diálogos e interação de gameplay ainda não existem. As macroetapas e regras históricas acima permanecem preservadas.

Checklist de regressão (procedimento recomendado antes de cada consolidação): build e editor; caminhada/corrida por teclado e cliques, salto, posturas, montaria e estamina; câmera/minimapa; HUD e alvo; biblioteca, colocação, movimento por dois cliques, cancelamento, rotação/espelhamento, exclusão e colisões de NPCs/objetos; presets e persistência após reload; retorno desmontado e carregamento sem valores iniciais fictícios; velocidade/zoom/teleporte Dev e restauração ao fechar; conferir staging seletivo e documentação. Registrar resultados reais, não presumir aprovação individual.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

- [x] 50.8: consolidação até 50.7 registrada em `103b351`.
- [ ] 50.9–50.27: progresso registrado em `b0f38bc`; sequência individual e validações em recuperação.
- [ ] Fundação RPG e VeltStudio: estruturas e protótipos locais presentes; não marcar sistemas completos.
- [ ] Patrulheiro: validar animações, descanso e integração.
- [ ] Biblioteca universal: recuperar variantes, testar e salvar.
- [ ] Água, clima, recursos ambientais e refinamento de HUD: etapas futuras, sem antecipar.

Próximo passo recuperado: finalizar Patrulheiro e laboratório gráfico; recuperar variantes preservando origem, conferir relatório, validar no Blender e salvar biblioteca universal (nome pretendido `Bloodvelt-Biblioteca-Universal-01.blend`, a confirmar). Não substituir sprites do jogo nesta etapa. Depois, recursos ambientais conforme prioridade recuperada. Otimização de equipamentos/VeltStudio adiada; etapa 51 não deve ser iniciada automaticamente. Validar descanso, regressões e estado Git antes de consolidação final.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

### Prioridade vigente: biblioteca e Patrulheiro
- [x] Catalogação, auditoria, retarget V3, persistência e sete amostras.
- [x] Exportação piloto 24/24.
- [ ] Exportação integral: em execução, 93/520 completos às 17h33.
- [ ] Auditoria final, resolução de pendências e classificação de loops.
- [ ] Integração automatizada ao VeltStudio e motor, carregamento sob demanda, testes no jogo.
- [ ] Finalização do Patrulheiro; depois recursos ambientais conforme planejamento anterior.
- [ ] Melhorias gráficas/iluminação: retomar sombras projetadas e dinâmicas.
- [ ] Infraestrutura online, portal, mobile web, PWA e aplicativos Android/iOS (sequência técnica a confirmar; considerar responsividade desde agora).
- [ ] Atualizar documentação e histórico Blender ao encerrar sessão; conferir Git e build mediante escopo/autorização. Não abrir etapa 51 automaticamente.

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

- [x] Exportação V3 e auditorias estruturais.
- [x] Catálogo unificado e primeira integração local, teste geral relatado.
- [ ] Fechamento: backup independente, histórico final, build/lint, revisão Git e autorização.
- [ ] Refinamentos de animação e VeltStudio; validar transições e loops.
- [ ] Definir padrões ambientais e exportador, depois integrar ao editor.
- [ ] Distribuição de recursos em produção, mobile e demais sistemas conforme planejamento anterior.


## Adendo vigente — 06/12/2026 — etapa 52.3

Etapa 52.1 piloto integrado; 52.2 foco/produção; 52.3 catálogo completo e terreno V1 entregues. Exportação e integridade concluídas. Próximas frentes: refinamento artístico; sombras e iluminação; editor avançado de terrenos. Verificação curta de build/lint e objeto não piloto pendente. Patrulheiro adiado.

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
- Encerramento ainda pendente: confirmar lint final, instalar docs, revisar staging, commit autorizado, tag v0.54.0 se aprovada, push se autorizado e verificação remota; registrar hash/tag/resultados reais. Cópia externa recomendada. Não iniciar novas funcionalidades hoje.
- Próxima sessão: primeiro checar fechamento efetivo (não repetir auditoria integral se sem mudanças); integrar classificação auxiliar pendente; depois motor de sombras ambientais projetadas. Planejar sombra de silhueta por objeto com direção global compatível com personagens, âncora base, escala, cache/chunks/culling, níveis de qualidade e off, conservar sombra de contato existente; testar árvores, rochas, plantas, editor, zoom, sobreposição, FPS/mobile. Só depois iluminação dinâmica, ciclo dia/noite e clima. Não implementar tudo junto. Patrulheiro/humanoides preservados; água, HUD, mobile e demais decisões do GDD/ROADMAP continuam válidas.

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

55.2F.17 — NÃO implementado
Auditoria matemática primeiro: examinar worldCamera.ts, isoProjection.ts, WorldScene.ts, characterShadows.ts, ambientMultidirectionalPilot.ts, ambientMultidirectional128.ts, veltLOD.ts, worldChunks.ts e scripts de render/publicação. Comparar sinal, offset, eixos, projeção e convenção Blender em 0/90/180/270 e ângulos intermediários; orientação física do ator independente da visual; sombra coerente com luz fixa no mundo. Testar personagem parado, objetos assimétricos (carroça/cerca), minimapa, movimento e rotação nos dois sentidos. Opção de inverter mouse é preferência de controle, não correção da projeção. Preservar cache residente, mapa e 128 vistas. Usar F8 e medir FPS/p95, erro angular, cache, transparência. Não gerar 256 vistas nem refazer Blender sem evidência. Personagens ainda 8 direções, meta 32 depois da auditoria. Pendentes: colisões, regressão NPC anterior, sombras ambientais, LOD resolução, streaming físico chunks, mobile, compressão/atlas (estudos, não implementados), 1195 modelos restantes de 128, combate/interações.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Concluir checkpoint F.28.5. Conferir relatório local de conversão e falhas. Adaptar F.27/VeltLogic à base atual, depois avançar sistemas funcionais. Manter fallback de recursos pendentes; auditar antes de apagar. Não retomar produção global de 128 perspectivas.
