const gallery = document.querySelector('.gallery');
let drag;

gallery.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, left: gallery.scrollLeft };
  gallery.focus({ preventScroll: true });
  gallery.setPointerCapture(event.pointerId);
  gallery.classList.add('is-dragging');
});

gallery.addEventListener('pointermove', (event) => {
  if (drag?.id === event.pointerId) {
    gallery.scrollLeft = drag.left + drag.x - event.clientX;
  }
});

for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  gallery.addEventListener(event, () => {
    drag = undefined;
    gallery.classList.remove('is-dragging');
  });
}
