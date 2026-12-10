# Bloodvelt — F.27 | Auditoria técnica e matriz de integração

**Data de referência:** 09/12/2026. **Escopo:** auditoria estática, priorização e primeira entrega funcional local. **Estado:** primeira fase concluída; não é certificação de funcionamento integral do emulador, do cliente externo ou do jogo em produção.

## 1. Base e metodologia

- `1.rar`: contém `1/Habbo-3.5.1.jar`, `1/Habbo-3.5.1-jar-with-dependencies.jar`, `1/src.rar`, `1/plugins.rar` e arquivos de inicialização/configuração. O JAR simples contém 2.010 arquivos `.class`, 1.813 sem `$` no nome. O JAR com dependências contém 11.022 `.class`; as 2.010 classes do primeiro estão presentes e são byte a byte idênticas. Não confundir essas contagens com sistemas completos.
- `src.rar`: 137 entradas, incluindo diretórios; código do painel XAMPP (ex.: `src/xampp-control-panel/uApache.pas`), não fontes Java do emulador. Inspecionado inventário; nenhuma tentativa de reconstruir o jogo externo.
- `plugins.rar`: 11 JARs. Inventário e amostragem de bytecode de todos os 11, 29 classes de plugins distintas. O emulador teve 53 classes distintas inspecionadas com `javap -p -c` (leitura de bytecode, sem executar os métodos). Os demais nomes de classes são indícios, não confirmação comportamental.
- `htdocs(1).rar`: 249 arquivos, 213 PHP. Extração estática dos PHP/JSON/JS selecionados; configurações com credenciais excluídas da leitura. Amostragem do painel e seu manifesto. `asset-manifest.json` referencia `static/js/renderer.0355b8fd.chunk.js`, `static/js/main.0f226af0.chunk.js` e outros bundles que não estão no RAR. Existe `0.worker.js`, não o cliente completo. Não é possível auditar o renderer integralmente com esse pacote.
- `teste.rar`: 414 arquivos, 167 `.frm`. Somente as definições de tabela foram extraídas; nenhum `.ibd`, `.MYD` ou `.MYI` foi aberto para ler registros. Os nomes das tabelas foram confrontados com consultas SQL encontradas no bytecode/PHP; não foi reconstruído o DDL nem verificada a integridade referencial de todas as tabelas.
- `Instalador Pack Habbo 2026 - Automático.rar`: 195 arquivos; inventário de licenças e infraestrutura (Apache, PHP, MySQL, XAMPP etc.). Licença específica do emulador/plugins não confirmada. Não há reutilização direta de suas implementações neste patch.
- Bloodvelt: `Bloodvelt-Codigo-2026-12-09.zip` (fontes e docs anteriores à F.17), patch F.17 aplicado somente ao `CreatorStudio.tsx` para reconstruir a base desse arquivo, e `Bloodvelt-F26-Fontes-Producao.zip` (68 arquivos coletados + relatório; `WorldScene.ts`, `worldCamera.ts`, `worldOrbitPose.ts`, mapa e fontes gráficas mais recentes). Patches F.18–F.25 inspecionados quanto aos caminhos alterados: nenhum altera `App.tsx` ou `CreatorStudio.tsx` após F.17. F.26 altera produção gráfica/catalogação; não esses dois arquivos.
- `Bloodvelt-Biblioteca-Tecnica-Consulta.zip`: relatório de 108.429 arquivos, 98.291 PNG, 1.957 metadados únicos, zero erros registrados na coleta; inventário não comprova qualidade de todas as imagens nem compatibilidade de rigs. O catálogo representa a coleta anterior, não o progresso ao vivo da renderização F.26.
- Segurança operacional: não executamos JARs, PHP, EXE, plugins ou scripts do pacote externo; não usamos credenciais; não consultamos dados pessoais do banco; não abrimos conexões com o emulador.

**Níveis de evidência:** E1 = nome/estrutura apenas; E2 = declarações/métodos e bytecode ou código PHP efetivamente inspecionados; E3 = teste de execução funcional. Não houve E3 para o Habbo; o novo núcleo Bloodvelt recebeu testes isolados. Nos sistemas extensos, a auditoria E2 é amostral, não exaustiva.

## 2. Achados técnicos estruturais

