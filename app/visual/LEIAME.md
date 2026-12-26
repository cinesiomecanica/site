# Visual do app: Atual, Vidro e Marfim

- O app abre em **Atual**. O botão de meio círculo (perto do zoom no celular, no topo no computador) troca o visual; a escolha fica salva no aparelho.
- `app.js` não foi alterado. `tema.js` lê o `app.js` do ar e troca cores, luz e materiais só em Vidro e Marfim. Em Atual nenhuma troca é feita.
- Se `tema.js` não carregar, o app abre como antes. Se Vidro ou Marfim falhar, volta para Atual sozinho.
- `/app/?medir` mostra o botão que mede a fluidez dos três visuais.
- Ao mudar `tema.js`, `tema.css` ou `lod.js`, aumente o `?v=` em `app/index.html` (e em `tema.js`, no caso do `lod.js`).

## Voltar à versão de antes
A versão guardada é a marca `antes-do-visual-2026-12-26`. Para voltar: `git checkout antes-do-visual-2026-12-26 -- app/index.html` e publicar.
