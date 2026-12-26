# Área de teste do visual

Entrada: `/teste/visual/`. Nada daqui altera o app no ar.

- `paginas/`: camada Vidro e Marfim para Aulas, Lesões e Músculo do dia. Usa a mesma escolha do app (`cm-visual-app`). Em Atual nada muda.
- `aulas/`, `lesoes/`, `musculo/`: páginas geradas a partir das que estão em `/app/`, com a camada ligada. O conteúdo vem do cofre, como no app. O Músculo do dia usa o progresso real da conta; os lembretes ficam desligados aqui.
- `atlas/`: o app com três ajustes em Vidro e Marfim: etiquetas do ângulo Q uma de cada lado, músculo isolado em cor cheia, marcas de origem e inserção mais fortes no Vidro. Em Atual, abre o app.

`tema.js`, `tema.css`, `lod.js` e `geist.woff2` desta pasta são a versão antiga do teste; a que vale está em `/app/visual/`.