1. **Eventos**: `com.eu.habbo.habbohotel.wired.WiredHandler.handle` obtém os gatilhos do contexto de sala e usa `canExecute`, `userCanExecute`, `execute`, condições e efeitos de `RoomSpecialTypes`. Há operações de cooldown, eventos canceláveis de plugin (`WiredStackTriggeredEvent`, `WiredConditionFailedEvent`) e processamento de recompensas. A classe possui `triggerEffect`, `executeEffectsAtTiles`, `getReward`, `resetTimers`. O grupo `items/interactions/wired` contém 17 classes de gatilhos, 24 condições, 32 efeitos sem classes internas, mais classes auxiliares. Exemplos inspecionados: `WiredTriggerHabboWalkOnFurni`, `WiredTriggerHabboWalkOffFurni`, `WiredTriggerHabboSaysKeyword`, `WiredTriggerRepeater` (`cycle` chama `WiredHandler.handle`), `WiredConditionGroupMember`, `WiredEffectToggleFurni`, `WiredEffectTeleport`, `WiredEffectGiveReward`, `WiredEffectBotTalk` (chama `Bot.talk`), `WiredEffectTriggerStacks` (chama `executeEffectsAtTiles`). A seleção espacial do Habbo por pilhas de objetos não é adequada como requisito do Bloodvelt: usar regras explícitas e coordenadas canônicas.
2. **Servidor**: `networking.Server`/`gameserver.GameServer` inicializam pipeline Netty; `GameClientManager.getSessions`, `addClient`, `disposeClient` organizam sessões; `PacketManager.registerHandler`/`handlePacket` registram e despacham mensagens. `GameClient` tem handshake e associação de usuário. O JAR Nitro Websockets possui codec e inicialização de canais inspecionados. Não importar protocolo binário, identificadores de pacotes, Netty ou RCON externo; construir contratos próprios versionados e autorização do lado servidor.
3. **Persistência/economia**: bytecode usa JDBC e, em vários módulos, `PreparedStatement`. `MarketPlace` contém compra/venda e devolução, `RoomTrade` controla oferta, aceite e confirmação. A transação integral e concorrência não foram certificadas. O próprio painel tem consultas concatenadas: `htdocs/painel/ch-editar-mobilia-campo-final.php`, linhas 107–113; `ch-editar-comandos.php`, linhas 99–107; `ch-gerenciar-meta-de-eventos.php`, linha 97. `prepare()` sem parâmetros ligados não resolve concatenação de entradas. Não copiar o painel. Encontrada também possível divergência de esquema: `permissions_commands` e `chamados` usados no PHP, mas não constam nos 167 `.frm` do `teste.rar`. Podem pertencer a outra base, versão ou view; não afirmar que funcionam juntos.
4. **Separação de conceitos**: distinguir definição do item, instância possuída, oferta de loja/mercado e entidade no mapa. Distinguir jogador, NPC, montaria e instância. Não reutilizar moeda/conta de teste do painel como estado autoritativo.
5. **Cliente/render**: evidência de WebSockets não comprova funcionamento do renderer. Não há base para mudar câmera, sprites ou cache do Bloodvelt com esse pacote. O jogo já possui suas próprias transformações e publicação angular.

## 3. Matriz de aproveitamento (evidência, situação e decisão)

Os nomes de classe abaixo são os nomes simples dentro de `Habbo-3.5.1.jar` (prefixo predominante `com.eu.habbo.habbohotel`); a localização completa das classes inspecionadas está no inventário de evidências ao final. Tabelas indicadas são definições encontradas no `teste.rar`, não dados pessoais. **Local** = implementável sem autoridade multiplayer; **Dependente** = requer núcleo/persistência/autorização antes de se tornar funcional em produção; **Referência** = estudar sem implementar neste momento.

