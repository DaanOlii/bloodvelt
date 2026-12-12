## Atualização vigente — 12/12/2026 [BV-20261212-VF28]

Prioridade: desenvolvimento cotidiano com D, sem Codex salvo necessidade específica. Pedir os arquivos atuais antes de modificar código; entregar ZIPs pequenos e instruções PowerShell. Preservar bases aprovadas, não apagar recursos sem auditoria de referências. Prompt Tripo <= 1000 caracteres, Malha Smart P2.0, Quad, alvo 20.000, 1 geração, A-pose, sem textura/rig automático, GLB e FBX. Não alegar testes ou commits não executados. VeltForge separado do jogo; não confundir laboratório com integração. Próximo: validar variantes/armas e VeltFit nos três físicos Orc.

---

# AGENTS.md — Bloodvelt

## Atualização vigente — 10/12/2026 [BV-20261210-F29-VF17]

Estado observado na auditoria local de 10/12/2026 às 23h39 (Fortaleza): HEAD e origin/main local 42253f6, checkpoint F.28.5; nenhum arquivo em staging. Cinco arquivos rastreados modificados (124 inserções, 48 remoções), novos arquivos VeltLogic/HUD e documentação não rastreados. F29/F29.2 instaladas segundo sessão; validação integral lint/build, commit e push ainda pendentes. F30 é snapshot, não tag. VeltForge local 1.7; hotfix de testes entregue em pacote cumulativo 1.7.1, instalação desse pacote não confirmada. Vídeo final confirma interface e órbita, não aprovação final nem integração do Orc no jogo. O patrulheiro continua ativo.
Direção vigente: fantasia medieval estilizada detalhada, coerente com o patrulheiro e a quarta referência de 10/12 (humanoides infernais estilizados), sem copiar arte externa, sem fotorrealismo ou simplificação geométrica grosseira. Seis bases anatômicas independentes: Humano, Orc robusto único, Infernal, Celestial, Anão, Elfo. Concluir Orc primeiro, depois humano próprio, demais em ordem a definir. Tripo seletivo para geometria; nenhuma despesa automática. Retarget de animações autorizadas, materiais/texturas e equipamentos modulares ajustados por anatomia. Manter 360°, desempenho e LOD; se navegador comprometer significativamente qualidade, fluidez ou mobile, apresentar evidências e alternativas antes de decidir migração.
Próxima sessão: verificar hotfix e código atual; trabalhar no Orc antes de gerar outras raças. Corrigir machado/pegada, escudo, encaixes e clipping, materiais faciais, pele/roupa/unhas, pesos, simetria, contato dos pés e animações. Usar Blender para UV/bake, sockets e retarget da Biblioteca Universal autorizada. Testar idle/walk/run, órbita e exportação no ambiente experimental; medir desempenho e só integrar após autorização, sem substituir patrulheiro. Depois humano próprio, demais raças, avaliar Tripo para asas/armas/armaduras; NPCs e personalização após bases consolidadas.
Encerramento: preservar todos os originais e bibliotecas. A auditoria local enumera 45.053 caminhos (não inventário físico integral, exclui ignorados), 43.055 sob sprites; 1.391 sob f283. Não remover sprites/fallback por nome/data. Não usar git add . / git clean / reset --hard. Conferir diffs, lint/build/test-core e staging seletivo; manter backup externo verificável de recursos não rastreados, ferramentas, auditorias e dados locais. VeltForge está fora do repositório. Não publicar binários/licenças privadas automaticamente. Limpeza só após verificar dependências diretas/indiretas, backup e autorização. Atualizações cumulativas, passos curtos; exportar histórico Python Blender apenas se houver sessão GUI disponível, preservar scripts/logs.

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

> Documento vigente. As permissões e restrições da tarefa em curso continuam prevalecendo.

## 1. Identidade e finalidade

Bloodvelt é um RPG de fantasia sombria para navegador, ambientado no universo de Velt, com Veltúria como capital principal. A visão do produto inclui multiplayer. O estado verificado do jogo é um protótipo local de exploração isométrica, com movimentação, colisões, câmera, minimapa, posturas, montaria e estamina.

O desenvolvimento deve preservar a identidade do projeto, o comportamento aprovado e o trabalho acumulado. A documentação está em recuperação, e a exportação integral da conversa original ainda está pendente. A documentação disponível é parcial e continua sujeita a revisão conforme novas fontes sejam recuperadas. Use as evidências locais e as orientações explícitas do proprietário para delimitar cada tarefa.

