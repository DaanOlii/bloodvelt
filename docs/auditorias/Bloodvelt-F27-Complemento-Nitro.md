# Bloodvelt — F.27 | Complemento da auditoria Nitro

Data: 09/12/2026. Natureza: inspeção estática de fontes fornecidas, sem execução de software externo. Destino sugerido: `docs/auditoria/F27-Nitro-Bloodvelt.md`.

## Fontes e cobertura

- `nitro-renderer-main(1).zip`: 2.438 arquivos, 2.427 TypeScript, versão 1.5.0, licença GPL-3.0 declarada e texto LICENSE presente.
- `nitro-react-main(1).zip`: 1.431 arquivos, 428 TS e 432 TSX, versão 2.1.1; depende de `@nitrots/nitro-renderer ^1.6.6`. Nenhum arquivo de licença identificado no ZIP nem campo license no package.json. Não presumir autorização para reutilização direta.
- `Bloodvelt-F26-Fontes-Producao.zip`: WorldScene.ts, worldCamera.ts, worldOrbitPose.ts, fontes e manifestos de produção.
- `Bloodvelt-Codigo-2026-12-09.zip`: snapshot anterior do CreatorStudio e demais fontes; não prova estado local mais recente.
- `Bloodvelt-55.2F.27-VeltLogic.zip`: patch entregue, modifica App.tsx e CreatorStudio.tsx e adiciona núcleo, interface, documentação e testes. Instalação local não confirmada.

Os dois ZIPs Nitro passaram em verificação CRC. Inspeção direcionada dos módulos abaixo; não é auditoria exaustiva de todos os arquivos nem benchmark.

## Evidências e decisões

| Fonte relativa ao repositório | Evidência observada | Decisão para Bloodvelt |
|---|---|---|
| Renderer `src/api/asset/AssetManager.ts` | Maps de texturas e coleções; fetch concorrente com Promise.allSettled; cria spritesheet a partir de metadados. getAsset percorre coleções. Rejeições de fetch podem ser ignoradas e retornar sucesso. | Agrupar vistas em atlas pequenos e independentes; indexar por ID; validar cada recurso; limitar concorrência. Não importar o loader. |
| Renderer `src/api/utils/NitroBundle.ts` | Empacotamento de JSON e imagem comprimidos, decodificação e conversão para base64. | Adotar princípio de agrupamento; não o formato proprietário nem conversão base64 como padrão. Medir tamanho de atlas, decodificação, uploads e memória. |
| Renderer `src/room/renderer/cache/RoomObjectLocationCacheItem.ts` | Invalidação por geometry.updateId e object.updateCounter; reutiliza coordenada projetada. Arredonda coordenadas na tela. | Reutilizar projeções quando pose compartilhada e posição não mudarem. Não arredondar posição visual indiscriminadamente: pode piorar fluidez. |
| Renderer `src/room/renderer/RoomSpriteCanvas.ts` | Percorre objetos, ordena sprites por z, verifica visibilidade e atualiza sprites por contadores; limita verificações de movimento do mouse. | Medir custo de ordenação, projeção e hit-test separadamente; invalidar somente o necessário. Preservar pose comum, profundidade e colisões. |
| Renderer `src/nitro/avatar/cache/AvatarImageCache.ts` | Cache por partes do corpo, ações e direções; descarte de ações inativas (60 s por padrão). | Cache de animação por modelo, aparência, ação, direção e qualidade, com orçamento de bytes e fase contínua. Não assumir compatibilidade de composição 2D com armaduras renderizadas em Blender. |
| Renderer `src/nitro/avatar/AvatarAssetDownloadManager.ts` | Evita enfileirar a mesma biblioteca mais de uma vez; drena a fila sem limite explícito de concorrência no método processDownloadQueue. | Deduplicar, limitar concorrência e uploads de GPU, favorecer vistas do mapa ativo. Bloodvelt já possui parte disso. |
| React `src/common/InfiniteScroll.tsx` | Virtualiza linhas com overscan; utilizado em histórico de chat, seleção de objetos e moderação. | Aplicar quando listas grandes efetivamente justificarem. CreatorStudio do snapshot já pagina 48 modelos e usa imagens lazy/async. Não substituir indiscriminadamente. |
| React `src/hooks/wired/useWired.ts` | Seleção de IDs de objetos com destaque e limite; parâmetros e atraso; envia comandos de atualização distintos; confirmação por evento do servidor. | Evoluir VeltLogic para vincular objetos pela seleção no mapa, parâmetros tipados, ações atrasadas e confirmação de persistência. Validação de permissões futura no servidor, não no cliente. |
| React `src/components/floorplan-editor/common/FloorplanEditor.ts` | Grade de alturas, células editáveis, ponto de entrada e importação de mapa. | Evoluir editor para zonas, camadas, pontos de entrada e importação/exportação validados; não trocar projeção do Bloodvelt. |
| Renderer `src/core/communication/SocketConnection.ts` | Encapsula envio e recepção de mensagens por WebSocket. | Referência para fronteira de protocolo, sessão, mensagens tipadas e ciclo de vida de conexão. Não reutilizar protocolo Habbo. |
| React `src/hooks/inventory/useInventoryTrade.ts` | Máquina de estados de troca, aceite/desaceite, confirmação e cancelamento, mensagens ao servidor. | Implementação própria com posse validada e transação atômica no servidor; UI local não comprova segurança do comércio. |
| React `src/hooks/rooms/widgets/furniture/useFurnitureCraftingWidget.ts`, `src/components/catalog/views/page/layout/marketplace/` | Módulos encontrados para fabricação e mercado; existência não comprova toda a lógica de servidor. | Complementar auditoria funcional antes de implementação desses serviços. |