| Área | Evidência técnica do pacote | Bloodvelt atual (base disponível) | Decisão e dependências |
|---|---|---|---|
| Eventos/Wired | E2 `WiredHandler.handle`, gatilhos, `canExecute`, operadores, efeitos | `QuestAdministration`, `foundation.ts`, `worldLocation.ts`; sem núcleo equivalente identificado | **Entregue agora:** VeltLogic local, regras tipadas e editor. Expandir com adapters autorizados para objetos e NPCs. |
| Temporizadores | E2 `WiredTriggerRepeater.cycle`, `resetTimers` | Estado local de cena e ciclo de jogo | **Entregue:** intervalo monotônico por regra, cooldown, sem rajada de recuperação após atraso. Sem temporizador persistente offline. |
| Variáveis e condições | E2 `InteractionWiredCondition.execute`, `WiredConditionGroupMember.execute` | `playerStatus.ts` fornece estamina | **Entregue:** variáveis inteiras locais e condições combinadas por E; estamina percentual real. Condição de clã só após clãs. |
| Encadeamento/aleatoriedade | E2 `WiredEffectTriggerStacks.execute`; E1 `WiredExtraRandom` | Não identificado núcleo | Dependente: fila com orçamento, profundidade máxima e detecção de ciclos; não expor execução arbitrária. |
| Objetos interativos | E2 `ItemManager.loadItemInteractions`, `InteractionCrackable.onClick/onTick`, `WiredEffectToggleFurni.execute` | `WorldScene` tem objetos colocáveis, seleção, movimento, orientação, colisão | Local: próximo adapter por ID estável e estado próprio; portas, alavancas, baús e objetos destrutíveis requerem contratos, permissões e, quando pertinente, colisão/visual correspondente. |
| Editor de mapa | E2 `RoomManager.loadRoomModels/loadCustomLayout`, `RoomLayout.parse`, plugins Edit-Furniture/FindFurni/SetRotation/SetState | `CreatorStudio.tsx`, `worldChunks`, `continuousTerrain`, `WorldScene` e salvamento local | Preservar editor existente; adicionar busca por ID, seleção e painel de estados no mesmo editor; não reconstruir editor inteiro. |
| NPCs/bots | E2 `BotManager.createBot/placeBot/pickUpBot`, `Bot.cycle/talk`, `WiredEffectBotTalk.execute` | NPCs visuais, aparência, animação e edição local; seleção por ID | Local: diálogo e agenda por adapter; movimento autônomo deve reutilizar colisão/pathfinding. Não duplicar entidades. |
| IA e movimentação | E2 `RoomUnit.cycle`, `Room.tileWalkable`, `RoomLayout.tilesAdjecent` | `WorldScene.updateMovement`, `canMoveTo`, colisões e posição publicada | Referência: navegação futura para NPCs; não modificar motor atual durante F.26. |
| Comandos GM | E2 `CommandHandler.addCommand/handleCommand/getCommandsForRank` | Aba GM e comandos de editor via eventos DOM, DEV | Local: registro de comandos tipados e log; autorização real dependente do servidor. |
| Cargos e permissões | E2 `PermissionsManager.hasPermission`, tabela `permissions` | `App.tsx` restringe VeltStudio a DEV; não é autenticação | Dependente: RBAC no servidor, negar por padrão, não confiar em cargo vindo do navegador. |
| Moderação | E2 `ModToolManager.quickTicket/getRoomChatlog`, tabelas `bans`, `sanctions`, `support_tickets` | Chat local, sem jogadores remotos | Dependente: identidades, regras de retenção e auditoria com autorização; não coletar chat alheio indiscriminadamente. |
| Logs/admin | E2 `CommandHandler`, PHP `ch-logs-trocas.php` (linha 101), tabelas `commandlogs`, `room_trade_log` | `EconomyAdministration` tem histórico local | **Entregue parcial:** log de regras VeltLogic limitado. Log autoritativo de administração/segurança precisa servidor. |
| Cadastro de itens | E2 `ItemManager.loadItems/createItem`, `CatalogManager.loadCatalogItems`, `items_base`, `items`, `catalog_items` | Aba itens marcada pendente; registros administrativos de preço não são itens possuídos | Local: próximo catálogo de definições e identificadores, sem gerar bens reais; base de inventário e crafting. |
| Inventário e equipamentos | E2 `HabboInventory.getItemsComponent/getPetsComponent/getEffectsComponent`, `ItemsComponent` | Slots declarados em `foundation.ts`, interface; estado de posse não comprovado | Local: inventário integrado às definições e slots, não mero painel; equipar exige contratos de personagem. Servidor valida posse. |
| Moedas/economia | E2 `MarketPlace.buyItem/sellItem`, `users_currency`, `logs_shop_purchases` | `EconomyAdministration` mantém ledger local Gold/Cash e registros; `RpgView` possui contrato `Currency` | Reaproveitar ledger, sem criar moeda duplicada; depender de serviço autoritativo para transações reais. |
| Mercadores/lojas | E2 `CatalogManager.loadCatalogPages/loadCatalogItems/redeemVoucher` | Administração de economia local | Local: ofertas de NPC com catálogo e inventário compartilhados; compra efetiva exige operação atômica. |
| Mercado | E2 `MarketPlace.getOffers/buyItem/sellItem/takeBackItem/getCredits`, `marketplace_items` | Registro de leilão administrativo, não mercado funcional | Dependente: reserva de item, taxas, idempotência, transação e autoridade. |
| Trocas | E2 `RoomTrade.offerItem/accept/confirm/clearAccepted`, `room_trade_log_items` | Sem troca remota comprovada | Dependente: inventário e sessão remota, bloqueio de ofertas, confirmação dupla e atomicidade. |
| Fabricação/profissões | E2 `CraftingManager.reload/getRecipe`, `CraftingRecipe.canBeCrafted/decrease/addIngredient`, `CraftingAltar.matchRecipes`; SQL de receitas/ingredientes/estações | Profissões no menu; contratos de habilidades, registros de pedidos | Local após inventário: receitas e estações; consumo e resultado em operação única. Sem importar receitas externas. |
| Clãs | E2 `GuildManager.createGuild/joinGuild/setAdmin/removeMember`, `guilds_members` | Diretrizes próprias do Bloodvelt; menu e canal local | Preservar regras aprovadas de clã; dependente de identidade e persistência. |
| Amizades e grupos | E2 `Messenger.makeFriendRequest/unfriend/getFriends`, plugin GroupWhisper | Canais e chat de teste | Dependente de sessões e consentimento; aproveitar modelo de convites, não tabela de usuários externa. |
| Comunicação | E2 `GameClient.sendResponse`, `GameClientManager.sendBroadcastResponse`, MentionPlugin | `App.tsx` chat local | **Entregue:** mensagens de mundo no chat geral; comunicação remota, grupos e menções só com servidor. |
| Propriedades e instâncias | E2 `RoomManager`, `Room.loadData`, `room_rights`, `room_models_custom` | Mapa Veltúria único em execução; chunks lógicos; interface de residências | Dependente de identidade, instâncias isoladas, ACL e exportação de mapas. Não transformar mapa aberto em quartos. |
| Portais | E2 `InteractionTeleport.tryTeleport/onClick/onWalk`, `WiredEffectTeleport.teleportUnitToTile`, `items_teleports` | `WorldScene.editorDirectTeleport` é DEV e valida destino | Local após adapter próprio: transição validada entre zonas; nunca usar comando GM como API de jogador. |
| Missões | E2 `AchievementManager.progressAchievement`, eventos Wired; não confirmado sistema equivalente de quests RPG | `QuestAdministration` cria objetivos e `RpgView` exibe progresso local | Reutilizar `AdminQuest` e `Objective`; ação de progresso deve atualizar mesma fonte e persistir sem conflitar com UI. Não entregue nesta versão. |
| Conquistas e títulos | E2 `AchievementManager.progressAchievement/saveAchievements`, SQL de fila/progresso, `users_achievements`; `items_highscore_data` | Contrato `Title`, fixtures de demo | Local após eventos tipados; recompensas autoritativas depois. Sem confundir títulos RPG com emblemas. |
| Calendário e campanhas | E2 `CalendarManager.reload/addCampaign/claimCalendarReward`, tabelas `calendar_*` | `CalendarEvent` e apresentação demo | Local: editor de datas e agenda; recompensas exigem persistência e idempotência. |
| Recompensas | E2 `WiredHandler.getReward`, `WiredEffectGiveReward.execute`, `PrizeCommand` plugin, `wired_rewards_given` | Sem serviço autoritativo identificado | Dependente de inventário/economia e identificador de concessão único. Não habilitar concessão real pelo frontend. |
| Animais/companheiros | E2 `PetManager.getLevel/maxEnergy/getNormalDistributionForBreeding`, tabelas de comandos, reprodução e alimentação | Montaria jogável; coleções/animais previstos | Dependente de catálogo de entidades, comportamento, inventário e progressão. Preservar a montaria atual; reprodução não é requisito imediato. |
| Plugins/extensibilidade | E2 `PluginManager.loadPlugins/registerEvents/fireEvent`, eventos canceláveis | módulos TS e eventos DOM já existentes | Preferir registros internos tipados e adaptadores explícitos. Não carregar binários ou JS arbitrário por painel. |
| Sessões/servidor | E2 `GameServer.initializePipeline`, `GameClientManager`, `PacketManager`, `GameClient` | Cliente Phaser/React, estado no navegador | Dependente estrutural: identidade, autenticação, autorização e estado de servidor. Deve preceder multiplayer econômico/social. |
| WebSocket | E2 plugin Nitro `WebSocketCodec`, `NetworkChannelInitializer` | Sem transporte remoto comprovado | Dependente de protocolo próprio, limites de mensagens e reconexão. Não reutilizar pacotes binários Habbo. |
| Persistência | E2 consultas JDBC e `PreparedStatement`, nomes `.frm` | localStorage para mundo, jogador, NPCs e quests; economia de teste | **Entregue:** chave local de regras versionada, validação e preservação se inválida. Depois banco transacional com migrations, backup e IDs estáveis. |
| Gráficos/desempenho | E1 manifesto aponta renderer ausente; E2 sessões e ciclo de sala não comprovam qualidade gráfica | F.23–F.26, cache angular, VeltLOD, 128 vistas em produção | Não modificar neste patch. Estudar cliente original somente se trouxer fontes legítimas relevantes. |
| Recuperação e erros | E1 `emulator_errors`, logs; E2 `disposeClient`, `PluginManager.dispose` | RECOVERY.md, protocolos de backup, persistência local | **Entregue:** dados inválidos não sobrescritos, validações e testes repetíveis; ampliar recovery ao servidor. |
| Enquetes (extra) | E2 `PollManager.loadPolls/donePoll/getPoll`, `polls_questions` | Não identificado | Local para ferramenta de eventos; respostas multiplayer exigem identidade, unicidade e privacidade. |
| Fotografia (extra) | E2 plugin Apollyon `CameraPurchaseEvent` e classes de câmera/FTP | Sem necessidade imediata | Descartar FTP/pagamento externo; ferramenta de captura própria pode ser considerada quando houver finalidade. |
| Vouchers e reciclagem (extra) | E2 `CatalogManager.redeemVoucher/loadRecycler`, `vouchers`, `recycler_prizes` | Não identificado | Aproveitar no futuro como códigos de recompensa e reciclagem de materiais, após inventário. |
| Classificação por pontuação (extra) | E2 `WiredHighscoreManager`, tabela `items_highscore_data` | Não identificado | Dependente de eventos verificáveis e placares autoritativos. |

