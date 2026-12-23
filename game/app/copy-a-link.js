/** Puts a link to `#code` in the address bar and on the clipboard, and says so on the button that asked. */
export async function copyLink(code, button) {
  const url = `${location.origin}${location.pathname}#${code}`;
  history.replaceState(null, '', url);
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = 'Link copied';
  } catch {
    button.textContent = 'Link is in the address bar';
  }
}

export const forgetLink = () => history.replaceState(null, '', location.pathname + location.search);
