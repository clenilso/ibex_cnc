# Site da IBEX CNC Systems

Site institucional com visualização 3D da IBEX Wood Pro.

- Site: https://clenilso.github.io/ibex_cnc/
- Visualização 3D: https://clenilso.github.io/ibex_cnc/wood-pro-3d/

O GitHub Pages publica a raiz do branch `main`. **Todo merge no `main` vai ao ar.**

## Abrir no computador

Com Node.js 20 ou mais novo e Python 3:

```bash
git clone https://github.com/clenilso/ibex_cnc.git
cd ibex_cnc
npm ci
npm start
```

Abra http://127.0.0.1:8090. Use o servidor: o 3D não carrega abrindo o HTML direto pela pasta.

## Organização

| Caminho | Conteúdo |
|---|---|
| `index.html` | Página inicial. Precisa ficar na raiz para o GitHub Pages |
| `assets/css/site.css` | Estilos da página inicial |
| `assets/js/site.js` | Menu, rolagem e formulário de contato |
| `wood-pro-3d/` | Página da visualização 3D, com o modelo e a imagem de prévia |
| `src/visualizador-3d/main.js` | Código-fonte do visualizador 3D |
| `scripts/verificar.mjs` | Verificação de links e arquivos |

`wood-pro-3d/visualizador.js` é gerado. Edite a fonte em `src/` e rode `npm run build`.

## Comandos

| Comando | Para que serve |
|---|---|
| `npm start` | Abre o site em http://127.0.0.1:8090 |
| `npm run build` | Gera o visualizador 3D |
| `npm run check` | Procura links e arquivos quebrados |

Para enviar mudanças, siga o [CONTRIBUTING.md](CONTRIBUTING.md).
