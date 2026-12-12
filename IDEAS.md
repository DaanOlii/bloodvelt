## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Propostas futuras: variações faciais (presas, nariz, orelhas), cabelos, barbas, cicatrizes e NPCs modulares; expandir VeltWeapons para outras famílias; adaptação anatômica de armaduras por região, peças rígidas vs flexíveis, pesos, máscaras de pele e folgas. VeltFit deve operar na produção, não no runtime. Avaliar custo de validação por tipo corporal antes de restringir classes. Não tratar como implementação pronta.

---


# IDEAS — BLOODVELT

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Planejamento aprovado, não implementação: nações em pares humano/celestial, orc/infernal e anão/elfo; nomes e lore pendentes. Todas as classes acessíveis a todas as nações; duas classes de lançamento limitado ainda sem nomes. Três raças futuras reservadas; vampirismo/licantropia adquiridos de humanos. Cosméticos e transmogrificação sem vantagem paga, drops de masmorras difíceis com raridade, shop cosmético; construção residencial modular em instâncias individuais como ideia futura. NPCs aleatórios coerentes (seed/presets, função e equipamentos), personalização controlada de traços para jogadores. Beta fechado inicial de 100 contas autorizadas após testes internos; simultâneos ainda a definir, expansão gradual por métricas/capacidade/moderação.
Avaliar VeltMount, VeltFX, VeltImport, VeltRig, VeltTexture e automações de catálogo; evitar ampliar escopo antes do Orc validado. Asas, armas e armaduras: avaliar Tripo vs geração local; IA administrativa via API é possibilidade, não implementação nem gasto autorizado.

Consulte [SESSION_2026-12-10.md](SESSION_2026-12-10.md) e [PROMPT_RETOMADA_2026-12-11.md](PROMPT_RETOMADA_2026-12-11.md). O histórico abaixo permanece intacto; em conflitos de estado e prioridade, este registro tem precedência.


## Próxima etapa prioritária — 55.2F.1 (retomada 08/12/2026)

1. Conferir HEAD, status, staging, resultado do commit e cópia recuperável dos recursos não rastreados; confirmar estado real antes de alterações.
2. Auditar modelos ambientais originais, IDs, manifestos, fontes FBX/Blend, materiais, dimensões, âncoras, uso e proveniência. Referência anterior: 1.348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens e manifesto.
3. Priorizar árvores, pedras, troncos e estruturas. Proposta inicial: 1–8 perspectivas conforme assimetria; grama/flores reaproveitar quando possível. Renderizar lote pequeno no Blender e validar diretamente em Veltúria antes de ampliar. Preservar estética HD estilizada, escala e IDs.
4. Integrar perspectivas, revisar colisões/âncoras, recuperar animações NPC investigando regressão antes de recriar sprites, medir desempenho e memória. Sombras ambientais projetadas somente após câmera/ambiente. Limpeza segura em paralelo, conforme AGENTS.md.

---

Registro de ideias, propostas e possibilidades de expansão.

## Regras

- Toda ideia poderá ser registrada.
- Registrar não significa aprovar.
- Aprovar não significa implementar imediatamente.
- Ideias aprovadas deverão ser incorporadas ao GDD.
- A implementação deverá respeitar o ROADMAP.
- Evitar interromper etapas em andamento.

## Ideias para avaliação futura

- Aplicativo instalável por meio de PWA.
- Expansão da capacidade multiplayer.
- Novas regiões do universo Velt.
- Expansões narrativas.
- Novas opções de personalização visual.
- Eventos históricos exclusivos.
- Expansões de conteúdo após o lançamento.

## Modelo para registrar novas ideias

### Nome da ideia

- Data:
- Categoria:
- Descrição:
- Objetivo:
- Impacto na jogabilidade:
- Complexidade estimada:
- Etapa relacionada:
- Status: Em avaliação

## Status possíveis

- Em avaliação.
- Aprovada.
- Reservada para o futuro.
- Em desenvolvimento.
- Implementada.
- Descartada.

## Diretriz principal

Preservar a criatividade sem comprometer a conclusão
do projeto.

Competitividade, profundidade e identidade própria
acima da extravagância.

## Registro de continuidade — 04/12/2026

- Persistência local de NPCs: implementada na 49.5; ver CONTINUITY.md.
- Outros modelos selecionáveis de NPCs, patrulha, diálogos e comportamento: reservados para o futuro.
- Criador integrado de personagens: aba reservada, implementação futura.
- Mochila como equipamento visual independente: decisão artística aprovada, integração ao jogo pendente.

As ideias anteriores permanecem preservadas; a criação e edição básica de NPCs já foi implementada e consta em CONTINUITY.md.

- Personalização semi-modular (aprovada, reservada): cabelo/cor e pele; três alturas e portes predefinidos já disponíveis por escala nos NPCs; posteriormente barba, roupas e acessórios, mediante aprovação específica.
- Refinamento geral da HUD: aprovado para etapa futura, separado da organização funcional 50.2.
- Biblioteca visual: expansão futura para NPCs comuns/especiais, monstros, chefes, animais e montarias; categorias e biblioteca de ambiente implementadas; novos modelos de personagens, monstros e montarias ainda pendentes.