## 4. Sequência por dependências, não por volume de ideias

A. **Agora:** núcleo VeltLogic e editor funcional, sem tocar em gráficos ou criar dados de jogo fictícios. Este patch.

B. **Em seguida:** estender o mesmo registro de ações com estados/IDs de objetos, interação contextual e diálogo de NPC; ligar progresso de objetivos ao `AdminQuest` existente, evitando duas fontes. Reutilizar seletor de entidades e ferramentas de mapa.

C. **Base transversal paralela:** catálogo único de itens/instâncias, inventário local validado, comandos administrativos tipados, separação de estado de apresentação e estado autorizado. Arquitetura de servidor/persistência deve ser estabelecida antes de liberar ações que concedam bens reais ou afetem outros jogadores.

D. **Com as dependências:** fabricação, mercadores, calendário, conquistas, recompensas idempotentes, transações, mercado, grupos/clãs, moderação, instâncias. Não criar módulos vazios para contabilizar progresso.

E. **Infraestrutura remota:** autenticação/sessões + permissões + dados/migrations + protocolo + testes de concorrência/reconexão. É uma frente necessária antes de colocar as mecânicas multiusuário em produção, não apenas uma última etapa cosmética.

## 5. Implementação F.27 entregue: VeltLogic

Arquivos novos: `client/src/game/rpg/veltLogic/engine.ts`, `local.ts`, `client/src/components/VeltLogic.tsx`, `VeltLogic.css`, `scripts/veltlogic/test-core.cjs`. Arquivos existentes alterados: somente `App.tsx` (chat e ciclo de vida) e `CreatorStudio.tsx` (aba). A documentação fica em `docs/auditoria`.

