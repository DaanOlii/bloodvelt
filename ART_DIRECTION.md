## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Fantasia estilizada, simples, bonita e fluida; leitura da silhueta na escala do jogo e câmera 360 graus. Orc masculino musculoso 2,14 m, robusto 2,02 m e atlético 2,08 m, bases Tripo independentes. O robusto pode manter pequenas marcas de pele aceitas pelo proprietário. Orc vestido legado é candidato a NPC, não quarto físico jogável aprovado. Preservar bases originais e criar variantes derivadas. Cosméticos sem bônus de combate; armaduras com identidade reconhecível entre anatomias. Não copiar identidade ou assets externos.

---

# Direção artística do Bloodvelt

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Direção vigente: fantasia medieval estilizada detalhada, coerente com o patrulheiro e a quarta referência de 10/12 (humanoides infernais estilizados), sem copiar arte externa, sem fotorrealismo ou simplificação geométrica grosseira. Seis bases anatômicas independentes: Humano, Orc robusto único, Infernal, Celestial, Anão, Elfo. Concluir Orc primeiro, depois humano próprio, demais em ordem a definir. Tripo seletivo para geometria; nenhuma despesa automática. Retarget de animações autorizadas, materiais/texturas e equipamentos modulares ajustados por anatomia. Manter 360°, desempenho e LOD; se navegador comprometer significativamente qualidade, fluidez ou mobile, apresentar evidências e alternativas antes de decidir migração.
Próxima sessão: verificar hotfix e código atual; trabalhar no Orc antes de gerar outras raças. Corrigir machado/pegada, escudo, encaixes e clipping, materiais faciais, pele/roupa/unhas, pesos, simetria, contato dos pés e animações. Usar Blender para UV/bake, sockets e retarget da Biblioteca Universal autorizada. Testar idle/walk/run, órbita e exportação no ambiente experimental; medir desempenho e só integrar após autorização, sem substituir patrulheiro. Depois humano próprio, demais raças, avaliar Tripo para asas/armas/armaduras; NPCs e personalização após bases consolidadas.

Consulte [SESSION_2026-12-10.md](SESSION_2026-12-10.md) e [PROMPT_RETOMADA_2026-12-11.md](PROMPT_RETOMADA_2026-12-11.md). O histórico abaixo permanece intacto; em conflitos de estado e prioridade, este registro tem precedência.


## Próxima etapa prioritária — 55.2F.1 (retomada 08/12/2026)

1. Conferir HEAD, status, staging, resultado do commit e cópia recuperável dos recursos não rastreados; confirmar estado real antes de alterações.
2. Auditar modelos ambientais originais, IDs, manifestos, fontes FBX/Blend, materiais, dimensões, âncoras, uso e proveniência. Referência anterior: 1.348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens e manifesto.
3. Priorizar árvores, pedras, troncos e estruturas. Proposta inicial: 1–8 perspectivas conforme assimetria; grama/flores reaproveitar quando possível. Renderizar lote pequeno no Blender e validar diretamente em Veltúria antes de ampliar. Preservar estética HD estilizada, escala e IDs.
4. Integrar perspectivas, revisar colisões/âncoras, recuperar animações NPC investigando regressão antes de recriar sprites, medir desempenho e memória. Sombras ambientais projetadas somente após câmera/ambiente. Limpeza segura em paralelo, conforme AGENTS.md.

---

## Personagem mestre vigente — etapa 48

O novo aventureiro humano sem mochila, de cabelo escuro, roupa verde-azulada e botas marrons, é a referência visual vigente. Estilo 2D de fantasia medieval estilizada, jovem adulto, membros proporcionais e alongados; rejeitar chibi, realismo e semirrealismo. Os 45 PNGs de `client/src/assets/entities/player/animations/` foram substituídos e a calibração foi aprovada pelo proprietário em jogo. Cinco direções-base (E, NE, N, S, SE), com três espelhamentos, nove ações, células de 256 × 256 e ancoragem de pés em 240/256. Preservar os nomes, contagens de quadros e transparência. A mochila fica reservada como equipamento independente. Não há comprovação de produção nativa HD deste conjunto.

| Ação | Escala X | Escala Y |
|---|---:|---:|
| Repouso (exceto NE/NO) | 0,400 | 0,444 |
| Repouso NE/NO | 0,560 | 0,500 |
| Caminhada | 0,390 | 0,390 |
| Corrida | 0,400 | 0,400 |
| Agachado (parado, caminhada, corrida) | 0,400 | 0,400 |
| Salto, sentado e transição para sentar | 0,400 | 0,400 |

