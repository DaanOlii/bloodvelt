# RETOMADA PRIORITÁRIA — Bloodvelt, etapa 52.3, 06/12/2026

Copie o texto abaixo para uma conversa nova dentro do projeto Bloodvelt e anexe SESSION_2026-12-06.md, se necessário. Este registro tem precedência sobre instruções antigas de retomada.

---

D, vamos continuar o Bloodvelt a partir do encerramento da madrugada de 06/12/2026. Leia os documentos atualizados (AGENTS, ART_DIRECTION, CHANGELOG, CONTINUITY, DECISIONS, GDD, IDEAS, README, ROADMAP, TECHNICAL_AUDIT, RECOVERY e SESSION_2026-12-06). O histórico detalhado está no registro da sessão. Não me faça repetir dados que já estão disponíveis. Não volte à preparação das bibliotecas nem à renderização. A prioridade é a evolução ambiental do mundo, não o Patrulheiro. O checkpoint anterior confirmado é v0.51.0 / 0207c9c; o novo fechamento foi proposto como v0.52.0, confirme pelo Git local somente se necessário, sem assumir sucesso. Na etapa 52.3 o novo terreno estilizado e catálogo completo foram instalados; gostei do resultado visual. A auditoria de 1348 sprites passou com zero problemas e 19 extras não catalogados. Não temos aprovação artística individual dos 1336 não piloto, nem build/lint final desta etapa. Hoje vamos retomar as três frentes: refinamento artístico, sombras/iluminação e editor avançado de terrenos, uma de cada vez. Antes de alterar código, faça uma verificação curta (build/lint, teste de objeto não piloto e persistência), sem repetir auditorias já aprovadas. Use os caminhos e soluções abaixo. Peça arquivos diretamente se forem úteis; prefiro ZIPs de alterações com estrutura interna verificada e instruções exatas de extração. Preserve arquivos validados, IDs, coordenadas, colisões e dados locais; não faça commit/push/tag sem minha autorização. Se precisar de código atual, peça um ZIP atualizado de client/src e configs, não reconstrua por memória. Diferencie aprovado, implementado, testado e planejado. Não prometa trabalho futuro em segundo plano.

---

# Bloodvelt — Sessão 06/12/2026 (madrugada, Fortaleza)

## Estado de encerramento
A sessão começou após o checkpoint Git `0207c9c`, branch `main`, tag `v0.51.0`, enviado ao GitHub com sucesso às 00:07. O trabalho posterior corresponde à etapa 52 (ambiental), até a entrega 52.3. O usuário aprovou a evolução visual na captura de 02:50 e solicitou dormir, sem novas baterias de verificações. A versão de encerramento sugerida é v0.52.0, somente se o commit/push/tag forem executados com sucesso. Não confundir entrega com validação completa. Build e ESLint da etapa 52 ainda não foram executados/confirmados; os resultados anteriores (lint 0, build 1,45 s, JS 2179,62 kB, gzip 507,81 kB) pertencem ao checkpoint 51.

## Ambiente e caminhos
- Windows, VS Code, React/TypeScript/Phaser/Vite; Blender 5.3.0. Raiz `E:/PROJETO/002 BloodVelt`; cliente `client`; laboratório `experimentos/Bloodvelt-Laboratorio-3D`.
- Biblioteca humanoide preservada: 520 recursos distintos entre 639 FBX, 1040 ações V3 (dois rigs corpo/roupa), 4160 folhas em oito direções, 12 fps, auditadas. Checkpoint Blender `projetos/conversao-retarget-v3-20261205-140411-711756/BV3-Checkpoint-520-150028-705050.blend`. Sprites em `sprites/universal_v3_piloto_20261205-152514-538420`. Catálogo humanoide unificado 575 entradas. Não reexportar nem modificar esse checkpoint para tarefas ambientais.
- Biblioteca original ambiental `Biblioteca-Ambiental` com 12 pacotes; manifesto `projetos/manifesto-biblioteca-ambiental-v1.json`. 1521 FBX (349 principais, 660 suporte, 512 complementares); 1348 recursos agrupados. 8610 arquivos no inventário anterior.
- Pacotes: 01 Stylized Nature MegaKit; 02 Ultimate Stylized Nature Pack; 03 Ultimate Nature Pack; 04 KayKit Forest Nature Pack; 05 Kenney Nature Kit; 06 Kenney Survival Kit; 07 Avramania Nature & Terrain; 08 Medieval Village MegaKit; 09 Fantasy Props MegaKit; 10 Ultimate Modular Ruins Pack; 11 Modular Dungeons Pack; 12 Ultimate Crops Pack.
- Saída `sprites/ambiental_v1/producao_v1`, manifesto `manifest.json`, `auditoria-recuperacao.json`, `auditoria-final-corrigida.json`. Originais e sprites do laboratório ignorados pelo Git. O Git não é backup desses arquivos. Não há backup externo confirmado.