## 2. Jogo principal e Creator Studio

- **Jogo principal — `client/`.** Aplicação em React, TypeScript, HTML e CSS, com Vite e npm. O Phaser executa a cena jogável dentro da interface React. Os mapas são produzidos no Tiled, com arquivos `.tmx` de autoria e exportações JSON carregadas pelo jogo. O cliente tem configuração de análise estática com ESLint. Consulte `client/package.json` e `client/package-lock.json` para verificar dependências e versões.
- **Creator Studio 46 — `experimentos/Bloodvelt-etapa43-laboratorio/`.** Laboratório independente de personagens, escrito em HTML, CSS e JavaScript, com Canvas 2D. A entrada é `Teste-biomecanica.html`. O Studio testa biomecânica, poses, movimentos secundários, aparência, iluminação e configurações.
- Trate alterações no jogo e no Studio conforme o escopo autorizado. Qualquer integração, importação de configuração ou compartilhamento de recursos deve ter finalidade e dependências explícitas. A presença de um recurso no Studio não autoriza sua incorporação ao jogo.
- Fastify, PostgreSQL, Prisma, WebSocket e Colyseus fazem parte do planejamento técnico histórico, com Colyseus em avaliação. Verifique a árvore atual antes de atribuir a qualquer dessas tecnologias uma integração em funcionamento.

## 3. Decisões e estado das funcionalidades

Respeite as decisões explicitamente aprovadas pelo proprietário. Preserve seu escopo e sua intenção. Quando houver evidência de uma orientação aprovada posterior, use-a e indique a fonte. Se a aprovação, a vigência ou a interpretação de uma regra for incerta e afetar a tarefa, registre a dúvida e consulte o proprietário antes de implementar a parte dependente.

Use os seguintes estados ao descrever funcionalidades:

| Estado | Critério |
|---|---|
| **Implementada** | Há código ligado ao fluxo correspondente. Informe o que a funcionalidade realmente faz e se foi validada em execução. Um botão, painel vazio ou recurso gráfico por si só não comprova um sistema funcional. |
| **Planejada** | A funcionalidade consta de um plano ou decisão aprovada para execução futura. Sua implementação requer autorização no escopo da etapa em curso. |
| **Experimental** | Existe um protótipo, teste ou demonstração. Informe onde ele roda e se há integração efetiva com o jogo. |
| **Descartada** | Há decisão explícita do proprietário que sustenta esse estado. Registre a referência quando disponível. |

Mantenha ideias em discussão identificadas como **em avaliação**. É proibido implementá-las sem aprovação. A ausência de uma decisão documentada não autoriza presumir regras, promover uma hipótese a requisito, declarar um recurso descartado ou substituir uma decisão aprovada por preferência técnica ou artística. Propostas das auditorias, inclusive modularização, integração React–Phaser e compartilhamento com o Studio, permanecem propostas até aprovação explícita.

**Modo de discussão.** Discussões conceituais, sugestões e aprovação de ideias não constituem autorização automática para implementação. Confirme se a execução está autorizada para a etapa em curso antes de alterar código, recursos, configuração ou documentação.

**Autonomia analítica.** Identifique incoerências, riscos, limitações e alternativas. Quando houver fundamento técnico para discordar de uma proposta, exponha a evidência, o impacto e as alternativas pertinentes de forma construtiva. Diferencie constatações, inferências e pontos que ainda exigem validação. A análise fundamenta a decisão do proprietário.

## 4. Documentação permanente e registro de divergências

Antes de implementar, consulte a documentação oficial pertinente à tarefa e confira os pontos de entrada e fluxos atuais. Comece por `README.md`, `ROADMAP.md`, `CHANGELOG.md`, `IDEAS.md` e pelas instruções locais do subsistema. Consulte `GDD.md`, `DECISIONS.md`, `CONTINUITY.md` e `ART_DIRECTION.md` quando estiverem disponíveis e forem pertinentes. O GDD histórico v0.2 pode ser lido com `git show 4695916:GDD.md`. Trate-o como evidência histórica de design e confirme a vigência das regras relevantes.

### Função de cada documento

