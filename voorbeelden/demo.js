(() => {
  'use strict';
  // With scripts off the demo links jump to the explanation below the footer.
  const notice = document.getElementById('voorbeeld');
  if (notice && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const popup = document.createElement('dialog');
    popup.setAttribute('aria-labelledby', 'sample-title');
    document.body.append(popup);
    popup.append(notice);
    notice.querySelector('.dismiss').autofocus = true;
    document.querySelectorAll('a[href="#voorbeeld"]').forEach(link => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
        event.preventDefault();
        popup.showModal();
      });
    });
    notice.querySelector('.dismiss').addEventListener('click', event => {
      event.preventDefault();
      popup.close();
    });
    popup.addEventListener('click', event => {
      if (event.target === popup) popup.close();
    });
    if (location.hash === '#voorbeeld') popup.showModal();
  }

  // All options are visible before enhancement, including for no-JS browsers.
  for (const group of document.querySelectorAll('[data-tabs]')) {
    const panels = Array.from(group.querySelectorAll('[data-tab]'));
    const controls = document.createElement('div');
    controls.className = 'choices';
    controls.setAttribute('role','tablist');
    controls.setAttribute('aria-label', group.dataset.tabs);
    function activate(index) {
      panels.forEach((panel, i) => {
        panel.hidden = i !== index;
        tabs[i].setAttribute('aria-selected', String(i === index));
        tabs[i].tabIndex = i === index ? 0 : -1;
      });
    }
    const tabs = panels.map((panel, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role','tab');
      button.id = panel.id + '-knop';
      button.setAttribute('aria-controls',panel.id);
      button.textContent = panel.dataset.tab;
      panel.setAttribute('aria-labelledby',button.id);
      panel.setAttribute('role','tabpanel');
      panel.tabIndex = 0;
      button.addEventListener('click', () => activate(i));
      button.addEventListener('keydown', event => {
        const end = tabs.length - 1;
        const change = {
          ArrowRight: i === end ? 0 : i + 1,
          ArrowLeft: i === 0 ? end : i - 1,
          Home: 0,
          End: end
        }[event.key];
        if (typeof change !== 'number') return;
        event.preventDefault();
        activate(change);
        tabs[change].focus();
      });
      controls.append(button);
      return button;
    });
    group.prepend(controls);
    group.classList.add('tabbed');
    activate(Math.max(0, panels.findIndex(panel => panel.hasAttribute('data-initial'))));
  }
})();