## Cronologia, erros e soluções
1. Usuário mudou prioridade: biblioteca ambiental antes dos refinamentos de personagem. Criadas 13 pastas (terrenos, arvores, vegetacao, rochas, madeiras, construcoes, ruinas, objetos, agricultura, profissoes, fungos, especiais, nao_classificados). Não repetir diagnóstico ou aquisição.
2. Piloto V1 (`exportar_ambiental_piloto.py`): 11/12, status 1, WoodLog alpha vazio; árvores e pedras magenta, parede/cerca com referências absolutas do computador do autor. PNG gerado não equivale a imagem válida.
3. Busca local confirmou texturas do Medieval Village MegaKit nas pastas Textures e glTF (normais específicas Godot-Unity também presentes). Usar pacote de origem e preferir textura apropriada, não misturar por nome global. V2 (`exportar_ambiental_piloto_v2.py`) reconectou texturas; WoodLog recuperado via `.blend`; rejeição magenta/alpha vazio; resultado 12/12, status 0. Pasta piloto `sprites/ambiental_v1/piloto_v2_20261206-011242-488388`. Piloto: CommonTree_1, Pine_1, DeadTree_1, Rock_Medium_1/2, Pebble_Round_1, Bush_Common, Fern_1, Grass_Common_Short, WoodLog, Wall_Plaster_Straight, Prop_WoodenFence_Single. Usuário aprovou visual no jogo.
4. Integração piloto reutilizou sistema existente de objetos, profundidade, colisão e persistência local. `CreatorStudio.tsx`, `WorldScene.ts`, `ambientPilot.ts`; PNGs piloto em `client/public/game/sprites/ambiental-v1`. Miniaturas inicialmente enormes/rolagem horizontal: correção CSS `CreatorStudio.css`, 72×72 px, cartões 124 px e proporções preservadas. Seleção de objetos bloqueava WASD/setas por foco fora do mapa: atualização de foco mantém movimento durante seleção e bloqueia digitação nos campos de texto. Usuário marcou teste de movimento como aprovado no checklist final.
5. Mistura estética de chão fotográfico e props estilizados: primeira troca de props antigos e suavização de terreno insuficiente. Usuário solicitou novo cenário, não apenas filtros. Entrega 52.3 criou atlas de grama/terra/pedra estilizados mantendo índices, coordenadas e layout. A captura final mostra grama mais suave, pavimento estilizado, árvores e props compatíveis em maior grau. Usuário gostou da evolução; acabamento definitivo ainda pendente.
6. Produção `exportar_ambiental_producao_v1.py`: 1329/1348 em ~15min10s, 19 falhas, status 1, zero pendentes. FBX ASCII do Kenney não suportado, fallback GLB funcionou; vários FBX com alpha vazio recuperados via .blend. Console ficou preso em `...` por bloco exec incompleto; fechar com `""")` recuperou `>>>` (pode causar SyntaxError, sem afetar processo independente). Não reiniciar renderização só por consulta falha.
7. Recuperação `recuperar_ambiental_19.py`: inicialmente AssertionError script não encontrado (extração em caminho incorreto; conferir estrutura ZIP e pasta scripts antes de indicar destino). Depois processo PID 31092 iniciou. Resultado 1348/1348, zero falhas/pendências; auditoria própria informou 0 válidos e 1348 problemas de cabeçalho, enquanto a conferência independente encontrou 1367 PNGs com assinatura válida. O diagnóstico anterior atribuiu o erro à comparação escapada de bytes da assinatura; solução validada foi usar `raw[:8].hex() == "89504e470d0a1a0a"`.
8. Auditoria final corrigida percorreu somente os caminhos do manifesto, conferiu SHA256, dimensões, RGBA 8 bits, CRC dos chunks, IEND, descompressão IDAT e tamanho esperado dos dados. Resultado confirmado pelo usuário: REGISTRADOS 1348, VALIDOS 1348, PROBLEMAS 0, PNG EXTRAS 19, ERROS Counter(). Total bruto 102,13 MiB, 1367 PNGs. Extras preservados fora do catálogo (prováveis rejeitados; não excluir). Auditoria não equivale a inspeção artística de todos os pixels. Não repetir renderização.

