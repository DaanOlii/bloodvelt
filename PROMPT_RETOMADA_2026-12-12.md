# Bloodvelt — retomada de 12/12/2026

D, continue comigo (Daniel) a sessão de 11/12/2026 encerrada na madrugada de 12/12, horário de Fortaleza. Este documento prevalece sobre planos antigos conflitantes. Leia a documentação vigente e solicite os arquivos atuais necessários antes de alterar código. Não refaça trabalho aprovado. Não afirme ter executado comandos no meu PC.

## Estado e caminhos
- Jogo: `E:\PROJETO\002 BloodVelt`, cliente React/TypeScript/Phaser/Vite em `client`. Última auditoria em 11/12 16h19: main, HEAD `217be52d7e02586b952e79894c778133bcec4bf5`, sem alterações rastreadas naquela coleta. F29.2 HUD/VeltLogic. Commit de encerramento e push precisam ser confirmados pela saída local; nenhum hash novo presumido.
- Oficina externa: `E:\PROJETO\Bloodvelt-Ferramentas\VeltForge-2.6`, versão interna **2.8**. Não criar uma pasta 2.8. Python Blender 5.3, porta 8770. Testar `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Executar.ps1 -Modo studio-test`; iniciar com `-Modo start`. URL `http://127.0.0.1:8770/`, Ctrl+F5.
- Patch final: `VeltForge-2.8-Atualizacao-Consolidada.zip`. Cadeia de recuperação: 2.6 completa + correções 2.6.1, 2.6.2, 2.6.3 + 2.7 + 2.7-Correcao-Testes + 2.8 consolidada. Mesclar subpastas, preservar fontes e backups; nunca reinstalar sobre uma cópia aprovada sem motivo.

## Orcs
| Base | Altura | Vértices fonte | Triângulos | Situação |
|---|---:|---:|---:|---|
| Musculoso | 2,14 m | 20.932 | 41.828 | aprovado visualmente 2.6.3 |
| Robusto | 2,02 m | 23.082 | 46.142 | aprovado visualmente 2.7, marcas de pele aceitas |
| Atlético | 2,08 m | 21.808 | 43.641 | integrado 2.8, vídeo final demonstra movimentos e tonalidade; checklist final pendente |

Rig65, 30 ossos de dedos ponderados, atlas UV 2048, repouso/caminhada/corrida. Orc vestido legado preservado como candidato NPC, não quarta base anatômica aprovada. Fontes musculoso `adc89572-8d6f-4a71-afc1-acc4107fd225`, robusto `adult male orc 3d model`, atlético `c955674b-f3be-4880-bb43-3f31f8e41fa3`, todos GLB/FBX. Tripo: prompt até 1000 caracteres, Smart P2.0, Quad alvo 20.000, uma geração, pose A, sem textura/rig automático. Não gastar mais créditos por enquanto. Último saldo observado 2960 antes da geração atlética, saldo atual não verificado.

## Evolução técnica
- 1.8–2.4: modularização, UV/textura, guarda-roupa, 41 receitas, protótipos raciais, Rig65. Guardas R01 (cinco) são candidatos NPC, não integração.
- 2.5 VeltPreview: ortográfica 25 graus, tile 128x64, comparação de escala (não é o jogo real).
- 2.6 musculoso: UV próprio, 3 clipes, biblioteca de equipamentos, paletas de transmog; 2.6.1 corrigiu pesos de nuca/braços e idle, normalizou URL; 2.6.2 calibrou corrida; 2.6.3 ajustou peitoral/braçadeiras. Não alegar ausência de clipping.
- 2.7 robusto independente, quatro tons; teste antigo exigia título 2.6, corrigido sem desativar testes.
- 2.8 atlético independente, VeltAnatomy experimental com altura, massa muscular, abdômen, ombros, mandíbula e comprimento dos braços; 50 neutro, sortear/restaurar/exportar GLB. Preserva originais, recalcula juntas e inverse bind matrices; não é IA text-to-3D. Presas/cabelos ainda não implementados.
- VeltWeapons protótipo: espada 412, machado 368, cajado 416 triângulos; ferro/bronze/obsidiana, escala 0,8–1,2, GLB em metros com origem de empunhadura. Prévia isolada, importação/encaixe aproximado; nenhum cadastro no mundo.
- Log 2.8: 16 testes individuais OK, execução combinada interrompida em test_old_poses. Não presumir aprovação integral local. Vídeo final `VeltForge 2.8 — VeltPreview e Orc atlético - Google Chrome 2026-12-12 00-09-53.mp4` mostra a base atlética em repouso, caminhada, corrida e mudança de pele; não comprova todos os controles, armas, colisões ou exportações.

## Próximo passo
1. Conferir commit/backup e versão 2.8, resultado local de studio-test; pedir apenas arquivos necessários (studio.py/js/html, musculoso.py, robusto.py, atletico.py, anatomy_variants.py, weapon_factory.py, biblioteca/ e modelos pertinentes, ou auditoria atual).
2. Validar os três físicos, VeltAnatomy (extremos, rig/poses, exportação) e armas. Preservar os aprovados; não refazer bases.
3. **VeltFit**: piloto de uma armadura existente do musculoso nos três corpos; calibrar por regiões anatômicas, separar rígido/flexível, transferência de pesos, margens/ocultação de pele quando cabível, testar idle/walk/run e interseções. Pré-processar offline, preservar design e originais. Ainda não implementado.
4. Só depois avaliar restrição de classes/equipamentos por físico ou raça. Nenhuma decisão final. Futuras armas, NPCs, corpos femininos e raças após pipeline estável. Para integrar no jogo, estudar WorldScene.ts, world3D.ts, NpcAppearance.ts, EntityConfiguration.tsx, entityProfile.ts e manifest f283. Patrulheiro atual preservado.

## Diretrizes permanentes
- Jogo simples, bonito, fluido, estilizado, câmera orbital 360, não perseguir realismo/microdetalhe. Não migrar motor automaticamente. Priorizar desempenho mobile. Manter modelos-fonte.
- Seis raças iniciais: humanos/celestiais, orcs/infernais, anões/elfos. Lore e classes por raça pendentes; transmogs sem poder, recompensas cosméticas raras de masmorras difíceis. Beta inicial 100 contas, não confundir com simultâneos.
- Desenvolvimento cotidiano com D, sem Codex; entregar ZIP e comandos separados; pedir arquivos exatos, evitar experimentos repetidos, não apagar dependências. Licenças: usar conteúdo próprio e recursos comprovadamente autorizados; conceitos de outros jogos como referência, não cópia. 
- Encerrar sessão com documentação, backup/commit/push comprovados, prompt autocontido. Exportar histórico Python do Blender se houve uso interativo; scripts da oficina e relatórios devem ficar no backup. Não inventar histórico de console.
