// The classic script and the design review share the same demo code. Mount the
// incoming demos during Astro's swap, before it measures the new transition
// targets and restores the scroll position of a history entry.
// The same stylesheet is retained when navigating between directory depths.
function syncShareEdition(){
  const editions=[...document.querySelectorAll('link[rel=alternate][data-share-title]')];
  const selected=editions.find(link=>link.hreflang===document.documentElement.lang.slice(0,2));
  if(!selected)return;
  const {shareTitle,shareDescription,shareImageAlt}=selected.dataset;
  document.title=shareTitle;
  if(shareImageAlt){
    for(const tag of document.querySelectorAll('meta[property="og:image:alt"],meta[name="twitter:image:alt"]'))tag.content=shareImageAlt;
  }
  for(const tag of document.querySelectorAll('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'))tag.content=shareDescription;
  for(const tag of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]'))tag.content=shareTitle;
  document.querySelector('meta[property="og:locale"]').content=selected.hreflang==='en'?'en_US':'zh_CN';
  document.querySelector('meta[property="og:url"]').content=selected.href;
  // Older shared URLs may select Chinese on the original English path.
  const path=new URL(selected.href).pathname;
  if(path!==location.pathname&&editions.some(link=>new URL(link.href).pathname===location.pathname)){
    history.replaceState(history.state,'',path+location.search+location.hash);
  }
}
const stylesheet = document.querySelector('link[data-astro-transition-persist][rel=stylesheet]');
stylesheet.href = stylesheet.href;
enterWallHistory(new URL(location.href), performance.getEntriesByType('navigation')[0]?.type);
let unmount = mountPortfolio();
function rememberWallEntry() {
  if (currentWallVisit) history.replaceState({...history.state, wallVisit:currentWallVisit}, '');
}
rememberWallEntry();
document.addEventListener('astro:after-swap', rememberWallEntry);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    currentWallVisit = history.state?.wallVisit;
    markWallOnArrival = Boolean(currentWallVisit);
    presentWallReturn();
  }
});
const directAnchors = ['#current-studies', '#contact', '#selected-work', '#directory-query', '#directory-tools', '#directory-research', '#directory-film', '#cv-reels', '#cv-player', '#cv-work', '#cv-experience', '#cv-aim-high', '#cv-chasing-the-light', '#cv-volunteering', '#cv-scholarships', '#milk-gallery', '#milk-case', '#milk-field', '#ocean-data', '#p05-flow', '#full-film', '#milk-workflow', '#milk-study', '#ocean-flow', '#ocean-workflow', '#title-animation', '#fx-shot2', '#fx-reel', '#cg-reel', '#motion-reel', '#motion-2d', '#motion-3d', '#pad-shots', '#kia-shots', '#breakdown', '#archive-f1160', '#archive-kia', '#archive-commercial', '#archive-rbd', '#archive-procedural', '#archive-motion', '#archive-apple', '#archive-edge', '#archive-reels', '#oceanscope-card', '#ocean-viewer', '#houdini-card', '#p05-replay', '#reconstruction-card', '#inverse-card', '#gaussian-card', '#reconstruction-demo', '#paper-evidence', '#data-generation', '#capture-outputs', '#capture-setup', '#capture-review', '#model-pipeline', '#model-experiments', '#model-results', '#houdini-solver', '#parameter-comparison', '#native-walkthrough', '#panel-demo', '#hda-comparison', '#hda-process', '#inverse-replay', '#gs-compare'];
const isDirectAnchor = hash => directAnchors.includes(hash) || document.getElementById(hash.slice(1))?.matches('[data-paper-stop], [data-cv-stop]');
let anchorAfterSwap = isDirectAnchor(location.hash) ? location.hash : '';
// On a slow load, restoring the chapter while a visitor taps can move their
// target before click is delivered. Their input takes priority over the scroll.
document.addEventListener('pointerdown', event => {
  if (anchorAfterSwap && event.target instanceof Element && event.target.closest('a,button,input,summary')) anchorAfterSwap = '';
}, {capture:true, passive:true});
document.addEventListener('astro:before-swap', event => {
  // Resizing during a swap may cancel the native animation while the page loads normally.
  event.viewTransition.ready.catch(error => {
    if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') console.error(error);
  });
  const swap = event.swap;
  event.swap = () => {
    unmount();
    swap();
    document.querySelector('#app').dataset.routeUrl = event.to.href;
    enterWallHistory(event.to, event.navigationType);
    unmount = mountPortfolio();
    anchorAfterSwap = event.navigationType === 'traverse' && !['#fx-shot2', '#archive-f1160', '#selected-work'].includes(event.to.hash) ? '' : event.to.hash;
  };
});
document.addEventListener('astro:page-load', () => {
  syncShareEdition();
  if (!presentWallReturn() && (['#work', '#contact', '#archive'].includes(anchorAfterSwap) || isDirectAnchor(anchorAfterSwap))) {
    const target = document.getElementById(anchorAfterSwap.slice(1));
    if (['#directory-query', '#fx-shot2', '#parameter-comparison', '#inverse-replay', '#gs-compare'].includes(anchorAfterSwap)) target?.focus({preventScroll:true});
    target?.scrollIntoView({
      behavior: isDirectAnchor(anchorAfterSwap) || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start'
    });
  }
  anchorAfterSwap = '';
});