## Catálogo e metadados
- arvores: 254
- rochas: 245
- vegetacao: 146
- madeiras: 17
- construcoes: 246
- fungos: 9
- nao_classificados: 185
- objetos: 87
- terrenos: 36
- profissoes: 20
- agricultura: 102
- especiais: 1
- 1348 IDs exclusivos; 1347 hashes PNG distintos registrados (dois Flower Clump idênticos, preservar IDs); nenhum missingTextures registrado. 12 pilot_approved, 1336 visualStatus pending; renderStatus continua pending em todos (campo legado, não contradiz auditoria dos PNGs). 1285 licenças declaradas localmente, 63 pending_provenance; não liberar comercialmente sem comprovação. Câmera ortográfica 25°, azimute 0, densidade nominal 120 px/unidade; escala/categoria/colisão provisórias.
- Entrega `Bloodvelt-52.3-Biblioteca-Ambiental-e-Terreno.zip` contém sete arquivos:
- `client/src/game/ambientProduction.ts`
- `client/src/game/ambientPilot.ts`
- `client/vite.config.ts`
- `client/src/components/CreatorStudio.tsx`
- `client/src/game/scenes/WorldScene.ts`
- `client/public/game/tilesets/bloodvelt-terrain-stylized-v1-hd.png`
- `client/public/game/tilesets/bloodvelt-terrain-stylized-v1-iso.png`
- Catálogo de produção complementa o piloto, não duplica seus IDs. VeltStudio: 48 por página, pesquisa, filtro por categoria/pacote, miniaturas sob demanda. Rota Vite `/game/sprites/ambiental-producao` aponta para a saída local do laboratório. Reiniciar Vite após mudar configuração. Não copiar cegamente 102 MiB para client nem carregar tudo em VRAM na inicialização. Distribuição de produção permanece pendente.
- Checklist da última entrega: usuário marcou grama, caminhos, abertura de Ambientes, filtros, movimento e persistência como testados; adicionar objetos fora do piloto não foi marcado. Captura mostra novas árvores/vegetação e novo chão, mas não comprova todos os casos. Não declarar todos os 1348 testados.

## Próxima sessão — três frentes adiadas
1. Refinamento artístico: melhorar grama (reduzir repetição/grade visível), caminhos e transições naturais; revisar escala/ancoragem/rotação dos objetos, coerência de paleta e transparências/oclusão. Preservar atlas antigos, mapa e IDs. Água ainda usa padrão anterior.
2. Sombras e iluminação ambiental: desenvolver após definir padrão; baixo = sombra circular; médio = projetada/animada; alto = dinâmica se desempenho permitir. Integrar futuramente dia/noite e clima. Não afirmar implementação atual.
3. Editor avançado de terrenos: pintura e variações de solo, transições, construção do mundo, colisões/profundidade; reaproveitar VeltStudio atual. Testar catálogo completo sob demanda, inclusive objetos não piloto, sem reexportar. Fazer uma rodada curta de build/lint e testes amanhã. Essas três frentes correspondem às três pendências finais da entrega 52.3; ordem sugerida, não autorização para alteração irrestrita.

