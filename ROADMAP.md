
# ROADMAP — BLOODVELT

## Metodologia de desenvolvimento

- Trabalhar em uma etapa por vez.
- Priorizar funcionalidades antes do acabamento definitivo.
- Testar cada funcionalidade antes de avançar.
- Realizar commits intermediários de segurança.
- Registrar novas ideias no IDEAS.md.
- Atualizar o GDD.md quando uma regra for aprovada ou alterada.
- Atualizar o CHANGELOG.md ao encerrar uma etapa relevante.
- Criar versões e tags somente após mudanças relevantes e validadas.

## Etapa 01 — Fundação

- [x] Definição conceitual do jogo.
- [x] Definição da identidade visual.
- [x] Escolha das tecnologias.
- [x] Preparação do ambiente.
- [x] Instalação das ferramentas.
- [x] Criação do banco de dados local.
- [x] Inicialização do Git.
- [x] Criação do repositório privado.
- [x] Configuração do .gitignore.
- [ ] Finalização da documentação inicial.
- [x] Primeiro commit e push.

## Etapa 02 — Estrutura inicial

- [x] Organização dos diretórios.
- [x] Configuração do React.
- [x] Configuração do TypeScript.
- [x] Configuração do Vite.
- [x] Instalação do Phaser.
- [x] Criação da interface principal.
- [ ] Adaptação inicial para dispositivos móveis.
- [x] Teste de funcionamento no navegador.

## Etapa 03 — Motor gráfico e exploração

- [x] Primeiro mapa de testes.
- [x] Integração entre Tiled e Phaser.
- [x] Primeiro personagem controlável.
- [x] Movimentação por teclado.
- [ ] Movimentação por toque.
- [x] Sistema de colisões.
- [x] Câmera e minimapa.
- [ ] Transição entre mapas.
- [x] Primeiros NPCs.
- [ ] Balões de diálogo.

## Etapa 04 — Servidor e multiplayer

- [ ] Configuração do backend.
- [ ] Configuração do Fastify.
- [ ] Avaliação e teste do Colyseus.
- [ ] Comunicação por WebSocket.
- [ ] Integração com PostgreSQL e Prisma.
- [ ] Configuração segura das credenciais.
- [ ] Cadastro e autenticação.
- [ ] Criação e persistência de personagens.
- [ ] Sincronização entre jogadores.
- [ ] Reconexão e recuperação de sessão.
- [ ] Área de interesse (AOI).
- [ ] Limite visual de jogadores nas cidades.
- [ ] Testes progressivos de carga.

## Etapa 05 — Fundamentos do personagem

- [ ] Atributos primários.
- [ ] Atributos secundários.
- [ ] Atributos especiais.
- [ ] Recursos vitais.
- [ ] Experiência e níveis.
- [ ] Inventário.
- [ ] Bolsa de consumíveis.
- [ ] Equipamentos.
- [ ] Raridades.
- [ ] Painel de desenvolvimento.

## Etapa 06 — Motor de combate

- [ ] Motor de combate autoritativo.
- [ ] Cálculos de dano e defesa.
- [ ] Estratégias automáticas.
- [ ] Prioridades e condições de habilidades.
- [ ] Efeitos positivos e negativos.
- [ ] Limites de acumulação de efeitos.
- [ ] Combate PvE.
- [ ] Combate PvP.
- [ ] Registro de combate.
- [ ] Derrotas e recompensas.
- [ ] Testes de balanceamento.

## Etapa 07 — Raças e classes

- [ ] Humanos.
- [ ] Vampiros.
- [ ] Lobisomens.
- [ ] Infernais.
- [ ] Transformações raciais.
- [ ] Guerreiro.
- [ ] Guardião.
- [ ] Assassino.
- [ ] Atirador.
- [ ] Mago.
- [ ] Templário.
- [ ] Especializações.
- [ ] Árvores raciais.
- [ ] Árvores de classe.
- [ ] Árvore universal.
- [ ] Afinidades elementais.

## Etapa 08 — Progressão visual

- [ ] Sprites raciais.
- [ ] Animações básicas.
- [ ] Representação visual das armaduras.
- [ ] Representação visual das armas.
- [ ] Capas, escudos e elmos.
- [ ] Auras discretas por raridade.
- [ ] Configurações gráficas.
- [ ] Identidade artística das regiões.

## Etapa 09 — Profissões e economia

- [ ] Coleta de recursos.
- [ ] Profissões de produção.
- [ ] Qualificações profissionais.
- [ ] Especialização profissional.
- [ ] Receitas e fabricação.
- [ ] Equipamentos profissionais.
- [ ] Refinamento.
- [ ] Durabilidade e reparação.
- [ ] Mercado entre jogadores.
- [ ] Central de Encomendas.
- [ ] Reputação comercial.
- [ ] Controle econômico.

## Etapa 10 — Mundo e sociedade

- [ ] Regiões do universo Velt.
- [ ] Capital Veltúria.
- [ ] Cidades e estabelecimentos.
- [ ] Viagens regionais.
- [ ] Montarias.
- [ ] Eventos ambientais.
- [ ] Sistema de Ordem.
- [ ] Sistema de Submundo.
- [ ] Criminalidade.
- [ ] Mercado negro.
- [ ] Procurados e autoridades.
- [ ] Prisões.
- [ ] Residências.

