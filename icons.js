/* Our own icon art: heart-shaped moods + colourful objects. 48×48, no emoji, no outside images. */
(function () {
  const INK = "#4a1f3d", W = "#fff";
  const eye = (x, y = 21) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3" fill="${INK}"/><circle cx="${x + .8}" cy="${y - 1.1}" r="1" fill="#fff"/>`;
  const k = (d, w = 2.2, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shut = (x, y = 21) => k(`M${x - 3} ${y - 1}q3 3.6 6 0`), glad = (x, y = 21) => k(`M${x - 3} ${y + 1.2}q3-4.2 6 0`);
  const H = "M0 3.6C-4.6.6-4.2-3.4-1.8-3.4-.8-3.4 0-2.6 0-1.8 0-2.6.8-3.4 1.8-3.4 4.2-3.4 4.6.6 0 3.6z";
  const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="${H}" fill="${c}"/>`;
  const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-4 1.2-1.3 4-1 1.9.9 2.5 3.7 0 2.2-2.5 3.7-1.9.9-4-1-1.2-1.3z" fill="${c}" stroke="${c}" stroke-width=".8" stroke-linejoin="round"/>`;
  const two = f => f(17.2) + f(30.8);
  const blush = '<ellipse cx="12.8" cy="26" rx="3" ry="1.9" fill="#ff4d80" opacity=".42"/><ellipse cx="35.2" cy="26" rx="3" ry="1.9" fill="#ff4d80" opacity=".42"/>';
  const smile = k("M19.5 26q4.5 4.6 9 0"), grin = `<path d="M18.200 25.400h11.600c0 7.800-11.600 7.800-11.600 0z" fill="${INK}"/><path d="M20.900 30q3.100-2.200 6.200 0-3.100 2-6.200 0z" fill="#ff6f91"/>`;
  // key: [light, deep, face]
  const FACES = {
    love: ["#ffb3cf", "#ff5f98", two(x => heart(x, 21, 1.25, "#f0145a")) + grin],
    adore: ["#ffc4b8", "#ff7d86", two(x => glad(x)) + smile + heart(40, 8, 1.35, "#ff2d6f") + heart(8, 38, 1, "#ff2d6f")],
    happy: ["#ffe58f", "#ffb12b", two(x => eye(x)) + smile],
    calm: ["#bff3da", "#48c998", two(x => shut(x)) + smile],
    sleepy: ["#d3d6ff", "#8487f7", two(x => shut(x)) + `<ellipse cx="24" cy="28" rx="2" ry="2.500" fill="${INK}"/>` + k("M36 5h5.500l-5.500 6h5.500", 2.300, "#6a6cf0")],
    sick: ["#dff0a8", "#9cc93f", two(x => eye(x)) + k("M19.500 28.500q2.200-2 4.500 0t4.500 0") + '<g transform="rotate(-24 32 31)"><rect x="27" y="29.300" width="13" height="3.600" rx="1.800" fill="#fff"/><rect x="36" y="30.200" width="3.200" height="1.800" rx=".9" fill="#ff3b5c"/></g>'],
    sad: ["#c4e5ff", "#58a8f3", two(x => eye(x)) + k("M20 29.500q4-3.800 8 0") + '<path d="M34 24.500c2.400 3.200 2.900 6.200.2 6.700-2.800.2-2.900-3-.2-6.700z" fill="#2f8fee"/>'],
    angry: ["#ffb8a0", "#f8623f", two(x => eye(x, 22)) + k("M12.800 15.600l6.400 2.700M35.200 15.600l-6.400 2.700", 2.500) + k("M20.300 29q3.700-2.800 7.400 0")],
    plead: ["#e7ccff", "#b77bf0", two(x => `<circle cx="${x}" cy="21" r="4.100" fill="${INK}"/><circle cx="${x + 1.300}" cy="19.500" r="1.500" fill="#fff"/><circle cx="${x - 1.300}" cy="22.500" r=".9" fill="#fff"/>`) + k("M21.200 28.700q2.800-2.200 5.600 0")],
    excited: ["#ffd3a1", "#ff8a2b", two(x => star(x, 21, 1.050, "#fff6cf")) + grin],
    laugh: ["#ffe58f", "#ffa928", two(x => k(x < 24 ? "M14.300 18.500l5 2.500-5 2.500" : "M33.700 18.500l-5 2.500 5 2.500")) + grin + '<path d="M9.500 21.500c-2.600 1.500-3.700 4.200-1.600 5 2 .5 2.500-2.300 1.600-5zM38.500 21.500c2.600 1.500 3.700 4.200 1.600 5-2 .5-2.500-2.300-1.600-5z" fill="#3b9cf5"/>'],
    wow: ["#b7f0f2", "#35b6c9", two(x => eye(x, 20)) + k("M14.800 14.600q2.400-1.800 4.800-.4M33.200 14.600q-2.400-1.800-4.800-.4", 1.900) + `<ellipse cx="24" cy="28.700" rx="2.700" ry="3.500" fill="${INK}"/>`],
    yum: ["#ffd0dd", "#ff7fa5", eye(17.200) + k("M27.800 21.500q3-3.600 6 0") + k("M19 25.500q5 5 10 0") + '<path d="M25.500 28c.2 5.400 5.200 4.500 4.200-1.300z" fill="#f0245f"/>'],
    party: ["#ffc1ea", "#e85fc0", two(x => glad(x)) + grin]
  };
  const BODY = "M24 43.5C9.5 35 4 27.500 4 19.200 4 12 9.200 7 15.200 7 19 7 22.300 9 24 12 25.700 9 29 7 32.800 7 38.800 7 44 12 44 19.200 44 27.500 38.500 35 24 43.500z";
  const shine = '<ellipse cx="12.600" cy="12.200" rx="4.200" ry="2.300" fill="#fff" opacity=".65" transform="rotate(-34 12.600 12.200)"/>';
  const grads = [], G = (id, a, b) => { grads.push(`<radialGradient id="ag-${id}" cx=".34" cy=".22" r=".95"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`); return `url(#ag-${id})`; };
  const body = u => `<path d="${BODY}" fill="${u}" stroke="${u}" stroke-width="3" stroke-linejoin="round"/>${shine}`;
  const A = {};
  Object.keys(FACES).forEach(n => { const [a, b, f] = FACES[n]; A["m_" + n] = body(G(n, a, b)) + blush + f; });
  A.m_party += '<path d="M17.500 9 27-3.500 32.500 9.500q-7.500 2.500-15-.5z" transform="translate(-1 4) rotate(-6 24 6)" fill="#6d5cf5"/><circle cx="25" cy="1.800" r="2.300" fill="#ffd23d"/>' + '<circle cx="5" cy="9" r="1.500" fill="#ffd23d"/><circle cx="44" cy="7" r="1.500" fill="#3fd0a0"/><circle cx="42.500" cy="38" r="1.500" fill="#ffd23d"/>';
  // the plain heart is one flat shape, no shine
  A.m_heart = `<path d="${BODY}" fill="#ff375f" stroke="#ff375f" stroke-width="3" stroke-linejoin="round"/>`;
  A.m_blank = `<path d="${BODY}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-dasharray="4.500 4.500" stroke-linecap="round" opacity=".45"/>` + k("M24 17.500v10M19 22.500h10", 2.600, "currentColor").replace("/>", ' opacity=".45"/>');
  A.m_star = `<path d="M24 5.500l5.600 11.600 12.800 1.700-9.400 8.800 2.400 12.700L24 34.100 12.600 40.300 15 27.600 5.600 18.800l12.800-1.700z" fill="${G("star", "#ffe88a", "#ffab1f")}" stroke="url(#ag-star)" stroke-width="4" stroke-linejoin="round"/><ellipse cx="17.500" cy="18.500" rx="3.400" ry="1.700" fill="#fff" opacity=".7" transform="rotate(-38 17.500 18.500)"/>`;
  A.m_sparkle = `<path d="M21 7c1.700 10.500 5.200 14 15.500 15.700C26.200 24.400 22.700 28 21 38.500 19.300 28 15.800 24.400 5.500 22.700 15.800 21 19.300 17.500 21 7z" fill="${G("spark", "#ffe88a", "#ffb020")}" stroke="url(#ag-spark)" stroke-width="2.500" stroke-linejoin="round"/><path d="M37 28c.8 4.900 2.500 6.500 7 7.300-4.500.8-6.200 2.400-7 7.200-.8-4.800-2.500-6.400-7-7.200 4.500-.8 6.200-2.400 7-7.300z" fill="#ff7fb0"/><path d="M37.500 5c.5 3 1.500 4 4.500 4.500-3 .5-4 1.500-4.500 4.500-.5-3-1.500-4-4.500-4.500 3-.5 4-1.500 4.500-4.500z" fill="#a98bff"/>`;
  A.m_flower = [0, 72, 144, 216, 288].map(r => `<ellipse cx="24" cy="13.500" rx="7.600" ry="9" fill="${r ? "url(#ag-flower)" : G("flower", "#ffd3e6", "#ff85b5")}" transform="rotate(${r} 24 24.500)"/>`).join("") + '<circle cx="24" cy="24.500" r="6.300" fill="#ffc93d"/>' + `<circle cx="22" cy="24" r="1" fill="${INK}"/><circle cx="26" cy="24" r="1" fill="${INK}"/>` + k("M22.300 26.500q1.700 1.500 3.400 0", 1.200);
  A.m_like = `<rect x="6" y="21" width="9.500" height="20" rx="3.500" fill="#7c6cf5"/><path d="M18 22.500c4.500-3.500 6-8 6-13.500 0-4.500 7.500-4.500 7.500 2.500 0 3-.7 5.500-1.700 8h8.200c4.700 0 5.800 4.500 3.300 6.800 1.800 2 1.300 5-1.100 6.200 1 2.200 0 4.400-2.200 5.100.2 2.500-1.600 3.900-4.400 3.900H25c-3 0-5-.8-7-2z" fill="${G("like", "#ffe08a", "#ffb030")}"/>`;

  // colourful objects
  const O = {
    heartf: A.m_heart, heart: A.m_heart,
    hearts: heart(18, 26, 4.300, "#ff5c8d") + heart(34, 17, 2.900, "#ff9dbd"),
    cake: '<rect x="9" y="24" width="30" height="16" rx="4.500" fill="#ffb0ca"/><path d="M9 28.500q0-6.500 5.500-6.500h19q5.500 0 5.500 6.500c-2.500 3.600-5 3.600-7.500 0-2.500 3.600-5 3.600-7.500 0-2.500 3.600-5 3.600-7.500 0-2.500 3.600-5 3.600-7.500 0z" fill="#ff5c8a"/><rect x="22.400" y="12.500" width="3.200" height="9.500" rx="1.600" fill="#7c6cf5"/><path d="M24 4.500c3 3.500 2.800 6.500 0 6.500s-3-3 0-6.500z" fill="#ffae2b"/>',
    gift: '<rect x="9.500" y="22" width="29" height="19" rx="4.500" fill="#cdb8ff"/><rect x="7" y="15.500" width="34" height="9.500" rx="3.500" fill="#8b5cf6"/><rect x="21.200" y="15.500" width="5.600" height="25.500" fill="#ffc83d"/><path d="M24 15.500c-10 0-10.500-9-5.500-9 3.300 0 5.500 4.500 5.500 9zM24 15.500c10 0 10.500-9 5.500-9-3.300 0-5.500 4.500-5.500 9z" fill="#ffc83d"/>',
    cal: '<rect x="7.500" y="10" width="33" height="31" rx="7.500" fill="#ffc9da"/><path d="M7.500 17.500a7.500 7.500 0 0 1 7.500-7.500h18a7.500 7.500 0 0 1 7.500 7.500V20h-33z" fill="#ff4d7d"/><rect x="14.500" y="6" width="3.800" height="8" rx="1.900" fill="#8b3a5a"/><rect x="29.700" y="6" width="3.800" height="8" rx="1.900" fill="#8b3a5a"/>' + heart(24, 30.500, 2, "#ff4d7d"),
    mail: '<rect x="5.500" y="11.500" width="37" height="27" rx="6" fill="#ffb3ca"/><path d="M6.500 15.500c.4-2.700 2.600-4 5-4h25c2.400 0 4.600 1.300 5 4L27 27q-3 2.200-6 0z" fill="#ff7ba4"/><circle cx="24" cy="26.500" r="6" fill="#fff"/>' + heart(24, 27, 1.050, "#f0145a"),
    ring: '<circle cx="24" cy="30" r="11" fill="none" stroke="#ffbe3d" stroke-width="4.600"/><path d="M15.500 24.500a11 11 0 0 1 6-5" fill="none" stroke="#fff0b8" stroke-width="2" stroke-linecap="round"/><path d="M17.500 6h13l4 5.200L24 20 13.500 11.200z" fill="#7fd8ff"/><path d="M17.500 6h13l-2.500 5.200h-8zM20 11.200h8L24 20z" fill="#c9f0ff"/>',
    medal: '<path d="M15 26l-4 15 7.500-2.500L23 44l3-15zM33 26l4 15-7.500-2.500L25 44l-3-15z" fill="#8b5cf6"/><circle cx="24" cy="19" r="14" fill="#ffb92e"/><circle cx="24" cy="19" r="10" fill="#ffd970"/>' + heart(24, 19.500, 1.900, "#ff4d7d"),
    sparkle: A.m_sparkle, star: A.m_star,
    book: '<path d="M24 13C19 9 12 8.500 6 9.500a2 2 0 0 0-1.500 2V35a2 2 0 0 0 2.300 2C13 36 19 36.500 24 40z" fill="#ffb3cb"/><path d="M24 13c5-4 12-4.500 18-3.500a2 2 0 0 1 1.500 2V35a2 2 0 0 1-2.300 2C35 36 29 36.500 24 40z" fill="#ff8fb3"/>' + k("M10 17.500q5-.8 9.500 1.200M10 24q5-.8 9.500 1.200", 2, "#ff5f91") + heart(34, 23, 1.900, "#fff"),
    photo: '<rect x="12" y="7" width="30" height="27" rx="5" fill="#a98bff" transform="rotate(8 27 20)"/><rect x="6" y="12" width="32" height="29" rx="5" fill="#fff"/><rect x="9.500" y="15.500" width="25" height="19" rx="2.500" fill="#8fd8ff"/><circle cx="28" cy="21" r="3" fill="#ffd23d"/><path d="M9.500 32l7.500-8 5.500 5.500 3.500-3 8.500 7a2.500 2.500 0 0 1-2.500 1H12a2.500 2.500 0 0 1-2.500-2.500z" fill="#3fc78f"/>',
    bulb: '<path d="M24 5a14 14 0 0 0-8.500 25c1.800 1.500 2.500 3 2.500 5h12c0-2 .7-3.500 2.500-5A14 14 0 0 0 24 5z" fill="#ffd34d"/><path d="M15.500 17a9 9 0 0 1 6-6.500" fill="none" stroke="#fff6cf" stroke-width="2.600" stroke-linecap="round"/><rect x="18" y="35" width="12" height="4" rx="2" fill="#8b7bd8"/><rect x="20" y="40" width="8" height="3.500" rx="1.750" fill="#6d5cc0"/>' + heart(24, 22, 1.500, "#ff7a3d"),
    hourglass: '<path d="M14 9h20c0 9-6 10-6 15s6 6 6 15H14c0-9 6-10 6-15s-6-6-6-15z" fill="#a9defc"/><path d="M17.500 15h13c-1.500 3.500-5 5-6.500 8-1.500-3-5-4.500-6.500-8zM17 39c1-5 5-7 7-7s6 2 7 7z" fill="#ff9d5c"/><rect x="10.500" y="5" width="27" height="5" rx="2.500" fill="#8b5cf6"/><rect x="10.500" y="38" width="27" height="5" rx="2.500" fill="#8b5cf6"/>',
    question: '<path d="M10 8h28a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H25l-8.500 7v-7H10a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5z" fill="#8b7bff"/>' + k("M19.500 18.500a4.700 4.700 0 1 1 6.500 4.400c-1.500.7-2 1.500-2 3", 3.200, "#fff") + '<circle cx="24" cy="30.500" r="2" fill="#fff"/>',
    music: '<path d="M18 11l22-4.500v7L18 18z" fill="#ff5c8d"/><rect x="16" y="11" width="4" height="25" rx="2" fill="#ff5c8d"/><rect x="36" y="7" width="4" height="25" rx="2" fill="#ff5c8d"/><ellipse cx="13.500" cy="36" rx="6.500" ry="5.300" fill="#ff8fb3"/><ellipse cx="33.500" cy="32" rx="6.500" ry="5.300" fill="#ff8fb3"/>',
    chart: '<rect x="7" y="25" width="9" height="16" rx="3" fill="#7fd8ff"/><rect x="19.500" y="16" width="9" height="25" rx="3" fill="#8b7bff"/><rect x="32" y="7" width="9" height="34" rx="3" fill="#ff5c8d"/>',
    bowl: k("M17 5q-3 3 0 6t0 6M24 5q-3 3 0 6t0 6M31 5q-3 3 0 6t0 6", 2.600, "#ffc2a3") + '<path d="M5 22h38c0 11-7 19-19 19S5 33 5 22z" fill="#ff6f61"/><rect x="4" y="19.500" width="40" height="5.500" rx="2.750" fill="#ffd0a8"/><path d="M12 30a13 13 0 0 0 5 6" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".6"/>',
    ban: '<circle cx="24" cy="24" r="18" fill="#ff6b5e"/><path d="M16 16l16 16M32 16 16 32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    repeat: '<circle cx="24" cy="24" r="18" fill="#3fc99a"/>' + k("M15 23a9 9 0 0 1 15.500-5.500l2 2M33 25a9 9 0 0 1-15.500 5.500l-2-2M33 13.500v6.500h-6.500M15 34.500V28h6.500", 3.200, "#fff"),
    weather: '<circle cx="31" cy="17" r="9" fill="#ffc83d"/>' + k("M31 3v2.500M42 7.500l-1.800 1.800M45.500 18H43", 2.600, "#ffc83d") + '<path d="M13.500 39a8.500 8.500 0 0 1-.8-17A11.500 11.500 0 0 1 34 24.500a7.300 7.300 0 0 1-.5 14.500z" fill="#9cc8fa"/>',
    ruler: '<g transform="rotate(-42 24 24)"><rect x="3" y="15.500" width="42" height="17" rx="4" fill="#ffc83d"/>' + k("M10 16v6M16.500 16v8.500M23 16v6M29.500 16v8.500M36 16v6", 2.400, "#b56b00") + "</g>",
    note: '<path d="M8 12a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v18L29 41H13a5 5 0 0 1-5-5z" fill="#ffe08a"/><path d="M29 41v-7a4 4 0 0 1 4-4h7z" fill="#ffbe3d"/>' + k("M15 17h18M15 24h12", 2.600, "#c98a1b"),
    doc: '<rect x="9" y="5" width="30" height="38" rx="6" fill="#ffc9da"/>' + heart(24, 15.500, 1.900, "#ff4d7d") + k("M16 25.500h16M16 31h16M16 36.500h9", 2.600, "#ff7fa6"),
    user: '<circle cx="24" cy="16" r="9.500" fill="#ffc6a8"/><path d="M14 15c0-14 20-14 20 0-4-1-7-3-9-5-2 3-6 5-11 5z" fill="#6b3f5e"/><path d="M6 42c0-10 8-14.500 18-14.500S42 32 42 42z" fill="#8b7bff"/>' + heart(24, 36, 1.500, "#fff"),
    save: '<path d="M8 13a5 5 0 0 1 5-5h20l7 7v20a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill="#6f8bff"/><rect x="15" y="8" width="16" height="10" rx="2" fill="#dbe3ff"/><rect x="14" y="24" width="20" height="16" rx="3" fill="#fff"/>' + heart(24, 32, 1.700, "#ff4d7d"),
    key: '<circle cx="16" cy="18" r="11" fill="#ffc23d"/><circle cx="16" cy="18" r="4.300" fill="#a86400"/><path d="M23 22l19 18.500-3 3-4-1-1.500-4-4-1-1-4.500-9-8z" fill="#ffc23d"/>',
    link: '<g transform="rotate(-38 24 24)" fill="none" stroke-width="5.500"><rect x="4" y="16" width="22" height="16" rx="8" stroke="#ff5c8d"/><rect x="22" y="16" width="22" height="16" rx="8" stroke="#a98bff"/></g>',
    lock: '<path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#b9a7e8" stroke-width="5"/><rect x="8.500" y="20" width="31" height="22" rx="7" fill="#ffc23d"/>' + heart(24, 31.500, 2, "#a35a00"),
    flame: '<path d="M25 3c2 8 14 12 14 25a15 15 0 0 1-30 0c0-6 3-9 5-13 2 1 3 3 3.500 5C21 16 24 11 25 3z" fill="#ff7a2e"/><path d="M24.500 22c1.500 5 7 6.500 7 12.500a7.500 7.500 0 0 1-15 0c0-5 6-7 8-12.500z" fill="#ffd34d"/>',
    hand: '<g transform="rotate(14 24 26)"><rect x="12" y="10" width="6" height="22" rx="3" fill="#ffcf8a"/><rect x="18.500" y="5" width="6" height="26" rx="3" fill="#ffcf8a"/><rect x="25" y="6.500" width="6" height="25" rx="3" fill="#ffcf8a"/><rect x="31.500" y="11" width="6" height="20" rx="3" fill="#ffcf8a"/><path d="M12 25h25.500v4c0 9-5 14-12 14-6 0-9.500-3-12-8L7.500 25c-1.700-3.500 2.500-5.500 4.500-2.500z" fill="#ffcf8a"/></g>' + heart(26, 32, 2, "#ff5c8d"),
    bot: k("M24 4.500V11", 3, "#a98bff") + '<circle cx="24" cy="5" r="3" fill="#ff5c8d"/><rect x="2.500" y="20" width="6" height="11" rx="3" fill="#a98bff"/><rect x="39.500" y="20" width="6" height="11" rx="3" fill="#a98bff"/><rect x="6.500" y="10.500" width="35" height="31" rx="11" fill="#c5b3ff"/><rect x="11" y="16" width="26" height="20" rx="8" fill="#fff"/>' + heart(18.500, 24, 1.050, "#f0145a") + heart(29.500, 24, 1.050, "#f0145a") + k("M20.500 29.500q3.500 3 7 0"),
    pin: '<path d="M24 45C14 34 8.500 27 8.500 19.500a15.500 15.500 0 0 1 31 0C39.500 27 34 34 24 45z" fill="#ff4d7d"/><circle cx="24" cy="19.500" r="7.500" fill="#fff"/>' + heart(24, 20, 1.350, "#ff4d7d"),
    chat: '<path d="M10 7h28a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H24l-9 7.500V35h-5a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z" fill="#ff7ba4"/><circle cx="15.500" cy="21" r="2.700" fill="#fff"/><circle cx="24" cy="21" r="2.700" fill="#fff"/><circle cx="32.500" cy="21" r="2.700" fill="#fff"/>',
    moon: '<path d="M40 28.500A17.500 17.500 0 1 1 20 7.500a14 14 0 0 0 20 21z" fill="#ffd34d"/>' + star(35, 13, 1.100, "#a98bff") + `<circle cx="17" cy="26" r="1.500" fill="${INK}"/>` + k("M16.500 31.500q2.500 2 5 .5", 1.800),
    smile: A.m_happy
  };
  Object.assign(A, O);
  window.ART = A;
  window.artSvg = n => A[n] ? `<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${A[n]}</svg>` : "";
  // one shared set of colours for every icon on the page
  const put = () => { const d = document.createElement("div"); d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${grads.join("")}</defs></svg>`; document.body.prepend(d.firstChild); };
  document.body ? put() : addEventListener("DOMContentLoaded", put);
})();