As escalas são calibrações do atlas atual; a referência para NPCs comuns é o porte visual, não a imposição de fatores iguais a artes de dimensões distintas. A transição específica de agachar permanece intacta e aprovada.

## Histórico artístico anterior à etapa 48

> As orientações abaixo são históricas, não instruções de produção vigentes. O aventureiro modular HD e os pilotos V3 foram rejeitados artisticamente; preservar os avanços técnicos reutilizáveis, sem reutilizar a arte rejeitada. A situação física dos arquivos experimentais não foi confirmada nesta revisão.

### Personagem mestre anterior

O aventureiro original é a referência artística oficial do personagem mestre. Preserve o cabelo castanho, o rosto e as proporções estilizadas, a vestimenta medieval, as botas e o cachecol. A variante **sem mochila** é a base aprovada. A mochila, seu rolo e suas alças constituem um equipamento visual independente. O conjunto de repouso em [`base_v2/`](client/src/assets/entities/player/base_v2/) é a referência para silhueta, figurino, perspectiva e leitura das oito direções, e documenta o aspecto da mochila equipada. O mestre [42A](client/src/assets/entities/player/master/LEIA-ME.txt) registra uma geração anterior e complementa a consulta histórica.

A retomada substitui a orientação realista dos pilotos V3. O desenvolvimento artístico de [V3-piloto](experimentos/Bloodvelt-etapa47A-modelo-mestre/Bloodvelt-V3-piloto/) e [V3-revisão](experimentos/Bloodvelt-etapa47A-modelo-mestre/Bloodvelt-V3-revisao/) fica suspenso. Os pacotes e os experimentos continuam preservados. A renderização HD, a estrutura modular, os pivôs, a ordem de camadas, os 22 controles e os recursos de calibração do [laboratório 47A](experimentos/Bloodvelt-etapa47A-modelo-mestre/index.html) são a base técnica reaproveitável. As novas peças do aventureiro exigirão calibração para suas próprias proporções.

### Simplificação da base corporal · 47C.3

A montagem de corpo e cabelo da 47C.2 foi aprovada pelo proprietário como base para continuidade, condicionada a pequenos ajustes de proporção. Priorize simplicidade, beleza e fantasia estilizada. Use definição muscular estilizada onde ela contribuir para a silhueta e a leitura da pose. Prefira volumes claros e transições contínuas ao detalhamento anatômico.

Refine primeiro a composição das peças existentes. Em Leste, aplique a mesma redução inicial de 8% à cabeça e às duas camadas de cabelo. Ajuste pescoço, volume da pelve e encaixe com tronco e coxas. Use as proporções dos braços e pernas aprovadas como referência para a continuidade. A [calibração corporal do laboratório](experimentos/Bloodvelt-etapa47A-modelo-mestre/aventureiro-hd/calibracao-corpo-leste.js) registra os ajustes sobre os PNGs fornecidos.

## Inventário do aventureiro

Em `client/src/assets/entities/player/`, `base_v2/` e `master/` têm um `human_master_<sufixo>.png` por direção, em 256 × 256 px. Os três pares leste/oeste, nordeste/noroeste e sudeste/sudoeste da V2 têm diferenças de pixels mesmo após espelhamento horizontal. O manifesto do mestre 42A declara os espelhos das vistas ocidentais.

| Vista | Sufixo do repouso | Caminhada e corrida da V2 no cliente | Folhas anteriores e mestre 42A |
|---|---|---|---|
| Leste | `east` | Folhas próprias | Vista própria |
| Nordeste | `northeast` | Recorrem à geração anterior | Vista própria |
| Norte | `north` | Folhas próprias | Vista própria |
| Noroeste | `northwest` | Recorrem à geração anterior | Espelho de nordeste |
| Oeste | `west` | Espelho das folhas leste | Espelho de leste |
| Sudoeste | `southwest` | Recorrem à geração anterior | Espelho de sudeste |
| Sul | `south` | Folhas próprias | Vista própria |
| Sudeste | `southeast` | Recorrem à geração anterior | Vista própria |