| Documento | Finalidade |
|---|---|
| `AGENTS.md` | Estabelecer as regras de trabalho, autorização, validação, continuidade e comunicação do projeto. |
| `GDD.md` | Documentar o design do jogo, seus sistemas e suas mecânicas, com o estado das regras e das especificações em aberto. |
| `DECISIONS.md` | Registrar decisões relevantes aprovadas, seu escopo e a fonte da aprovação. Preservar o registro de decisões substituídas e indicar quais decisões passaram a vigorar. |
| `CONTINUITY.md` | Registrar o estado atual do projeto, o resultado de cada etapa validada, as pendências e a próxima etapa. Indicar quando o próximo trabalho ainda depende de aprovação. |
| `ART_DIRECTION.md` | Estabelecer os padrões artísticos aprovados, com referências e orientações de aplicação no jogo e no Studio quando pertinentes. |
| `ROADMAP.md` | Registrar o planejamento, a sequência das etapas e seu andamento conforme as prioridades aprovadas e as entregas validadas. |
| `CHANGELOG.md` | Registrar o histórico das alterações relevantes entregues e seus marcos. |
| `IDEAS.md` | Preservar propostas futuras e seu estado de avaliação sem interromper a etapa em curso. |
| `README.md` | Apresentar o projeto e seu estado atual, com os pontos de entrada e as instruções técnicas necessárias para trabalhar nele. |

### Frequência de atualização

- Registre decisões relevantes em `DECISIONS.md` após a aprovação. Quando houver substituição, preserve o registro anterior e identifique a decisão vigente.
- Atualize `CONTINUITY.md` após cada etapa validada, com a entrega, a validação realizada, as pendências e a próxima etapa.
- No encerramento de cada sessão de desenvolvimento, verifique se os demais documentos precisam de revisão. Confira especialmente `README.md`, `ROADMAP.md` e `CHANGELOG.md` conforme o trabalho realizado.
- Faça atualizações somente dentro do escopo autorizado. A finalidade prevista para um documento ausente não autoriza sua criação ou recuperação.

### Divergências e recuperação histórica

Quando código e documentação divergirem:

1. Registre o caminho ou commit de cada fonte, o comportamento observado e a regra documentada.
2. Indique o efeito da divergência na tarefa e o que foi verificado em código ou em execução.
3. Preserve o comportamento atual enquanto a divergência estiver sem resolução, salvo se a alteração já estiver explicitamente autorizada.
4. Atualize a documentação apenas quando isso estiver no escopo aprovado. Mantenha a divergência visível até que haja uma resolução confirmada.

Quando faltar documentação, recupere o que for possível pelo histórico local em modo de leitura. Indique o que continua desconhecido. Uma lacuna histórica deve permanecer explícita.

Durante a recuperação documental, trate informações incompletas como provisórias. Registre a fonte, o contexto conhecido e o que falta confirmar. A confirmação com o proprietário é necessária antes de registrar uma informação incompleta como decisão definitiva.

## 5. Desenvolvimento incremental e controle de escopo

- Trabalhe na etapa e no escopo autorizados. Faça mudanças pequenas o suficiente para revisão e validação. Mantenha refatorações e alterações de apresentação fora da tarefa quando não forem necessárias à entrega solicitada.
- Não antecipe funcionalidades de etapas futuras, misture etapas ou introduza refatorações desnecessárias. Se uma dependência exigir trabalho além da etapa autorizada, descreva o vínculo e seu impacto e obtenha aprovação para ampliar o escopo.
- Antes de alterar um fluxo, identifique seus pontos de entrada, dependências e comportamentos que precisam ser preservados. Considere os dados e recursos já existentes. Mudanças de comportamento exigem respaldo no pedido ou em decisão aprovada.
- Valide pela entrada normal do recurso. Execute, quando aplicáveis e autorizados, lint, build, testes disponíveis e verificação manual no navegador. Cubra o comportamento alterado e os fluxos vizinhos que possam sofrer regressão. Em modo de leitura, respeite a restrição sobre comandos que gerem artefatos ou caches.
- Antes de concluir a etapa, confira a entrega contra o escopo e registre as verificações pendentes. A existência do código, o sucesso do build e a validação manual são evidências distintas.

## 6. Identidade artística, recursos gráficos, mapas e configurações

