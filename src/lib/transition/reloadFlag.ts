// Runs while the page is still being parsed, before the black screen can be painted: a refresh is
// marked on <html> so the stylesheet can show the page instead of the black (see `data-nav` and
// PageTransition). The root layout renders it: it is a server component, and React never runs a
// <script> that a client component renders.
export const RELOAD_FLAG_SCRIPT = `try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload')document.documentElement.dataset.nav='reload'}catch(e){}`;