- Gatilhos: manual, entrada/saída de zona circular pela posição real do jogador, temporizador.
- Condições: sempre, variável >= mínimo, estamina em %. Combinação por E (até oito condições), sem dados fictícios.
- Ações: mensagem no chat geral sob o emissor Mundo, definir variável, somar variável. Até oito ações por regra, calculadas em ordem; uma operação de variável que ultrapasse limites bloqueia todas as ações da regra, inclusive mensagens.
- Editor: criar, editar, pausar/ativar, excluir com confirmação, executar gatilhos manuais, capturar posição atual, acompanhar variáveis e histórico, reiniciar sessão de eventos. Não usa tela de configuração fictícia.
- Persistência: regras validadas e salvas em `bloodvelt:veltlogic:velturia:v1` (localStorage do navegador). Se leitura for inválida, não sobrescreve o original; se gravação falhar, não publica alteração. Variáveis, cooldowns, histórico e execução única são por sessão/configuração, não persistidos; editar/alternar estado pode reiniciar a execução única dessa regra. Dados sem sincronização entre abas. Exclusão não concede bens nem altera outros sistemas.
- Limites: até 100 regras/variáveis e 100 registros de histórico, 8 condições/ações por regra, mensagens de até 240 caracteres, temporizadores de 2–3600 segundos. Chaves de variável validadas; sem `eval` ou scripts livres. Operações limitadas a ±1.000.000. Intervalo monotônico, sem repetição acumulada após atraso. Condição de estamina ausente falha fechada.
- Integração: `worldLocation` existente publica coordenadas arredondadas a cada ~250 ms quando a cena está disponível; monitor a cada 250 ms também atende temporizadores. Entrada/saída depende de amostragem, logo zonas pequenas atravessadas rapidamente podem ser perdidas; primeira leitura não conta como entrada; não atua sem posição. Preservar por ora o loop de cena. O App instala/desinstala listeners e intervalo em DEV apenas. Funciona com VeltStudio recolhido. O mapa é explicitamente Veltúria: quando houver múltiplas cenas/mapas, passar um `mapId` junto à posição.
- Segurança: modo DEV não é autorização de produção. Nenhuma operação de moeda, itens, teleporte, dano, punição, rede ou outros jogadores foi implementada. Backend futuro deve revalidar dados/ações e autorizar o editor. Não salvar segredos em localStorage.

