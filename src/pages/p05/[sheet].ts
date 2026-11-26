import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export function getStaticPaths() {
  return ['reference', ...Array.from({ length: 5 }, (_, i) => 'candidate-' + (i + 1))]
    .map(name => ({ params: { sheet: name + '.png' } }));
}

export async function GET({ params }: { params: { sheet: string } }) {
  const bytes = await readFile(resolve('设计评审/双语三版/p05', params.sheet));
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
}