Preserve os padrões visuais aprovados pelo proprietário. Antes de alterar arte ou apresentação, consulte `ART_DIRECTION.md` quando disponível e verifique as referências aprovadas aplicáveis. Mudanças na identidade artística exigem autorização específica. Caso o padrão ainda esteja em recuperação, registre a incerteza e confirme a direção com o proprietário antes de alterá-lo.

É proibido excluir recursos gráficos sem análise de dependências e autorização explícita do proprietário. Para uma proposta de remoção, renomeação ou substituição, verifique:

- Importações TypeScript, chaves de textura Phaser, caminhos montados em tempo de execução, referências nos mapas Tiled e seus JSONs, manifests e arquivos de configuração.
- Imagens incorporadas em HTML ou JavaScript, vínculos entre folhas e quadros, âncoras, direções, versões de referência artística e usos em demonstradores.
- Identidade de conteúdo quando possível. Use hashes para igualdade binária e, quando pertinente, comparação de pixels para imagens recodificadas. Documente a diferença entre cópia, variante e recurso derivado.
- Uso atual, finalidade histórica e possível dependência futura documentada. Recurso sem referência direta permanece sujeito a avaliação. A classificação de inventário não autoriza descarte.

Preserve os arquivos de autoria e suas exportações correspondentes conforme o fluxo do projeto. Quando uma mudança aprovada afetar a estrutura de um mapa, folha de sprites ou perfil, valide também os consumidores desse recurso.

## 7. Git, commits e versionamento

- Antes de editar, confira a branch, o estado da árvore de trabalho e as alterações já presentes. Preserve as mudanças do proprietário, inclusive arquivos não rastreados. Em auditoria local, descreva `origin/main` como a referência disponível no clone, com a data da verificação quando pertinente.
- Crie commits apenas quando houver autorização para a tarefa. Confira o diff e o conteúdo do índice. Inclua somente os arquivos da entrega autorizada e use uma mensagem que descreva a alteração.
- Preveja commits intermediários de segurança antes de alterações estruturais ou após marcos relevantes. Realize-os somente mediante autorização e respeitando as regras de revisão do índice.
- Push, publicação, criação de tags e alterações de versão exigem autorização explícita. Antes de executar uma ação aprovada, confirme a referência, o destino e a validação exigida para a entrega.
- Reserve incrementos de versão para marcos relevantes e validados. Pequenas alterações isoladas não justificam incremento de versão.
- Operações destrutivas, reescrita de histórico, push forçado e descarte de alterações exigem autorização específica. Proteja credenciais, arquivos de ambiente e configurações locais contra inclusão no repositório.
- Se o pedido for de leitura, mantenha as consultas locais e preserve o índice, a árvore de trabalho e as referências do Git.

## 8. Continuidade entre conversas

Quando a conversa se aproximar do limite, produza um resumo de continuidade com:

1. Objetivo em curso, etapa, escopo autorizado e restrições vigentes.
2. Decisões aprovadas e suas fontes, dúvidas abertas e propostas em avaliação.
3. Branch, commit de referência e alterações pendentes observadas no momento da passagem.
4. Arquivos modificados, trabalho concluído, testes realizados e resultados.
5. Limitações, pendências, bloqueios e próximo passo autorizado.

Quando houver autorização para escrever, registre o resumo em `CONTINUITY.md` ou no local definido pelo proprietário. Em modo de leitura, entregue-o na conversa. Na retomada, confira o estado real do repositório e as restrições vigentes antes de prosseguir. O resumo preserva contexto, e a autorização continua vinculada às instruções do proprietário.

## 9. Relato após cada implementação

Ao concluir uma implementação, apresente:

- **Entrega** — comportamento implementado e resultado observável.
- **Arquivos alterados** — caminhos e finalidade de cada mudança relevante.
- **Validação** — comandos, testes e verificações manuais executados, com seus resultados.
- **Limitações** — verificações não realizadas, cobertura parcial e suposições adotadas.
- **Pendências** — divergências, decisões em aberto e trabalho que depende de aprovação ou validação adicional.
- **Git** — commits, tags ou pushes efetivamente realizados, quando autorizados, e alterações ainda pendentes.

Descreva o estado efetivamente entregue. Itens planejados, experimentais ou ainda não validados devem permanecer identificados como tal.

## 10. Comunicação e colaboração com ferramentas de desenvolvimento