## 6. Validação, instalação e limites

- 14 testes executados e aprovados via Node 22.16.0, TypeScript 5.8.3. Compilação estrita do engine e bridge com `erasableSyntaxOnly`, `noUnusedLocals`, `noUnusedParameters` (projeto usa TS 6.0.3; verificar localmente).
- Testes cobrem manual, zonas, temporizador, condições, cooldown, once, desativação, persistência, falha de escrita/leitura, validação de dados, atomicidade das variáveis, limite de logs, integração com `publishWorldLocation` e evento de mensagem + remoção do monitor (EventTarget de teste).
- Transpilação/sintaxe de `VeltLogic.tsx`, `CreatorStudio.tsx`, `App.tsx` aprovada. **Não houve typecheck integral de React/Phaser, ESLint/Vite, execução visual em navegador ou benchmark**: dependências exatas e recursos completos do jogo não estão instalados no ambiente de auditoria. Verificar no PC.
- A aplicação deve ser feita sobre F.26 que preservou App e CreatorStudio da base reconstruída. Use `git apply --check` antes de aplicar. Não forçar aplicação se houver divergências. Nenhuma alteração em `WorldScene`, `worldCamera`, `ambientMultidirectional128`, Blender, mapas, sprites, assets, dependências, Git remoto ou credenciais.
- O script F.26 escreve o catálogo `client/src/game/ambientMultidirectional128.ts` e arquivos de recursos. Não concorre pelos arquivos deste patch, mas build pode copiar assets enquanto são publicados. Preferir executar lint/build e servidor quando o Blender concluir a publicação ou estiver parado em checkpoint seguro. Não interromper a renderização apenas para instalar a F.27.

### Teste de aceitação integrado

1. Depois da F.26 (ou checkpoint seguro), executar lint/build e abrir servidor DEV. No mapa, tecla `'` → VeltStudio → Sistemas → VeltLogic.
2. Criar regra manual `Teste de evento`, condição Sempre, ação Mensagem `VeltLogic funcionando`, outra ação Somar `contador` em 1. Salvar e Executar; confirmar mensagem Mundo no chat geral, contador 1, histórico executado. Criar outra regra com condição `contador >= 2`; executar antes e depois de atingir 2.
3. Criar regra Entrar na zona, usar posição atual, raio 64, mensagem `Você entrou na zona de teste`. Salvar, fechar Studio, sair da zona e voltar; mensagem deve aparecer uma vez por entrada. Não esperar disparo ao salvar estando dentro. Reabrir o painel e verificar histórico.
4. Recarregar F5: regras persistem, variáveis e histórico reiniciam. Pausar e excluir regras de teste. Confirmar câmera, movimento, seleção e HUD preservados. Não é necessário gerar sprites ou alterar mapa para este teste.

Rollback: na raiz, `git apply -R --check "E:\PROJETO\Bloodvelt-55.2F.27-VeltLogic.patch"`; somente se aprovado, `git apply -R` com o mesmo caminho. Não apaga regras salvas nem arquivos F.26. Não usar `git reset --hard` nem `git clean`.

