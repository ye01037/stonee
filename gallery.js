const gallery = document.querySelector('.gallery');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let drag;

function moveGallery(direction, steps = 1) {
  const images = [...gallery.children];
  for (const image of images) {
    image.getAnimations().forEach((animation) => animation.cancel());
  }

  const previous = images.map((image) => image.getBoundingClientRect());
  const wrapped = direction > 0 ? images.slice(0, steps) : images.slice(-steps);
  if (direction > 0) gallery.append(...wrapped);
  else gallery.prepend(...wrapped);

  if (reducedMotion.matches) return;

  images.forEach((image, index) => {
    const before = previous[index];
    const after = image.getBoundingClientRect();
    if (!after.width) return;
    const offset = before.width && !wrapped.includes(image)
      ? before.left - after.left
      : direction * after.width;
    const scale = before.width ? before.width / after.width : 1;
    image.animate([
      { transform: `translateX(${offset}px) scale(${scale})` },
      { transform: 'none' },
    ], { duration: 300, easing: 'cubic-bezier(.22,.72,.24,1)' });
  });
}

gallery.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, image: event.target.closest("img") };
  gallery.setPointerCapture(event.pointerId);
});

gallery.addEventListener('pointerup', (event) => {
  if (event.pointerId !== drag?.id) return;
  const horizontal = event.clientX - drag.x;
  const vertical = event.clientY - drag.y;
  const image = drag.image;
  drag = undefined;
  if (Math.abs(horizontal) >= 28 && Math.abs(horizontal) > Math.abs(vertical)) {
    moveGallery(horizontal < 0 ? 1 : -1);
  } else if (image && Math.hypot(horizontal, vertical) < 8) {
    const distance = [...gallery.children].indexOf(image) - 2;
    if (distance) moveGallery(Math.sign(distance), Math.abs(distance));
  }
});

gallery.addEventListener('pointercancel', () => { drag = undefined; });
gallery.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveGallery(event.key === 'ArrowRight' ? 1 : -1);
});

let wheelDistance = 0;
let lastWheelMove = 0;
gallery.addEventListener('wheel', (event) => {
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  if (!horizontal && !event.shiftKey) return;
  const delta = horizontal ? event.deltaX : event.deltaY;
  event.preventDefault();
  if (performance.now() - lastWheelMove < 350) return;
  wheelDistance += delta * (event.deltaMode === 1 ? 16 : 1);
  if (Math.abs(wheelDistance) < 25) return;
  moveGallery(wheelDistance > 0 ? 1 : -1);
  wheelDistance = 0;
  lastWheelMove = performance.now();
}, { passive: false });
