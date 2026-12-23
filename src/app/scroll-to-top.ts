/** Long questions leave the page scrolled down, so that the start of the next one would be hidden. */
export function scrollToTop(): void {
  document.documentElement.scrollTop = 0;
}
