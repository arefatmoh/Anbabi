/** Keeps the browser's one install offer from being missed while a slow phone loads the page. */
export const INSTALL_CAPTURE_SCRIPT =
  'addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.anbabiInstall=e;dispatchEvent(new Event("anbabi:install"))})';
