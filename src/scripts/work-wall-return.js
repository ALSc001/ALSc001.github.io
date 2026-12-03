// Each visit belongs to one history entry. The short-lived handoff also covers
// full-document links and browsers that cannot use Astro's view transitions.
const wallHandoffKey = 'portfolio.wall-navigation';
let pendingWallTrip;
let currentWallVisit;
let markWallOnArrival = false;
let clearWallMark;

function handOffWallVisit(href, visit, returning) {
  pendingWallTrip = {href, visit, returning};
  try { sessionStorage.setItem(wallHandoffKey, JSON.stringify(pendingWallTrip)); } catch {}
}

function enterWallHistory(url, type) {
  let trip = pendingWallTrip;
  pendingWallTrip = null;
  try {
    trip ??= JSON.parse(sessionStorage.getItem(wallHandoffKey));
    sessionStorage.removeItem(wallHandoffKey);
  } catch {}
  const traversal = type === 'traverse' || type === 'back_forward';
  const fresh = !traversal && type !== 'reload' && trip?.href === url.href;
  currentWallVisit = fresh ? trip.visit : (traversal || type === 'reload') ? history.state?.wallVisit : null;
  markWallOnArrival = Boolean(currentWallVisit && (traversal || fresh && trip.returning));
}

function presentWallReturn() {
  if (!markWallOnArrival || document.body.dataset.pageId !== (currentWallVisit?.origin || 'home')) return false;
  markWallOnArrival = false;
  const card = document.getElementById(currentWallVisit.card);
  const title = card?.querySelector('h2 a, h3 a');
  if (!title || card.closest('[hidden]')) return false;
  const mast = document.querySelector('.folio-mast')?.getBoundingClientRect().height || 0;
  const top = currentWallVisit.top;
  const target = top >= mast && top < innerHeight * .6 ? top : mast + 18;
  if (currentWallVisit.keepHeading && location.hash === '#selected-work') {
    document.getElementById('selected-work')?.scrollIntoView({behavior:'instant'});
  } else {
    window.scrollBy({top:title.getBoundingClientRect().top - target, behavior:'instant'});
  }
  if (currentWallVisit.keyboard) title.focus({preventScroll:true});
  // Restart the one-shot mark even after back/forward cache revives the same DOM.
  title.classList.remove('wall-return-mark');
  void title.offsetWidth;
  title.classList.add('wall-return-mark');
  clearTimeout(clearWallMark);
  clearWallMark = setTimeout(() => title.classList.remove('wall-return-mark'), 2600);
  return true;
}