## 7. Diretriz permanente e próximos dados estritamente necessários

O Bloodvelt pode estudar sistemas de outros jogos como referências funcionais. Conceitos, mecânicas e arquitetura podem ser reimplementados de maneira independente, adequando-os ao universo, às regras e às ferramentas próprias. Não descartar mecânicas por semelhança funcional. Distinguir implementação independente da cópia direta de código, assets, marcas e materiais sujeitos a licenciamento; não incorporar componentes sem autorização/licença adequada. Este patch não inclui material executável do Habbo.

Incluir este documento e `RETOMADA-F27.md` na próxima revisão de AGENTS/DECISIONS/GDD/CONTINUITY/TECHNICAL_AUDIT/ROADMAP. Não sobrescrever suas versões locais que podem ter evoluído durante a F.26. Atualizar biblioteca técnica ao encerramento, com estado real da produção.

**Não solicitar mais ZIPs do Habbo para implementar o núcleo entregue.** Para auditoria específica do cliente/render, faltam os fontes ou bundles completos (o manifesto sozinho não basta); não são dependência desta entrega. Para reconstruir DDL fiel se necessário, solicitar exportação somente de estrutura SQL do `teste`, sem dados; não solicitar arquivos de usuários. Para integrar os próximos módulos, usar ZIP de código atualizado após a F.27 e status real da F.26, sem incluir `node_modules`, `dist` ou milhares de imagens.


## 8. Evidências rastreáveis — classes inspecionadas

Os nomes qualificados abaixo identificam exatamente os arquivos `.class` (substituir pontos por `/`). A lista registra inspeção estática; não é reprodução do bytecode nem prova de execução.

### Emulador

- `com.eu.habbo.habbohotel.achievements.AchievementManager`
- `com.eu.habbo.habbohotel.bots.Bot`
- `com.eu.habbo.habbohotel.bots.BotManager`
- `com.eu.habbo.habbohotel.campaign.calendar.CalendarManager`
- `com.eu.habbo.habbohotel.catalog.CatalogManager`
- `com.eu.habbo.habbohotel.catalog.marketplace.MarketPlace`
- `com.eu.habbo.habbohotel.commands.CommandHandler`
- `com.eu.habbo.habbohotel.crafting.CraftingAltar`
- `com.eu.habbo.habbohotel.crafting.CraftingManager`
- `com.eu.habbo.habbohotel.crafting.CraftingRecipe`
- `com.eu.habbo.habbohotel.gameclients.GameClient`
- `com.eu.habbo.habbohotel.gameclients.GameClientManager`
- `com.eu.habbo.habbohotel.guilds.GuildManager`
- `com.eu.habbo.habbohotel.items.ItemManager`
- `com.eu.habbo.habbohotel.items.interactions.InteractionCrackable`
- `com.eu.habbo.habbohotel.items.interactions.InteractionTeleport`
- `com.eu.habbo.habbohotel.items.interactions.InteractionWiredCondition`
- `com.eu.habbo.habbohotel.items.interactions.InteractionWiredEffect`
- `com.eu.habbo.habbohotel.items.interactions.InteractionWiredTrigger`
- `com.eu.habbo.habbohotel.items.interactions.wired.conditions.WiredConditionGroupMember`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectAlert`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectBotFollowHabbo`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectBotTalk`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectGiveReward`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectTeleport`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectToggleFurni`
- `com.eu.habbo.habbohotel.items.interactions.wired.effects.WiredEffectTriggerStacks`
- `com.eu.habbo.habbohotel.items.interactions.wired.triggers.WiredTriggerHabboEntersRoom`
- `com.eu.habbo.habbohotel.items.interactions.wired.triggers.WiredTriggerHabboSaysKeyword`
- `com.eu.habbo.habbohotel.items.interactions.wired.triggers.WiredTriggerHabboWalkOffFurni`
- `com.eu.habbo.habbohotel.items.interactions.wired.triggers.WiredTriggerHabboWalkOnFurni`
- `com.eu.habbo.habbohotel.items.interactions.wired.triggers.WiredTriggerRepeater`
- `com.eu.habbo.habbohotel.messenger.Messenger`
- `com.eu.habbo.habbohotel.modtool.ModToolManager`
- `com.eu.habbo.habbohotel.permissions.PermissionsManager`
- `com.eu.habbo.habbohotel.pets.PetManager`
- `com.eu.habbo.habbohotel.polls.PollManager`
- `com.eu.habbo.habbohotel.rooms.CustomRoomLayout`
- `com.eu.habbo.habbohotel.rooms.Room`
- `com.eu.habbo.habbohotel.rooms.RoomLayout`
- `com.eu.habbo.habbohotel.rooms.RoomManager`
- `com.eu.habbo.habbohotel.rooms.RoomTrade`
- `com.eu.habbo.habbohotel.rooms.RoomUnit`
- `com.eu.habbo.habbohotel.users.HabboInventory`
- `com.eu.habbo.habbohotel.users.HabboItem`
- `com.eu.habbo.habbohotel.users.HabboManager`
- `com.eu.habbo.habbohotel.users.inventory.ItemsComponent`
- `com.eu.habbo.habbohotel.wired.WiredHandler`
- `com.eu.habbo.habbohotel.wired.highscores.WiredHighscoreManager`
- `com.eu.habbo.messages.PacketManager`
- `com.eu.habbo.networking.Server`
- `com.eu.habbo.networking.gameserver.GameServer`
- `com.eu.habbo.plugin.PluginManager`

