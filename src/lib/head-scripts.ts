/**
 * Tiny scripts that run in <head> before the first paint, so there is no flash of the wrong theme or
 * brand colour. Plain strings in a server-safe module, so the layout can inline them.
 */

export const THEME_KEY = "nodeloop:theme";
export const BRAND_KEY = "nodeloop:brand";
export const BRAND_CSS_KEY = "nodeloop:brand-css";
export const SAVED_KEY = "nodeloop:saved";
/** Bump when the brand maths or the stored format changes: older saved CSS is then ignored and re-derived. */
export const BRAND_CSS_VERSION = 3;
export const BRAND_STYLE_ID = "nodeloop-brand";

/**
 * Before it was named Nodeloop, the site saved settings under "agentic-ui:" and "looply:" keys.
 * Move each old setting to its "nodeloop:" key once, newest name first and without overwriting
 * anything already saved, so nobody loses their theme, brand colour or saved patterns.
 */
// Written out as fixed text, not built from values: keep the names in step with the keys above.
const MIGRATE = `try{["theme","brand","brand-css","saved"].forEach(function(k){["looply:","agentic-ui:"].forEach(function(p){var o=p+k,v=localStorage.getItem(o);if(v!==null){if(localStorage.getItem("nodeloop:"+k)===null)localStorage.setItem("nodeloop:"+k,v);localStorage.removeItem(o)}})})}catch(e){}`;

/**
 * Moves any old settings over. The site is light only, so a light or dark choice saved by an earlier
 * version is dropped and never applied. Previews keep their own light/dark switch (see DemoFrame).
 */
export const THEME_SCRIPT = `${MIGRATE}try{localStorage.removeItem("${THEME_KEY}")}catch(e){}`;

/** The saved brand CSS, only if it was written by this version of the maths. */
export const BRAND_SCRIPT = `try{var b=JSON.parse(localStorage.getItem("${BRAND_CSS_KEY}")||"null");if(b&&b.v===${BRAND_CSS_VERSION}&&b.css){var s=document.createElement("style");s.id="${BRAND_STYLE_ID}";s.textContent=b.css;document.head.appendChild(s)}}catch(e){}`;
