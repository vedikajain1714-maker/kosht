/* Kosht 2.0 — icons and illustrations (inline SVG, no external assets) */
(function () {
  const s = (inner, vb = "0 0 24 24") =>
    `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICONS = {
    home: s('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    bell: s('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    megaphone: s('<path d="m3 11 15-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
    chat: s('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'),
    check: s('<path d="m5 12 5 5L20 7"/>'),
    left: s('<path d="m15 18-6-6 6-6"/>'),
    right: s('<path d="m9 18 6-6-6-6"/>'),
    arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    x: s('<path d="M18 6 6 18M6 6l12 12"/>'),
    camera: s('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>'),
    image: s('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
    trash: s('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
    wallet: s('<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5"/>'),
    list: s('<path d="M9 6h12M9 12h12M9 18h12"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>'),
    smile: s('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>'),
    users: s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    userplus: s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
    calendar: s('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    wrench: s('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>'),
    broom: s('<path d="m13 11 8-8M9.5 9.5 14.5 14.5M4 21c4 0 7-1 9-3l-6-6c-2 2-3 5-3 9z"/>'),
    guest: s('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/><path d="M19 3l1 1.5L21.5 5 20 6l-.5 1.5L18 6l-1.5-1L18 4z" fill="currentColor"/>'),
    send: s('<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
    search: s('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    settings: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    shield: s('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    lock: s('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    info: s('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
    alert: s('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
    history: s('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>'),
    edit: s('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    logout: s('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    copy: s('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    download: s('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
    sparkle: s('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/>'),
    flag: s('<path d="M4 22V4s1-1 4-1 5 2 8 2 4-1 4-1v11s-1 1-4 1-5-2-8-2-4 1-4 1"/>'),
    help: s('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
    thumbs: s('<path d="M7 10v12M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.5 22H7V10l4-8a3 3 0 0 1 4 3.9z"/>'),
    rupee: s('<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/>'),
    cart: s('<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>'),
    wifi: s('<path d="M5 12.6a10 10 0 0 1 14 0M8.5 16.1a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 20 0M12 20h.01"/>'),
    bolt: s('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>'),
    sofa: s('<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0z"/><path d="M4 18v2M20 18v2"/>'),
    help2: s('<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>'),
    moon: s('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>'),
    eye: s('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
    heart: s('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>'),
    building: s('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>'),
    filter: s('<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>'),
    pin: s('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
    repeat: s('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  };
  const icon = (n) => ICONS[n] || ICONS.info;

  /* ---------- logo: the "o" is a location pin made of four swirling blades around a ring ---------- */
  // Redrawn from the brand logo image; replace with the exported Figma SVG when available.
  const MARK = (() => {
    const cx = 20, cy = 20, pt = (r, d) => { const a = (d * Math.PI) / 180; return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`; };
    const blade = `M${pt(17.5, -112)} A17.5 17.5 0 0 1 ${pt(17.5, -26)} A3.5 3.5 0 0 1 ${pt(10.6, -32)} Q${pt(10.2, -86)} ${pt(17.5, -112)}Z`;
    return `${[0, 90, 180, 270].map((r) => `<path d="${blade}" transform="rotate(${r} ${cx} ${cy})"/>`).join("")}
      <circle cx="${cx}" cy="${cy}" r="5.6" fill="none" stroke="currentColor" stroke-width="3.6"/>
      <path d="M12.6 40.2 Q20 43.2 27.4 40.2 L20.9 49.4 Q20 50.6 19.1 49.4Z"/>`;
  })();
  const shell = (fill = "currentColor") => `<svg class="mark" viewBox="0 0 40 51" aria-hidden="true" style="color:${fill}" fill="currentColor">${MARK}</svg>`;
  const logo = () => `<span class="logo" aria-label="Kosht">k${shell()}sht</span>`;

  /* ---------- face parts ---------- */
  const eyes = (cx, cy, gap, r = 2.4, c = "#1F2D33") =>
    `<circle cx="${cx - gap}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${cx + gap}" cy="${cy}" r="${r}" fill="${c}"/>`;
  const smile = (cx, cy, w) =>
    `<path d="M${cx - w} ${cy} Q${cx} ${cy + w * 0.9} ${cx + w} ${cy}" stroke="#1F2D33" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const cheeks = (cx, cy, gap) =>
    `<circle cx="${cx - gap}" cy="${cy}" r="3" fill="#FF8FA3" opacity=".55"/><circle cx="${cx + gap}" cy="${cy}" r="3" fill="#FF8FA3" opacity=".55"/>`;
  const face = (cx = 50, cy = 52) => eyes(cx, cy - 4, 9) + smile(cx, cy + 5, 7) + cheeks(cx, cy + 3, 15);

  /* ---------- 9 vibe characters ---------- */
  const star = (cx, cy, R, r, n) => {
    let p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI / n) * i - Math.PI / 2, rad = i % 2 ? r : R;
      p.push((cx + rad * Math.cos(a)).toFixed(1) + "," + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return p.join(" ");
  };
  const VIBES = [
    { id: "square", name: "Square", color: "#E8774A", draw: (c) => `<rect x="18" y="18" width="64" height="64" rx="10" fill="${c}"/>${face()}` },
    { id: "circle", name: "Circle", color: "#6E9BEA", draw: (c) => `<circle cx="50" cy="50" r="34" fill="${c}"/>${face()}` },
    { id: "sun", name: "Sun", color: "#F5C142", draw: (c) => `<polygon points="${star(50, 50, 40, 30, 12)}" fill="${c}"/><circle cx="50" cy="50" r="27" fill="${c}"/>${face()}` },
    { id: "star", name: "Star", color: "#F28DB2", draw: (c) => `<polygon points="${star(50, 53, 40, 19, 5)}" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>${eyes(50, 52, 7, 2.2)}${smile(50, 59, 5)}` },
    { id: "triangle", name: "Triangle", color: "#9B7FE0", draw: (c) => `<path d="M50 14 L86 80 Q88 84 84 84 L16 84 Q12 84 14 80 Z" fill="${c}"/>${eyes(50, 58, 8)}${smile(50, 67, 6)}` },
    { id: "splat", name: "Splat", color: "#5DBB7A", draw: (c) => `<path d="M50 14c8 0 9 10 16 8s13 2 11 10 6 10 3 17 2 14-6 16-8 10-15 9-11 6-17 1-14-1-15-9-9-10-6-17-5-12 2-16 6-12 13-12 9-7 17-7z" fill="${c}"/>${face()}` },
    { id: "flower", name: "Flower", color: "#4FA8C9", draw: (c) => `${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="50" cy="24" r="17" fill="${c}" transform="rotate(${a} 50 50)"/>`).join("")}<circle cx="50" cy="50" r="24" fill="${c}"/>${face()}` },
    { id: "heart", name: "Heart", color: "#EE6B7B", draw: (c) => `<path d="M50 84 C20 64 12 46 18 32 c6-13 24-15 32-2 c8-13 26-11 32 2 c6 14-2 32-32 52z" fill="${c}"/>${eyes(50, 46, 9)}${smile(50, 55, 7)}` },
    { id: "hexagon", name: "Hexagon", color: "#7CC4A4", draw: (c) => `<polygon points="${star(50, 50, 36, 36, 3).split(" ").map((p, i) => p).join(" ")}" fill="none"/><polygon points="50,14 82,32 82,68 50,86 18,68 18,32" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>${face()}` },
  ];
  const vibeSvg = (id) => {
    const v = VIBES.find((x) => x.id === id) || VIBES[1];
    return `<svg class="vibe" viewBox="0 0 100 100" role="img" aria-label="${v.name} character">${v.draw(v.color)}</svg>`;
  };

  /* ---------- 7 moods (Vibe Check) ---------- */
  const B = "#1F2D33";
  const moodBase = (body, extra = "") =>
    `<svg viewBox="0 0 120 120" aria-hidden="true">${extra}${body}</svg>`;
  const ball = (fill = "var(--color-mood)", wobble = false) =>
    wobble
      ? `<path d="M60 18c10 0 12 6 20 6s12 8 14 16 6 14 2 22 0 16-8 20-12 10-22 10-14 4-22-2-16-6-18-14-6-14-2-22 0-16 8-20 12-10 22-10z" fill="${fill}" stroke="#7FA3E0" stroke-width="2" stroke-dasharray="5 5"/>`
      : `<circle cx="60" cy="62" r="44" fill="${fill}"/>`;
  const MOODS = [
    { id: "good", name: "Good vibes", svg: () => moodBase(ball() + `<circle cx="46" cy="56" r="4" fill="${B}"/><circle cx="74" cy="56" r="4" fill="${B}"/><path d="M46 72 Q60 84 74 72" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/>${cheeks(60, 68, 24)}`) },
    { id: "cloudy", name: "Cloudy Feels", svg: () => moodBase(ball() + `<circle cx="46" cy="60" r="4" fill="${B}"/><circle cx="74" cy="60" r="4" fill="${B}"/><path d="M48 80 Q60 72 72 80" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/>`, `<g fill="#fff" stroke="#B9CBE8" stroke-width="2"><path d="M70 30a10 10 0 0 1 19-3 8 8 0 0 1 9 12H70a6 6 0 0 1 0-9z"/></g>`) },
    { id: "meh", name: "Meh Mood", svg: () => moodBase(ball("var(--color-mood)", true) + `<path d="M42 58h10M68 58h10" stroke="${B}" stroke-width="4" stroke-linecap="round"/><path d="M48 78h24" stroke="${B}" stroke-width="4" stroke-linecap="round"/>`) },
    { id: "ecstatic", name: "Ecstatic", svg: () => moodBase(ball() + `<path d="M40 58 q6-8 12 0M68 58 q6-8 12 0" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 70 Q60 96 78 70 Z" fill="${B}"/><path d="M50 82 Q60 90 70 82" fill="#FF8FA3"/>${cheeks(60, 68, 27)}`) },
    { id: "angry", name: "I'm Angry", svg: () => moodBase(ball() + `<path d="M38 48l14 6M82 48l-14 6" stroke="${B}" stroke-width="4" stroke-linecap="round"/><circle cx="47" cy="61" r="4" fill="${B}"/><circle cx="73" cy="61" r="4" fill="${B}"/><path d="M47 82 Q60 72 73 82" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/>`) },
    { id: "moon", name: "Moon Time", svg: () => moodBase(ball() + `<path d="M40 60 q6 6 12 0M68 60 q6 6 12 0" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M52 78 Q60 82 68 78" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/>`, `<path d="M88 14a12 12 0 1 0 14 16 10 10 0 0 1-14-16z" fill="#F5C142"/>`) },
    { id: "ugh", name: "Ughhhh", svg: () => moodBase(ball() + `<path d="M40 54l10 6-10 6M80 54l-10 6 10 6" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 82 q4-6 8 0 t8 0 t8 0 t8 0" stroke="${B}" stroke-width="4" fill="none" stroke-linecap="round"/>`) },
  ];

  /* ---------- isometric rooms ---------- */
  const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);
  const P = (x, y, z, k = 13, ox = 160, oy = 70) => [ox + (x - y) * C * k, oy + (x + y) * S * k - z * k];
  const poly = (pts, fill) => `<polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${fill}"/>`;
  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("");
  };
  const box = (x, y, z, w, d, h, col) => {
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    return { k: x + y + z * 0.01, svg: poly(left, shade(col, 0.82)) + poly(right, shade(col, 0.68)) + poly(top, col) };
  };
  const ROOMS = {
    living: { name: "Living room", wall: "#F6E3CF", floor: "#E9C9A6", items: [
      [1, 1, 0, 6, 5, 0.1, "#9DC7D3"], // rug
      [0.3, 1.5, 0, 1.6, 5, 1.2, "#0085A0"], [0.3, 1.5, 1.2, 0.6, 5, 1.2, "#0A6E85"], // sofa
      [3.2, 2.6, 0, 2.4, 2.2, 0.8, "#C88B5A"], // table
      [3.6, 3, 0.8, 0.6, 0.6, 0.5, "#E8774A"], // mug/vase
      [7.4, 0.3, 0, 1.5, 1.5, 1.4, "#B5774A"], [7.6, 0.5, 1.4, 1.1, 1.1, 1.8, "#5DBB7A"], // plant
      [3, 0.1, 0, 3.4, 0.9, 1.4, "#8B6A50"], [3.2, 0.1, 1.4, 3, 0.3, 2, "#2B3A40"], // tv unit
    ] },
    bedroom: { name: "Bedroom", wall: "#E7E4F7", floor: "#D9C2E8", items: [
      [0.4, 0.4, 0, 4, 6, 0.9, "#B9A3E3"], [0.4, 0.4, 0.9, 4, 6, 0.4, "#FFFFFF"], [0.6, 0.6, 1.3, 1.6, 2.4, 0.4, "#F28DB2"], [0.6, 3.3, 1.3, 1.6, 2.4, 0.4, "#F28DB2"],
      [5.4, 0.3, 0, 1.4, 1.4, 1.2, "#C88B5A"], [5.8, 0.7, 1.2, 0.6, 0.6, 1, "#F5C142"],
      [7.6, 0.2, 0, 2, 2.6, 4.6, "#E9E2DA"], [7.6, 1.5, 0, 2, 0.05, 4.6, "#C9BFB4"],
      [4.6, 6, 0, 3, 3, 0.08, "#9DC7D3"],
    ] },
    kitchen: { name: "Kitchen", wall: "#E3F1EC", floor: "#C9DDD5", items: [
      [0.2, 0.2, 0, 1.6, 7, 2.2, "#FFFFFF"], [0.2, 0.2, 2.2, 1.6, 7, 0.25, "#8B6A50"],
      [1.8, 0.2, 0, 4.4, 1.6, 2.2, "#FFFFFF"], [1.8, 0.2, 2.2, 4.4, 1.6, 0.25, "#8B6A50"],
      [2.6, 0.4, 2.45, 1.4, 1.1, 0.12, "#2B3A40"], [0.5, 3.6, 2.45, 1, 1.4, 0.3, "#9DB3BB"],
      [7, 0.2, 0, 2, 2, 5, "#DDE6EA"],
      [4, 4.5, 0, 2.6, 2.2, 2, "#C88B5A"], [4.6, 5, 2, 0.7, 0.7, 0.6, "#E8774A"],
    ] },
    bathroom: { name: "Bathroom", wall: "#E2F1F8", floor: "#BCDCE8", items: [
      [0.2, 0.2, 0, 2.6, 5.4, 1.5, "#FFFFFF"], [0.5, 0.5, 1.5, 2, 4.8, 0.05, "#7FC6DD"],
      [4.6, 0.2, 0, 2.2, 1.6, 2, "#F7F2EB"], [4.9, 0.4, 2, 1.6, 1.2, 0.2, "#FFFFFF"],
      [7.6, 0.4, 0, 1.6, 1.8, 1.2, "#FFFFFF"], [7.6, 0.2, 1.2, 1.6, 0.6, 1.4, "#FFFFFF"],
      [4.4, 4.6, 0, 3, 2, 0.06, "#F28DB2"],
    ] },
  };
  const room = (id) => {
    const r = ROOMS[id] || ROOMS.living, N = 10;
    let out = "";
    out += poly([P(0, 0, 0), P(0, N, 0), P(0, N, 6), P(0, 0, 6)], shade(r.wall, 0.94)); // left wall
    out += poly([P(0, 0, 0), P(N, 0, 0), P(N, 0, 6), P(0, 0, 6)], r.wall); // right wall
    out += poly([P(0, 0, 0), P(N, 0, 0), P(N, N, 0), P(0, N, 0)], r.floor); // floor
    // window on right wall
    out += poly([P(4, 0, 2.8), P(7, 0, 2.8), P(7, 0, 5), P(4, 0, 5)], "#BFE3F0");
    out += poly([P(5.45, 0, 2.8), P(5.55, 0, 2.8), P(5.55, 0, 5), P(5.45, 0, 5)], "#FFFFFF");
    // frame on left wall
    out += poly([P(0, 6, 3), P(0, 8.5, 3), P(0, 8.5, 4.8), P(0, 6, 4.8)], "#F5C142");
    out += poly([P(0, 6.3, 3.3), P(0, 8.2, 3.3), P(0, 8.2, 4.5), P(0, 6.3, 4.5)], "#E8774A");
    const boxes = r.items.map((a) => box(...a)).sort((a, b) => a.k - b.k);
    out += boxes.map((b) => b.svg).join("");
    return `<svg viewBox="0 0 320 250" role="img" aria-label="${r.name} illustration"><rect width="320" height="250" rx="20" fill="var(--color-pale-blue)"/>${out}</svg>`;
  };

  /* ---------- onboarding illustrations ---------- */
  const person = (x, skin, hair, top, bottom, armsUp, flip = 1) => `
    <g transform="translate(${x} 0) scale(${flip} 1)">
      <path d="M-14 250 l4-70 h20 l4 70" fill="${bottom}"/>
      <rect x="-20" y="250" width="16" height="8" rx="4" fill="#2B3A40"/><rect x="4" y="250" width="16" height="8" rx="4" fill="#2B3A40"/>
      <path d="M-22 186 q-2-56 22-58 q24 2 22 58 z" fill="${top}"/>
      ${armsUp
        ? `<path d="M-18 140 l-22 -46" stroke="${skin}" stroke-width="10" stroke-linecap="round"/><path d="M18 140 l20 -44" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`
        : `<path d="M-18 140 l-10 44" stroke="${skin}" stroke-width="10" stroke-linecap="round"/><path d="M18 140 l10 44" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>`}
      <rect x="-5" y="112" width="10" height="16" fill="${skin}"/>
      <circle cx="0" cy="98" r="20" fill="${skin}"/>
      <path d="M-21 98 q0-26 21-26 q24 0 22 30 q-6-14-20-16 q-14 2-23 12z" fill="${hair}"/>
      <path d="M18 94 q14 20 4 46" stroke="${hair}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="-7" cy="100" r="2" fill="#1F2D33"/><circle cx="7" cy="100" r="2" fill="#1F2D33"/>
      <path d="M-6 108 q6 6 12 0" stroke="#1F2D33" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>`;
  const confetti = () =>
    [[40, 40, "#E8774A"], [260, 30, "#0085A0"], [70, 110, "#F5C142"], [240, 100, "#F28DB2"], [150, 20, "#5DBB7A"], [30, 170, "#9B7FE0"], [280, 160, "#E8774A"]]
      .map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="10" height="5" rx="2" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join("");
  const ILLUS = {
    celebrate: () => `<svg viewBox="0 0 300 280" role="img" aria-label="Two flatmates celebrating">${confetti()}
      <ellipse cx="150" cy="262" rx="110" ry="10" fill="#E8DDD2"/>
      ${person(105, "#C98B62", "#2B1E1A", "#0085A0", "#2B3A40", true)}
      ${person(195, "#8D5B3E", "#1A1210", "#E8774A", "#6E9BEA", true, -1)}</svg>`,
    rocket: () => `<svg viewBox="0 0 300 280" role="img" aria-label="Rocket taking off">
      <circle cx="150" cy="140" r="110" fill="#EADCF3"/>
      ${[[60, 60], [240, 70], [80, 220], [230, 210], [150, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9B7FE0"/>`).join("")}
      <g transform="rotate(35 150 140)">
        <path d="M150 40 q40 40 30 130 h-60 q-10-90 30-130z" fill="#F4F0FB"/>
        <path d="M150 40 q18 18 26 46 h-52 q8-28 26-46z" fill="#E8774A"/>
        <circle cx="150" cy="112" r="16" fill="#6E9BEA" stroke="#F4F0FB" stroke-width="6"/>
        <path d="M120 150 l-24 34 l28-6z M180 150 l24 34 l-28-6z" fill="#9B7FE0"/>
        <path d="M134 172 q16 50 32 0z" fill="#F5C142"/><path d="M142 172 q8 30 16 0z" fill="#E8774A"/>
      </g></svg>`,
    house: () => `<svg viewBox="0 0 300 280" role="img" aria-label="Flatmates outside their shared home">
      <ellipse cx="150" cy="262" rx="130" ry="10" fill="#E8DDD2"/>
      <path d="M150 30 L270 120 H30 Z" fill="#E8774A"/><rect x="50" y="120" width="200" height="140" fill="#F6E3CF"/>
      <rect x="128" y="180" width="44" height="80" rx="4" fill="#0085A0"/><circle cx="163" cy="222" r="3" fill="#F5C142"/>
      <rect x="70" y="146" width="40" height="36" rx="4" fill="#BFE3F0"/><rect x="190" y="146" width="40" height="36" rx="4" fill="#BFE3F0"/>
      <g transform="translate(0 30) scale(.8) translate(20 60)">${person(40, "#C98B62", "#2B1E1A", "#9B7FE0", "#2B3A40", false)}</g>
      <g transform="translate(0 30) scale(.8) translate(300 60)">${person(40, "#8D5B3E", "#1A1210", "#5DBB7A", "#6E9BEA", false, -1)}</g>
    </svg>`,
    welcome: () => `<svg viewBox="0 0 300 280" role="img" aria-label="The Kosht mark"><circle cx="150" cy="140" r="100" fill="#FDE8D7"/><g transform="translate(100 66) scale(2.5)" fill="#0085A0" style="color:#0085A0">${MARK}</g></svg>`,
  };

  const wave = (fill = "var(--color-teal)", flip = false) =>
    `<svg class="wave" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true" ${flip ? 'style="transform:scaleY(-1)"' : ""}>
      <path d="M0 40 C60 10 110 10 170 34 S290 70 400 30 V110 H0Z" fill="${fill}" opacity=".35"/>
      <path d="M0 60 C70 30 130 40 200 60 S320 80 400 50 V110 H0Z" fill="${fill}"/></svg>`;

  window.KoshtArt = { icon, logo, shell, VIBES, vibeSvg, MOODS, room, ROOMS, ILLUS, wave };
})();