- Use português brasileiro. Apresente explicações claras e tecnicamente precisas. Quando um termo técnico for necessário, explique o que ele significa para a tarefa.
- Ao fornecer instruções ao proprietário, organize-as passo a passo. Indique onde agir, qual comando ou ação usar, qual resultado esperar e como verificá-lo. Escreva de forma compreensível para quem não tem formação profissional em programação.
- Use a documentação oficial do Bloodvelt como fonte compartilhada de conhecimento entre ChatGPT, Codex e outras ferramentas de desenvolvimento. Ao transferir contexto, indique caminhos, commits e referências verificáveis.
- Não presuma acesso ao histórico de conversas externas. Quando o proprietário trouxer registros de outra ferramenta, preserve a distinção entre proposta, decisão aprovada e autorização de execução. Se faltar contexto decisivo para a tarefa, registre a lacuna e consulte o proprietário.


## Checkpoint intermediário — 05/12/2026, 17h33 (Fortaleza)

Este registro atualiza os estados conflitantes dos adendos anteriores, sem apagar seu histórico. Não constitui nova versão do jogo.

- Ao encerrar cada sessão, exportar histórico do console Python do Blender para `historicos/` com data/hora, preservando versões anteriores; manter scripts `.py` separados, checkpoints e relatórios. Confirmar salvamento efetivo e registrar lacunas (histórico de outras instâncias não é recuperado automaticamente).
- Atualizar documentos pertinentes, `CONTINUITY.md`, `RECOVERY.md` com prompt completo copiável e registro de sessão datado. Distinguir implementação, teste, aprovação e execução pendente; conferir Git, build e lint quando pertinentes; commit/push/tag somente autorizados.
- Não repetir validação manual de movimentos já amostrados sem motivo técnico; após exportação, auditar automaticamente e revisar no jogo. Não sobrescrever sprites aprovados nem checkpoint final; não carregar toda biblioteca no início do jogo.
- Relembrar mobile e sombras no momento previsto no ROADMAP, sem interromper trabalho corrente.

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

Regras desta consolidação: tentar métodos alternativos e validar dados quando houver falha de leitura; informar bloqueios reais. Não repetir mecanicamente tentativas inúteis. Preservar HUD, painel e movimentos validados; distinguir recursos locais de produção. Não iniciar nova etapa enquanto fechamento e backup estiverem pendentes.


## Adendo vigente — 06/12/2026 — etapa 52.3

Prioridade vigente: ambiental antes de Patrulheiro; solicitar arquivos úteis diretamente; conferir estrutura interna de ZIPs e destino; não repetir auditorias aprovadas. Encerramento sem novos testes autorizado pelo usuário em 06/12; retomar testes na sessão seguinte. Git não protege bibliotecas ignoradas nem localStorage.

Consulte SESSION_2026-12-06.md.

## Encerramento de 06/12/2026 — etapa 52.7B.13 (23h49, Fortaleza)

Este adendo prevalece sobre registros anteriores quanto ao estado atual, sem apagar o histórico. Versão v0.54.0 proposta, não criada; fechamento Git ainda pendente.