## Pendências e decisões preservadas
- Patrulheiro e animações por função/transições/persistência, refinamento VeltStudio e HUD ficam adiados enquanto o ambiente é prioridade. Não refazer os 12 pilotos aprovados nem os 4160 sprites humanoides.
- Água rasa reduz velocidade, funda nado automático e desmontagem segura, futura pesca/barcos/mergulho; clima regional e movimentos secundários; clãs I–V 6/10/15/20/25 membros e sede permanente; mobile responsivo/fullscreen e eventual app; equipamentos visuais, combate, multiplayer e infraestrutura futura. Ultimate RPG Pack adiado até conceito de equipamento; créditos Tripo preservados. Não implementar tudo junto.
- Testes/build/lint de hoje deliberadamente adiados pelo proprietário. Git anterior confirmado 0207c9c; novo commit/tag/push dependem do resultado do terminal. Arquivos locais ignorados e armazenamento local do navegador não estão protegidos pelo Git; não limpar localStorage. Histórico Blender final desta sessão será salvo pelo instalador, se executado no console.

---
# RECOVERY — Bloodvelt

Prompt de retomada copiável para nova conversa; checkpoint intermediário de 05/12/2026 às 17h33. Atualizar ao fim da sessão.

---

Estou continuando o Bloodvelt, RPG isométrico de navegador em React/TypeScript/Phaser/Vite. Você é D. Leia AGENTS, CONTINUITY, ROADMAP, DECISIONS, GDD, IDEAS, ART_DIRECTION, TECHNICAL_AUDIT, CHANGELOG, README e SESSION_2026-12-05.md antes de alterar o projeto. Use arquivos e estado real como fonte, não invente etapas. Trabalhe incrementalmente e em português. Não faça commit/push/tag nem substitua recursos aprovados sem autorização. Não reabra decisões ou repita avaliações visuais sem motivo técnico.

- Biblioteca Universal 3D V3: 639 origens FBX, 520 recursos binariamente distintos no catálogo, 1.040 ações T1/T2 (corpo e roupas, não masculino/feminino). Conversão integral: 514 novos recursos mais seis do piloto, zero falhas registradas. Após reabrir o checkpoint, proprietário confirmou 2.491 ações totais, 1.040 V3 e todas as 1.040 protegidas por fake user.
- Sete amostras definitivas aprovadas pelo proprietário: ataque 2H, disparo de arco, corrida, magia, arremesso, mineração e dança. Aprovação por amostragem, não revisão individual de 520 movimentos.
- Exportador 2D 0.1: 3 recursos × 8 direções, 24/24 PNGs, saída normal após cerca de 3min17s. Exportador 0.2: execução integral em andamento, reaproveita piloto. Último progresso informado pelo proprietário às 17h33: 93/520 recursos completos (17,88%); contagem exata de PNGs e pendências nesse instante não informadas. Meta teórica 4.160 folhas, sujeita a pendências de enquadramento.
- Primeira execução integral encerrou com código 1 ao gravar `_frame.png` (OpenImageIO), 519 folhas e 64 recursos completos, zero pendências naquela consulta. Unidade E: 517,41 GiB livres, teste de gravação OK. Remoção exclusiva do temporário e retomada autorizadas; causa exata não confirmada. Se recorrente, implementar temporários exclusivos e tentativas limitadas, sem sobrescrever folhas válidas.
- Nenhum sprite universal foi integrado ao cliente nesta sessão. Preservar 368 folhas do Patrulheiro e recursos legados. Próximo passo: finalizar renderização, auditar manifesto/PNGs, tratar pendências, integrar automaticamente catálogo e arquivos ao VeltStudio e ao motor, carregar sob demanda, validar dentro do jogo; não repetir rodadas manuais de Blender sem necessidade técnica concreta.
- Último Git relatado: `b0f38bc` (50.27), estado local com alterações pendentes; não reconferido agora. Sem novo build, lint, commit, push, tag ou mudança de versão nesta atualização documental.

