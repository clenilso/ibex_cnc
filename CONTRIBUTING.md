# Como enviar atualizações

O `main` é o site no ar. Ninguém trabalha direto nele: cada mudança tem seu branch e entra por pull request.

## Passo a passo

1. Atualize o `main` e crie um branch:

   ```bash
   git switch main
   git pull
   git switch -c feat/nome-da-mudanca
   ```

2. Faça a mudança e confira com `npm start` e `npm run check`.

3. Faça o commit só do que pertence à mudança:

   ```bash
   git status
   git add caminho/do/arquivo
   git commit -m "feat: adiciona página da IBEX Metal"
   ```

4. Envie o branch e abra o pull request:

   ```bash
   git push -u origin feat/nome-da-mudanca
   gh pr create
   ```

5. Espere a verificação passar e outra pessoa revisar. Depois do merge, confira o site no ar e apague o branch.

## Nomes de branches e commits

Branch: `tipo/descricao-curta`, em minúsculas, sem acentos e com hífens.

Commit: `tipo: o que muda`, com o verbo no presente e até cerca de 72 caracteres ([Conventional Commits](https://www.conventionalcommits.org/pt-br/)).

| Tipo | Quando usar | Exemplo de commit |
|---|---|---|
| `feat` | Algo novo no site | `feat: adiciona galeria de fotos` |
| `fix` | Correção | `fix: corrige link do WhatsApp` |
| `docs` | Documentação | `docs: explica como gerar o 3D` |
| `style` | Formatação do código, sem efeito no site | `style: ajusta a indentação do CSS` |
| `refactor` | Reorganização, sem mudar o resultado | `refactor: separa CSS do HTML` |
| `build` | Dependências e geração de arquivos | `build: atualiza o three` |
| `ci` | Verificação automática | `ci: verifica links nos pull requests` |

## Regras

- Um assunto por pull request.
- Nada de `git push --force` no `main`.
- Não envie senhas, chaves nem arquivos `.env`. O repositório é público.
- Não envie os STL originais. O GitHub recusa arquivos acima de 100 MB.
- Otimize as imagens antes de enviar, de preferência em WebP.

## Desfazer uma publicação

Use o botão **Revert** no pull request que causou o problema e faça o merge do novo pull request. O histórico fica preservado.
