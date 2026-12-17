// Confere se os arquivos e as âncoras citados nas páginas existem.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const paginas = ['index.html', 'wood-pro-3d/index.html'];
const erros = [];
const ids = html => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));

for (const pagina of paginas) {
  const html = readFileSync(pagina, 'utf8');
  for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref) || ref === '#') continue;
    const [caminhoComQuery, ancora] = ref.split('#');
    const caminho = caminhoComQuery.split('?')[0];
    let alvo = caminho ? normalize(join(dirname(pagina), caminho)) : pagina;
    if (existsSync(alvo) && statSync(alvo).isDirectory()) alvo = join(alvo, 'index.html');
    if (!existsSync(alvo)) erros.push(`${pagina}: "${ref}" não existe`);
    else if (ancora && !ids(readFileSync(alvo, 'utf8')).has(ancora)) erros.push(`${pagina}: âncora "${ref}" não existe`);
  }
}
if (!existsSync('wood-pro-3d/modelo.bin')) erros.push('wood-pro-3d/modelo.bin não existe');

if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log(`${paginas.length} páginas verificadas, sem links quebrados.`);
