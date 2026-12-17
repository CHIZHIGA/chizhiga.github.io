import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.html': 'text/html; charset=utf-8' };
export function getStaticPaths() {
  // Keep the original public URLs and exclude local experiment outputs.
  const files = import.meta.glob([
    '../../docs/about/**/*.{png,jpg,pdf}', '../../docs/refer/*.{pdf,html}',
    '../../docs/mk/results/docs/assets/*.png', '../../docs/mk/study_records/**/*.{png,jpg,pdf}'
  ]);
  return Object.keys(files).map(path => ({ params: { asset: path.slice('../../docs/'.length) } }));
}

export async function GET({ params }) {
  const file = 'docs/' + params.asset;
  return new Response(await readFile(file), { headers: { 'Content-Type': mime[extname(file)] } });
}