Laboratório: `experimentos/Bloodvelt-Laboratorio-3D/` (raiz Windows `E:\PROJETO\002 BloodVelt`).
- Checkpoint final: `projetos/conversao-retarget-v3-20261205-140411-711756/BV3-Checkpoint-520-150028-705050.blend`.
- Catálogo: `projetos/manifesto-biblioteca-universal.json` (SHA-256 `503dd1c8c01610c5af897d252309f8f64e821fc96e8a638e1ac4589b5f8f5dfa`).
- Auditoria: `projetos/auditoria-retarget-v3-20261205-134241/relatorio.json`.
- Conversão piloto: `projetos/conversao-retarget-v3-20261205-135859-042538/relatorio-conversao.json`; integral: `projetos/conversao-retarget-v3-20261205-140411-711756/relatorio-conversao.json`.
- Saída 2D: `sprites/universal_v3_piloto_20261205-152514-538420/manifest.json`; backup do manifesto piloto `manifest-piloto-v0.1.json`.
- Scripts: `auditar_retarget_v3.py`, `retarget_universal_v2.py`, `retarget_universal_v3.py`, `exportar_biblioteca_universal.py`, `exportar_biblioteca_universal_v02.py`, além dos exportadores anteriores, em `scripts/`.
- Históricos: `historicos/console-retarget-v3-20261205-133935.txt`, `historicos/console-retarget-v3-20261205-135838.txt`, `historicos/exportacao-universal-piloto-20261205-152507.log` e logs integrais/retomada com data. A captura final da sessão ainda deve ser feita no Blender local; não confundir o histórico antigo enviado com o atual.

- Mapeamento de 52 ossos entre origem e alvo de 65 ossos. T1/T2 correspondem ao corpo e vestimentas. V3 usa nomes `BV3__<40 caracteres do SHA-256>__T1/T2`, preservando variantes e ações anteriores. Perfil A normaliza escala/rotação do root e objeto; B preserva transformação de origem; A-RM corrige também deslocamento de root. Não aplicar normalização indiscriminadamente.
- Conferência direta dos dois JSONs de conversão: 520 IDs únicos, 1.040 nomes de ações distintos, 158 A, 310 B, 52 A-RM; FPS de origem 25 (210), 30 (274), 60 (36); 15.317 quadros-fonte somados (não quantidade de PNGs). Erro máximo de root registrado zero; quadril 2,980232238769531e-7 em `HumanF@Sprint01_ForwardLeft [RM]`. Métricas não comprovam qualidade de todas as articulações.
- Cena confirmada pelo proprietário: EEVEE, Bloodvelt_Camera ORTHO, escala original 2,10; exportador fixa 2,35 na célula base, câmera 25°, oito direções, 12 FPS de saída conforme FPS de origem. 12 malhas autorizadas, quatro esferas excluídas apenas no processo; luzes AREA principal 650, preenchimento 250, contorno 400. Célula base 256×256, âncora (128,224); padding simétrico até 512 preserva densidade, folhas limitadas a 4096 por eixo; validar suporte runtime. Root Motion horizontal centralizado no render, deslocamento original registrado; não confundir movimento visual com física.
- Exportador 0.2 valida PNG RGBA8, dimensões, CRC e SHA-256, quadros vazios/bordas, manifesto e pares; checkpoints por direção; lock exclusivo e saída separada. Política de loop de parte da biblioteca provisória. Falha de gravação ainda pode encerrar processo; recuperação não significa garantia de conclusão.
- Reutilização de movimentos para homens/mulheres e outras estruturas humanoides compatíveis é objetivo; PNGs atuais são do Patrulheiro e não mudam aparência por si só. Novos modelos/vestes exigirão renderização/adaptação. Disponibilidade por classe, arma, habilidade ou profissão é regra futura, não sistema implementado.

