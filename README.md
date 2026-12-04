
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

Creator Studio integrado à interface React, disponível em desenvolvimento (`import.meta.env.DEV`), com painel flutuante e abas Personagens (vazia) e NPCs. O gerenciador cria cópias estáticas do aventureiro reutilizando as texturas Phaser, com IDs individuais, lista sincronizada, seleção por clique ou lista e círculo dourado nos pés. Arrastar reposiciona o NPC; scroll gira em oito direções enquanto selecionado; ESC desmarca e Delete ou botão remove. Sem seleção, o scroll mantém o zoom; o minimapa conserva seus controles. Fechar o painel desativa a edição e mantém os NPCs na cena. A posição inicial é automática, à direita do centro da câmera, com verificação de terreno. Arraste verifica o destino, não todo o trajeto. Não há IA, caminhada animada durante arraste, colisão entre NPCs, persistência após recarregar, nem outros modelos disponíveis.

Para executar a partir da raiz: `npm.cmd --prefix client run dev`. Para verificar a compilação: `npm.cmd --prefix client run build`.

O Creator Studio experimental 46 continua separado: `experimentos/Bloodvelt-etapa43-laboratorio/Teste-biomecanica.html` (Live Server).

Data de início: 30/11/2026.

## Direitos

Projeto privado. Todos os direitos reservados.
