# Bloodvelt — retomada de 08/12/2026
Leia este documento e a documentação vigente antes de alterar código. O estado local mais recente prevalece. Confirme o checkpoint e aguarde autorização para alterações estruturais.

## Estado confirmado
- Raiz Windows: E:\PROJETO\002 BloodVelt; aplicação client; React/TypeScript/Phaser/Vite; Blender para produção gráfica.
- Última versão oficial conhecida v0.54.0 (f0e55cb70307f19315bd0a2fad8b9a6318cfb775). Etapa local 55.2E. Commit de segurança preparado, hash ainda não confirmado.
- Lint e build aprovados em 07/12; Vite 153 módulos, 2,90 s, JS 2563,45 kB, gzip 566,57 kB. Aviso de chunk >500 kB, não erro.
- Sete arquivos staged, 732 inserções e 158 remoções; git diff --cached --check sem saída:
  client/src/components/CreatorStudio.tsx
  client/src/game/GameCanvas.tsx
  client/src/game/ambientClassification.ts
  client/src/game/continuousTerrain.ts
  client/src/game/isoProjection.ts
  client/src/game/scenes/WorldScene.ts
  client/src/game/worldCamera.ts
- Recursos ambientais não rastreados pelo Git existem em client/public/game/sprites/ambiental-ativo e ambiental-v1, além de tilesets antigos. Não presumir que sejam dispensáveis. Commit de código isolado não constitui backup integral.

## Evolução da sessão
55.1: classificação de quatro meshes auxiliares originais sem material (preservar fontes; ocultar do catálogo); correção do foco de teclado no VeltStudio.
55.2B–C: projeção isométrica e câmera experimental; problemas de scroll, persistência, dupla renderização, FPS, sobreposição do Studio. Abordagem descartada do código ativo.
55.2D: movimento relativo à perspectiva, minimapa e controles; D.5 integração nativa no Phaser com worldCamera.ts, remoção da camada Canvas2D sobreposta, zoom e controles recuperados. Usuário aprovou funcionalmente D.5.
55.2E: ordenação visual e seleção por profundidade; build aprovado. Usuário ainda observou pedras/troncos com sobreposição/colisões a revisar e NPCs sem animações. Não declarar esses problemas resolvidos.

## Controles e decisões
- Rodinha mantida + arraste: rotação livre 360°, sem Shift; sentido acompanha o mouse. Rodinha girada: zoom. Ângulo persiste inclusive após F5; R restaura.
- Botão direito mantido: seguir cursor; clique rápido contextual; esquerdo: clique/seleção; WASD e setas, Shift corrida, Espaço pulo, C agachamento.
- Minimapa acompanha orientação; VeltStudio não deve congelar personagem ou ficar sob o cenário.
- Usar exclusivamente o cenário existente como ambiente de teste, sem cenas/camadas experimentais paralelas.
- Preservar IDs, coordenadas canônicas, colisões, âncoras, mapas, dados locais, estética HD estilizada sem realismo.
- Não usar Codex para trabalho ordinário; reservar para refinamentos/emergências. Tripo: 3160 créditos preservados, não gastar sem aprovação.
- Limpar instaladores antigos, temporários e versões substituídas somente após validação e auditoria de dependências; manter fontes, biblioteca, histórico, documentação e backups necessários. Não executar git clean indiscriminadamente.
- Backups datados antes de alterações; lint/build e testes reais; commits/tags/push só com autorização. Exportar histórico Python Blender sem sobrescrever sessões; scripts validados separados.

## Diretriz permanente de alta prioridade — limpeza e precisão documental
Decisão expressa do usuário em 07/12/2026, para aplicação a partir da retomada de 08/12/2026 e em todas as atualizações futuras. A limpeza não é opcional nem deve ficar indefinidamente para o fim do projeto: integrar a auditoria de obsolescência a cada entrega e executar limpezas seguras em paralelo à prioridade atual de atualização ambiental.

