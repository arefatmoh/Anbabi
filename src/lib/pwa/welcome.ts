import { SESSION_HINT_COOKIE } from "@/lib/reader/account-config";

/** Set once the reader has left the welcome screens. */
export const WELCOME_KEY = "anbabi:welcome";

/**
 * Turns the welcome screens on before the first paint, so the reading space
 * never flashes behind them. They show once, in the installed app, to readers
 * who are not logged in. "/app?welcome" shows them in any browser.
 */
export const WELCOME_SCRIPT = `(function(){try{
if(!/^\\/app\\/?$/.test(location.pathname))return;
var preview=/[?&]welcome\\b/.test(location.search);
var app=navigator.standalone===true||matchMedia("(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)").matches;
if(preview||(app&&!localStorage.getItem("${WELCOME_KEY}")&&!/(^|; )${SESSION_HINT_COOKIE}=1/.test(document.cookie)))document.documentElement.setAttribute("data-welcome","")
}catch(e){}})()`;