- Mobile web: aprovado para etapa futura. Primeiro acesso Android pela rede local Vite confirmado por capturas (mapa, personagem, HUD, minimapa); layout desktop exige rolagem e ocupa área útil. Controles touch, FPS, memória e estabilidade não validados. Priorizar paisagem, HUD compacto, menu/chat recolhíveis, toque/joystick, habilidades acessíveis e qualidade adaptativa, preservando desktop.
- Portal oficial com cadastro/login, seleção de personagem e botão Entrar no jogo, solicitando tela cheia mediante gesto; fallback em navegadores que limitam fullscreen. Aplicativos Android/iOS também desejados. PWA e Capacitor são opções técnicas a avaliar, não decisões de tecnologia definitivas. Uma base compartilhada e mesmo mundo/conta/progresso dependem de backend futuro; não há autenticação ou sincronização multi-dispositivo comprovada.
- Sombras: aprovado planejamento de sombra circular leve, projetada acompanhando silhueta/movimentos/equipamentos e dinâmica conforme luz, dia/noite e clima. Níveis gráficos baixo/médio/alto, atenção ao mobile. Preferir aproveitar sprites no Phaser quando viável, sem duplicar milhares de PNGs. Revisar código atual antes de escolher técnica. Retomar após integração da biblioteca e finalização do Patrulheiro, na etapa de iluminação e melhorias gráficas.
- Personalização anatômica localizada (barriga, proporções etc.) discutida e explicitamente deixada de lado; não é tarefa atual nem autorização para sliders livres. Preservar decisões anteriores sobre presets.

## Retomada imediata

Se a instância de controle ainda estiver aberta, consultar no console Python (somente leitura):

```python
import json; m=json.loads((saida/"manifest.json").read_text(encoding="utf-8")); print("FOLHAS:",m.get("totalSheets",0),"/4160"); print("RECURSOS:",m.get("completeResources",0),"/520"); print("PENDENCIAS:",len(m.get("pendingReview",[]))); print("STATUS:",processo_full.poll())
```

Se variáveis não existirem, reconstruir caminho absoluto pelo laboratório e ler o manifesto. Confirmar processo/lock/log antes de iniciar outro exportador. Não reiniciar conversão 3D. Se processo terminou, conferir manifesto e PNGs; se erro, preservar arquivos e diagnosticar log. Não interpretar código 0 como ausência de pendências. Integração automática ainda por desenvolver; inspecionar código e manifestos do cliente antes. Não abrir etapa 51 agora.

## Encerramento diário obrigatório

Na instância de controle, com cursor sobre o console Python, exportar o histórico existente para arquivo datado. Isso não recupera históricos de instâncias fechadas; preservar logs de processos background. Não salvar sobre checkpoint final.

```python
exec("""
from pathlib import Path
from datetime import datetime
lab = Path(r'E:\PROJETO\002 BloodVelt\experimentos\Bloodvelt-Laboratorio-3D')
pasta = lab / 'historicos'
pasta.mkdir(exist_ok=True)
arquivo = pasta / ('console-blender-' + datetime.now().strftime('%Y%m%d-%H%M%S-%f') + '.txt')
linhas = [h.body for h in bpy.context.space_data.history]
with arquivo.open('x', encoding='utf-8') as f:
    f.write(chr(10).join(linhas))
print('HISTORICO:', arquivo, '| COMANDOS:', len(linhas), '| BYTES:', arquivo.stat().st_size)
""")
```

Conferir arquivo, preservar scripts e checkpoints, atualizar sessão e documentos, revisar testes/build/lint e Git conforme escopo, obter autorização para commit/push/tag. Fornecer novo prompt Recovery preenchido. Encerrar com estado e próximo passo claros.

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

PROMPT ATUAL DE RETOMADA (prevalece sobre o anterior): Estou continuando o Bloodvelt. Leia AGENTS, CONTINUITY, ROADMAP, DECISIONS, TECHNICAL_AUDIT e SESSION_2026-12-05. A exportação V3 terminou e o novo VeltStudio/catálogo unificado foi testado pelo proprietário. Não refaça a exportação, não substitua recursos validados. Primeiro confirme fechamento: backup independente, histórico Blender, build/lint, Git e documentação. Se concluído, retome refinamentos do Patrulheiro e VeltStudio, depois padrões ambientais. Não inicie nova etapa ou commit/push/tag sem autorização. Consulte o adendo abaixo para caminhos, números e limites.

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

