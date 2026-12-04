
# CHANGELOG — BLOODVELT

Registro oficial das alterações do projeto.

## [Unreleased]

### 04/12/2026 — Etapas 50.3–50.7 e correções de integração

#### Adicionado
- Presets de altura e porte por NPC, integrados ao posicionamento e persistência.
- Movimento por dois cliques, biblioteca de ambiente, edição e persistência dos objetos com colisões.
- Persistência de posição, orientação e estamina do jogador; retorno desmontado.
- Alvo de objetos no editor; velocidade Dev 1×/3×/5×, teleporte por mouse, coordenadas ou ID, zoom 25%–300% e coordenadas atuais.
- Editor compacto com abas e categorias; corrida por cliques consecutivos (300 ms).

#### Corrigido
- Regressões de posicionamento e presets ao integrar versões do editor.
- HUD aguarda carregamento do snapshot; vida e mana ainda provisórias.

#### Validação e pendências
- Build final 659 ms; editor 0 erros/0 avisos; aviso de bundle >500 kB permanece. Aprovações de funcionamento relatadas pelo proprietário; checklist individual não executado nesta revisão.
- Etapa 50.8: documentação, revisão do staging e tags, commit/push pendentes. Sem nova versão atribuída. Arte modular e acabamento da HUD adiados.


### 04/12/2026 — Etapas 49.5–50.2

#### Adicionado
- Persistência local, colisões de NPCs e exclusão individual na lista.
- Seleção de alvo independente da edição e painel flutuante de informações.
- Biblioteca visual de entidades, pesquisa, prévia válida/inválida, giro e posicionamento repetido.
- Ponte de estamina Phaser–React e indicador de postura/exaustão.
- Abas Chat/Combate (conteúdo provisório), quatro espaços rápidos de consumíveis.

#### Alterado
- HUD inferior compacto, alvo no canto inferior direito do mapa, equipamentos acima do menu esquerdo, inventário acima das abas à direita.
- Removida barra provisória de estamina sob o minimapa e painel antigo de alvo vazio.
- Função antiga `removeNpc` removida pelo proprietário no editor.

#### Validação e pendências
- Build de 842 ms antes da última correção; aviso de chunks >500 kB. HUD 50.2 e biblioteca 49.8 aprovadas pelo proprietário. Registro histórico: build posterior e consumo/recuperação confirmados na atualização acima.
- Personalização visual e refinamento da HUD adiados; piloto 49.9A ainda não consolidado naquele momento; integrado posteriormente.
- Sem versão/tag nova atribuída; commit/push ainda pendentes.

### 03–04/12/2026 — Etapas 48 e 49.1–49.4

#### Adicionado

- Creator Studio integrado ao jogo em modo de desenvolvimento, com abas Personagens e NPCs.
- Criação e remoção de NPCs estáticos, seleção no mapa e na lista, arraste, rotação pelo scroll, ESC e Delete.
- Sincronização da lista ao reabrir o painel.

#### Alterado

- Substituição das 45 folhas de animação do aventureiro por modelo estilizado sem mochila.
- Calibração de escala por ação e correção específica das diagonais de repouso; prévia V2 desativada por padrão.

#### Validação e pendências

- Build concluído sem erros; aviso de chunks acima de 500 kB.
- Validação visual e funcional relatada pelo proprietário.
- Persistência, outros modelos, criador de personagens e integração da estamina React pendentes.
- Sem nova versão ou tag atribuída nesta revisão.


### 30/11/2026 — Fundação do projeto

#### Adicionado

- Definição oficial do nome Bloodvelt.
- Definição do universo Velt.
- Definição da capital principal Veltúria.
- Preparação do ambiente de desenvolvimento.
- Instalação do Node.js e NPM.
- Instalação do PostgreSQL 17.
- Instalação do pgAdmin 4.
- Instalação do Tiled 1.12.2.
- Criação do banco de dados bloodvelt_dev.
- Inicialização do repositório Git local.
- Criação do repositório privado no GitHub.
- Configuração do .gitignore.
- Criação da documentação inicial.

#### Pendente

- Inicialização do frontend.
- Inicialização do motor gráfico.
- Estruturação do backend.
- Integração com o banco de dados.
- Primeiro protótipo funcional.