| Grupo | Conteúdo e reaproveitamento |
|---|---|
| [Avulsos do personagem](client/src/assets/entities/player/) | `player_base.png` e `player_mounted.png`, ambos **1254 × 1254 px**, são os maiores quadros individuais compatíveis com o aventureiro encontrados no repositório e no histórico Git local. A versão a pé ajuda na leitura de cabelo, rosto, camisa, calça, botas, cintos e mochila. A montada complementa a leitura de materiais e postura. São composições em três quartos, de uma variante sem o cachecol da V2. Para cachecol, colete e leitura direcional, use as vistas V2. A autoria em resolução nativa dos avulsos segue sem confirmação. |
| [Folhas V2](client/src/assets/entities/player/base_v2/) | Seis `human_v2_{walk,run}_{east,north,south}.png`, cada uma com 1024 × 512 px e oito células de **256 × 256 px**. Servem de referência de passada e ritmo nas cardeais. |
| [Folhas anteriores](client/src/assets/entities/player/animations/) | 45 PNGs em cinco direções-base, cobrindo repouso, caminhada, corrida, três ações agachadas, assento, transição de assento e salto. Cada quadro mede 256 × 256 px. Servem de referência de movimento e cobertura. |
| [Prévia artística do Studio 46](experimentos/Bloodvelt-etapa43-laboratorio/previa-artistica.js) | 136 entradas incorporadas de 256 × 256 px, com 88 PNGs binariamente distintos segundo a auditoria. Incluem os oito repousos V2 e quadros reaproveitados das folhas cardeais. A corrida diagonal da prévia usa a caminhada acelerada. |
| [Recortes do rig 42B](client/src/assets/entities/player/rig/) | Oito arquivos independentes a partir do mestre Leste 42A: `head.png` (52 × 52), `body.png` (58 × 75), `hip.png` (50 × 41), `upper_arm.png` (37 × 51), `forearm.png` (29 × 47), `thigh.png` (39 × 48), `shin.png` (30 × 36) e `boot.png` (55 × 25). O JSON contém pivôs e áreas de recorte. São referências técnicas e visuais para juntas e oclusão; vestes e detalhes continuam pintados nos respectivos recortes. |

O tamanho total de uma folha representa vários quadros, cada um com sua própria resolução. O inventário local não revelou um conjunto de oito vistas do traje V2 em alta definição. A recuperação integral do histórico continua pendente. Evidências complementares em [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md).

### Peças a produzir em alta definição

- **Cabeça e pescoço:** produzir cabeça com rosto e cabelo característicos, nuca e pescoço com junção sob o cachecol. O recorte de cabeça 42B serve de referência.
- **Tronco e pelve:** produzir base do tronco, ombros e pelve, com continuidade nas regiões descobertas pelo movimento. Separar camisa, colete, cinto e bolsa de cintura conforme os encaixes e a oclusão. Os recortes de tronco e quadril existentes são composições.
- **Braços e mãos:** produzir braço superior, antebraço e mão para cada lado anatômico. Prever continuidade nos ombros, cotovelos e punhos, e separar mangas e braçadeiras conforme a montagem exigir. O recorte de antebraço 42B inclui a mão e a braçadeira em uma peça.
- **Pernas e botas:** produzir coxas, canelas e pés ou bases de encaixe em pares anatômicos. Separar os volumes da calça e produzir as botas esquerda e direita com parte superior, tornozelo e sola coerentes com cada vista. O rig antigo fornece um recorte de bota para o ensaio lateral.
- **Cachecol e mochila:** produzir cachecol em camada própria, mochila com o rolo preso e tiras separadas onde cruzam o torso. Usar as vistas traseiras e diagonais da V2 para guiar as partes encobertas e os cruzamentos. Não foram localizados PNGs independentes desses acessórios para o aventureiro.

Os recortes antigos e as composições existentes podem orientar a produção, o alinhamento e testes de movimento. A arte final deve ser produzida originalmente em HD, com separação e margens de sobreposição próprias para as articulações, sem ampliar os PNGs antigos.

Na 47C.1, produza camisa e colete com peito, ombros e costas completos na ausência das alças. Para Leste, a mochila com o rolo fica atrás do corpo. As duas alças acompanham o encaixe do tronco e têm posições de desenho próprias. A seleção visual deve inserir ou remover as três camadas em conjunto. O [manifesto e as instruções de autoria](experimentos/Bloodvelt-etapa47A-modelo-mestre/aventureiro-hd/LEIA-ME.md) registram os encaixes iniciais.

## Padrão de produção HD

**Aprovado pelo proprietário.** A referência de produção artística do Bloodvelt é **1024 × 1024 px**. Aplique o padrão progressivamente, considerando a finalidade, as proporções e as dimensões de cada recurso. A aprovação orienta a produção e a adoção gradual do padrão. Os recursos existentes permanecem em uso conforme sua função e as entregas autorizadas.