## Comparação com Bloodvelt e prioridade de integração

1. F.26: `WorldScene.preload()` carrega as direções de clips Idle, Walk, Sprint e Ground_Sit. O comentário ainda assume oito vistas por clip. Expandir a produção para 128 não pode significar pré-carregar indiscriminadamente todos os spritesheets. Para resolução equivalente, 128/8 = 16 vezes o número de folhas direcionais. Medir bytes decodificados; exemplo RGBA8: largura × altura × 4, sem mipmaps ou overhead. Manter orçamento independente de armazenamento.
2. `WorldScene.ts` já possui ambientPending, ambientRequests, ambientResident, ambientWanted, ambientUploadQueue, ambientLastUsed, ambientCacheBytes, culling e diagnósticos angulares. Não criar cache ambiental concorrente. Consolidar o suporte de personagens sobre responsabilidades existentes, sem tocar nos manifestos publicados pelo Blender durante a F.26.
3. VeltStudio: catálogo já tem paginação de 48 e lazy loading no snapshot anterior. Virtualização não é prioridade para esse catálogo sem medição; listas extensas de logs/itens podem se beneficiar.
4. VeltLogic: prioridade funcional imediata após validar F.27: vincular ações a IDs estáveis de objetos, seleção no mapa, estados de portas/alavancas, temporizadores e feedback de execução. Não introduzir concessão de recompensas reais antes de persistência e autorização adequadas.
5. Personagens: manter rigs, fontes Blender, elevação 25°, 128 vistas e pose comum da F.23. Estudar renderização modular para equipamentos com testes de oclusão, sombras, âncoras e continuidade de animação; não pressupor que camadas de sprites 2D sirvam a todos os ângulos.
6. Atlas/pacotes: experimentar no cenário ativo após produção estável; manter páginas pequenas, resolução/LOD e fallback, evitar atlas monolítico com todas as vistas. Comparar número de requisições, tempo até jogabilidade, p95/p99 de quadro, VRAM estimada, falhas e continuidade angular. Não alegar ganhos antes de medição.

## Restrições e validação

Preservar Phaser/React/TypeScript, não instalar PixiJS/Nitro no projeto, não executar binários externos. Estudar conceitos e implementar independentemente. Reutilização direta depende das licenças aplicáveis, inclusive de recursos individuais; licença GPL-3.0 do renderer não deve ser confundida com autorização para incorporar código sem obrigações. Não alterar arquivos de produção ambiental F.26 enquanto o Blender publica. Não alterar câmera, projeção, mapa ou patch F.27 nesta auditoria. Nenhum benchmark, lint/build ou teste em jogo foi executado neste complemento.

## Retomada

Anexar este relatório à documentação da F.27 e incorporar a matriz a DECISIONS/CONTINUITY no encerramento. Confirmar instalação e testes do VeltLogic antes de patch sobre a interface. Próxima entrega funcional: integração de seleção de objetos e estados interativos no VeltLogic, com testes isolados e validação local. Frente gráfica: adaptação dos exportadores e runtime de personagens em 128 direções com carregamento seletivo; confirmar inventário da F.26 antes de publicar. Não baixar ou instalar Nitro adicionalmente para estas decisões.
