# Aventureiro Modular HD · Leste

O [manifesto de Leste](manifesto-leste.js) define os 16 módulos anatômicos e as camadas adicionais de cabelo, vestimentas, armaduras, acessórios, mochilas e armas. Para obter os caminhos finais, as dimensões e os pivôs já calculados, abra **Aventureiro Modular HD** no [laboratório](../index.html) e clique em **Exportar manifesto Leste**.

## Entrega de arte

- Exporte cada peça como PNG RGBA sobre fundo transparente, no caminho indicado em `file` e com o tamanho em `dimensions`. A célula lógica mede 256 × 256 px e a produção trabalha com 4 px de arte por unidade lógica. Cada PNG é um recorte dessa célula de 1024 × 1024 px.
- Use o aventureiro estilizado do conjunto V2 como referência de identidade. Em Leste o personagem olha para a direita e seu lado anatômico direito fica próximo à câmera. Preserve a iluminação, a escala e os volumes entre as peças.
- O par `pivot` está em pixels do próprio PNG, medidos a partir do canto superior esquerdo. Ele coincide com o controle em `joint`, indicado também pela região em `attachment`. Os pés conservam o encaixe no tornozelo e têm espaço para a sola na referência de apoio.
- A margem `overlap` é pintada em pixels do PNG, na ordem proximal e distal, e já cabe nas dimensões informadas. Esses pixels dão cobertura às juntas durante a rotação. Nas peças rígidas, a borda pode terminar onde a margem é zero.
- A ordem `layer` cresce de trás para frente. Prepare cada recorte para a oclusão dessa vista. O braço e a perna distantes passam atrás do tronco ou da pelve. As partes que precisarem alternar de profundidade devem ser entregues como camadas separadas e validadas em pose.
- Camisa e colete devem funcionar com a mochila removida. A bolsa dorsal com rolo e as duas alças têm arquivos separados e pertencem ao mesmo conjunto. A posição inicial do equipamento no laboratório é **Nenhum**.

As medidas e os pivôs são propostas de produção. A validação artística ocorre após o carregamento dos PNGs. O laboratório sinaliza arquivos ausentes ou de dimensão divergente e exibe cada equipamento selecionado somente quando todas as suas camadas puderem ser carregadas. A seleção serve à inspeção visual local.

## Lote provisório de corpo e cabelo · 47C.2

A montagem usa os 18 PNGs fornecidos em `corpo/` e `cabelo/`. A [calibração do lote](calibracao-corpo-leste.js) ajusta as juntas projetadas, os pivôs medidos nos recortes e as transições de alfa nas áreas de sobreposição. Os PNGs e as dimensões de produção permanecem na origem. O manifesto exportado inclui a calibração do lote e os pontos usados no pedido de produção, para distinguir as duas referências.

Use **Personagem completo** para conferir o encaixe com e sem o rig e **Peças separadas** para examinar os 18 recortes originais. Os equipamentos sem o conjunto completo de PNGs permanecem indisponíveis. As pontas dos pés acompanham os tornozelos dentro das peças inteiras dos pés.
