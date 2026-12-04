
# BLOODVELT

> Um mundo. Diferentes destinos.

## Sobre o projeto

Bloodvelt é um RPG multiplayer de fantasia sombria,
desenvolvido para navegadores de computadores e
dispositivos móveis.

O jogo acontece no universo de Velt, cuja capital
principal é Veltúria.

## Filosofia

- Identidade artística própria.
- Competitividade acima da extravagância.
- Profundidade estratégica.
- Liberdade de desenvolvimento do personagem.
- Economia persistente.
- Simplicidade visual e técnica.
- Expansão progressiva do conteúdo.

## Características planejadas

- Exploração em mapas 2D.
- Quatro raças e seis classes.
- Combate automático estratégico.
- Árvores de talentos independentes.
- Profissões e economia entre jogadores.
- Masmorras individuais, duplas e trios.
- Raides de clã com cinco participantes.
- Guerras territoriais 6x6.
- Residências e construções territoriais.
- Sistema de criminalidade e reputação.
- Narrativas com escolhas e consequências.

## Tecnologias

### Frontend em uso

- React
- TypeScript
- HTML e CSS
- Vite
- Phaser
- Tiled

### Backend previsto

- Node.js
- Fastify
- PostgreSQL
- Prisma
- WebSocket
- Colyseus (em avaliação)

### Desenvolvimento

- Visual Studio Code
- Git
- GitHub
- pgAdmin 4

## Documentação

- GDD.md — Documento de design do jogo.
- ROADMAP.md — Etapas de desenvolvimento.
- CHANGELOG.md — Histórico de alterações.
- IDEAS.md — Ideias e propostas futuras.

## Status

Protótipo local jogável de exploração isométrica (04/12/2026). Multiplayer, combate e economia persistente continuam planejados.

Em 04/12/2026, o protótipo local alcançou a etapa 50.7, com funcionamento relatado pelo proprietário. O Creator Studio integrado (somente desenvolvimento) tem abas Personagens (reservada), Entidades e Dev; biblioteca pesquisável de nove modelos (um humano, cinco de vegetação, duas pedras e um tronco), categorias Personagens, Ambiente, Montarias e Objetos (as duas últimas reservadas). NPCs e objetos podem ser adicionados com prévia verde/vermelha, movidos por dois cliques (pegar e confirmar), cancelados por ESC e excluídos; scroll orienta NPCs ou espelha objetos. A lista de NPCs e o painel de aparência são recolhíveis. Seleção normal de alvo é independente da edição; objetos exibem imagem, nome, categoria, ID e coordenadas no alvo durante a edição. Colisões e camadas das árvores acompanham a edição. Não há IA, diálogos ou combate funcional.

A persistência local utiliza `localStorage`: `bloodvelt:world:velturia:npcs:v1`, `bloodvelt:world:velturia:environment:v1` e `bloodvelt:world:velturia:player:v1`. O cenário salva adição, posição, exclusão e espelhamento; o jogador salva coordenadas, direção, espelhamento, estamina e exaustão a cada dois segundos e em eventos de saída/visibilidade, usando posição estável fora do salto. Retorna sempre desmontado e procura posição segura próxima caso necessário. Região é derivada da posição no mundo atual, não há armazenamento multi-conta nem servidor autoritativo. Vida/mana ainda provisórias; HUD aguarda o snapshot inicial em vez de exibir 100/100 antes da carga.

A aba Dev oferece velocidade 1×/3×/5×, zoom ampliado de 25%–300% (restaurar 85%), coordenadas atuais, teleporte por botão direito com prévia verde/vermelha e teleporte direto por X/Y ou ID de NPC/objeto (posição segura próxima). Fechar o editor restaura velocidade normal e limites de zoom, desativa teleporte. Um clique válido no terreno caminha; dois ou mais cliques em até 300 ms ativam corrida até o destino, respeitando estamina e colisões; novo clique simples volta a caminhar. Teclado e prioridade dos modos de edição são preservados.

A HUD vigente tem equipamentos (14 espaços) acima do menu esquerdo, mapa central, inventário (40 espaços) no topo direito e abas Chat/Combate abaixo dele. Na barra inferior estão retrato, nome, raça, nível, vida, mana, estamina, quatro consumíveis em 2×2 e oito habilidades preservadas em tela larga; o restante permanece livre. O alvo aparece semitransparente no canto inferior direito do mapa somente quando selecionado. Equipamentos, inventário, consumíveis, habilidades e mensagens são representações de interface, não sistemas completos. A estamina real do Phaser é publicada para React por `playerStatus.ts`; a antiga barra sob o minimapa foi retirada. Vida e mana ainda são fixas. Consumo e recuperação foram confirmados pelo proprietário; cobertura individual de salto e exaustão não registrada.

Os presets corporais 49.9A foram integrados novamente ao posicionamento e validados pelo proprietário: três alturas (baixo, médio, alto: 0,92/1/1,08) e três portes (magro, normal, robusto: 0,90/1/1,10), por multiplicadores de escala, salvos por NPC. `NpcAppearance.ts` permanece em uso. Não são novos desenhos anatômicos. A personalização semi-modular de corpo/cabelo, estilos e paletas de pele/cabelo, roupas e acessórios continua aprovada para o futuro, sem sliders livres. Nenhum PNG foi alterado nas etapas 49.5–50.7. O refinamento visual definitivo da HUD também permanece adiado.

Para executar a partir da raiz: `npm.cmd --prefix client run dev`. Para verificar a compilação: `npm.cmd --prefix client run build`.

O Creator Studio experimental 46 continua separado: `experimentos/Bloodvelt-etapa43-laboratorio/Teste-biomecanica.html` (Live Server).

Data de início: 30/11/2026.

## Direitos

Projeto privado. Todos os direitos reservados.