### Metodologia de trabalho e retomada
- Responder em português brasileiro, direto e preciso. Daniel pratica digitação de comandos; corrigir erros de digitação sem transformar a sessão em aula. Fornecer comandos separados, indicar PowerShell (raiz ou client), Blender Python ou navegador. Se arquivo necessário, solicitar diretamente a versão atual. Não adivinhar fontes nem fingir acesso ao Windows. Inspecionar ZIP e caminhos, manter estrutura relativa à raiz, validar sintaxe e declarar limites de testes. Não produzir imagens ilustrativas quando pedido é código.
- Ler AGENTS, CONTINUITY, RECOVERY, SESSION, DECISIONS, TECHNICAL_AUDIT, ROADMAP, ART_DIRECTION, GDD, README e IDEAS conforme tarefa. Adendos mais recentes prevalecem para estado; instruções do proprietário prevalecem. Não refazer exportações ou testes aprovados sem razão; preservar IDs, âncoras, escala, colisões, mapas, storage, materiais e código já validado. Backup datado antes de mudança arriscada; scripts validados separados; histórico Python exportado ao fim de sessão. Não executar histórico bruto como script (contém erros, diagnósticos e publicações).
- Verificar comportamento real, não declarar sucesso só por sintaxe/returncode. `npm.cmd run lint`, `npm.cmd run build`, `npm.cmd run dev` em client; Ctrl+F5 após mudar recursos. Git na raiz: status --short, log -3 --oneline --decorate, diff --stat, diff --cached --stat, diff --cached --check; staging seletivo. Não commit/push/tag sem autorização específica; documentação após cada marco. Não prometer trabalho em background. Separar fato confirmado, inferência, proposta, pendência e aprovação visual.
### Estado confirmado e limites
- Raiz Windows `E:\PROJETO\002 BloodVelt`; cliente `client`; laboratório `experimentos/Bloodvelt-Laboratorio-3D` (LAB); fontes originais `LAB/Biblioteca-Ambiental` (ROOT); biblioteca ativa `client/public/game/sprites/ambiental-ativo` (ACTIVE). Ambiente React/TypeScript/Phaser 4.2.1/Vite, VS Code/PowerShell, Blender 5.3.0/Python 3.13. Não confundir comandos de shell com Python.
- Capturas finais: 1348 entradas, 1348 PNGs, 1348 IDs únicos e zero divergências SHA-256. Biblioteca ativa íntegra; isso não prova aprovação artística integral, colisões, licenças ou funcionamento de todos os recursos. Os 19 PNGs extras pertencem à saída anterior do laboratório, não à biblioteca ativa. 63 pendências de procedência de licença permanecem até comprovação documental. Não somar automaticamente os 39 recursos corrigidos no marco anterior aos 77 deste lote, pois pode haver sobreposição.
- 77 publicações desta rodada: pacote 02 63/63 (60 V5, 3 V6), pacote 10 11/11, opacidade 4x 3/3. Usuário confirmou funcionamento no jogo; testes individuais não documentados para todos os assets. Manifesto pode continuar com status pending_game_review; não marcar todos aprovados.
- Quatro malhas auxiliares identificadas e registradas; ainda NÃO filtradas no VeltStudio. Não excluir nem renomear os PNGs/IDs. Integração adiada para amanhã.
- Build Vite 3,10 s com sucesso; aviso de chunks >500 kB, não bloqueante. Lint final não visível na captura; confirmar saída/código de retorno antes do commit. Não há validação de FPS/mobile desta entrega.
- Git visto às 23h49: main HEAD `ba52432` tag `v0.53.0` (docs: ajuste de formatação do changelog); anterior `3c169e2` (consolidação ambiental V2, terreno contínuo e chunks); referência local `origin/main` em `f499f97`, tag v0.52.0. Dois commits locais à frente dessa referência; estado remoto real requer verificação. Seis arquivos rastreados modificados, 978 inserções/504 remoções; não rastreados incluem código, texturas, scripts, ZIPs e arquivos temporários. Nenhum novo commit/tag/push confirmado após esse ponto. Não usar git add . / git clean / reset --hard.

## Adendo de encerramento 08/12/2026 — 55.2F.16 [BV-20261208-F16]

Todo recurso visual novo do mundo preparado para câmera 360 graus: fontes 3D preservadas; meta 128 vistas estáticas e 32 direções animadas (sujeitas a testes), âncoras/escala/iluminação consistentes, LOD/cache/chunks, armas/armaduras/acessórios alinhados. Não exigir a mesma quantidade para elementos simétricos sem necessidade. Biblioteca Universal de Criaturas por família anatômica: humanoide, canino, felino, equino, javali, urso, aracnídeo, dracônico, serpentino etc.; rig/animações reutilizáveis após teste de compatibilidade; extensões asas/caudas/garras; vampiros, infernais, lobisomens e demais raças como possibilidades, não decisões de lore. Modelos gratuitos/licenças verificadas primeiro; não comprar nem gastar créditos sem aprovação. Editor de criaturas VeltStudio (conceito futuro), atributos/IA/loot/respawn/montaria. Não implementar agora. Prioridade base gráfica estável antes de mundo definitivo e mecânicas.

Backup, validação, limpeza auditada e comandos separados; não declarar execução local inexistente.


## Atualização vigente — 09/12/2026 [BV-20261209-F285]

Priorizar simplicidade, fluidez, decisão técnica e entrega integrada. 3D padrão na raiz; metas de 128/32 direções antigas foram substituídas. Solicitar arquivos quando necessários, não declarar testes não executados. Inspiração funcional externa com implementação independente se licença não autorizar reutilização.
