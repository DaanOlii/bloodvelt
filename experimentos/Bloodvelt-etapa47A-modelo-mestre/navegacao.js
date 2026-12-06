'use strict';

(() => {
  const $ = id => document.getElementById(id);

  const viewButtons = [
    ['abrir-calibrador', 'calibrador'],
    ['abrir-articulacao', 'articulacao'],
  ];

  for (const [button, section] of viewButtons) {
    $(button).addEventListener('click', () => {
      for (const [tab, target] of viewButtons) {
        $(tab).setAttribute(
          'aria-pressed',
          String(target === section)
        );

        $(target).hidden = target !== section;
      }
    });
  }
})();