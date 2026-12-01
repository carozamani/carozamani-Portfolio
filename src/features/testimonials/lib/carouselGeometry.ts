/** How many identical runs of cards the row is laid out in, so it can loop. A single card has nothing to loop. */
export const runsFor = (count: number) => (count < 2 ? 1 : count >= 5 ? 3 : 5);

export const middleOf = (track: HTMLElement) => {
  const box = track.getBoundingClientRect();
  return box.left + box.width / 2;
};

export const centreOf = (item: HTMLElement) => {
  const rect = item.getBoundingClientRect();
  return rect.left + rect.width / 2;
};

// Reads positions on screen rather than scrollLeft, so it behaves the same in left-to-right and
// right-to-left pages.
export const nearestCard = (track: HTMLElement) => {
  const middle = middleOf(track);
  const items = Array.from(track.children) as HTMLElement[];
  let index = -1;
  let best = Number.POSITIVE_INFINITY;
  items.forEach((item, position) => {
    const distance = Math.abs(centreOf(item) - middle);
    if (distance < best) {
      best = distance;
      index = position;
    }
  });
  return { items, index };
};

// Moves the row by a distance on screen, with no animation and no snapping in the way.
export const jumpBy = (track: HTMLElement, shift: number) => {
  if (track.style.scrollSnapType === 'none') {
    track.scrollLeft += shift;
    return;
  }
  track.style.scrollSnapType = 'none';
  track.scrollLeft += shift;
  requestAnimationFrame(() => {
    if (track.hasAttribute('data-dragging')) return;
    track.style.scrollSnapType = '';
  });
};
