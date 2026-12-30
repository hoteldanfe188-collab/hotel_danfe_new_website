export const KEY = "danfe-intro-seen";
/** Runs before the page is painted, so the loading screen never flashes up late. */
export const introScript = `try{var m=matchMedia,c=navigator.connection||{};if(location.pathname==="/"&&!sessionStorage.getItem("${KEY}")&&!m("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro=c.saveData||/2g/.test(c.effectiveType||"")?"fade":"fly"}}catch(e){}`;
