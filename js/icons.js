/* Hình tự vẽ, nét đơn. Không lấy từ thư viện, không ảnh ngoài. */
(function () {
  "use strict";
  var S = 'fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"';
  function svg(inner) {
    return '<svg viewBox="0 0 64 64" width="96" height="96" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }
  function p(d) {
    return "<path " + S + ' d="' + d + '"/>';
  }
  function c(attrs) {
    return "<circle " + S + " " + attrs + "/>";
  }
  window.ICONS = {
    hammer: svg(
      '<rect x="6" y="14" width="38" height="14" rx="2" fill="currentColor"/>' +
      '<path stroke="currentColor" stroke-width="7" stroke-linecap="round" d="M22 28 L34 58"/>'
    ),
    nail: svg(p("M22 14 h20") + p("M32 14 v34") + p("M32 48 l-5 8 h10 z")),
    drill: svg(p("M10 22 h24 v16 H18 L12 48 h-2 z") + p("M34 28 h16") + p("M46 24 v8") + c("cx=\"16\" cy=\"30\" r=\"2\"")),
    saw: svg(p("M8 40 h34 l4-6 H12 z") + p("M14 40 v8 M22 40 v8 M30 40 v8 M38 40 v6") + p("M8 28 h10 v12 H8 z")),
    shovel: svg(c("cx=\"32\" cy=\"10\" r=\"6\"") + p("M32 16 v24") + p("M20 42 h24 l-4 12 H24 z")),
    brick: svg(p("M8 22 h48 v22 H8 z") + p("M8 33 h48") + p("M20 22 v11 M36 22 v11 M28 33 v11")),
    cement: svg(p("M16 18 h32 l6 10 v22 H10 V28 z") + p("M16 18 c4 8 28 8 32 0") + p("M26 36 h12")),
    sand: svg(p("M8 48 C18 28 46 28 56 48 z") + c("cx=\"24\" cy=\"40\" r=\"1.5\"") + c("cx=\"34\" cy=\"36\" r=\"1.5\"") + c("cx=\"42\" cy=\"42\" r=\"1.5\"")),
    helmet: svg(p("M10 38 c2-16 10-24 22-24 s20 8 22 24") + p("M6 38 h52 v8 H6 z") + p("M32 14 v10")),
    gloves: svg(
      '<rect x="16" y="30" width="9" height="18" rx="4" fill="currentColor"/>' +
      '<rect x="27" y="8" width="8" height="28" rx="4" fill="currentColor"/>' +
      '<rect x="36" y="6" width="8" height="30" rx="4" fill="currentColor"/>' +
      '<rect x="45" y="12" width="8" height="24" rx="4" fill="currentColor"/>' +
      '<path fill="currentColor" d="M14 36 h42 v12 c0 10-8 14-21 14 S14 58 14 48 z"/>'
    ),
    boots: svg(p("M16 12 h16 v26 l16 6 v8 H12 V40 z") + p("M16 28 h16")),
    mask: svg(p("M14 26 h36 v18 c0 8-8 12-18 12 S14 52 14 44 z") + p("M14 32 H8 M50 32 h6") + p("M22 36 h20 M22 42 h20")),
    ladder: svg(p("M18 8 v48 M46 8 v48") + p("M18 16 h28 M18 28 h28 M18 40 h28 M18 52 h28")),
    bucket: svg(p("M16 22 h32 l-4 30 H20 z") + p("M22 22 c0-10 20-10 20 0") + p("M24 18 h16")),
    wall: svg(p("M6 12 h52 v40 H6 z") + p("M6 22 h52 M6 32 h52 M6 42 h52") + p("M22 12 v10 M40 12 v10 M14 22 v10 M32 22 v10 M48 22 v10 M22 32 v10 M40 32 v10 M14 42 v10 M32 42 v10")),
    floor: svg(p("M8 18 h48 v8 H8 z M8 30 h48 v8 H8 z M8 42 h48 v8 H8 z")),
    roof: svg(p("M6 36 L32 10 L58 36") + p("M14 36 v18 h36 V36") + p("M28 44 h8 v10 h-8 z")),
    paint: svg(p("M18 28 h22 v22 H18 z") + p("M22 28 V18 h14 v6") + p("M40 16 h8 v20") + p("M44 36 v6") + p("M26 50 c2 4 6 4 8 0")),
    wood: svg(p("M10 16 h44 v8 H10 z M10 28 h44 v8 H10 z M10 40 h44 v8 H10 z") + c("cx=\"16\" cy=\"20\" r=\"2\"") + c("cx=\"16\" cy=\"32\" r=\"2\"") + c("cx=\"16\" cy=\"44\" r=\"2\"")),
    wire: svg(p("M8 32 c6-12 10 12 16 0 s10 12 16 0 s10 12 16 0") + c("cx=\"8\" cy=\"32\" r=\"3\"") + c("cx=\"56\" cy=\"32\" r=\"3\"")),
    water: svg(p("M32 8 C32 8 14 30 14 42 a18 18 0 0 0 36 0 C50 30 32 8 32 8 z")),
    left: svg(p("M46 32 H14") + p("M26 18 L12 32 L26 46")),
    right: svg(p("M18 32 h32") + p("M38 18 L52 32 L38 46")),
    straight: svg(p("M32 50 V14") + p("M18 28 L32 12 L46 28")),
    stop: svg(p("M22 8 h20 l14 14 v20 L42 56 H22 L8 42 V22 z")),
    near: svg(c("cx=\"22\" cy=\"30\" r=\"8\"") + c("cx=\"42\" cy=\"30\" r=\"8\"") + p("M22 46 v6 M42 46 v6")),
    far: svg(c("cx=\"14\" cy=\"32\" r=\"8\"") + c("cx=\"50\" cy=\"32\" r=\"8\"") + p("M24 32 h16")),
    hotel: svg(p("M12 16 h40 v40 H12 z") + p("M12 28 h40 M22 16 v12 M32 16 v12 M42 16 v12") + p("M26 56 V42 h12 v14") + p("M28 22 h4 M38 22 h4")),
    airport: svg(
      '<path fill="currentColor" d="M32 4 l4 14 18 8 v6 l-18-4 v16 l10 6 v4 l-12-4 -2 10 h-4 l-2-10 -12 4 v-4 l10-6 V28 L10 32 v-6 l18-8 z"/>'
    ),
    hospital: svg(p("M10 10 h44 v44 H10 z") + p("M32 18 v28 M22 32 h20")),
    market: svg(p("M8 28 L32 12 L56 28") + p("M12 28 v24 h40 V28") + p("M12 40 h40") + p("M24 40 v12 M40 40 v12")),
    cash: svg(p("M8 18 h48 v28 H8 z") + c("cx=\"32\" cy=\"32\" r=\"7\"") + p("M14 24 h4 M46 40 h4")),
    card: svg(p("M8 16 h48 v32 H8 z") + p("M8 26 h48") + p("M14 38 h16")),
    meter: svg(c("cx=\"32\" cy=\"34\" r=\"18\"") + p("M32 34 L42 24") + p("M32 16 v4") + p("M20 50 h24")),
    map: svg(p("M10 14 h28 v36 H10 z") + p("M38 18 h16 v32 H38 z") + p("M24 14 v36") + p("M18 28 h8 M44 30 h6")),
    corner: svg(p("M16 14 v28 h30") + p("M36 32 l10 10 M36 52 l10-10")),
    bridge: svg(p("M6 40 h52") + p("M10 40 v10 M54 40 v10") + p("M10 40 c8-16 16-16 22 0") + p("M32 40 c8-16 16-16 22 0") + p("M6 30 h52")),
    street: svg(p("M18 8 L8 56 h12 L28 8 z") + p("M36 8 l10 48 h12 L46 8 z") + p("M30 14 v8 M30 30 v8 M30 46 v8")),
    money: svg(c("cx=\"26\" cy=\"34\" r=\"14\"") + c("cx=\"40\" cy=\"28\" r=\"14\"") + p("M40 22 v4 M40 32 v2")),
    change: svg(c("cx=\"14\" cy=\"34\" r=\"10\"") + c("cx=\"32\" cy=\"34\" r=\"10\"") + c("cx=\"50\" cy=\"34\" r=\"10\""))
  };
})();
