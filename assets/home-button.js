/*
 * Home button shared by every sub-project. Include it once per page:
 *
 *   <script src="../assets/home-button.js" data-position="top-right" defer></script>
 *
 * data-position  top-left | top-right | bottom-left | bottom-right (default): a floating
 *                button that slides away while scrolling down and returns on scroll up.
 * data-mount     a CSS selector instead: the button is placed inline as that element's
 *                first child (for pages whose own toolbar has room, e.g. Easy DSA). If the
 *                element is drawn later by the page's script, the button waits for it.
 * data-mount-min with data-mount: mount only when the window is at least this many pixels
 *                wide (for toolbars that are full on phones). Narrower, the button goes into
 *                data-mount-narrow if given (e.g. a menu drawer), else floats at data-position.
 *                Decided once, at load.
 *
 * The home URL is resolved from this file's own location, so the include path is the only
 * thing that changes with folder depth. Styles live in a shadow root so the button and the
 * host page cannot affect each other.
 */
(() => {
    const script = document.currentScript;
    if (!script) return;

    const home = new URL("../", script.src);
    if (home.protocol === "file:") home.pathname += "index.html";

    const wide = innerWidth >= (Number(script.dataset.mountMin) || 0);
    const mount = wide ? script.dataset.mount : script.dataset.mountNarrow || "";
    const corner = /^(top|bottom)-(left|right)$/.test(script.dataset.position || "")
        ? script.dataset.position
        : "bottom-right";

    const host = document.createElement("span");
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
<style>
    :host { all: initial; z-index: 2147483000; }
    a {
        --size: ${mount ? "36px" : "46px"};
        position: relative;
        display: inline-flex;
        align-items: center;
        height: var(--size);
        min-width: var(--size);
        padding: 0;
        border-radius: 999px;
        /* liquid glass: a clear, blurred pane with light catching its top edge */
        background:
            radial-gradient(120% 90% at 30% 0%, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0) 60%),
            linear-gradient(135deg, rgba(120, 150, 255, 0.22), rgba(170, 110, 240, 0.22));
        -webkit-backdrop-filter: blur(14px) saturate(180%);
        backdrop-filter: blur(14px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.6);
        box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.9),
            inset 0 -1px 2px rgba(80, 60, 160, 0.18),
            0 6px 18px rgba(61, 80, 200, 0.18),
            0 1px 2px rgba(0, 0, 0, 0.12);
        color: #5b45d6;
        font: 600 14px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        text-decoration: none;
        overflow: hidden;
        animation: arrive 520ms cubic-bezier(.2, 1.4, .4, 1);
        transition: box-shadow 200ms ease, transform 260ms ease, opacity 200ms ease;
    }
    /* soft ring that breathes out every few seconds */
    a::after {
        content: "";
        position: absolute;
        inset: -1px;
        border-radius: inherit;
        box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.55);
        animation: ring 4.5s ease-out 1.2s infinite;
        pointer-events: none;
    }
    a:hover { transform: translateY(-2px); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(80, 60, 160, 0.18), 0 10px 24px rgba(61, 80, 200, 0.28); }
    a:active { transform: scale(0.96); }
    a:focus-visible { outline: 3px solid rgba(61, 139, 255, 0.6); outline-offset: 3px; }
    svg {
        flex: 0 0 auto;
        width: var(--size);
        height: 46%;
        fill: none;
        stroke: currentColor;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    svg, .label { filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.7)); }
    /* dark pages: a smoky pane and a light icon */
    .dark a {
        background:
            radial-gradient(120% 90% at 30% 0%, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0) 60%),
            linear-gradient(135deg, rgba(120, 150, 255, 0.16), rgba(170, 110, 240, 0.16));
        border-color: rgba(255, 255, 255, 0.28);
        box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.35), inset 0 -1px 2px rgba(0, 0, 0, 0.3), 0 6px 18px rgba(0, 0, 0, 0.35);
        color: #e4dcff;
    }
    .dark svg, .dark .label { filter: none; }
    .roof { transform-origin: 12px 10px; animation: nod 4.5s ease-in-out 1.2s infinite; }
    .label {
        max-width: 0;
        opacity: 0;
        white-space: nowrap;
        transition: max-width 260ms ease, opacity 200ms ease, padding 260ms ease;
    }
    a:hover .label, a:focus-visible .label { max-width: 5em; opacity: 1; padding-right: 16px; }
    a:hover .roof { animation: hop 520ms ease; }
    .away a { transform: translateY(var(--away, 140%)); opacity: 0; pointer-events: none; }

    @keyframes arrive { from { transform: scale(0.4); opacity: 0; } }
    @keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.5); } 70%, 100% { box-shadow: 0 0 0 12px rgba(139, 92, 246, 0); } }
    @keyframes nod { 0%, 86%, 100% { transform: none; } 90% { transform: translateY(-1.5px); } 94% { transform: none; } }
    @keyframes hop { 40% { transform: translateY(-2.5px); } }
    @media (prefers-reduced-motion: reduce) {
        a, a::after, .roof { animation: none !important; }
        a, .label { transition: none; }
    }
</style>
<div class="wrap">
    <a href="${home.href}" aria-label="Back to home page" title="Back to home page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path class="roof" d="M3 10.5 12 3l9 7.5"/>
            <path d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-5.5h4v5.5h3.5a1 1 0 0 0 1-1V9"/>
        </svg>
        <span class="label">Home</span>
    </a>
</div>`;

    // Follow the page's theme: its data-theme attribute if it has one, else the system setting.
    const wrap = shadow.querySelector(".wrap");
    const darkOS = matchMedia("(prefers-color-scheme: dark)");
    const paint = () => {
        const t = document.documentElement.dataset.theme;
        wrap.classList.toggle("dark", t ? t === "dark" : darkOS.matches);
    };
    paint();
    darkOS.addEventListener("change", paint);
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (mount) {
        host.style.cssText = "display:inline-flex;margin-right:14px;flex:0 0 auto";
        // The toolbar may be drawn (or redrawn) by the page's own script later: put the button back whenever it is missing.
        const place = () => {
            const el = !host.isConnected && document.querySelector(mount);
            if (el) el.prepend(host);
        };
        place();
        new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
        return;
    }

    const [v, h] = corner.split("-");
    host.style.cssText =
        `position:fixed;${v}:max(16px, env(safe-area-inset-${v}));${h}:max(16px, env(safe-area-inset-${h}));` +
        "display:block;z-index:2147483000";
    shadow.querySelector(".wrap").style.setProperty("--away", v === "top" ? "-140%" : "140%");
    document.body.append(host);

    // Out of the way while reading down a page; back as soon as the reader scrolls up.
    let lastY = scrollY;
    addEventListener("scroll", () => {
        const y = scrollY;
        if (Math.abs(y - lastY) < 8) return;
        shadow.querySelector(".wrap").classList.toggle("away", y > lastY && y > 120);
        lastY = y;
    }, { passive: true });
})();
