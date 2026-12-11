# Auditoria técnica — adendo 10/12/2026

Fontes reabertas no fechamento: VeltAudit-R02-R03-R07-Exportacao.zip (summary JSON de cada execução), VeltForge-Base-Conhecimento.zip (summary.json e relatórios), VeltForge-1.7-Orc-Refinado.zip, hotfix test_imported.py, F30 package.json, prompt de 09/12, vídeo 1.7 final. Não há acesso ao disco/Git do usuário.

| Medida | Valor |
|---|---:|
| R02 arquivos inventariados | 3.321 |
| R03 arquivos inventariados | 109.877 |
| R07 arquivos inventariados | 220 |
| Total | 113.418 |
| Registros OK | 8.533 |
| Erros | 658 |
| Hashes únicos de arquivos | 62.058 |
| Registros com rig | 1.294 |
| Assinaturas de topologia de rig | 68 |

Erros: 329 DAE sem importador, 329 ASCII FBX não suportados (consolidação). Flags de imagens ausentes 4.621; exigem contexto, não significam necessariamente arquivos corrompidos. Licenças: 11 CC0 declarados, 6 condicionais, 5 revisão/desconhecidos, 1 ambíguo. Não publicar materiais editáveis automaticamente. Auditoria não mede fidelidade visual, pesos completos, retarget, desempenho real ou autorização jurídica. Banco bruto e export resumido têm funções diferentes.

Orc: fonte FBX preserva quads, GLB triangulado 33.109 triângulos/16.756 vértices; sem UV/rig/texturas; vestimenta fundida. 1.7 padrão equipado 34.303 triângulos/20.338 vértices, rig 23 juntas, 3 clipes, 4 texturas. Teste estrutural não implica qualidade artística, compatibilidade com todos equipamentos ou rig final. Hotfix verifica ambas contagens. Modelos GLB e PNG de exemplo do pacote original 1.7 foram herdados da 1.6; não devem ser confundidos com saída dinâmica. Não há teste local comprovado de Blender/retarget/integração. Vídeo 1.7 de 12,52 s confirma visualização e órbita; diagnóstico em SESSION.
