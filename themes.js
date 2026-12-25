'use strict';

// Run before the stylesheet so even the first paint uses the selected palette.
const editions = (() => {
    function edition(name, colors, finish, light, motif) {
        const [base, panel, text, muted, accent, edge, glow, foil] = colors.split(' ').map(hex => '#' + hex);
        return {name, tokens: {base, panel, text, muted, accent, edge, glow, foil, finish, light}, motif};
    }

    const all = [
        edition('Obsidian Gold', '0b0a09 171410 fbf4e5 c6beb1 eac17c 493925 513312 f9e2b9',
            'saturate(.74)', 'ellipse 49% 67% at 78% 43%', 'meridian'),
        edition('Royal Emerald', '041c18 0b3027 f6f3df c2d7ca e4ca8c 36574b 0b5742 ffeac1',
            'saturate(.46) hue-rotate(8deg)', 'ellipse 63% 85% at 91% 14%', 'petals'),
        edition('Midnight Sapphire', '050f26 0a1d3e f1f6ff b7c9e4 8dbdff 274570 123f80 c7e3ff',
            'saturate(.39) hue-rotate(182deg) brightness(1.2)', 'ellipse 57% 56% at 69% 55%', 'compass'),
        edition('Imperial Crimson', '22070f 370c18 fff1e5 e3bfc2 e2b375 63333b 771832 f3d5ab',
            'saturate(.68) hue-rotate(-12deg)', 'ellipse 45% 88% at 78% 6%', 'quatrefoil'),
        edition('Amethyst Noir', '160d20 281831 f8edff d5bfdc d3a8f2 51375f 593272 f3dbff',
            'saturate(.36) hue-rotate(235deg) brightness(1.16)', 'ellipse 45% 67% at 73% 67%', 'prism'),
        edition('Graphite Platinum', '1a1d20 262b30 f8f7f4 ced1d3 e1ded6 4c5258 515960 ffffff',
            'grayscale(.9) contrast(1.13)', 'ellipse 66% 90% at 91% 0%', 'grid'),
        edition('Royal Bronze', '1b100a 301e14 ffeada dcc3af e7a475 60402d 774023 f8c89f',
            'saturate(.68) hue-rotate(-9deg) brightness(.91)', 'ellipse 64% 53% at 90% 65%', 'sundial'),
    ];
    const key = 'pfa.edition';
    let current;

    function preview(index) {
        const {tokens, motif} = all[index];
        const root = document.documentElement;
        for (const [token, value] of Object.entries(tokens)) root.style.setProperty('--' + token, value);
        root.dataset.motif = motif;
        document.querySelector('meta[name=theme-color]').content = tokens.base;
    }

    function select(index) {
        current = index;
        preview(index);
        try {
            localStorage.setItem(key, all[index].name);
        } catch {
            try { sessionStorage.setItem(key, all[index].name); } catch { /* Storage disabled */ }
        }
    }

    function random() {
        const options = all.map((_, i) => i).filter(i => i !== current);
        select(options[Math.floor(Math.random() * options.length)]);
    }

    let previous;
    try {
        previous = localStorage.getItem(key) ?? sessionStorage.getItem(key);
    } catch {
        try { previous = sessionStorage.getItem(key); } catch { /* Storage disabled */ }
    }
    // Older builds saved numeric indices, with Royal Bronze at index 7.
    current = all.findIndex(theme => theme.name === previous);
    if (current < 0 && /^[0-5]$/.test(previous)) current = Number(previous);
    if (previous === '7') current = 6;
    random();
    return {all, preview, select, random, get current() { return current; }};
})();
