/**
 * One delegated listener for every store link ([data-affiliate-link]) on the page. Import it
 * from any component that renders store links; the module runs once per page.
 */
import { track } from '../lib/analytics';

document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-affiliate-link]');
  if (!a) return;
  track('affiliate_click', {
    store: a.dataset.store,
    frame_id: a.dataset.frameId,
    page: location.pathname,
    from: a.dataset.from,
  });
});
