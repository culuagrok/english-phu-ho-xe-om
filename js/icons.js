/* Hình tự vẽ, có màu, viền đậm. Không lấy từ thư viện, không ảnh ngoài. */
(function () {
  "use strict";
  var K = "#2a211b";
  var SW = ' stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  var c = {
    y: "#f6b416", yd: "#d99a06", yl: "#ffe27a", o: "#ef7d22", r: "#d8402f", rd: "#a83224",
    b: "#2f6fd1", bl: "#7fb0ee", sky: "#bfe3f8", g: "#3f9b4b", gl: "#9ed38a", br: "#8a5a33",
    w: "#cf9256", wl: "#ebc28e", gy: "#8d8a86", lg: "#d8d4ce", wh: "#ffffff", sa: "#e8c47f",
    bk: "#c65a32", bkl: "#de8159", bkd: "#9c4426", cr: "#f6e7c8", dk: "#3d3a37", sk: "#f1c597",
    wa: "#5aa9ec", pk: "#e85d9a", mo: "#9a6b43"
  };
  function svg(inner) {
    return '<svg viewBox="0 0 64 64" width="96" height="96" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }
  function P(d, f) {
    return '<path d="' + d + '" fill="' + (f || "none") + '"' + SW + "/>";
  }
  function R(x, y, w, h, f, rx) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : "") + ' fill="' + (f || "none") + '"' + SW + "/>";
  }
  function C(x, y, r, f) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || "none") + '"' + SW + "/>";
  }
  function E(x, y, rx, ry, f) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (f || "none") + '"' + SW + "/>";
  }
  function L(d, w, col, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + "/>";
  }
  function D(x, y, r, col) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (col || K) + '"/>';
  }
  function rod(d, col, w) {
    w = w || 4;
    return L(d, w + 4.4, K) + L(d, w, col);
  }
  function shadow(cx, rx) {
    return '<ellipse cx="' + (cx || 32) + '" cy="59" rx="' + (rx || 20) + '" ry="2.6" fill="#000" opacity=".14"/>';
  }
  function starD(cx, cy, ro, ri, n) {
    var d = "";
    for (var i = 0; i < n * 2; i++) {
      var a = (Math.PI * i) / n - Math.PI / 2;
      var rr = i % 2 ? ri : ro;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  function plus(cx, cy, s, t) {
    var a = t / 2;
    return "M" + (cx - a) + " " + (cy - s) + "h" + t + "v" + (s - a) + "h" + (s - a) + "v" + t + "h" + (a - s) + "v" + (s - a) + "h" + -t + "v" + (a - s) + "h" + (a - s) + "v" + -t + "h" + (s - a) + "z";
  }
  function arrow(dir, col) {
    var d = {
      left: "M48 27H29v-8L13 32l16 13v-8h19z",
      right: "M16 27h19v-8l16 13-16 13v-8H16z",
      up: "M27 48V29h-8l13-16 13 16h-8v19z"
    }[dir];
    return P(d, col || c.wh);
  }
  /* Người: x là tâm, áo, mũ ("hard" mũ cứng, "hair" tóc), màu mũ. */
  function person(x, shirt, hat, hatCol) {
    var s = P("M" + (x - 13) + " 59V47a13 11 0 0 1 26 0v12z", shirt);
    s += C(x, 25, 9.5, c.sk);
    s += D(x - 3.4, 25.5, 1.3) + D(x + 3.4, 25.5, 1.3) + L("M" + (x - 3) + " 29.5q3 2.2 6 0", 1.6);
    if (hat === "hard") {
      s += P("M" + (x - 10) + " 21a10 9.5 0 0 1 20 0z", hatCol || c.y) + R(x - 13, 20, 26, 3.6, hatCol || c.y, 1.8);
    } else {
      s += P("M" + (x - 9.6) + " 24c0-7 4-10.5 9.6-10.5s9.6 3.5 9.6 10.5c-3-3.5-6-4.5-9.6-4.5s-6.6 1-9.6 4.5z", hatCol || c.dk);
    }
    return s;
  }
  function house(wall, roof) {
    return R(14, 31, 36, 25, wall || c.cr) + P("M8 33 32 11l24 22z", roof || c.r) + R(28, 41, 9, 15, c.br, 1) + R(18, 37, 7, 7, c.sky, 1) + R(40, 37, 6, 7, c.sky, 1);
  }
  function coin(x, y, r) {
    return C(x, y, r, c.y) + C(x, y, r - 3.5, c.yl);
  }
  function clock(x, y, r) {
    return C(x, y, r, c.wh) + D(x, y - r + 4, 1.4) + D(x + r - 4, y, 1.4) + D(x, y + r - 4, 1.4) + D(x - r + 4, y, 1.4) + L("M" + x + " " + y + "V" + (y - r + 8) + "M" + x + " " + y + "l" + (r * 0.45).toFixed(1) + " " + (r * 0.3).toFixed(1), 3) + D(x, y, 2);
  }

  window.ICONS = {
    /* ===== Phụ hồ, cấp 1 ===== */
    hammer: svg(shadow(34, 14) + rod("M34 26 35 56", c.w, 5) + P("M14 14h30v13H14z", c.gy) + P("M44 15c7 0 11 3 13 9-4-2-8-3-13-2z", c.gy) + L("M17 18h22", 1.6, c.lg)),
    nail: svg(shadow(32, 10) + P("M29 18h6v28l-3 9-3-9z", c.lg) + R(20, 12, 24, 6, c.gy, 2) + L("M29 26h6M29 34h6", 1.4, c.gy)),
    drill: svg(shadow(26, 18) + P("M18 36h12l-3 18H15z", c.dk) + R(12, 50, 20, 7, c.dk, 2) + R(8, 18, 38, 18, c.o, 7) + R(46, 22, 6, 10, c.gy, 1.5) + rod("M52 27h8", c.lg, 2.4) + R(27, 37, 4, 6, c.r, 1) + L("M14 24h12", 2, c.yl)),
    saw: svg(shadow(34, 22) + P("M22 22 58 30v12H22z", c.lg) + L("M24 42l3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4 3-4 3 4", 1.8) + P("M5 17h19v28H5z", c.r) + R(9, 23, 11, 12, c.wh, 3)),
    shovel: svg(shadow(32, 12) + rod("M32 10v28", c.w, 5) + R(23, 4, 18, 7, c.dk, 3.5) + P("M20 37h24v9c0 7-6 12-12 13-6-1-12-6-12-13z", c.gy) + L("M27 42v8", 1.8, c.lg)),
    brick: svg(shadow(33, 24) + P("M8 30l8-8h42l-8 8z", c.bkl) + P("M50 30l8-8v18l-8 8z", c.bkd) + R(8, 30, 42, 18, c.bk) + C(22, 26, 2.2, c.bkd) + C(36, 26, 2.2, c.bkd)),
    cement: svg(shadow(32, 22) + P("M14 14h36l4 7v31a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V21z", "#ddd5c4") + L("M11 21h42", 2) + R(18, 30, 28, 16, c.b, 2) + L("M23 36h18M23 41h12", 2.4, c.wh)),
    sand: svg(shadow(32, 26) + P("M5 55C12 34 23 24 32 24s20 10 27 31z", c.sa) + D(22, 44, 1.6, c.br) + D(32, 36, 1.6, c.br) + D(42, 46, 1.6, c.br) + D(28, 50, 1.6, c.br) + D(38, 30, 1.4, c.br) + L("M22 34c4-4 8-6 12-6", 2, "#f6dca8")),
    helmet: svg(shadow(32, 24) + P("M12 40c0-15 9-24 20-24s20 9 20 24z", c.y) + P("M27 17h10v23H27z", c.yl) + P("M6 40h52v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z", c.yd)),
    gloves: svg(shadow(33, 14) + P("M20 50V26a3 3 0 0 1 6 0V14a3 3 0 0 1 6 0v-2a3 3 0 0 1 6 0v4a3 3 0 0 1 6 0v18l5-7a3 3 0 0 1 5 3l-8 14c-1 3-3 5-3 6z", c.o) + L("M26 26v9M32 14v18M38 16v16", 1.6) + R(19, 49, 25, 9, c.y, 2)),
    boots: svg(shadow(34, 22) + P("M18 12h16v28l14 5c4 1.5 6 4 6 7v3H18z", c.y) + R(16, 53, 40, 5, c.dk, 2) + R(16, 8, 20, 7, c.dk, 2) + L("M20 30h12", 2, c.yd)),
    mask: svg(L("M14 27C5 25 5 41 14 40M50 27c9-2 9 14 0 13", 2.4) + P("M14 24c6-5 30-5 36 0v14c0 10-10 17-18 17s-18-7-18-17z", c.wh) + L("M20 32h24M20 40h24M23 47h18", 1.8, c.bl)),
    ladder: svg(shadow(32, 18) + R(15, 5, 6, 53, c.w, 2) + R(43, 5, 6, 53, c.w, 2) + R(21, 13, 22, 5, c.wl) + R(21, 25, 22, 5, c.wl) + R(21, 37, 22, 5, c.wl) + R(21, 49, 22, 5, c.wl)),
    bucket: svg(shadow(32, 18) + L("M15 22C15 5 49 5 49 22", 2.6) + P("M14 22h36l-4 32a4 4 0 0 1-4 3H22a4 4 0 0 1-4-3z", c.b) + R(12, 18, 40, 6, c.bl, 3) + L("M20 30v16", 2, c.bl)),
    wall: svg(R(6, 10, 52, 44, c.bk, 2) + L("M6 21h52M6 32h52M6 43h52M22 10v11M40 10v11M13 21v11M31 21v11M49 21v11M22 32v11M40 32v11M13 43v11M31 43v11M49 43v11", 1.8, K) + L("M9 14h9M26 25h3", 2, c.bkl)),
    floor: svg(P("M4 55l12-28h32l12 28z", "#ead9b6") + L("M10 41h44M24 27l-4 28M40 27l4 28M32 27v28", 1.8) + P("M16 27h8l-1.8 14H10z", "#d9c398") + P("M32 41h11l1 14H32z", "#d9c398")),
    roof: svg(shadow(32, 26) + R(12, 40, 40, 16, c.cr) + P("M4 42 32 12l28 30z", c.r) + L("M14 32h36M21 24h22", 1.8, c.rd) + R(41, 14, 7, 12, c.bk, 1)),
    paint: svg(shadow(28, 18) + R(10, 26, 30, 29, c.b, 4) + P("M10 30h30v6c-2 4-4 0-6 4s-4-2-6 2-4-4-6 0-4-2-6 2-2-4-6 0z", c.y) + rod("M50 6v18", c.w, 4) + R(44, 24, 12, 5, c.gy, 1) + P("M44 29h12v8c0 3-12 3-12 0z", c.y)),
    wood: svg(shadow(32, 24) + R(8, 16, 44, 10, c.w, 2) + R(12, 28, 44, 10, c.wl, 2) + R(8, 40, 44, 10, c.w, 2) + L("M14 21h10M30 22h14M18 33h14M38 33h10M14 45h12M32 46h12", 1.5, c.br)),
    wire: svg(shadow(30, 20) + C(26, 32, 18, c.r) + C(26, 32, 12) + C(26, 32, 6, c.lg) + L("M40 43c8 6 12 6 16 2", 3.4, c.r) + R(53, 38, 8, 7, c.y, 1.5) + L("M61 40h2M61 43h2", 1.6)),
    water: svg(P("M32 5S13 28 13 40a19 19 0 0 0 38 0C51 28 32 5 32 5z", c.wa) + L("M22 41c0-5 2-9 5-12", 3, c.wh)),

    /* ===== Phụ hồ, cấp 2 ===== */
    screw: svg(shadow(32, 8) + P("M28 15h8v31l-4 9-4-9z", c.lg) + L("M28 21l8 3M28 27l8 3M28 33l8 3M28 39l8 3", 1.6) + P("M20 15a12 6 0 0 1 24 0z", c.gy) + L("M28 12.5h8", 2)),
    screwdriver: svg(shadow(32, 26) + rod("M30 32h22", c.lg, 4) + P("M52 29.5l7 2.5-7 2.5z", c.gy) + R(6, 25, 26, 14, c.r, 6) + L("M12 29v6M18 29v6M24 29v6", 1.8, c.rd)),
    tape: svg(shadow(30, 22) + P("M42 42h18v7H42z", c.yl) + L("M47 42v3M52 42v3M57 42v3", 1.4) + R(8, 16, 36, 36, c.y, 9) + C(26, 34, 9, c.dk) + C(26, 34, 3.5, c.gy) + R(58, 38, 4, 14, c.gy, 1)),
    wheelbarrow: svg(shadow(30, 24) + rod("M40 32l19-4", c.br, 3) + rod("M38 42l3 13", c.gy, 2.6) + P("M6 24h42l-8 18H16z", c.g) + L("M12 29h30", 2, c.gl) + C(20, 48, 8, c.dk) + C(20, 48, 3, c.lg)),
    trowel: svg(shadow(26, 18) + P("M6 52 30 26l13 13z", c.lg) + rod("M36 32l8-8", c.gy, 2.4) + rod("M45 23l10-10", c.w, 5) + L("M14 46l14-14", 1.6, c.wh)),
    concrete: svg(shadow(32, 24) + P("M8 30l8-9h40l-8 9z", "#cfcac2") + P("M48 30l8-9v24l-8 9z", "#99938b") + R(8, 30, 40, 24, c.lg) + D(15, 38, 1.8, c.gy) + D(26, 46, 2.2, c.gy) + D(37, 37, 1.6, c.gy) + D(40, 48, 2, c.gy) + D(20, 50, 1.4, c.gy) + D(30, 26, 1.6, c.gy)),
    steel: svg(shadow(32, 26) + rod("M8 52 54 12", "#9a948d", 4) + rod("M14 56 58 18", "#9a948d", 4) + rod("M4 46 48 8", "#9a948d", 4) + L("M18 40l3 3M30 30l3 3M40 21l3 3M24 44l3 3M36 34l3 3M46 25l3 3", 1.6)),
    rope: svg(shadow(30, 22) + C(30, 33, 19, c.sa) + C(30, 33, 13, "#d9b36b") + C(30, 33, 7, c.cr) + L("M46 44c7 4 10 10 6 15", 4.6, K) + L("M46 44c7 4 10 10 6 15", 2.4, c.sa) + L("M19 22l3 3M39 20l-2 4M47 33h-4M14 38l4-1M24 49l2-4M38 47l-2-3", 1.6, c.br)),
    glass: svg(R(12, 6, 40, 50, c.sky, 2) + R(8, 54, 48, 5, c.gy, 1.5) + L("M20 22l12-10M20 34l22-18M34 44l10-8", 2.6, c.wh)),
    door: svg(shadow(32, 20) + R(16, 5, 32, 53, c.w, 2) + R(21, 11, 22, 17, c.wl, 1) + R(21, 32, 22, 20, c.wl, 1) + C(42, 34, 2.6, c.y)),
    window: svg(R(9, 10, 46, 42, c.cr, 2) + R(13, 14, 18, 34, c.sky, 1) + R(33, 14, 18, 34, c.sky, 1) + L("M17 26l8-8M37 30l10-10", 2.2, c.wh) + R(5, 51, 54, 6, c.w, 2)),
    crane: svg(R(18, 15, 9, 44, c.y) + L("M18 22l9 7M27 29l-9 7M18 36l9 7M27 43l-9 7M18 50l9 7", 1.6) + R(6, 10, 54, 6, c.y) + R(6, 16, 9, 8, c.gy, 1) + R(25, 16, 9, 8, c.sky, 1) + L("M50 16v20", 1.8) + P("M50 36v4a3 3 0 1 1-3 3", "none") + R(44, 46, 12, 9, c.bk, 1)),
    truck: svg(shadow(32, 28) + P("M4 20h36v24H4z", c.y) + L("M10 26v12M18 26v12M26 26v12M34 26v12", 1.8, c.yd) + P("M40 26h11l8 10v10H40z", c.o) + R(43, 29, 8, 7, c.sky, 1) + C(14, 47, 7, c.dk) + C(14, 47, 2.6, c.lg) + C(49, 47, 7, c.dk) + C(49, 47, 2.6, c.lg)),
    mixer: svg(shadow(32, 24) + rod("M22 40 14 56M42 40l6 14", c.gy, 2.6) + C(14, 55, 4, c.dk) + P("M12 22c2-8 26-14 34-6l6 16c1 8-24 15-32 9z", c.o) + L("M24 14l10 24M35 12l9 23", 2.4, c.y) + E(49, 24, 5, 9, c.dk)),
    stone: svg(shadow(32, 26) + P("M6 56c0-10 6-18 15-18 8-4 15 2 15 10v8z", c.gy) + P("M28 56c0-12 9-20 18-18 9 1 13 9 11 18z", "#a8a39c") + L("M14 46c2-2 4-3 6-3M38 44c2-2 4-3 7-3", 1.8, c.lg)),
    broom: svg(shadow(28, 18) + rod("M50 4 33 38", c.w, 3.4) + P("M24 34l16 7-6 18-24-8z", "#e6c46c") + P("M24 34l16 7-2 4-16-7z", c.r) + L("M18 44l-5 8M24 46l-4 10M30 48l-3 9", 1.6, c.br)),
    pliers: svg(shadow(32, 16) + P("M15 58 28 34h4L22 58z", c.r) + P("M49 58 36 34h-4l10 24z", c.r) + P("M28 34 25 6l6 4 3 24z", c.gy) + P("M36 34l3-28-6 4-3 24z", c.gy) + C(32, 33, 4, c.lg)),

    /* ===== Phụ hồ, cấp 3 ===== */
    dig: svg(P("M3 58c6-14 18-19 29-17s23 6 29 17z", c.mo) + D(18, 52, 1.6, c.br) + D(40, 50, 1.6, c.br) + D(28, 54, 1.4, c.br) + rod("M46 6 34 36", c.w, 4.4) + R(42, 2, 12, 6, c.dk, 3) + P("M26 33l14 5-3 9c-3 6-10 7-14 3z", c.gy)),
    carry: svg(person(32, c.o, "hard", c.y) + R(17, 36, 30, 20, c.w, 2) + L("M17 44h30", 1.8, c.br) + L("M27 36v8M37 36v8", 1.4, c.br)),
    mix: svg(shadow(30, 18) + rod("M48 4 34 32", c.w, 3.4) + P("M12 24h36l-4 30a4 4 0 0 1-4 3H20a4 4 0 0 1-4-3z", c.gy) + E(30, 25, 18, 5, "#a39d94") + L("M20 25c4-3 10-3 14 0s10 2 12-1", 2, c.lg)),
    cut: svg(P("M30 30 56 18l2 3-25 14z", c.lg) + P("M30 34l26 12 2-3-25-14z", c.lg) + rod("M15 41 30 33M15 23l15 8", c.r, 4) + C(11, 44, 6.5, c.wh) + C(11, 20, 6.5, c.wh) + D(31, 32, 2.6)),
    build: svg(shadow(30, 26) + R(6, 44, 16, 10, c.bk, 1.5) + R(22, 44, 16, 10, c.bk, 1.5) + R(38, 44, 16, 10, c.bk, 1.5) + R(14, 34, 16, 10, c.bk, 1.5) + R(30, 34, 16, 10, c.bk, 1.5) + R(22, 18, 16, 10, c.bkl, 1.5) + L("M30 30v2", 2) + P("M44 22l12-12 4 4-12 12z", c.lg) + rod("M56 10l4-4", c.w, 3)),
    clean: svg(shadow(28, 14) + R(17, 26, 22, 31, c.b, 5) + P("M21 13h14v13H21z", c.wh) + P("M35 15h9v6h-9z", c.wh) + L("M21 18h-6", 2.4) + R(21, 36, 14, 10, c.bl, 1) + P(starD(52, 30, 7, 2.6, 4), c.y) + P(starD(52, 48, 4.5, 1.8, 4), c.y) + P(starD(9, 40, 4.5, 1.8, 4), c.y)),
    push: svg(shadow(42, 18) + R(32, 22, 26, 34, c.w, 2) + L("M32 33h26", 1.6, c.br) + P("M3 32h14v-9l14 13-14 13v-9H3z", c.g) + L("M6 22h8M8 52h8", 2.4, c.gy)),
    pull: svg(shadow(42, 18) + R(30, 22, 26, 34, c.w, 2) + L("M30 33h26", 1.6, c.br) + L("M30 42C22 42 20 30 10 30", 2.6, c.br) + P("M28 50H12v6L2 46l10-10v6h16z", c.o)),
    worker: svg(person(32, c.o, "hard", c.y) + L("M24 47v12M40 47v12", 3, c.yl)),
    engineer: svg(person(30, c.b, "hard", c.wh) + P("M42 36l14-4 3 20-14 4z", c.sky) + L("M45 42l9-2M46 47l9-2", 1.6, c.b)),
    boss: svg(person(32, c.dk, "hair") + P("M28 37h8l-1 4 2 12-5 4-5-4 2-12z", c.r) + L("M27 37l5 5 5-5", 1.8, c.wh)),
    fire: svg(P("M32 4c4 10 17 16 17 33a17 17 0 0 1-34 0c0-10 6-16 8-22 4 6 4 10 6 12 3-8 1-16 3-23z", c.o) + P("M32 30c2 6 9 9 9 16a9 9 0 0 1-18 0c0-5 3-8 5-12 1 3 2 4 3 5 1-3 1-6 1-9z", c.y)),
    danger: svg(P("M32 5 60 54H4z", c.y) + L("M32 22v16", 5) + D(32, 46, 3)),
    heavy: svg(shadow(32, 24) + L("M24 22a8 8 0 0 1 16 0", 4.6) + P("M14 56l6-31h24l6 31z", c.dk) + '<text x="32" y="49" font-size="13" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">KG</text>' + L("M6 50v8M58 50v8M3 55l3 3 3-3M55 55l3 3 3-3", 2, c.gy)),
    break: svg(L("M24 20c-3-4 3-6 0-11M32 20c-3-4 3-6 0-11", 2.2, c.gy) + E(32, 54, 22, 4, c.lg) + P("M14 26h30v14a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z", c.wh) + P("M44 30h3a6 6 0 0 1 0 12h-4", "none") + E(29, 26, 15, 3, c.br)),
    hurt: svg(P("M10 42 42 10a6.4 6.4 0 0 1 9 9L19 51a6.4 6.4 0 0 1-9-9z", c.sk) + P("M23 29l6-6 12 12-6 6z", "#fbe7d0") + D(14, 46, 1.2, c.br) + D(18, 44, 1.2, c.br) + D(46, 16, 1.2, c.br) + D(44, 20, 1.2, c.br) + D(26, 34, 1.1, "#d8b089") + D(32, 34, 1.1, "#d8b089") + D(30, 30, 1.1, "#d8b089")),

    /* ===== Xe ôm, cấp 1 ===== */
    left: svg(C(32, 32, 27, c.b) + arrow("left")),
    right: svg(C(32, 32, 27, c.b) + arrow("right")),
    straight: svg(C(32, 32, 27, c.b) + arrow("up")),
    stop: svg(P("M21 6h22l15 15v22L43 58H21L6 43V21z", c.r) + P("M23.5 10h17L54 23.5v17L40.5 54h-17L10 40.5v-17z", "none") + R(15, 28, 34, 8, c.wh, 1.5)),
    near: svg(L("M4 57h56", 2) + person(18, c.g, "hair") + P("M34 34 45 24l11 10v23H34z", c.cr) + P("M31 36 45 22l14 14", "none") + R(42, 46, 6, 11, c.br, 1) + L("M32 18c4-4 8-4 12 0", 2.4, c.o)),
    far: svg(P("M2 30h60v29H2z", c.gl) + P("M24 59 31 30h2l7 29z", "#75716c") + L("M32 34v3M32 42v4M32 51v6", 1.8, c.wh) + P("M38 26l4-4 4 4v4h-8z", c.cr) + L("M37 26.5l5-5 5 5", 1.6) + person(14, c.g, "hair") + L("M2 30h60", 1.6)),
    hotel: svg(shadow(32, 24) + R(12, 10, 40, 47, "#f0d9a8", 2) + R(18, 14, 28, 9, c.r, 2) + L("M28 16v5M36 16v5M28 18.5h8", 2, c.wh) + R(17, 28, 7, 6, c.sky, 1) + R(28.5, 28, 7, 6, c.sky, 1) + R(40, 28, 7, 6, c.sky, 1) + R(17, 38, 7, 6, c.sky, 1) + R(40, 38, 7, 6, c.sky, 1) + R(27, 44, 10, 13, c.br, 1)),
    airport: svg(P("M32 4l4 14 18 8v6l-18-4v16l10 6v4l-12-4-2 10h-4l-2-10-12 4v-4l10-6V28l-18 4v-6l18-8z", c.wh) + L("M32 10v40", 1.6, c.bl) + P("M27 46h10l-1 6h-8z", c.r)),
    hospital: svg(shadow(32, 24) + R(10, 14, 44, 43, c.wh, 2) + R(8, 10, 48, 6, c.bl, 2) + P(plus(32, 30, 11, 8), c.r) + R(26, 46, 12, 11, c.sky, 1)),
    market: svg(shadow(32, 24) + R(12, 24, 40, 32, c.cr) + P("M8 24l5-12h38l5 12z", c.r) + P("M21 12l-2 12h7l1-12zM36 12l1 12h7l-2-12z", c.wh) + R(12, 40, 40, 6, c.w) + C(21, 36, 4, c.o) + C(31, 35, 4, c.gl) + C(41, 36, 4, c.y) + C(26, 33, 3, c.r)),
    cash: svg(shadow(32, 26) + R(8, 22, 50, 28, "#6dbb6a", 3) + R(4, 16, 50, 28, "#8fcf8a", 3) + R(9, 21, 40, 18, "none", 2) + C(29, 30, 6, "#cfeec9") + L("M29 27v6", 1.8)),
    card: svg(shadow(32, 26) + R(6, 16, 52, 33, c.b, 4) + R(6, 22, 52, 7, c.dk, 0) + R(12, 33, 10, 8, c.y, 1.5) + L("M30 39h20M30 44h12", 2.2, c.wh)),
    meter: svg(R(6, 44, 52, 12, c.dk, 3) + P("M8 44a24 24 0 0 1 48 0z", c.wh) + L("M14 38l3 1M20 28l2 2M32 23v3M44 28l-2 2M50 38l-3 1", 2) + P("M14 38a19 19 0 0 1 8-12", "none") + L("M44 28a19 19 0 0 1 6 10", 4, c.r) + rod("M32 43 42 29", c.r, 2) + D(32, 43, 3.2) + L("M14 50h10M40 50h10", 2, c.gl)),
    "moto-helmet": svg(shadow(32, 24) + P("M10 42c0-17 10-27 23-27s23 10 23 27z", c.r) + L("M18 26c6-5 18-7 28-2", 3.4, c.wh) + P("M8 41h50v6H8z", c.rd) + L("M18 47c2 7 8 10 14 10", 2.2)),
    map: svg(P("M5 14l16-4 22 6 16-4v38l-16 4-22-6-16 4z", "#f6ecd0") + L("M21 10v38M43 16v38", 1.6, c.sa) + L("M10 42c6-10 12-2 18-10s12-6 16-4", 2.6, c.r, ' stroke-dasharray="3 3"') + P("M48 10c-5 0-8 4-8 8 0 6 8 13 8 13s8-7 8-13c0-4-3-8-8-8z", c.r) + C(48, 18, 3, c.wh)),
    corner: svg(R(6, 6, 30, 30, "#f0d9a8", 2) + L("M12 12h6v6h-6zM24 12h6v6h-6zM12 24h6v6h-6z", 1.6) + P("M38 6h18v52H6V38h32z", "#75716c") + L("M47 10v8M47 24v8M10 47h8M24 47h8", 2.6, c.wh) + L("M47 38v4c0 4-2 5-5 5h-4", 2.6, c.y) + P("M40 43l-5 4 5 4z", c.y)),
    bridge: svg(P("M3 46h58v13H3z", c.wa) + L("M8 52h8M26 54h10M46 51h8", 2, c.wh) + R(12, 32, 6, 16, c.gy) + R(46, 32, 6, 16, c.gy) + P("M4 30h56v6H4z", c.lg) + L("M4 22h56M10 22v8M20 22v8M30 22v8M40 22v8M50 22v8", 2)),
    street: svg(P("M2 58 22 8h20l20 50z", c.gl) + P("M12 58 26 8h12l14 50z", "#6b6864") + L("M32 12v6M32 25v9M32 41v12", 3, c.wh)),
    money: svg(shadow(32, 26) + R(4, 20, 38, 24, "#8fcf8a", 3) + C(23, 32, 5, "#cfeec9") + coin(44, 42, 13) + L("M44 36v12", 2.2, c.yd)),
    change: svg(shadow(32, 26) + coin(16, 44, 10) + coin(46, 44, 10) + coin(31, 30, 14) + L("M27 27h8M27 33h8", 2.2, c.yd)),

    /* ===== Xe ôm, cấp 2 ===== */
    school: svg(shadow(32, 26) + R(10, 26, 44, 31, c.cr) + P("M6 28 32 12l26 16z", c.r) + rod("M32 12V3", c.gy, 1.4) + P("M33 3h10l-3 3 3 3H33z", c.r) + C(32, 22, 4.5, c.wh) + R(27, 42, 10, 15, c.br, 1) + R(15, 33, 8, 7, c.sky, 1) + R(41, 33, 8, 7, c.sky, 1)),
    station: svg(L("M14 60l6-8M50 60l-6-8M16 57h32", 2.4) + R(15, 6, 34, 44, c.b, 7) + R(19, 12, 26, 16, c.sky, 2) + C(23, 40, 3.4, c.y) + C(41, 40, 3.4, c.y) + L("M28 40h8", 2.4, c.wh)),
    "bus-stop": svg(shadow(36, 24) + rod("M18 22v34", c.gy, 3) + C(18, 15, 10, c.b) + R(12, 10, 12, 9, c.wh, 2) + D(15, 20.5, 1.3) + D(21, 20.5, 1.3) + P("M30 18h28v4H30z", c.gy) + rod("M56 22v34", c.gy, 2) + R(32, 42, 22, 4, c.w, 1) + L("M36 46v10M50 46v10", 2)),
    park: svg(L("M4 57h56", 2) + rod("M21 32v24", c.br, 4) + C(21, 22, 13, c.g) + C(15, 26, 6, c.gl) + R(32, 32, 26, 5, c.w, 1.5) + R(32, 41, 26, 5, c.w, 1.5) + L("M36 46v10M54 46v10M34 37v4M56 37v4", 2.4)),
    mall: svg(shadow(32, 22) + L("M23 24v-6a9 9 0 0 1 18 0v6", 3) + P("M12 22h40l4 36H8z", c.pk) + P("M12 22h40l1 8H11z", "#f28dbb") + P(starD(32, 42, 7, 3, 5), c.y)),
    beach: svg(C(48, 14, 7, c.y) + P("M3 44c7-4 11 3 18 0s11-4 18 0 11 3 22 0v14H3z", c.wa) + P("M3 52c10-3 30-3 58 0v7H3z", c.sa) + rod("M22 26 30 54", c.wh, 1.8) + P("M6 28a16 10 0 0 1 31-6z", c.r) + P("M15 26a16 10 0 0 1 8-9c-2 4-3 7-3 11z", c.wh)),
    museum: svg(shadow(32, 26) + P("M6 22 32 8l26 14z", "#e8e2d8") + R(8, 22, 48, 5, "#e8e2d8") + R(12, 27, 6, 21, c.wh) + R(23, 27, 6, 21, c.wh) + R(35, 27, 6, 21, c.wh) + R(46, 27, 6, 21, c.wh) + R(6, 48, 52, 8, "#e8e2d8") + C(32, 16, 2.6, c.y)),
    church: svg(shadow(32, 22) + R(14, 30, 36, 27, c.cr) + P("M24 31V19l8-9 8 9v12z", c.bl) + rod("M32 10V1M28 5h8", c.y, 1.4) + P("M27 57V47a5 5 0 0 1 10 0v10z", c.br) + C(32, 38, 3.4, c.sky) + P("M10 32l10-6h24l10 6", "none")),
    pharmacy: svg(R(6, 6, 30, 30, c.g, 6) + P(plus(21, 21, 10, 7), c.wh) + P("M30 46 44 32a7 7 0 0 1 10 10L40 56a7 7 0 0 1-10-10z", c.wh) + P("M37 39 44 32a7 7 0 0 1 10 10l-7 7z", c.r)),
    police: svg(P("M32 5l22 8v17c0 14-10 24-22 29C20 54 10 44 10 30V13z", c.b) + P("M32 11l16 6v13c0 10-7 18-16 22-9-4-16-12-16-22V17z", "none") + P(starD(32, 31, 11, 4.6, 5), c.y)),
    home: svg(shadow(32, 24) + house(c.cr, c.o) + P("M32 26c-3-4-9-1-6 3l6 5 6-5c3-4-3-7-6-3z", c.r)),
    office: svg(shadow(32, 22) + R(16, 4, 32, 53, "#9fc6e8", 2) + L("M16 14h32M16 24h32M16 34h32M16 44h32M27 4v40M37 4v40", 1.6, c.b) + R(27, 47, 10, 10, c.dk, 1) + L("M20 8l4-2M20 18l4-2", 1.6, c.wh)),
    alley: svg(R(3, 6, 22, 53, "#e8c99b", 1) + R(39, 6, 22, 53, "#d9b38a", 1) + P("M25 59l4-40h6l4 40z", "#8f8b86") + R(8, 12, 6, 7, c.sky, 1) + R(8, 26, 6, 7, c.sky, 1) + R(50, 14, 6, 7, c.sky, 1) + R(50, 30, 6, 7, c.sky, 1) + L("M25 12c3 4 11 4 14 0", 1.6) + D(29, 14, 1.6, c.r) + D(35, 14, 1.6, c.y)),
    parking: svg(R(8, 8, 48, 48, c.b, 9) + L("M25 46V18h9a8 8 0 0 1 0 16h-9", 6.5, c.wh)),
    "traffic-light": svg(R(28, 46, 8, 13, c.gy, 1) + R(20, 3, 24, 45, c.dk, 6) + C(32, 13, 5.6, c.r) + C(32, 26, 5.6, c.y) + C(32, 39, 5.6, c.g)),
    roundabout: svg(C(32, 32, 27, "#75716c") + C(32, 32, 11, c.g) + L("M32 13a19 19 0 0 1 19 19M32 51a19 19 0 0 1-19-19", 2.6, c.wh) + P("M49 28l2 6 5-5z", c.wh) + P("M15 36l-2-6-5 5z", c.wh)),

    /* ===== Xe ôm, cấp 3 ===== */
    rain: svg(P("M15 36a10 10 0 0 1 3-19 14 14 0 0 1 27 1 9 9 0 0 1 3 18z", "#cfd8e3") + L("M21 43l-3 8M33 43l-3 8M45 43l-3 8M27 52l-2 5M39 52l-2 5", 3, c.b)),
    raincoat: svg(shadow(32, 24) + P("M32 6c-8 0-12 6-12 13L8 56h48L44 19c0-7-4-13-12-13z", "#3fb3a0") + C(32, 19, 6, c.sk) + L("M32 30v24", 1.8, "#24786b") + D(28, 36, 1.4) + D(28, 44, 1.4) + L("M14 46l-5 9M50 46l5 9", 1.6, "#24786b")),
    fast: svg(L("M4 22h12M2 32h14M6 42h10", 3, c.gy) + P("M18 12l20 20-20 20-6-6 14-14-14-14z", c.o) + P("M36 12l20 20-20 20-6-6 14-14-14-14z", c.o)),
    slow: svg(L("M4 58h56", 2) + P("M6 56c4-6 12-7 18-4h26c4 0 7 2 7 4z", c.gl) + L("M14 50 10 38M18 50l1-12", 2) + D(10, 37, 2) + D(19, 37, 2) + C(38, 38, 15, "#e0a96d") + L("M38 38m-6 0a6 6 0 1 1 6 6 3 3 0 1 1-3-3", 2.2, c.br)),
    late: svg(clock(28, 36, 21) + C(51, 13, 9, c.r) + L("M51 8v6", 3, c.wh) + D(51, 18, 1.8, c.wh)),
    phone: svg(R(18, 4, 28, 56, c.dk, 6) + R(21, 10, 22, 40, c.sky, 2) + D(32, 55, 2.2, c.gy) + P("M32 18c-4 0-6 3-6 6 0 5 6 10 6 10s6-5 6-10c0-3-2-6-6-6z", c.r) + C(32, 24, 2, c.wh)),
    luggage: svg(shadow(32, 22) + L("M24 20v-8h16v8", 3) + R(12, 20, 40, 34, c.o, 5) + L("M24 20v34M40 20v34", 2.2, "#c45e12") + C(19, 57, 2.6, c.dk) + C(45, 57, 2.6, c.dk)),
    passenger: svg(person(32, "#f2a33a", "hair", "#b07a3c") + P("M20 18c0-8 6-11 12-11s12 3 12 11z", c.wa) + R(14, 17, 36, 3.5, c.wa, 1.8) + L("M24 40l-2 19M40 40l2 19", 3, c.b)),
    tip: svg(R(2, 40, 10, 17, c.b, 2) + P("M12 42c7-2 13 0 18 2h10a3 3 0 0 1 0 6h-8 10l8-5a3 3 0 0 1 4 4l-10 9H12z", c.sk) + coin(36, 20, 12) + P("M36 25l-5-4c-2-2 0-5 2.5-4l2.5 2 2.5-2c2.5-1 4.5 2 2.5 4z", c.r)),
    accident: svg(P(starD(32, 32, 28, 15, 10), c.y) + P(starD(32, 32, 17, 10, 10), c.o) + L("M32 22v12", 4.6) + D(32, 41, 2.6)),
    tire: svg(C(32, 32, 26, c.dk) + C(32, 32, 14, c.gy) + C(32, 32, 5, c.lg) + L("M32 6v6M32 52v6M6 32h6M52 32h6M14 14l4 4M46 46l4 4M14 50l4-4M46 18l4-4", 2.4, "#6b6864")),
    motorbike: svg(shadow(32, 28) + C(13, 46, 8, c.dk) + C(13, 46, 3, c.lg) + C(51, 46, 8, c.dk) + C(51, 46, 3, c.lg) + P("M8 41c3-8 10-8 16-6h14l6-12h4l8 20c-4-3-9-2-11 3H22c-2-5-8-7-14-5z", c.r) + R(20, 29, 17, 6, c.dk, 3) + rod("M46 23l-3-9h6", c.gy, 1.6) + C(53, 30, 2.6, c.y)),
    traffic: svg(R(4, 32, 26, 14, c.r, 4) + R(9, 26, 15, 8, c.sky, 2) + C(10, 47, 4, c.dk) + C(24, 47, 4, c.dk) + R(34, 18, 26, 14, c.b, 4) + R(39, 12, 15, 8, c.sky, 2) + C(40, 33, 4, c.dk) + C(54, 33, 4, c.dk) + R(34, 44, 26, 12, c.y, 4) + C(40, 57, 3, c.dk) + C(54, 57, 3, c.dk)),
    morning: svg(L("M4 48h56", 2.4) + P("M14 48a18 18 0 0 1 36 0z", c.y) + L("M32 20v-8M14 30l-6-5M50 30l6-5M8 42H2M56 42h6", 3, c.o) + L("M10 54h14M32 54h20", 2.4, c.wa)),
    night: svg(P("M36 6a24 24 0 1 0 22 32A20 20 0 0 1 36 6z", c.yl) + P(starD(16, 14, 5, 2, 4), c.y) + P(starD(52, 12, 4, 1.6, 4), c.y) + P(starD(12, 34, 3.5, 1.4, 4), c.y)),
    wait: svg(R(14, 4, 36, 6, c.w, 2) + R(14, 54, 36, 6, c.w, 2) + P("M18 10h28c0 12-10 16-10 22s10 10 10 22H18c0-12 10-16 10-22S18 22 18 10z", c.sky) + P("M23 16h18c-2 6-9 9-9 13-1-4-7-7-9-13zM20 51c2-6 8-9 12-9s10 3 12 9z", c.sa)),

    /* ===== Dùng chung ===== */
    clock: svg(clock(32, 32, 26))
  };
})();
