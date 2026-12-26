# Visual do app: Atual, Vidro e Marfim

- O app abre em **Atual**. O botão de meio círculo (perto do zoom no celular, no topo no computador) troca o visual; a escolha fica salva no aparelho.
- `tema.js` lê o `app.js` do ar e troca cores, luz e materiais só em Vidro e Marfim. Em Atual nenhuma troca é feita.
- Se `tema.js` não carregar, o app abre como antes. Se Vidro ou Marfim falhar, volta para Atual sozinho.
- `/app/?medir` mostra o botão que mede a fluidez dos três visuais.
- Ao mudar `tema.js`, `tema.css` ou `lod.js`, aumente o `?v=` em `app/index.html` (e em `tema.js`, no caso do `lod.js`).

## Aulas, Lesões e Músculo do dia

- `paginas.js` e `paginas.css` vestem as três páginas com a mesma escolha do app. Em Atual nada muda. Se não carregarem, as páginas abrem como antes.
- Nas Lesões o modelo 3D mantém a cor de cada estrutura, porque o texto cita as cores.
- Texto de figura com pouco contraste é corrigido na hora, conforme o que está atrás dele.
- Etiquetas do ângulo Q: ajuste no próprio `app.js`, vale nos três visuais.

## Voltar à versão de antes

- Só as três páginas e os ajustes de 26/12 à noite: `git checkout 2ad111e -- app` e publicar.
- Antes de existir o botão de visual: `git checkout f64bee0 -- app/index.html app/app.js app/aulas app/lesoes app/musculo` e publicar.
