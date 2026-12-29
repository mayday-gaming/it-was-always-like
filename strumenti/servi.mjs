/* Server di sviluppo senza dipendenze. La porta viene dall'ambiente: PORT=3000 npm start */

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = fileURLToPath(new URL('../', import.meta.url));
const PORTA = Number(process.env.PORT) || 8000;
const TIPI = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function trova(indirizzo) {
  try {
    const { pathname } = new URL(indirizzo, 'http://localhost');
    let file = normalize(join(RADICE, decodeURIComponent(pathname)));
    if (!file.startsWith(RADICE) || file.slice(RADICE.length).split(sep).some((parte) => parte.startsWith('.'))) return null;
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    return statSync(file).isFile() ? file : null;
  } catch {
    return null;
  }
}

const server = createServer((richiesta, risposta) => {
  const file = trova(richiesta.url);
  risposta.writeHead(file ? 200 : 404, {
    'Content-Type': (file && TIPI[extname(file)]) || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (file) createReadStream(file).pipe(risposta);
  else risposta.end('Non trovato');
});

server.listen(PORTA, () => console.log(`http://localhost:${PORTA}`));
for (const segnale of ['SIGINT', 'SIGTERM']) process.on(segnale, () => server.close(() => process.exit(0)));
