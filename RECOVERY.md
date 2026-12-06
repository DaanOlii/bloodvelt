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

## Validacao tecnica de encerramento - 05/12/2026

- ESLint: aprovado, status 0, zero erros.
- Oito erros anteriores corrigidos sem desativar regras.
- Build: aprovado em 1,45 segundos.
- JavaScript: 2.179,62 kB (gzip: 507,81 kB).
- CSS: 59,18 kB.
- Aviso de tamanho do bundle permanece como melhoria futura.
- VeltStudio e Patrulheiro V3 testados e aprovados pelo desenvolvedor.
- Refinamentos visuais e funcionais adiados para a proxima sessao.
- Nenhum arquivo novo acima de 10 MiB identificado no diagnostico.
- Protecao do diretorio de sprites pelo .gitignore confirmada.
- Backup independente e versionamento final pendentes de confirmacao.