- Ferramentas Dev futuras (ideias, não implementadas): clima/horário, visualização de colisões, FPS e regeneração de atributos.
- Migrar persistência local para servidor e conta do jogador quando a arquitetura multiplayer for desenvolvida.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

- Água acessível (aprovação recuperada): terreno normal, água rasa com caminhada lenta, água profunda com nado automático e velocidade própria, água bloqueada/decorativa; impedir montaria na água e desmontar com segurança; transição automática ao sair; zonas editáveis no Studio. Correnteza, mergulho, pesca, barcos, combate aquático, estamina aquática e passagens secretas reservados para futuro. Contrato `TerrainKind` existe; execução física não comprovada.
- Clima regional para eventos, futuramente integrado a cabelo, capa, faixa e vestes ao vento.
- Clãs: capacidade I–V de 6/10/15/20/25 incluindo liderança; evolução coletiva da sede permanente independente de perda territorial. Aprovação recuperada de memória, confrontar com histórico integral se disponível. Não alterar regras de guerra ou raide.
- HUD futura: rastreador recolhível de missões/campanhas, calendário, hora do servidor, coordenadas e marcadores no minimapa, efeitos positivos/negativos/debilitantes com duração e stacks, janela de personagem com modelo e slots/atributos. Parte possui interface local; acabamento e sistemas completos não comprovados.

- Biblioteca universal com variantes por origem e grupos Padrões/Jogadores/Biblioteca geral: organização recuperada, confirmar detalhes.
- Otimização da janela de equipamentos e VeltStudio: adiada.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Mobile web: aprovado para etapa futura. Primeiro acesso Android pela rede local Vite confirmado por capturas (mapa, personagem, HUD, minimapa); layout desktop exige rolagem e ocupa área útil. Controles touch, FPS, memória e estabilidade não validados. Priorizar paisagem, HUD compacto, menu/chat recolhíveis, toque/joystick, habilidades acessíveis e qualidade adaptativa, preservando desktop.
- Portal oficial com cadastro/login, seleção de personagem e botão Entrar no jogo, solicitando tela cheia mediante gesto; fallback em navegadores que limitam fullscreen. Aplicativos Android/iOS também desejados. PWA e Capacitor são opções técnicas a avaliar, não decisões de tecnologia definitivas. Uma base compartilhada e mesmo mundo/conta/progresso dependem de backend futuro; não há autenticação ou sincronização multi-dispositivo comprovada.
- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.
- Personalização anatômica localizada (barriga, proporções etc.) discutida e explicitamente deixada de lado; não é tarefa atual nem autorização para sliders livres. Preservar decisões anteriores sobre presets.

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

Refinamentos a retomar: política de loops por função, vinculação de ações a sistemas, editor ambiental, iluminação e sombras, distribuição produtiva da biblioteca. Equipamentos: definir identidade visual, raridade e representação no personagem antes de adquirir Ultimate RPG Pack. Não gastar créditos Tripo sem lacuna identificada.


## Adendo vigente — 06/12/2026 — etapa 52.3

Próximas ideias ambientais: variações de solo menos repetitivas, transições, pintura de terreno, sombras graduadas, iluminação e oclusão, biomas e construção de Veltúria. Não misturar com equipamentos, montarias ou combate agora.

Consulte SESSION_2026-12-06.md.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

- Próxima sessão: primeiro checar fechamento efetivo (não repetir auditoria integral se sem mudanças); integrar classificação auxiliar pendente; depois motor de sombras ambientais projetadas. Planejar sombra de silhueta por objeto com direção global compatível com personagens, âncora base, escala, cache/chunks/culling, níveis de qualidade e off, conservar sombra de contato existente; testar árvores, rochas, plantas, editor, zoom, sobreposição, FPS/mobile. Só depois iluminação dinâmica, ciclo dia/noite e clima. Não implementar tudo junto. Patrulheiro/humanoides preservados; água, HUD, mobile e demais decisões do GDD/ROADMAP continuam válidas.

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

Todo recurso visual novo do mundo preparado para câmera 360 graus: fontes 3D preservadas; meta 128 vistas estáticas e 32 direções animadas (sujeitas a testes), âncoras/escala/iluminação consistentes, LOD/cache/chunks, armas/armaduras/acessórios alinhados. Não exigir a mesma quantidade para elementos simétricos sem necessidade. Biblioteca Universal de Criaturas por família anatômica: humanoide, canino, felino, equino, javali, urso, aracnídeo, dracônico, serpentino etc.; rig/animações reutilizáveis após teste de compatibilidade; extensões asas/caudas/garras; vampiros, infernais, lobisomens e demais raças como possibilidades, não decisões de lore. Modelos gratuitos/licenças verificadas primeiro; não comprar nem gastar créditos sem aprovação. Editor de criaturas VeltStudio (conceito futuro), atributos/IA/loot/respawn/montaria. Não implementar agora. Prioridade base gráfica estável antes de mundo definitivo e mecânicas.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Referências Habbo/Nitro: Wired, estados interativos, permissões, administração, inventário, economia, persistência e comunicação. Avaliar integração independente, sem duplicar sistemas. F.27 tem prioridade funcional após checkpoint; não tratar ideias como implementadas.
