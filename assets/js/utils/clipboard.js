/**
 * clipboard.js
 * Copies plain text to the clipboard and surfaces a small toast so the
 * user gets confirmation without a disruptive alert().
 */

let toastTimeout = null;

/** Show (or reuse) a single toast element fixed to the bottom of the screen. */
export function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>
      <span class="toast__message"></span>
    `;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast__message').textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

/**
 * Copy text to the clipboard, with a fallback for browsers/contexts where
 * the async Clipboard API isn't available (e.g. non-HTTPS local preview).
 */
export async function copyToClipboard(text, successMessage = 'Copied to clipboard') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    showToast(successMessage);
    return true;
  } catch (err) {
    console.error('Copy failed:', err);
    showToast('Could not copy — try selecting the text manually');
    return false;
  }
}