- Identificar e remover arquivos e pastas sem necessidade técnica, operacional, documental ou legal: instaladores já aplicados e validados, ZIPs extraídos redundantes, temporários, relatórios descartáveis, versões substituídas, cenas/camadas experimentais abandonadas, README/LEIAME sem utilidade e outros resíduos. Não acumular versões antigas dentro do projeto ativo.
- Antes de excluir, verificar referências diretas e indiretas: imports, URLs de assets, IDs, manifests, catálogos, scripts, comandos, configurações, carregamentos dinâmicos, mapas salvos, dados locais e ferramentas Blender/VeltStudio. Ausência de import estático não prova ausência de uso.
- Se houver qualquer ligação necessária, manter o arquivo até que a dependência seja substituída ou desvinculada corretamente, com testes; registrar caminho exato, motivo, referência e condição para remoção na próxima limpeza. Não cortar dependências úteis apenas para apagar arquivos.
- Ao atualizar uma pasta, revisar a versão anterior imediatamente após validar a substituição; eliminar redundâncias comprovadas, preservando somente o necessário. Consolidar backups de segurança em local apropriado; preservar fontes únicas, biblioteca original, licenças/proveniência, documentação útil, histórico Git e checkpoints. Não apagar recursos não rastreados sem cópia recuperável. Não usar git clean indiscriminadamente.
- Fazer inventário prévio com caminho completo, nome literal, versão, data, tamanho, status Git e motivo da decisão. Conferir nomes semelhantes, extensões, maiúsculas/minúsculas, datas de sessão e versões; não confundir data de modificação com data de criação ou versão. Quando necessário comparar hashes e conteúdo. Não renomear, trocar ou excluir por mera semelhança de nomes/datas.
- Classificar cada candidato como remover, preservar ou pendente de desvinculação. Conferir a lista e a raiz correta antes de comandos destrutivos; solicitar autorização específica para exclusões em massa ou incertas. Registrar o que realmente foi removido e o que ficou pendente. Verificar lint, build, carregamento dos recursos e funcionamento no cenário existente após cada lote de limpeza.
- A consolidação documental de 07/12/2026 registra esta metodologia em AGENTS.md, DECISIONS.md, CONTINUITY.md e RECOVERY.md; instalar os documentos e verificar Git. Não declarar limpeza, alteração documental ou testes realizados sem evidência.

## Próximo passo exato: 55.2F.1
Auditar modelos ambientais existentes e manifestos, cruzar IDs, caminhos, fontes FBX/Blend, dimensões, âncoras, materiais e uso no cenário. Referência anterior: 1348 PNGs/IDs físicos, 63 pendências de proveniência/licença, quatro meshes auxiliares; reconferir contagens. Não renderizar todos indiscriminadamente. Priorizar árvores, pedras, troncos e estruturas; grama/flores reaproveitar quando possível. Proposta inicial (não definitiva): 1–8 perspectivas conforme assimetria; testar lote pequeno diretamente em Veltúria antes de ampliar. Preservar escala e IDs.
Depois: integrar perspectivas, revisar colisões/âncoras, corrigir regressão das animações NPC, medir desempenho e limpar obsoletos. Sombras ambientais projetadas depois da câmera/ambiente. Não recriar animações NPC antes de investigar regressão.
## Retomada
Executar git status --short -uno, git log -1 --oneline, git diff --stat, conferir arquivos não rastreados e backup integral. Verificar documentação original GDD, ROADMAP, CHANGELOG, CONTINUITY, DECISIONS, TECHNICAL_AUDIT, RECOVERY, AGENTS, README. Este texto é um adendo autocontido de sessão, não substitui documentos anteriores. Histórico Blender não exportado nesta sessão. Documentação atualizada em ZIP a partir das cópias fornecidas; instalação no projeto local e commit documental ainda não confirmados. Confirmar resultado do commit com o usuário.
