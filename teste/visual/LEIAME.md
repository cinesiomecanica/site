# Visual novo (teste)

Endereço: `/teste/visual/` (mesmo login do app). O botão de meio círculo troca entre Atual, Vidro e Marfim.

- **Nada do app foi copiado.** `tema.js` lê o `/app/app.js` que está no ar, troca cores, luz e acabamento e abre o resultado. Modelo, fibras, formas e funções vêm todos de `/app/`. O que mudar lá aparece aqui.
- **Atual** abre o app oficial sem nenhuma troca. É a referência para comparar.
- `tema.css` só vale com `html[data-visual]`.
- `index.html` é a página do app com quatro acréscimos (base, `tema.js`, `tema.css` e a chamada do visual). Se `app/index.html` mudar, refazer esta.
- Se um trecho do `app.js` mudar de texto, a troca correspondente é pulada e o console avisa quais ("trechos não encontrados"). Corrigir em `trocas()`.
- A escolha automática de qualidade é guardada à parte (`cm-qual-visual`), para não mexer na do app no ar.
- **Malha leve** (`lod.js`, meshoptimizer, licença MIT): enquanto o modelo gira, cada estrutura usa menos triângulos, conforme o tamanho na tela, e a parede de trás dos músculos fechados não é pintada. Parado ou de perto, o modelo é o completo. As versões leves são calculadas no aparelho a partir do modelo que estiver no ar. `?lod=0` desliga. Não vale para o visual Atual.
- **Medir os três**: abre Atual, Vidro e Marfim em sequência, com o corpo na mesma distância, e compara os quadros por segundo.
- Aulas, Lesões e Músculo do dia são páginas próprias e ainda estão no visual antigo.