### Plugins

- `br.com.sonicmonkey.Main`
- `br.com.sonicmonkey.commands.EditFurnitureCommand`
- `br.com.sonicmonkey.events.FurnitureClickedEvent`
- `com.brenoepic.MentionPlugin`
- `com.brenoepic.PrizePlugin`
- `com.brenoepic.command.PrizeCommand`
- `com.brenoepic.command.UpdateLevelsCommand`
- `com.brenoepic.commands.BlockMentionCommand`
- `com.brenoepic.events.MentionUser`
- `com.eu.habbo.funcommands.commands.AfkCommand`
- `com.eu.habbo.funcommands.commands.HugCommand`
- `com.eu.habbo.funcommands.commands.NukeCommand`
- `com.eu.habbo.funcommands.commands.SlimeCommand`
- `com.eu.habbo.funcommands.commands.SuperPullCommand`
- `com.eu.habbo.funcommands.commands.SuperPushCommand`
- `com.eu.habbo.funcommands.commands.TeleportToMeCommand`
- `com.furnibuilder.findfurni.commands.FindFurniCommand`
- `com.furnibuilder.findfurni.events.FurnitureClickedEvent`
- `com.furnibuilder.furnifix.commands.FurniFixCommand`
- `com.furnibuilder.groupwhisper.commands.AddWhisperCommand`
- `com.furnibuilder.groupwhisper.commands.DelWhisperCommand`
- `com.furnibuilder.groupwhisper.commands.GroupWhisperCommand`
- `com.furnibuilder.setrotation.commands.SetRotationCommand`
- `com.furnibuilder.setstate.SetStateCommand`
- `org.krews.apollyon.Main`
- `org.krews.apollyon.incoming.CameraPurchaseEvent`
- `org.krews.plugin.nitro.main`
- `org.krews.plugin.nitro.websockets.NetworkChannelInitializer`
- `org.krews.plugin.nitro.websockets.codec.WebSocketCodec`

### Identificação dos arquivos recebidos

| Arquivo | SHA-256 |
|---|---|
| `1.rar` | `b90927f1784bbb67e45425d77e72c495d67c5d2656259ca56ad73f69c07828e2` |
| `htdocs(1).rar` | `a534425bc85012953ae4a32e3a90bf479ba8e63b804d03cba718b040cbf531ee` |
| `teste.rar` | `022850e1b1715a9ad27046680bf943f0ba34355ced0fe34422bfaf7830fcd891` |
| `Instalador Pack Habbo 2026 - Automático.rar` | `7313978d79b5e9549c15c244ec19768ce0341f47dc65bccd5b90d780559062da` |
| `Bloodvelt-Codigo-2026-12-09.zip` | `1b1eee3da7d3981e51e96c3de35be4756cf86e71edfa0d2399626a3348f65f27` |
| `Bloodvelt-F26-Fontes-Producao.zip` | `503473f7040627af633bc31969dba3baee88b7d15f9ec03972bb50c2a5db50ff` |
| `Bloodvelt-Biblioteca-Tecnica-Consulta.zip` | `517fc9ee1cccd5565125f32fcb8a42a8892e0e53f5444ad62a98fdfc5ee5d96f` |
| `Bloodvelt-55.2F.17-Auditoria.patch` | `0c1eabab9aeecc717b8ac1ad95054a8c0728da7d714e6b01c422c87dbaf92c9f` |
