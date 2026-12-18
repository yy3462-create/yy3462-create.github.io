(() => {
  const toggle = document.querySelector('.pub-toggle');
  const notes = document.querySelectorAll('#publication-list .pub-details');
  if (!toggle || !notes.length) return;

  function reveal(expanded) {
    notes.forEach(note => { note.hidden = !expanded; });
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Hide details' : 'Show details';
  }

  reveal(false);
  toggle.hidden = false;
  toggle.addEventListener('click', () => reveal(toggle.getAttribute('aria-expanded') !== 'true'));
})();
