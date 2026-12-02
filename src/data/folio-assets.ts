import { createHash } from 'node:crypto';
import motionClips from './motion-clips.json';
import { sharePaths } from './folio-shares';
import { researchFigures, steps as oceanSteps } from './oceanscope-guide';
import surface from '../../设计评审/双语三版/surface.js?raw';
import wall from '../../设计评审/双语三版/wall.js?raw';
import folio from '../../设计评审/双语三版/folio.js?raw';
import paper from '../../设计评审/双语三版/reconstruction.js?raw';
import spectrum from '../../设计评审/双语三版/inverse-spectrum.js?raw';
import inverse from '../../设计评审/双语三版/inverse.js?raw';
import gaussian from '../../设计评审/双语三版/gaussian.js?raw';
import gaussianTraining from '../../设计评审/双语三版/gaussian-training.js?raw';
import gaussianConclusions from '../../设计评审/双语三版/gaussian-conclusions.js?raw';
import appleProject from '../scripts/apple-commercial.js?raw';
import edgeProject from '../scripts/edge-of-time.js?raw';
import appleStyle from '../styles/apple-commercial.css?raw';
import fx from '../../设计评审/双语三版/fx.js?raw';
import filmCharacters from '../../设计评审/双语三版/f1160-characters.js?raw';
import cv from '../../设计评审/双语三版/cv.js?raw';
import interactions from '../../设计评审/双语三版/project-interactions.js?raw';
import app from '../../设计评审/双语三版/app.js?raw';
import language from '../scripts/folio-language.js?raw';
import labCopy from './parameter-lab.json';
import labUI from '../scripts/parameter-lab.js?raw';
import labStyle from '../styles/parameter-lab.css?raw';
import sweeps from '../scripts/ocean-sweeps.js?raw';
import sweepStyle from '../styles/ocean-sweeps.css?raw';
import wallReturn from '../scripts/work-wall-return.js?raw';
import navigation from '../scripts/folio-navigation.js?raw';
import base from '../../设计评审/双语三版/review.css?raw';
import cards from '../../设计评审/双语三版/wall.css?raw';
import folioStyle from '../../设计评审/双语三版/folio.css?raw';
import paperStyle from '../../设计评审/双语三版/reconstruction.css?raw';
import inverseStyle from '../../设计评审/双语三版/inverse.css?raw';
import gaussianStyle from '../../设计评审/双语三版/gaussian.css?raw';
import fxStyle from '../../设计评审/双语三版/fx.css?raw';
import cvStyle from '../../设计评审/双语三版/cv.css?raw';

const pageScript = [wall, folio, labUI, sweeps, paper, spectrum, inverse, gaussian, gaussianTraining, gaussianConclusions, fx, filmCharacters, appleProject, edgeProject, cv, interactions, app].join('\n;\n');
export const script = `(() => {
  const motionCatalog = ${JSON.stringify(motionClips)};
  const labChapters = ${JSON.stringify(labCopy)};
  const localizedSharePaths = ${JSON.stringify(sharePaths)};
  const oceanResearchFigures = ${JSON.stringify(researchFigures)};
  const oceanCaseSteps = ${JSON.stringify(oceanSteps)};
  ${language}
  ${surface}
  function mountPortfolio() {
    ${pageScript}
    return () => release();
  }
  ${wallReturn}
  ${navigation}
})();`;
export const style = [base, cards, folioStyle, paperStyle, inverseStyle, gaussianStyle, fxStyle, appleStyle, cvStyle, labStyle, sweepStyle].join('\n');
const fingerprint = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 12);
export const scriptVersion = fingerprint(script);
export const styleVersion = fingerprint(style);
