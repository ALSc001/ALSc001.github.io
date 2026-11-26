import { script } from '../../data/folio-assets';

export function GET() {
  return new Response(script, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}