## Etapa 11 — Masmorras e raides

- [ ] Masmorras individuais.
- [ ] Masmorras em dupla.
- [ ] Masmorras em trio.
- [ ] Raides de clã com cinco participantes.
- [ ] Formação estratégica.
- [ ] Dificuldades.
- [ ] Chaves e limites semanais.
- [ ] Calendário de raides.
- [ ] Ressurreições.
- [ ] Distribuição de recompensas.
- [ ] Equipamentos raciais exclusivos.

## Etapa 12 — Clãs e guerras

- [ ] Criação e administração de clãs.
- [ ] Sedes permanentes.
- [ ] Clãs soberanos.
- [ ] Alianças e reputação política.
- [ ] Territórios e quadrantes.
- [ ] QG territorial.
- [ ] Guerras territoriais 6x6.
- [ ] Formação com tanks obrigatórios.
- [ ] Calendário oficial de guerras.
- [ ] Construções territoriais.
- [ ] Ataques e integridade das estruturas.
- [ ] Estados intacto, danificado e destruído.
- [ ] Reparação e reconstrução.

## Etapa 13 — Narrativa e conquistas

- [ ] Sistema de missões.
- [ ] Missões ramificadas.
- [ ] Requisitos e consequências.
- [ ] Sistema de Concentração.
- [ ] Diário individual.
- [ ] Crônicas dos clãs.
- [ ] Crônicas de Velt.
- [ ] Conquistas.
- [ ] Títulos.
- [ ] Rankings.

## Etapa 14 — Preparação para lançamento

- [ ] Segurança e prevenção de trapaças.
- [ ] Testes de carga e estabilidade.
- [ ] Balanceamento geral.
- [ ] Otimização gráfica.
- [ ] Compatibilidade com celulares.
- [ ] Painel administrativo e GM.
- [ ] Monetização.
- [ ] Backups e recuperação de dados.
- [ ] Ambiente de produção.
- [ ] Testes Alpha.
- [ ] Testes Beta.
- [ ] Lançamento oficial.

## Regra de prioridade

Não iniciar sistemas de etapas futuras sem necessidade
técnica comprovada ou conclusão dos requisitos atuais.

Este roteiro poderá ser ajustado conforme os testes,
sem abandonar os objetivos principais do projeto.

## Atualização de execução — 04/12/2026

As etapas 48 e 49 são marcos incrementais do protótipo, dentro das macroetapas acima, não novas macroetapas de lançamento.

- [x] 48 — Substituição dos 45 sprites e calibração visual aprovada.
- [x] 49.1–49.3 — Creator Studio integrado, duas abas e criação/remoção de NPCs.
- [x] 49.4 — Seleção, arraste, rotação, remoção e sincronização da lista (validação relatada pelo proprietário).
- [x] 49.5 — Persistência local dos NPCs (validada pelo proprietário).
- [x] 49.6 — Colisões e exclusão individual de NPCs.
- [x] 49.7 — Seleção de alvos e painel de informações.
- [x] 49.8 — Biblioteca visual e posicionamento pelo mouse (validação relatada).
- [x] 49.9A — Presets corporais integrados e validados.
- [ ] 49.9B/C — Camadas gráficas e paletas; adiadas.
- [x] 50.1 — Estamina integrada ao HUD React; consumo e recuperação confirmados.
- [x] 50.2 — Distribuição funcional da HUD, equipamentos à esquerda, inventário à direita, abas Chat/Combate e consumíveis 2×2; visual aprovado.
- [x] 50.3A–C — Movimento por dois cliques, biblioteca e manipulação de objetos.
- [x] 50.3D–50.4 — Persistência local do cenário e jogador.
- [x] 50.5 — Retorno desmontado, HUD sem valores provisórios na carga, alvo de objetos, velocidade e teleporte Dev.
- [x] 50.6 — Editor compacto, categorias, zoom ampliado e teleporte direto.
- [x] 50.7 — Corrida por cliques.
- [ ] 50.8 — Consolidação: documentação entregue, conferir staging/tags e regressões, commit/push mediante autorização.
- [ ] 51 — Sistema universal de atributos (próxima proposta).
- [ ] Modelos adicionais, criador de personagens, IA e diálogos.
- [ ] Refinamento definitivo da HUD.
- [ ] Otimização de chunks e avaliação de desempenho.

Na macroetapa 03 existem NPCs estáticos com seleção de alvo e persistência local; diálogos e interação de gameplay ainda não existem. As macroetapas e regras históricas acima permanecem preservadas.

Checklist de regressão (procedimento recomendado antes de cada consolidação): build e editor; caminhada/corrida por teclado e cliques, salto, posturas, montaria e estamina; câmera/minimapa; HUD e alvo; biblioteca, colocação, movimento por dois cliques, cancelamento, rotação/espelhamento, exclusão e colisões de NPCs/objetos; presets e persistência após reload; retorno desmontado e carregamento sem valores iniciais fictícios; velocidade/zoom/teleporte Dev e restauração ao fechar; conferir staging seletivo e documentação. Registrar resultados reais, não presumir aprovação individual.