| Qualidade | Resolução de referência | Estado |
|---|---:|---|
| Baixa | 256 × 256 px | Nível aprovado |
| Média | 512 × 512 px | Nível aprovado |
| Alta | 1024 × 1024 px | Referência de produção |
| Ultra | 2048 × 2048 px | Reservada para avaliação futura |

Produza os recursos originalmente em alta definição e evite ampliar artificialmente imagens de baixa resolução. A suavização deve respeitar a identidade estilizada vigente, sem realismo ou semirrealismo. A preparação de versões otimizadas para a qualidade selecionada pelo jogador fica prevista para uma etapa futura.

A resolução gráfica é independente das coordenadas lógicas, da escala física, das colisões e da biomecânica. Um nível de qualidade altera a definição da imagem e preserva as proporções, os pivôs e as regras que regem o personagem.

## Aplicação no laboratório 47B.2

O Modelo Modular V3 usa o nível **Alta** por padrão. A comparação em 256 × 256 px usa a mesma pose para avaliar a diferença de definição. O laboratório desenha a partir das peças disponíveis em resolução nativa. A célula lógica permanece em 256 × 256 e a prévia de jogo mantém 0,48×, com densidade ajustada à tela.

Antes da integração definitiva ao jogo, valide consumo de memória, carregamento e desempenho com múltiplos personagens simultâneos. A seleção atual no laboratório controla a resolução da renderização. As variantes otimizadas dos recursos e a seleção de qualidade no jogo fazem parte do trabalho futuro.

A aprovação está registrada em [DECISIONS.md](DECISIONS.md).

## Personalização futura — aprovação de 04/12/2026

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

A calibração NE/NO foi corrigida documentalmente conforme o WorldScene.ts entregue na 50.1 revisada (0,40 × 1,40 e 0,40 × 1,25); a tabela anterior registrava 0,520/0,488. Preservar os PNGs vigentes, sincronizar camadas por quadro/direção e validar ancoragem e silhueta antes de integrar novas artes. A HUD atual é organização funcional, não referência de acabamento definitivo.

As árvores, pedras e troncos da biblioteca reutilizam as artes existentes; árvores mantêm base, tronco e folhas separados. Objetos naturais usam espelhamento horizontal, não atlas direcional novo.


## Consolidação de recuperação — 05/12/2026

Este adendo prevalece sobre descrições de estado anteriores apenas nos pontos explicitamente atualizados. Fontes: diagnóstico Git fornecido pelo proprietário, ZIP `Bloodvelt-Auditoria.zip` (código e relatórios locais) e registros parciais de conversas de 04–05/12. Inspeção estática; sem execução de build, lint, Blender ou jogo nesta revisão. Não atribuir validação em execução nem inventar a sequência individual das etapas 50.8–50.27.

- Manifesto atual do Patrulheiro: 46 ações, oito direções cada, 368 referências de folhas, 12 FPS, célula lógica 256×256, origem (0,5; 0,875), Y=224, escala ortográfica 2,35. O conjunto legado preserva Y=240; não unificar contratos sem validação. O script incremental admite célula maior para casos específicos (MAX_CELL=512).
- `Ground_Sit_Loop` 36 quadros; `Ground_Sit_Enter` e `Ground_Sit_Exit` 18 cada; loop somente no repouso sentado. `exportar_ground_sit.py` e `exportar_sprites.py` preservados no laboratório. Manifestos do laboratório e cliente devem ser sincronizados na integração autorizada.
- Biblioteca universal: `inventario-animacoes.txt` tem 711 linhas (700 Kevin Iglesias, 7 UAL2, 4 UAL); não confundir inventário de caminhos com movimentos. `relatorio-retarget.txt` tem 639 registros OK, 357 nomes-base distintos, 714 identificadores de ações distintos; 282 ocorrências excedentes em relação aos nomes-base. Risco de sobrescrita; recuperar variantes com identificador único e origem do pacote. Não foi recebido `relatorio-variantes.txt` nem arquivo BLEND; recuperação e qualidade visual não confirmadas. Compatibilidade de esqueletos e conversão experimental de mineração ainda requerem teste visual.
- Organização Padrões/Jogadores/Biblioteca geral recuperada parcialmente do contexto; confirmar regra final de categorização antes de implementar. Não substituir animações atuais automaticamente.

