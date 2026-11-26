import { createHash } from 'node:crypto';
import surface from '../../设计评审/双语三版/surface.js?raw';
import wall from '../../设计评审/双语三版/wall.js?raw';
import folio from '../../设计评审/双语三版/folio.js?raw';
import paper from '../../设计评审/双语三版/reconstruction.js?raw';
import interactions from '../../设计评审/双语三版/project-interactions.js?raw';
import app from '../../设计评审/双语三版/app.js?raw';
import navigation from '../scripts/folio-navigation.js?raw';
import base from '../../设计评审/双语三版/review.css?raw';
import cards from '../../设计评审/双语三版/wall.css?raw';
import folioStyle from '../../设计评审/双语三版/folio.css?raw';
import paperStyle from '../../设计评审/双语三版/reconstruction.css?raw';

const pageScript = [wall, folio, paper, interactions, app].join('\n;\n');
export const script = `(() => {
  ${surface}
  function mountPortfolio() {
    ${pageScript}
    return () => release();
  }
  ${navigation}
})();`;
export const style = [base, cards, folioStyle, paperStyle].join('\n');
const fingerprint = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 12);
export const scriptVersion = fingerprint(script);
export const styleVersion = fingerprint(style);
