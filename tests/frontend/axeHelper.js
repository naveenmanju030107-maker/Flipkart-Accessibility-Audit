import axe from 'axe-core';

/**
 * Runs axe-core accessibility analysis against a DOM container inside jsdom.
 * Note: color-contrast is disabled in jsdom because jsdom does not compute
 * full layout/visual paint styles; verify contrast in a real browser or Playwright.
 */
export async function runAxeAudit(container) {
  return axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
    },
  });
}
