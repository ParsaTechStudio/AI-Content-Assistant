/**
 * typewriter.js
 * Time-based (not tick-based) text reveal so speed stays consistent
 * regardless of frame rate. Used to simulate token-by-token AI streaming
 * in the generator output panels and the hero terminal preview.
 */

/**
 * Reveal `text` inside `el` progressively.
 * @param {HTMLElement} el - target element (its textContent is overwritten)
 * @param {string} text - full text to reveal
 * @param {object} opts
 * @param {number} opts.charsPerSecond - reveal speed
 * @param {AbortSignal} [opts.signal] - allows cancelling an in-flight stream
 * @returns {Promise<void>}
 */
export function typeText(el, text, { charsPerSecond = 60, signal } = {}) {
  return new Promise((resolve) => {
    if (!text) {
      el.textContent = '';
      resolve();
      return;
    }

    // Respect prefers-reduced-motion: reveal instantly instead of animating.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      el.textContent = text;
      resolve();
      return;
    }

    let start = null;
    let rafId = null;

    function stop() {
      if (rafId) cancelAnimationFrame(rafId);
    }

    if (signal) {
      signal.addEventListener('abort', () => {
        stop();
        resolve();
      });
    }

    function step(timestamp) {
      if (signal?.aborted) return;
      if (start === null) start = timestamp;
      const elapsedSeconds = (timestamp - start) / 1000;
      const charsToShow = Math.floor(elapsedSeconds * charsPerSecond);
      el.textContent = text.slice(0, charsToShow);

      if (charsToShow < text.length) {
        rafId = requestAnimationFrame(step);
      } else {
        el.textContent = text;
        resolve();
      }
    }

    rafId = requestAnimationFrame(step);
  });
}

/**
 * Reveal a sequence of DOM blocks one after another (used for structured
 * output: heading, then each paragraph/list, in order) so the page reads
 * top-to-bottom the way a real generation stream would.
 * @param {{el: HTMLElement, text: string}[]} blocks
 * @param {object} opts
 */
export async function typeBlocks(blocks, { charsPerSecond = 70, signal } = {}) {
  for (const block of blocks) {
    if (signal?.aborted) return;
    // eslint-disable-next-line no-await-in-loop
    await typeText(block.el, block.text, { charsPerSecond, signal });
  }
}
