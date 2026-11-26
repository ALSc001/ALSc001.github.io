import { style } from '../../data/folio-assets';

export function GET() {
  return new Response(style, {
    headers: { 'Content-Type': 'text/css; charset=utf-8' },
  });
}