O Patrulheiro é modelo integrado selecionável, não evidência suficiente para declarar substituição artística definitiva de todos os personagens. Preservar identidade estilizada e recursos legados.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Mapeamento de 52 ossos entre origem e alvo de 65 ossos. T1/T2 correspondem ao corpo e vestimentas. V3 usa nomes `BV3__<40 caracteres do SHA-256>__T1/T2`, preservando variantes e ações anteriores. Perfil A normaliza escala/rotação do root e objeto; B preserva transformação de origem; A-RM corrige também deslocamento de root. Não aplicar normalização indiscriminadamente.
- Conferência direta dos dois JSONs de conversão: 520 IDs únicos, 1.040 nomes de ações distintos, 158 A, 310 B, 52 A-RM; FPS de origem 25 (210), 30 (274), 60 (36); 15.317 quadros-fonte somados (não quantidade de PNGs). Erro máximo de root registrado zero; quadril 2,980232238769531e-7 em `HumanF@Sprint01_ForwardLeft [RM]`. Métricas não comprovam qualidade de todas as articulações.
- Cena confirmada pelo proprietário: EEVEE, Bloodvelt_Camera ORTHO, escala original 2,10; exportador fixa 2,35 na célula base, câmera 25°, oito direções, 12 FPS de saída conforme FPS de origem. 12 malhas autorizadas, quatro esferas excluídas apenas no processo; luzes AREA principal 650, preenchimento 250, contorno 400. Célula base 256×256, âncora (128,224); padding simétrico até 512 preserva densidade, folhas limitadas a 4096 por eixo; validar suporte runtime. Root Motion horizontal centralizado no render, deslocamento original registrado; não confundir movimento visual com física.
- Exportador 0.2 valida PNG RGBA8, dimensões, CRC e SHA-256, quadros vazios/bordas, manifesto e pares; checkpoints por direção; lock exclusivo e saída separada. Política de loop de parte da biblioteca provisória. Falha de gravação ainda pode encerrar processo; recuperação não significa garantia de conclusão.
- Reutilização de movimentos para homens/mulheres e outras estruturas humanoides compatíveis é objetivo; PNGs atuais são do Patrulheiro e não mudam aparência por si só. Novos modelos/vestes exigirão renderização/adaptação. Disponibilidade por classe, arma, habilidade ou profissão é regra futura, não sistema implementado.

- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.

Preservar os dois contratos de ancoragem existentes (legado e Patrulheiro).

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

Refinamento visual futuro: validar ancoragem, escala, continuidade dos loops, direção e transições do Patrulheiro. Não reexportar por política de loop; ajustar metadados. Biblioteca ambiental: escala, âncora de chão, colisão, profundidade, oclusão, sombras, bioma e coleta antes de renderização em massa.


## Adendo vigente — 06/12/2026 — etapa 52.3

Terreno estilizado V1 aprovado como evolução visual, não acabamento final. Usar grama suave, pedra estilizada, terra batida e transições naturais; reduzir repetição visível, harmonizar props e preservar atlas antigo. Câmera ambiental ortográfica 25°, escala nominal 120 px/unidade. Refinamento artístico, sombras/iluminação e editor avançado de terrenos são próximas frentes.

Consulte SESSION_2026-12-06.md.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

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

Todo recurso visual novo do mundo preparado para câmera 360 graus: fontes 3D preservadas; meta 128 vistas estáticas e 32 direções animadas (sujeitas a testes), âncoras/escala/iluminação consistentes, LOD/cache/chunks, armas/armaduras/acessórios alinhados. Não exigir a mesma quantidade para elementos simétricos sem necessidade. Biblioteca Universal de Criaturas por família anatômica: humanoide, canino, felino, equino, javali, urso, aracnídeo, dracônico, serpentino etc.; rig/animações reutilizáveis após teste de compatibilidade; extensões asas/caudas/garras; vampiros, infernais, lobisomens e demais raças como possibilidades, não decisões de lore. Modelos gratuitos/licenças verificadas primeiro; não comprar nem gastar créditos sem aprovação. Editor de criaturas VeltStudio (conceito futuro), atributos/IA/loot/respawn/montaria. Não implementar agora. Prioridade base gráfica estável antes de mundo definitivo e mecânicas.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Estética estilizada simples e bonita; Three.js ortográfico para objetos e atores compatíveis, Phaser terreno e lógica. Preservar iluminação F.28.4 aprovada após acesso correto, texturas até 1024 e geometria leve. Evitar produção angular massiva; fallback ainda necessário.
