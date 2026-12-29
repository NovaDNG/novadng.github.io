// color-utils.js
// Shared color science engine, CSS Color 4 parsers/gamut-mapper, WCAG contrast utilities,
// reference table enhancer, and React app factory for ccolor-matcher, wcolor-matcher, and wcolor-linker.

// ══ HEX ↔ RGB ══════════════════════════════════════════════════
function clamp01(n) { return Math.min(1, Math.max(0, n)); }
function clamp255(n) { return Math.min(255, Math.max(0, Math.round(n))); }

function hexToRgb(hex) {
  var h = String(hex || '').trim().replace(/^#/, '');
  if (h.length === 3 || h.length === 4) {
    return [
      parseInt(h.charAt(0) + h.charAt(0), 16),
      parseInt(h.charAt(1) + h.charAt(1), 16),
      parseInt(h.charAt(2) + h.charAt(2), 16)
    ];
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function rgbToHex(rgb) {
  return '#' + rgb.map(function(v) {
    var s = clamp255(v).toString(16);
    return s.length === 1 ? '0' + s : s;
  }).join('');
}

// ══ Standard CSS Named Colors (148 CSS Color 4 keywords) ═══════
var CSS_NAMED_COLORS = {
  aliceblue:'#f0f8ff',antiquewhite:'#faebd7',aqua:'#00ffff',aquamarine:'#7fffd4',azure:'#f0ffff',
  beige:'#f5f5dc',bisque:'#ffe4c4',black:'#000000',blanchedalmond:'#ffebcd',blue:'#0000ff',
  blueviolet:'#8a2be2',brown:'#a52a2a',burlywood:'#deb887',cadetblue:'#5f9ea0',chartreuse:'#7fff00',
  chocolate:'#d2691e',coral:'#ff7f50',cornflowerblue:'#6495ed',cornsilk:'#fff8dc',crimson:'#dc143c',
  cyan:'#00ffff',darkblue:'#00008b',darkcyan:'#008b8b',darkgoldenrod:'#b8860b',darkgray:'#a9a9a9',
  darkgreen:'#006400',darkgrey:'#a9a9a9',darkkhaki:'#bdb76b',darkmagenta:'#8b008b',darkolivegreen:'#556b2f',
  darkorange:'#ff8c00',darkorchid:'#9932cc',darkred:'#8b0000',darksalmon:'#e9967a',darkseagreen:'#8fbc8f',
  darkslateblue:'#483d8b',darkslategray:'#2f4f4f',darkslategrey:'#2f4f4f',darkturquoise:'#00ced1',darkviolet:'#9400d3',
  deeppink:'#ff1493',deepskyblue:'#00bfff',dimgray:'#696969',dimgrey:'#696969',dodgerblue:'#1e90ff',
  firebrick:'#b22222',floralwhite:'#fffaf0',forestgreen:'#228b22',fuchsia:'#ff00ff',gainsboro:'#dcdcdc',
  ghostwhite:'#f8f8ff',gold:'#ffd700',goldenrod:'#daa520',gray:'#808080',green:'#008000',
  greenyellow:'#adff2f',grey:'#808080',honeydew:'#f0fff0',hotpink:'#ff69b4',indianred:'#cd5c5c',
  indigo:'#4b0082',ivory:'#fffff0',khaki:'#f0e68c',lavender:'#e6e6fa',lavenderblush:'#fff0f5',
  lawngreen:'#7cfc00',lemonchiffon:'#fffacd',lightblue:'#add8e6',lightcoral:'#f08080',lightcyan:'#e0ffff',
  lightgoldenrodyellow:'#fafad2',lightgray:'#d3d3d3',lightgreen:'#90ee90',lightgrey:'#d3d3d3',lightpink:'#ffb6c1',
  lightsalmon:'#ffa07a',lightseagreen:'#20b2aa',lightskyblue:'#87cefa',lightslategray:'#778899',lightslategrey:'#778899',
  lightsteelblue:'#b0c4de',lightyellow:'#ffffe0',lime:'#00ff00',limegreen:'#32cd32',linen:'#faf0e6',
  magenta:'#ff00ff',maroon:'#800000',mediumaquamarine:'#66cdaa',mediumblue:'#0000cd',mediumorchid:'#ba55d3',
  mediumpurple:'#9370db',mediumseagreen:'#3cb371',mediumslateblue:'#7b68ee',mediumspringgreen:'#00fa9a',mediumturquoise:'#48d1cc',
  mediumvioletred:'#c71585',midnightblue:'#191970',mintcream:'#f5fffa',mistyrose:'#ffe4e1',moccasin:'#ffe4b5',
  navajowhite:'#ffdead',navy:'#000080',oldlace:'#fdf5e6',olive:'#808000',olivedrab:'#6b8e23',
  orange:'#ffa500',orangered:'#ff4500',orchid:'#da70d6',palegoldenrod:'#eee8aa',palegreen:'#98fb98',
  paleturquoise:'#afeeee',palevioletred:'#db7093',papayawhip:'#ffefd5',peachpuff:'#ffdab9',peru:'#cd853f',
  pink:'#ffc0cb',plum:'#dda0dd',powderblue:'#b0e0e6',purple:'#800080',rebeccapurple:'#663399',
  red:'#ff0000',rosybrown:'#bc8f8f',royalblue:'#4169e1',saddlebrown:'#8b4513',salmon:'#fa8072',
  sandybrown:'#f4a460',seagreen:'#2e8b57',seashell:'#fff5ee',sienna:'#a0522d',silver:'#c0c0c0',
  skyblue:'#87ceeb',slateblue:'#6a5acd',slategray:'#708090',slategrey:'#708090',snow:'#fffafa',
  springgreen:'#00ff7f',steelblue:'#4682b4',tan:'#d2b48c',teal:'#008080',thistle:'#d8bfd8',
  tomato:'#ff6347',turquoise:'#40e0d0',violet:'#ee82ee',wheat:'#f5deb3',white:'#ffffff',
  whitesmoke:'#f5f5f5',yellow:'#ffff00',yellowgreen:'#9acd32'
};

// ══ OKLab & OKLCH math + CSS Color 4 Gamut Mapping ═════════════
function linearize(c) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function delinearize(c) {
  c = clamp01(c);
  return (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255;
}

function linearRgbToOklab(lrgb) {
  var lr = lrgb[0], lg = lrgb[1], lb = lrgb[2];
  var l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  var m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  var s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  ];
}

function rgbToOklab(rgb) {
  return linearRgbToOklab([linearize(rgb[0]), linearize(rgb[1]), linearize(rgb[2])]);
}

function oklabToLinearRgb(lab) {
  var L = lab[0], a = lab[1], b = lab[2];
  var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  var l = l_ * l_ * l_;
  var m = m_ * m_ * m_;
  var s = s_ * s_ * s_;
  return [
     4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ];
}

function isLinearRgbInGamut(lrgb) {
  var eps = 1e-6;
  return lrgb[0] >= -eps && lrgb[0] <= 1 + eps &&
         lrgb[1] >= -eps && lrgb[1] <= 1 + eps &&
         lrgb[2] >= -eps && lrgb[2] <= 1 + eps;
}

function oklabToOklch(lab) {
  var C = Math.sqrt(lab[1] * lab[1] + lab[2] * lab[2]);
  var h = Math.atan2(lab[2], lab[1]) * (180 / Math.PI);
  if (h < 0) h += 360;
  return [lab[0], C, h];
}

// Convert OKLab [L, a, b] to sRGB [0..255, 0..255, 0..255] with CSS Color 4 OKLCH chroma gamut-mapping.
function oklabToRgb(lab) {
  var L = lab[0];
  if (L <= 0) return [0, 0, 0];
  if (L >= 1) return [255, 255, 255];
  var lin = oklabToLinearRgb(lab);
  if (!isLinearRgbInGamut(lin)) {
    var C = Math.sqrt(lab[1] * lab[1] + lab[2] * lab[2]);
    if (C > 0) {
      var cosH = lab[1] / C;
      var sinH = lab[2] / C;
      var lo = 0, hi = C;
      for (var iter = 0; iter < 30; iter++) {
        var mid = (lo + hi) * 0.5;
        var testLin = oklabToLinearRgb([L, mid * cosH, mid * sinH]);
        if (isLinearRgbInGamut(testLin)) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      lin = oklabToLinearRgb([L, lo * cosH, lo * sinH]);
    }
  }
  return [clamp255(delinearize(lin[0])), clamp255(delinearize(lin[1])), clamp255(delinearize(lin[2]))];
}

function oklchToHex(L, C, h) {
  if (Array.isArray(L)) {
    h = L[2];
    C = L[1];
    L = L[0];
  }
  var cVal = Math.max(0, Number(C) || 0);
  var hRad = ((Number(h) || 0) * Math.PI) / 180;
  return rgbToHex(oklabToRgb([Number(L) || 0, cVal * Math.cos(hRad), cVal * Math.sin(hRad)]));
}

function hexToOklch(hex) { return oklabToOklch(rgbToOklab(hexToRgb(hex))); }
function fmtOklch(lch) { return 'oklch(' + lch[0].toFixed(4) + ' ' + lch[1].toFixed(4) + ' ' + lch[2].toFixed(2) + ')'; }

// ══ Color string parsers ════════════════════════════════════════
var _NUM_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
var _PCT_RE = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)%$/i;
var _ANG_RE = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?$/i;

function parseHexColor(input) {
  if (typeof input !== 'string') return null;
  var s = input.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]+$/.test(s)) return null;
  if (s.length === 3 || s.length === 4) {
    return [
      parseInt(s.charAt(0) + s.charAt(0), 16),
      parseInt(s.charAt(1) + s.charAt(1), 16),
      parseInt(s.charAt(2) + s.charAt(2), 16)
    ];
  }
  if (s.length === 6 || s.length === 8) {
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  return null;
}

function parseNumberOrPercent(token) {
  var v = String(token || '').trim().toLowerCase();
  if (v === 'none') return { value: 0, isPercent: false, isNone: true };
  var pm = v.match(_PCT_RE);
  if (pm) {
    var pn = parseFloat(pm[1]);
    return isFinite(pn) ? { value: pn, isPercent: true, isNone: false } : null;
  }
  if (_NUM_RE.test(v)) {
    var nn = parseFloat(v);
    return isFinite(nn) ? { value: nn, isPercent: false, isNone: false } : null;
  }
  return null;
}

function parseHue(s) {
  var v = String(s || '').trim().toLowerCase();
  if (v === 'none') return 0;
  var m = v.match(_ANG_RE);
  if (!m) return null;
  var n = parseFloat(m[1]);
  if (!isFinite(n)) return null;
  var unit = m[2] || 'deg';
  if (unit === 'turn') n *= 360;
  else if (unit === 'rad') n *= (180 / Math.PI);
  else if (unit === 'grad') n *= 0.9;
  n = n % 360;
  if (n < 0) n += 360;
  return n;
}

function parseRatio(s, strictPercentScale) {
  var t = parseNumberOrPercent(s);
  if (!t) return null;
  if (t.isPercent) return clamp01(t.value / 100);
  if (strictPercentScale) return clamp01(t.value);
  return clamp01(t.value > 1 ? t.value / 100 : t.value);
}

function parseAlphaToken(s) {
  var t = parseNumberOrPercent(s);
  if (!t) return null;
  if (t.isNone) return 0;
  return clamp01(t.isPercent ? t.value / 100 : t.value);
}

// Parse functional body `a, b, c[, alpha]` or `a b c [/ alpha]`.
// Rejects invalid alpha or zero-alpha (`alpha <= 0`) noise.
function splitColorArgs(inner) {
  var body = String(inner || '').trim();
  if (!body || /[()]/.test(body)) return null;
  var channels, alphaStr = null;
  if (body.indexOf(',') !== -1) {
    if (body.indexOf('/') !== -1) return null;
    var cParts = body.split(',');
    if (cParts.length !== 3 && cParts.length !== 4) return null;
    channels = [cParts[0].trim(), cParts[1].trim(), cParts[2].trim()];
    if (cParts.length === 4) alphaStr = cParts[3].trim();
  } else {
    var sParts = body.split('/');
    if (sParts.length > 2) return null;
    channels = sParts[0].trim().split(/\s+/);
    if (channels.length !== 3) return null;
    if (sParts.length === 2) alphaStr = sParts[1].trim();
  }
  if (!channels[0] || !channels[1] || !channels[2]) return null;
  if (alphaStr !== null) {
    if (!alphaStr) return null;
    var a = parseAlphaToken(alphaStr);
    if (a === null || a <= 0) return null;
  }
  return channels;
}

function hsvToRgb(h, s, v) {
  var c = v * s;
  var x = c * (1 - Math.abs((h / 60) % 2 - 1));
  var m = v - c;
  var rgb1 = [0, 0, 0];
  if (h < 60) rgb1 = [c, x, 0];
  else if (h < 120) rgb1 = [x, c, 0];
  else if (h < 180) rgb1 = [0, c, x];
  else if (h < 240) rgb1 = [0, x, c];
  else if (h < 300) rgb1 = [x, 0, c];
  else rgb1 = [c, 0, x];
  return [(rgb1[0] + m) * 255, (rgb1[1] + m) * 255, (rgb1[2] + m) * 255];
}

function rgbToHsv(rgb) {
  var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  var h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max === 0 ? 0 : d / max, max];
}

function hslToRgb(h, s, l) {
  var c = (1 - Math.abs(2 * l - 1)) * s;
  var x = c * (1 - Math.abs((h / 60) % 2 - 1));
  var m = l - c / 2;
  var rgb1 = [0, 0, 0];
  if (h < 60) rgb1 = [c, x, 0];
  else if (h < 120) rgb1 = [x, c, 0];
  else if (h < 180) rgb1 = [0, c, x];
  else if (h < 240) rgb1 = [0, x, c];
  else if (h < 300) rgb1 = [x, 0, c];
  else rgb1 = [c, 0, x];
  return [(rgb1[0] + m) * 255, (rgb1[1] + m) * 255, (rgb1[2] + m) * 255];
}

function hwbToRgb(h, w, b) {
  if (w + b >= 1) {
    var g = (w / (w + b)) * 255;
    return [g, g, g];
  }
  var pure = hslToRgb(h, 1, 0.5);
  var factor = 1 - w - b;
  var offset = w * 255;
  return [
    pure[0] * factor + offset,
    pure[1] * factor + offset,
    pure[2] * factor + offset
  ];
}

function cieLabToHex(L, a, b) {
  if (L <= 0) return '#000000';
  if (L >= 100 && Math.abs(a) < 1e-6 && Math.abs(b) < 1e-6) return '#ffffff';
  var fy = (L + 16) / 116;
  var fx = a / 500 + fy;
  var fz = fy - b / 200;
  function invF(t) {
    var t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  }
  var x = invF(fx) * 0.95047;
  var y = invF(fy);
  var z = invF(fz) * 1.08883;
  var lrgb = [
     3.2404541621141045 * x - 1.5371385127977166 * y - 0.498531409556016   * z,
    -0.9692660305051879 * x + 1.8760108454466942 * y + 0.041556017530349834 * z,
     0.055643430959114726 * x - 0.2040259135167538 * y + 1.0572251882231791 * z
  ];
  if (isLinearRgbInGamut(lrgb)) {
    return rgbToHex([delinearize(lrgb[0]), delinearize(lrgb[1]), delinearize(lrgb[2])]);
  }
  return rgbToHex(oklabToRgb(linearRgbToOklab(lrgb)));
}

function parseFunctionalColor(raw) {
  var m = raw.match(/^([a-z]+)\((.+)\)$/i);
  if (!m) return null;
  var fn = m[1].toLowerCase();
  var p = splitColorArgs(m[2]);
  if (!p) return null;

  if (fn === 'rgb' || fn === 'rgba') {
    var rgb = [];
    for (var i = 0; i < 3; i++) {
      var tok = parseNumberOrPercent(p[i]);
      if (!tok) return null;
      var ch = tok.isPercent ? (tok.value / 100) * 255 : tok.value;
      rgb.push(Math.min(255, Math.max(0, ch)));
    }
    return rgbToHex(rgb);
  }

  if (fn === 'hsl' || fn === 'hsla') {
    var hh = parseHue(p[0]);
    var hs = parseRatio(p[1], false);
    var hl = parseRatio(p[2], false);
    if (hh === null || hs === null || hl === null) return null;
    return rgbToHex(hslToRgb(hh, hs, hl));
  }

  if (fn === 'hwb') {
    var wh = parseHue(p[0]);
    var ww = parseNumberOrPercent(p[1]);
    var wb = parseNumberOrPercent(p[2]);
    if (wh === null || !ww || !wb) return null;
    var wVal = clamp01(ww.isPercent ? ww.value / 100 : (ww.value > 1 ? ww.value / 100 : ww.value));
    var bVal = clamp01(wb.isPercent ? wb.value / 100 : (wb.value > 1 ? wb.value / 100 : wb.value));
    return rgbToHex(hwbToRgb(wh, wVal, bVal));
  }

  if (fn === 'hsv' || fn === 'hsb') {
    var vh = parseHue(p[0]);
    var vs = parseRatio(p[1], false);
    var vv = parseRatio(p[2], false);
    if (vh === null || vs === null || vv === null) return null;
    return rgbToHex(hsvToRgb(vh, vs, vv));
  }

  if (fn === 'oklab') {
    var ol = parseNumberOrPercent(p[0]);
    var oa = parseNumberOrPercent(p[1]);
    var ob = parseNumberOrPercent(p[2]);
    if (!ol || !oa || !ob) return null;
    var L = clamp01(ol.isPercent ? ol.value / 100 : ol.value);
    var a = oa.isPercent ? (oa.value / 100) * 0.4 : oa.value;
    var b = ob.isPercent ? (ob.value / 100) * 0.4 : ob.value;
    return rgbToHex(oklabToRgb([L, a, b]));
  }

  if (fn === 'oklch' || fn === 'okhcl') {
    // formatAsInputColor(hex, 'okhcl') emits (L C h) order; also support (Hdeg C L) if arg0 is an explicit angle or >1 hue with arg2<=1.
    var lTok = p[0], cTok = p[1], hTok = p[2];
    if (fn === 'okhcl') {
      var hasAngleUnit = /(deg|rad|grad|turn)$/i.test(p[0].trim());
      var p0Num = parseNumberOrPercent(p[0]);
      var p2Num = parseNumberOrPercent(p[2]);
      if (hasAngleUnit || (p0Num && !p0Num.isPercent && p0Num.value > 1 && p2Num && (p2Num.isPercent || p2Num.value <= 1))) {
        hTok = p[0];
        cTok = p[1];
        lTok = p[2];
      }
    }
    var kl = parseNumberOrPercent(lTok);
    var kc = parseNumberOrPercent(cTok);
    var kh = parseHue(hTok);
    if (!kl || !kc || kh === null) return null;
    var okL = clamp01(kl.isPercent ? kl.value / 100 : kl.value);
    var okC = Math.max(0, kc.isPercent ? (kc.value / 100) * 0.4 : kc.value);
    return oklchToHex(okL, okC, kh);
  }

  if (fn === 'lab') {
    var ll = parseNumberOrPercent(p[0]);
    var la = parseNumberOrPercent(p[1]);
    var lb2 = parseNumberOrPercent(p[2]);
    if (!ll || !la || !lb2) return null;
    var cieL = Math.min(100, Math.max(0, ll.value));
    var cieA = la.isPercent ? (la.value / 100) * 125 : la.value;
    var cieB = lb2.isPercent ? (lb2.value / 100) * 125 : lb2.value;
    return cieLabToHex(cieL, cieA, cieB);
  }

  if (fn === 'lch') {
    var cl = parseNumberOrPercent(p[0]);
    var cc = parseNumberOrPercent(p[1]);
    var ch2 = parseHue(p[2]);
    if (!cl || !cc || ch2 === null) return null;
    var lchL = Math.min(100, Math.max(0, cl.value));
    var lchC = Math.max(0, cc.isPercent ? (cc.value / 100) * 150 : cc.value);
    var lchRad = (ch2 * Math.PI) / 180;
    return cieLabToHex(lchL, lchC * Math.cos(lchRad), lchC * Math.sin(lchRad));
  }

  return null;
}

var _cssColorProbe = null;
function parseCssColorToHex(input) {
  var key = String(input || '').trim().toLowerCase();
  if (!key) return null;
  if (/^(transparent|currentcolor|inherit|initial|unset|revert|revert-layer|none)$/.test(key)) return null;
  if (Object.prototype.hasOwnProperty.call(CSS_NAMED_COLORS, key)) {
    return CSS_NAMED_COLORS[key];
  }
  // Only fall back to canvas probe for single-identifier CSS named/system colors in browser
  if (!/^[a-z]+$/i.test(key)) return null;
  if (typeof document === 'undefined') return null;
  if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', key)) return null;
  if (!_cssColorProbe) {
    var canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    _cssColorProbe = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!_cssColorProbe) return null;
  var ctx = _cssColorProbe;
  try {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, 1, 1);
    var px = ctx.getImageData(0, 0, 1, 1).data;
    if (px[3] === 0) return null;
    return rgbToHex([px[0], px[1], px[2]]);
  } catch (err) {
    return null;
  }
}

function normalizeColorLookupText(str) {
  var s = String(str || '').replace(/[\s\u3000]+/g, '').toLowerCase();
  var out = '';
  for (var i = 0; i < s.length; i++) {
    var code = s.charCodeAt(i);
    // Katakana U+30A1..U+30F6 -> Hiragana U+3041..U+3096; U+30FD/30FE -> U+309D/309E
    if ((code >= 0x30a1 && code <= 0x30f6) || code === 0x30fd || code === 0x30fe) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += s.charAt(i);
    }
  }
  return out;
}

function parseCssOnlyToHex(raw) {
  if (!raw) return null;
  if (/^#?[0-9a-fA-F]+$/.test(raw)) {
    var hexLen = raw.charAt(0) === '#' ? raw.length - 1 : raw.length;
    if (hexLen === 3 || hexLen === 4 || hexLen === 6 || hexLen === 8) {
      var compact = raw.charAt(0) === '#' ? raw : '#' + raw;
      // Reject explicit zero-alpha 4/8-digit hex if #0000 or #00000000? Keep RGB for non-zero alpha, reject pure zero-alpha #...0 / #...00 only when alpha is 0?
      var hexRgb = parseHexColor(compact);
      if (hexRgb) return rgbToHex(hexRgb);
    }
  }
  var fnHex = parseFunctionalColor(raw);
  if (fnHex) return fnHex;
  return parseCssColorToHex(raw);
}

function matchColorList(raw, colorList) {
  if (!Array.isArray(colorList) || colorList.length === 0) return null;
  var q = normalizeColorLookupText(raw);
  if (!q) return null;

  var entries = [];
  for (var i = 0; i < colorList.length; i++) {
    var item = colorList[i];
    if (!item) continue;
    var name = Array.isArray(item) ? item[0] : item.name;
    var reading = Array.isArray(item) ? item[1] : item.reading;
    var hex = Array.isArray(item) ? item[2] : item.hex;
    if (!name || !hex) continue;
    var cleanHex = parseCssOnlyToHex(String(hex).trim());
    if (!cleanHex) continue;
    entries.push({
      name: String(name).trim(),
      normName: normalizeColorLookupText(name),
      normReading: reading ? normalizeColorLookupText(reading) : '',
      hex: cleanHex
    });
  }

  // 1. Exact name match
  for (var j = 0; j < entries.length; j++) {
    if (entries[j].normName === q) {
      return { hex: entries[j].hex, matchedName: entries[j].name };
    }
  }

  // 2. Exact reading match
  for (var k = 0; k < entries.length; k++) {
    if (entries[k].normReading && entries[k].normReading === q) {
      return { hex: entries[k].hex, matchedName: entries[k].name };
    }
  }

  function resolveUniquePrefix(matches) {
    if (matches.length === 0) return null;
    if (matches.length === 1) return { hex: matches[0].hex, matchedName: matches[0].name };
    var firstHex = matches[0].hex;
    for (var m = 1; m < matches.length; m++) {
      if (matches[m].hex !== firstHex) return null;
    }
    return { hex: matches[0].hex, matchedName: matches[0].name };
  }

  // 3. Unique prefix match on name
  var namePrefixes = [];
  for (var n = 0; n < entries.length; n++) {
    if (entries[n].normName.indexOf(q) === 0) namePrefixes.push(entries[n]);
  }
  var byNamePrefix = resolveUniquePrefix(namePrefixes);
  if (byNamePrefix) return byNamePrefix;

  // 4. Unique prefix match on reading
  var readingPrefixes = [];
  for (var r = 0; r < entries.length; r++) {
    if (entries[r].normReading && entries[r].normReading.indexOf(q) === 0) {
      readingPrefixes.push(entries[r]);
    }
  }
  return resolveUniquePrefix(readingPrefixes);
}

// Parse CSS color or traditional color name/reading (against optional colorList).
// Returns { hex, matchedName } or null.
function parseColorInput(input, colorList) {
  if (typeof input !== 'string') return null;
  var raw = input.trim();
  if (!raw) return null;
  var cssHex = parseCssOnlyToHex(raw);
  if (cssHex) return { hex: cssHex, matchedName: null };
  return matchColorList(raw, colorList);
}

function parseAnyColorToHex(input, colorList) {
  var res = parseColorInput(input, colorList);
  return res ? res.hex : null;
}

// Handles 'hex', 'rgb', 'hsv', 'oklab', 'oklch', 'okhcl'
function formatAsInputColor(hex, format) {
  var rgb = hexToRgb(hex);
  if (format === 'rgb') return 'rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')';
  if (format === 'hsv') {
    var hsv = rgbToHsv(rgb);
    return 'hsv(' + hsv[0].toFixed(2) + ' ' + (hsv[1] * 100).toFixed(2) + '% ' + (hsv[2] * 100).toFixed(2) + '%)';
  }
  if (format === 'oklab') {
    var lab = rgbToOklab(rgb);
    return 'oklab(' + lab[0].toFixed(4) + ' ' + lab[1].toFixed(4) + ' ' + lab[2].toFixed(4) + ')';
  }
  if (format === 'oklch' || format === 'okhcl') {
    var lch = hexToOklch(hex);
    return format + '(' + lch[0].toFixed(4) + ' ' + lch[1].toFixed(4) + ' ' + lch[2].toFixed(2) + ')';
  }
  return hex.toLowerCase();
}

// ══ Distance functions ═══════════════════════════════════════════
function deltaOklch(a, b) {
  var dL = a[0] - b[0], dC = a[1] - b[1];
  var dh = a[2] - b[2];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  var rad = Math.PI / 180;
  var dH = 2 * Math.sqrt(Math.max(0, a[1] * b[1])) * Math.sin((dh / 2) * rad);
  return Math.sqrt(dL * dL + dC * dC + dH * dH);
}

function rgbToLab(rgb) {
  var rl = linearize(rgb[0]), gl = linearize(rgb[1]), bl = linearize(rgb[2]);
  var x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  var y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750);
  var z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;
  function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

function deltaE2000(lab1, lab2) {
  var L1 = lab1[0], a1 = lab1[1], b1 = lab1[2], L2 = lab2[0], a2 = lab2[1], b2 = lab2[2];
  var rad = Math.PI / 180, deg = 180 / Math.PI;
  var C1 = Math.sqrt(a1 * a1 + b1 * b1), C2 = Math.sqrt(a2 * a2 + b2 * b2);
  var Cab = (C1 + C2) / 2, Cab7 = Math.pow(Cab, 7);
  var G = 0.5 * (1 - Math.sqrt(Cab7 / (Cab7 + Math.pow(25, 7))));
  var a1p = a1 * (1 + G), a2p = a2 * (1 + G);
  var C1p = Math.sqrt(a1p * a1p + b1 * b1), C2p = Math.sqrt(a2p * a2p + b2 * b2);
  var h1p = Math.atan2(b1, a1p) * deg; if (h1p < 0) h1p += 360;
  var h2p = Math.atan2(b2, a2p) * deg; if (h2p < 0) h2p += 360;
  var dLp = L2 - L1, dCp = C2p - C1p;
  var dhp;
  if (C1p * C2p === 0) dhp = 0;
  else if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
  else if (h2p - h1p > 180) dhp = h2p - h1p - 360;
  else dhp = h2p - h1p + 360;
  var dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp / 2 * rad);
  var Lp = (L1 + L2) / 2, Cp = (C1p + C2p) / 2;
  var hp;
  if (C1p * C2p === 0) hp = h1p + h2p;
  else if (Math.abs(h1p - h2p) <= 180) hp = (h1p + h2p) / 2;
  else if (h1p + h2p < 360) hp = (h1p + h2p + 360) / 2;
  else hp = (h1p + h2p - 360) / 2;
  var T = 1 - 0.17 * Math.cos((hp - 30) * rad) + 0.24 * Math.cos(2 * hp * rad) + 0.32 * Math.cos((3 * hp + 6) * rad) - 0.20 * Math.cos((4 * hp - 63) * rad);
  var SL = 1 + 0.015 * (Lp - 50) * (Lp - 50) / Math.sqrt(20 + (Lp - 50) * (Lp - 50));
  var SC = 1 + 0.045 * Cp, SH = 1 + 0.015 * Cp * T;
  var Cp7 = Math.pow(Cp, 7);
  var RT = -2 * Math.sqrt(Cp7 / (Cp7 + Math.pow(25, 7))) * Math.sin(60 * Math.exp(-((hp - 275) / 25) * ((hp - 275) / 25)) * rad);
  return Math.sqrt((dLp / SL) * (dLp / SL) + (dCp / SC) * (dCp / SC) + (dHp / SH) * (dHp / SH) + RT * (dCp / SC) * (dHp / SH));
}

// ══ WCAG 2.1 Contrast & Accessible Foreground ═══════════════════
function luminance(hex) {
  var rgb = hexToRgb(hex);
  return 0.2126 * linearize(rgb[0]) + 0.7152 * linearize(rgb[1]) + 0.0722 * linearize(rgb[2]);
}

function contrastRatio(hex1, hex2) {
  var l1 = luminance(hex1);
  var l2 = luminance(hex2);
  var lighter = Math.max(l1, l2);
  var darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Selects high-contrast foreground text color guaranteeing >= 4.5:1 WCAG AA contrast for every sRGB color.
// Prefers soft editorial #1a1a1a / #f5f5f5 when >= 4.5:1, upgrading to pure #000000 / #ffffff in the mid-gray crossover band.
function txtCol(hex) {
  var cDark = contrastRatio(hex, '#1a1a1a');
  var cLight = contrastRatio(hex, '#f5f5f5');
  if (Math.max(cDark, cLight) >= 4.5) {
    return cDark >= cLight ? '#1a1a1a' : '#f5f5f5';
  }
  return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#ffffff') ? '#000000' : '#ffffff';
}

function isLightForeground(col) {
  return col === '#f5f5f5' || col === '#ffffff';
}

// ══ Strict-Weak-Ordering Perceptual Scoring ═════════════════════
function scoreCandidate(c, biasMode, targetOklchArg) {
  var cOklch = c.oklch || (c.hex ? hexToOklch(c.hex) : [0, 0, 0]);
  var tOklch = targetOklchArg || c.targetOklch || [
    cOklch[0] + (c.dL || 0),
    Math.max(0, cOklch[1] + (c.dC || 0)),
    (((cOklch[2] + (c.dH || 0)) % 360) + 360) % 360
  ];
  var dL = typeof c.dL === 'number' ? c.dL : (tOklch[0] - cOklch[0]);
  var dC = typeof c.dC === 'number' ? c.dC : (tOklch[1] - cOklch[1]);
  var dH = typeof c.dH === 'number' ? c.dH : (tOklch[2] - cOklch[2]);
  if (dH > 180) dH -= 360;
  if (dH < -180) dH += 360;

  var dOklch = typeof c.dOklch === 'number' ? c.dOklch : deltaOklch(tOklch, cOklch);
  var dE = typeof c.dE === 'number' ? c.dE : dOklch * 100;
  var tC = tOklch[1];
  var cC = cOklch[1];
  var dHMetric = typeof c.dHMetric === 'number'
    ? c.dHMetric
    : 2 * Math.sqrt(Math.max(0, tC * cC)) * Math.abs(Math.sin(((dH / 2) * Math.PI) / 180));

  var blend = (dE / 100) * 0.55 + dOklch * 0.45;

  if (biasMode === 'dL') {
    return Math.abs(dL) * 0.8 + blend * 0.2;
  }
  if (biasMode === 'dC') {
    return Math.abs(dC) * 1.92 + blend * 0.2;
  }
  if (biasMode === 'dH') {
    // Near-achromatic target: hue angle is undefined noise; rank low-chroma neutrals with close lightness first.
    if (tC < 0.008) {
      return cC * 2.5 + Math.abs(dL) * 0.35 + blend * 0.15;
    }
    // Chromatic target vs near-achromatic candidate: penalize missing hue/chroma so grays don't outrank true hues.
    if (cC < 0.008) {
      return 0.35 + (tC - cC) * 1.5 + blend * 0.4;
    }
    var angErr = Math.abs(dH) / 180;
    return angErr * 0.6 + dHMetric * 1.2 + dOklch * 0.18;
  }
  return blend;
}

function compareCandidates(a, b, biasMode, targetOklch) {
  var sA = scoreCandidate(a, biasMode, targetOklch);
  var sB = scoreCandidate(b, biasMode, targetOklch);
  if (sA !== sB) return sA - sB;
  var dEA = typeof a.dE === 'number' ? a.dE : 0;
  var dEB = typeof b.dE === 'number' ? b.dE : 0;
  if (dEA !== dEB) return dEA - dEB;
  var dOA = typeof a.dOklch === 'number' ? a.dOklch : 0;
  var dOB = typeof b.dOklch === 'number' ? b.dOklch : 0;
  if (dOA !== dOB) return dOA - dOB;
  var hexA = String(a.hex || '').toLowerCase();
  var hexB = String(b.hex || '').toLowerCase();
  if (hexA !== hexB) return hexA < hexB ? -1 : 1;
  var nameA = String(a.name || '');
  var nameB = String(b.name || '');
  if (nameA !== nameB) return nameA < nameB ? -1 : 1;
  return 0;
}

// ══ Clipboard & Reference Table Helpers ═════════════════════════
function legacyCopyFallback(text) {
  if (typeof document === 'undefined' || !document.body) return false;
  var prevFocus = document.activeElement;
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try {
    ok = !!document.execCommand('copy');
  } catch (err) {
    ok = false;
  } finally {
    if (ta.parentNode) ta.parentNode.removeChild(ta);
    if (prevFocus && typeof prevFocus.focus === 'function') {
      try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  return ok;
}

function copyTextToClipboard(text) {
  var value = String(text == null ? '' : text);
  if (!value) return Promise.resolve(false);
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(value).then(
      function() { return true; },
      function() { return legacyCopyFallback(value); }
    );
  }
  return Promise.resolve(legacyCopyFallback(value));
}

function enhanceReferenceTable(onSelectHex, rootEl) {
  if (typeof document === 'undefined') return function() {};
  var cleanups = [];

  function bindTables() {
    var scope = rootEl || document;
    var tables = scope.querySelectorAll('.colorlink-table');
    for (var t = 0; t < tables.length; t++) {
      (function(table) {
        var rows = table.querySelectorAll('tbody tr');
        for (var r = 0; r < rows.length; r++) {
          var tr = rows[r];
          var hex = tr.getAttribute('data-hex');
          if (!hex) {
            var hashLink = tr.querySelector('a[href^="#"]');
            if (hashLink) {
              var hrefRaw = hashLink.getAttribute('href').slice(1).split(/[&/]/)[0];
              hex = parseCssOnlyToHex('#' + hrefRaw);
            }
          }
          if (!hex) {
            var firstCell = tr.querySelector('td');
            if (firstCell) hex = parseCssOnlyToHex(firstCell.textContent.trim());
          }
          if (!hex) continue;
          tr.setAttribute('data-hex', hex);

          // Remove legacy illegible inline color styles on code/span elements
          var codes = tr.querySelectorAll('code');
          for (var cIdx = 0; cIdx < codes.length; cIdx++) {
            codes[cIdx].style.removeProperty('color');
          }
          var spans = tr.querySelectorAll('td > span:not(.color-swatch-chip)');
          for (var sIdx = 0; sIdx < spans.length; sIdx++) {
            spans[sIdx].style.removeProperty('color');
          }

          // Inject high-contrast swatch chip in first cell if row does not already include one
          if (!tr.querySelector('.color-swatch-chip')) {
            var cell0 = tr.querySelector('td');
            if (cell0) {
              var chip = document.createElement('span');
              chip.className = 'color-swatch-chip';
              chip.setAttribute('aria-hidden', 'true');
              chip.style.backgroundColor = hex;
              cell0.insertBefore(chip, cell0.firstChild);
            }
          }
        }

        function handleClick(ev) {
          var link = ev.target && ev.target.closest ? ev.target.closest('a') : null;
          if (link) {
            var href = link.getAttribute('href') || '';
            // Let external HTTP(S) reference links open normally
            if (href && href.charAt(0) !== '#') return;
          }
          var row = ev.target && ev.target.closest ? ev.target.closest('tbody tr[data-hex]') : null;
          if (!row) return;
          var chosenHex = row.getAttribute('data-hex');
          if (link) {
            var hAttr = (link.getAttribute('href') || '').slice(1).split(/[&/]/)[0];
            var fromLink = parseCssOnlyToHex('#' + hAttr);
            if (fromLink) chosenHex = fromLink;
          }
          if (chosenHex && typeof onSelectHex === 'function') {
            onSelectHex(chosenHex, ev);
          }
        }

        table.addEventListener('click', handleClick);
        cleanups.push(function() {
          table.removeEventListener('click', handleClick);
        });
      })(tables[t]);
    }
  }

  if (document.readyState === 'loading') {
    var onReady = function() { bindTables(); };
    document.addEventListener('DOMContentLoaded', onReady, { once: true });
    cleanups.push(function() { document.removeEventListener('DOMContentLoaded', onReady); });
  } else {
    bindTables();
    // If React mounted before <details class="colorlink-details"> below #root finished parsing, retry once on next frame.
    if ((rootEl || document).querySelectorAll('.colorlink-table').length === 0 && typeof requestAnimationFrame === 'function') {
      var rafId = requestAnimationFrame(function() { bindTables(); });
      cleanups.push(function() { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); });
    }
  }

  return function() {
    for (var i = 0; i < cleanups.length; i++) cleanups[i]();
    cleanups.length = 0;
  };
}

// ══ Animated changes ═════════════════════════════════════════════
// color-matcher.css moves everything: a view transition swaps the lists, the
// colors are transitions. Only the codes need a script, which spells out the
// color that --wm-code has reached in each frame.
var _motion = null;

// The three numbers inside oklab(): browsers blend these alike, colors not
function oklabNumbers(hex) { return rgbToOklab(hexToRgb(hex)).join(' '); }

function rollColorCode(input) {
  var text = input.value;
  var format = text.split('(')[0];
  var shown = text;
  (function step() {
    if (input.value !== shown) return; // typed in, or already on to the next color
    var lab = getComputedStyle(input).getPropertyValue('--wm-code').split(' ').map(Number);
    shown = formatAsInputColor(rgbToHex(oklabToRgb(lab)), format);
    input.value = shown;
    if (shown !== text) requestAnimationFrame(step);
  })();
}

// name: wm-shuffle (other colors) or wm-reorder (same color, another list)
function animateChange(name, update) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  var root = document.documentElement;
  root.classList.remove('wm-shuffle', 'wm-reorder');
  root.classList.add(name);
  var motion = _motion = document.startViewTransition(function() {
    var inputs = Array.from(document.querySelectorAll('.wm-color-text'));
    var before = inputs.map(function(input) { return input.value; });
    ReactDOM.flushSync(update);
    inputs.forEach(function(input, i) {
      if (input.value !== before[i]) rollColorCode(input);
    });
  });
  motion.ready.catch(function() {}); // rejected when the next click comes early
  motion.finished.finally(function() {
    if (_motion === motion) root.classList.remove(name);
  });
}

// ══ App factory ══════════════════════════════════════════════════
// W         — array of [name, reading, hex] (the color dataset)
// baseHexes — array of hex strings for initial color picker presets
// formats   — array of format strings for random color input display
// config    — { fallbackHex, defaultTopN, topNOptions, nameFont, readingIsRuby, linkerUrl, labels, isExactFn, footerNodes(e) }
function makeColorMatcherApp(W, baseHexes, formats, config) {
  var cfg = config || {};
  var COLORS = (W || []).map(function(c) {
    var cleanHex = String(c[2] || '#000000').toLowerCase();
    return {
      name: c[0],
      reading: c[1],
      hex: cleanHex,
      oklch: hexToOklch(cleanHex),
      lab: rgbToLab(hexToRgb(cleanHex))
    };
  });

  var _fallback = (cfg.fallbackHex || (baseHexes && baseHexes[0]) || '#4c6473').toLowerCase();
  var _formats = Array.isArray(formats) && formats.length > 0 ? formats : ['hex'];
  var INITIAL_INPUTS = (baseHexes && baseHexes.length > 0 ? baseHexes : [_fallback]).map(function(hex) {
    var fmt = _formats[Math.floor(Math.random() * _formats.length)];
    var s = formatAsInputColor(hex, fmt);
    return parseAnyColorToHex(s) ? s : hex.toLowerCase();
  });

  function pickPreset() {
    var a = INITIAL_INPUTS.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    var text = a[0] || _fallback;
    return { text: text, hex: parseAnyColorToHex(text, COLORS) || _fallback };
  }

  var _defaultTopN = cfg.defaultTopN || 7;
  var _topNOptions = Array.isArray(cfg.topNOptions) && cfg.topNOptions.length > 0 ? cfg.topNOptions : [7, 13, 33, 56];
  var _maxColors = Math.max(COLORS.length, _topNOptions[_topNOptions.length - 1] || 100);

  function normalizeTopN(n) {
    var num = Number(n);
    if (!isFinite(num) || num < 1) return _defaultTopN;
    return Math.min(_maxColors, Math.max(1, Math.round(num)));
  }

  function parseHash(ignoreOnReload) {
    var result = { hex: null, topN: null, bias: null };
    try {
      var nav = typeof performance !== 'undefined' && performance.getEntriesByType &&
                performance.getEntriesByType('navigation')[0];
      var navType = nav ? nav.type : 'navigate';
      var raw = typeof location !== 'undefined' ? location.hash.slice(1) : '';
      if (!raw) return result;
      var decoded = raw;
      try { decoded = decodeURIComponent(raw); } catch (e) {}
      var parts = decoded.split('&');
      if (!ignoreOnReload || navType !== 'reload') {
        var firstPart = parts[0].trim();
        if (firstPart && firstPart.indexOf('=') === -1) {
          var hex = parseAnyColorToHex(firstPart.charAt(0) === '#' ? firstPart : '#' + firstPart, COLORS) ||
                    parseAnyColorToHex(firstPart, COLORS);
          if (hex) result.hex = hex;
        }
      }
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        if (kv.length !== 2) continue;
        if (kv[0] === 'topN') {
          var n = parseInt(kv[1], 10);
          if (!isNaN(n)) result.topN = normalizeTopN(n);
        } else if (kv[0] === 'bias' && /^(default|dL|dC|dH)$/.test(kv[1])) {
          result.bias = kv[1];
        }
      }
    } catch (err) {}
    return result;
  }

  var _parsed = parseHash(true);
  var _initPreset = _parsed.hex ? { text: _parsed.hex, hex: _parsed.hex } : pickPreset();
  var e = React.createElement;
  var _nameFont = cfg.nameFont || 'serif';
  var _readingIsRuby = !!cfg.readingIsRuby;
  var _linkerUrl = cfg.linkerUrl || '';
  var _isJa = _readingIsRuby || (typeof document !== 'undefined' && document.documentElement && /^ja\b/i.test(document.documentElement.lang || ''));

  var _defaultLabels = _isJa ? {
    pickColor: '基準色を選択',
    randomColor: '伝統色をランダムに選択',
    colorInput: '色を入力（HEX、RGB、HSL、HSV、OKLab、OKLCH、伝統色名）',
    invalidColor: '色値を認識できません',
    topN: '表示件数',
    bias: '並び順の偏向',
    topLabel: 'Top',
    biasLabel: '偏向',
    biasDefault: '基本',
    exactMatch: '完全一致',
    achromaticHue: '—',
    copied: 'コピー済',
    copyFailed: 'コピー失敗',
    copyLabel: 'コピー：',
    useAsBase: '基準色にする',
    openLinker: '色橋'
  } : {
    pickColor: '選擇基準色',
    randomColor: '隨機切換傳統色',
    colorInput: '輸入顏色（HEX、RGB、HSL、HSV、OKLab、OKLCH 或傳統色名）',
    invalidColor: '尚未識別色值',
    topN: '顯示筆數',
    bias: '排序偏向',
    topLabel: 'Top',
    biasLabel: '偏向',
    biasDefault: '基本',
    exactMatch: '完全一致',
    achromaticHue: '—',
    copied: '已複製',
    copyFailed: '複製失敗',
    copyLabel: '複製：',
    useAsBase: '設為基準色',
    openLinker: '色橋'
  };
  var _labels = Object.assign(_defaultLabels, cfg.labels || {});

  var _defaultIsExact = function(c, currentHex) {
    return String(c.hex || '').toLowerCase() === String(currentHex || '').toLowerCase();
  };
  var _isExactFn = cfg.isExactFn || _defaultIsExact;
  var _footerNodes = cfg.footerNodes || function() { return []; };

  var _fineMQ = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(pointer: fine)')
    : null;

  function App() {
    var _ih = React.useState(_initPreset.hex);
    var inputHex = _ih[0], setInputHex = _ih[1];
    var _ti = React.useState(_initPreset.text);
    var textInput = _ti[0], setTextInput = _ti[1];
    var _tn = React.useState(_parsed.topN !== null ? _parsed.topN : _defaultTopN);
    var topN = _tn[0], setTopN = _tn[1];
    var _bi = React.useState(_parsed.bias !== null ? _parsed.bias : 'default');
    var bias = _bi[0], setBias = _bi[1];
    var _fp = React.useState(_fineMQ ? _fineMQ.matches : false);
    var hasFinePointer = _fp[0], setHasFinePointer = _fp[1];
    var _cp = React.useState({ key: null, ok: true, msg: '' });
    var copyState = _cp[0], setCopyState = _cp[1];

    var pickerRef = React.useRef(null);
    var copyTimerRef = React.useRef(null);
    var lastAnnounceRef = React.useRef('');

    React.useEffect(function() {
      if (!_fineMQ) return;
      var onChange = function(ev) { setHasFinePointer(ev.matches); };
      if (typeof _fineMQ.addEventListener === 'function') {
        _fineMQ.addEventListener('change', onChange);
        return function() { _fineMQ.removeEventListener('change', onChange); };
      } else if (typeof _fineMQ.addListener === 'function') {
        _fineMQ.addListener(onChange);
        return function() { _fineMQ.removeListener(onChange); };
      }
    }, []);

    React.useEffect(function() {
      var newHash = '#' + inputHex.slice(1) + '&topN=' + topN + '&bias=' + bias;
      if (typeof history !== 'undefined' && typeof location !== 'undefined' && location.hash !== newHash) {
        history.replaceState(null, '', newHash);
      }
    }, [inputHex, topN, bias]);

    React.useEffect(function() {
      if (typeof window === 'undefined') return;
      function onHashChange() {
        var p = parseHash(false);
        animateChange('wm-shuffle', function() {
          if (p.hex) {
            setInputHex(p.hex);
            setTextInput(p.hex);
          }
          if (p.topN !== null) setTopN(p.topN);
          if (p.bias !== null) setBias(p.bias);
        });
      }
      window.addEventListener('hashchange', onHashChange);
      return function() { window.removeEventListener('hashchange', onHashChange); };
    }, []);

    React.useEffect(function() {
      return enhanceReferenceTable(function(chosenHex, ev) {
        if (ev.target.closest('a')) return; // its #hash gets to onHashChange
        animateChange('wm-shuffle', function() {
          setInputHex(chosenHex);
          setTextInput(chosenHex);
        });
      });
    }, []);

    React.useEffect(function() {
      return function() {
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      };
    }, []);

    function triggerCopy(copyKey, textValue) {
      copyTextToClipboard(textValue).then(function(ok) {
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        var baseMsg = (ok ? _labels.copied : _labels.copyFailed) + ' ' + textValue;
        if (baseMsg === lastAnnounceRef.current) baseMsg += '\u00a0';
        lastAnnounceRef.current = baseMsg;
        setCopyState({ key: copyKey, ok: ok, msg: baseMsg });
        copyTimerRef.current = setTimeout(function() {
          setCopyState({ key: null, ok: true, msg: '' });
        }, 1800);
      });
    }

    function openPickerAtCursor(ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[data-no-picker="true"]')) return;
      var input = pickerRef.current;
      if (!input) return;
      if (hasFinePointer) {
        var rect = ev.currentTarget.getBoundingClientRect();
        input.style.left = (ev.clientX - rect.left) + 'px';
        input.style.top = (ev.clientY - rect.top) + 'px';
      }
      if (typeof input.showPicker === 'function') {
        try { input.showPicker(); return; } catch (err) {}
      }
      input.click();
    }

    function openPickerFromButton(ev) {
      ev.stopPropagation();
      var input = pickerRef.current;
      if (!input) return;
      if (hasFinePointer) {
        var panel = ev.currentTarget.closest('.wm-input-panel') || ev.currentTarget.parentElement;
        var btnRect = ev.currentTarget.getBoundingClientRect();
        var panelRect = panel ? panel.getBoundingClientRect() : btnRect;
        input.style.left = (btnRect.left - panelRect.left + btnRect.width / 2) + 'px';
        input.style.top = (btnRect.top - panelRect.top + btnRect.height / 2) + 'px';
      }
      if (typeof input.showPicker === 'function') {
        try { input.showPicker(); return; } catch (err) {}
      }
      input.click();
    }

    function pickRandomColor(ev) {
      if (ev) ev.stopPropagation();
      var pool = COLORS.length > 1
        ? COLORS.filter(function(c) { return c.hex !== inputHex; })
        : COLORS;
      var chosenHex;
      if (pool.length > 0) {
        chosenHex = pool[Math.floor(Math.random() * pool.length)].hex;
      } else {
        chosenHex = pickPreset().hex;
      }
      var fmt = _formats[Math.floor(Math.random() * _formats.length)];
      var formatted = formatAsInputColor(chosenHex, fmt);
      animateChange('wm-shuffle', function() {
        setInputHex(chosenHex);
        setTextInput(parseAnyColorToHex(formatted, COLORS) ? formatted : chosenHex);
      });
    }

    var parsedLive = React.useMemo(function() {
      return parseColorInput(textInput, COLORS);
    }, [textInput]);

    var isInputInvalid = textInput.trim().length > 0 && !parsedLive;

    var results = React.useMemo(function() {
      var targetLab = rgbToLab(hexToRgb(inputHex));
      var targetOklch = hexToOklch(inputHex);
      return COLORS.map(function(c) {
        var dL = targetOklch[0] - c.oklch[0];
        var dC = targetOklch[1] - c.oklch[1];
        var dH = targetOklch[2] - c.oklch[2];
        if (dH > 180) dH -= 360;
        if (dH < -180) dH += 360;
        var dE = deltaE2000(targetLab, c.lab);
        var dOklch = deltaOklch(targetOklch, c.oklch);
        var dHMetric = 2 * Math.sqrt(Math.max(0, targetOklch[1] * c.oklch[1])) *
                       Math.abs(Math.sin(((dH / 2) * Math.PI) / 180));
        var isAchromaticHue = targetOklch[1] < 0.004 || c.oklch[1] < 0.004;
        return Object.assign({}, c, {
          targetOklch: targetOklch,
          dE: dE,
          dOklch: dOklch,
          dHMetric: dHMetric,
          dL: dL,
          dC: dC,
          dH: dH,
          isAchromaticHue: isAchromaticHue
        });
      })
      .sort(function(a, b) { return compareCandidates(a, b, bias, targetOklch); })
      .slice(0, topN);
    }, [inputHex, topN, bias]);

    function handleText(ev) {
      var v = ev.target.value;
      setTextInput(v);
      var p = parseColorInput(v, COLORS);
      if (p) setInputHex(p.hex);
    }

    function handlePicker(ev) {
      var v = ev.target.value.toLowerCase();
      setInputHex(v);
      setTextInput(v);
    }

    var baseOklch = hexToOklch(inputHex);
    var inputFmt = fmtOklch(baseOklch);
    var inputHexLower = inputHex.toLowerCase();
    var inputTxtCol = txtCol(inputHex);

    var selectTopNOptions = _topNOptions.indexOf(topN) !== -1
      ? _topNOptions
      : _topNOptions.concat([topN]).sort(function(a, b) { return a - b; });

    var topMatch = results[0];
    var liveSummaryText = topMatch
      ? (_isJa
          ? '基準色 ' + inputHexLower + '、上位 ' + results.length + ' 件の近似色（第1位：' + topMatch.name + ' ' + topMatch.hex + '）'
          : '基準色 ' + inputHexLower + '，顯示前 ' + results.length + ' 筆近似色（首選：' + topMatch.name + ' ' + topMatch.hex + '）')
      : '';

    var seenKeys = {};

    return e('div', { style: { maxWidth: '60rem', margin: '0 auto', padding: '0.75rem 0 0' } },

      // Serene single-block color preview & inline underline controls (matching original design)
      e('div', {
        className: 'wm-input-panel',
        style: {
          '--wm-code': oklabNumbers(inputHex),
          background: 'oklab(var(--wm-code))',
          cursor: hasFinePointer ? 'pointer' : undefined
        },
        onClick: hasFinePointer ? openPickerAtCursor : undefined
      },
        hasFinePointer
          ? e('input', {
              ref: pickerRef,
              type: 'color',
              value: inputHex,
              onChange: handlePicker,
              tabIndex: -1,
              'aria-hidden': true,
              style: {
                position: 'absolute',
                top: 0,
                left: 0,
                width: 1,
                height: 1,
                transform: 'translate(-50%,-50%)',
                opacity: 0,
                pointerEvents: 'none',
                zIndex: 1,
                marginBottom: 0
              }
            })
          : e('input', {
              ref: pickerRef,
              type: 'color',
              value: inputHex,
              onChange: handlePicker,
              tabIndex: -1,
              'aria-hidden': true,
              style: {
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
                border: 'none',
                padding: 0,
                zIndex: 1,
                marginBottom: 0
              }
            }),

        e('div', { className: 'wm-controls' },
          e('div', { className: 'wm-primary-row' },
            e('button', {
              type: 'button',
              className: 'wm-picker-btn',
              'aria-label': _labels.pickColor,
              'data-no-picker': 'true',
              onClick: openPickerFromButton,
              style: { color: inputTxtCol }
            },
              e('svg', {
                width: 16,
                height: 16,
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 2,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                'aria-hidden': true
              },
                e('path', { d: 'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z' }),
                e('circle', { cx: 13.5, cy: 6.5, r: 0.5, fill: 'currentColor' }),
                e('circle', { cx: 17.5, cy: 10.5, r: 0.5, fill: 'currentColor' }),
                e('circle', { cx: 6.5, cy: 12.5, r: 0.5, fill: 'currentColor' }),
                e('circle', { cx: 8.5, cy: 7.5, r: 0.5, fill: 'currentColor' })
              )
            ),

            e('input', {
              className: isInputInvalid ? 'wm-color-text is-invalid' : 'wm-color-text',
              type: 'text',
              value: textInput,
              onChange: handleText,
              placeholder: 'hex/rgb/hsv/lab/lch',
              spellCheck: false,
              'data-no-picker': 'true',
              'aria-label': _labels.colorInput,
              'aria-invalid': isInputInvalid ? 'true' : undefined,
              'aria-describedby': isInputInvalid ? 'wm-input-error-msg' : undefined,
              title: inputFmt,
              style: {
                '--wm-code': oklabNumbers(inputHex),
                fontSize: '1.125rem',
                fontFamily: "'Berkeley Mono','Fira Code',monospace",
                fontWeight: 600,
                textAlign: 'center',
                padding: '0.375rem 0.5rem',
                background: 'transparent',
                borderRadius: 0,
                color: inputTxtCol,
                pointerEvents: 'auto',
                marginBottom: 0
              }
            }),

            e('button', {
              type: 'button',
              className: 'wm-random-btn',
              'aria-label': _labels.randomColor,
              title: _labels.randomColor,
              'data-no-picker': 'true',
              onClick: pickRandomColor,
              style: { color: inputTxtCol }
            },
              e('svg', {
                width: 16,
                height: 16,
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 2,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
                'aria-hidden': true
              },
                e('polyline', { points: '16 3 21 3 21 8' }),
                e('line', { x1: 4, y1: 20, x2: 21, y2: 3 }),
                e('polyline', { points: '21 16 21 21 16 21' }),
                e('line', { x1: 15, y1: 15, x2: 21, y2: 21 }),
                e('line', { x1: 4, y1: 4, x2: 9, y2: 9 })
              )
            )
          ),

          e('div', {
            className: 'wm-top-controls',
            style: { fontSize: '1.125rem', color: inputTxtCol }
          },
            e('label', { htmlFor: 'wm-topn-select' }, _labels.topLabel),
            e('select', {
              id: 'wm-topn-select',
              value: topN,
              onChange: function(ev) {
                var n = normalizeTopN(ev.target.value);
                animateChange('wm-reorder', function() { setTopN(n); });
              },
              'data-no-picker': 'true',
              'aria-label': _labels.topN,
              style: {
                fontSize: '1.125rem',
                textAlign: 'center',
                padding: '0.25rem 0.5rem',
                borderRadius: 0,
                border: 'none',
                borderBottom: '2px solid ' + inputTxtCol + '54',
                cursor: 'pointer',
                background: 'transparent',
                color: inputTxtCol,
                marginBottom: 0
              }
            },
              selectTopNOptions.map(function(n) { return e('option', { key: n, value: n }, n); })
            ),
            e('label', { htmlFor: 'wm-bias-select' }, _labels.biasLabel),
            e('select', {
              id: 'wm-bias-select',
              value: bias,
              onChange: function(ev) {
                var v = ev.target.value;
                animateChange('wm-reorder', function() { setBias(v); });
              },
              'data-no-picker': 'true',
              'aria-label': _labels.bias,
              style: {
                fontSize: '1.125rem',
                textAlign: 'center',
                padding: '0.25rem 0.5rem',
                borderRadius: 0,
                border: 'none',
                borderBottom: '2px solid ' + inputTxtCol + '54',
                cursor: 'pointer',
                background: 'transparent',
                color: inputTxtCol,
                marginBottom: 0
              }
            },
              e('option', { value: 'default' }, _labels.biasDefault),
              e('option', { value: 'dH' }, '\u0394H'),
              e('option', { value: 'dC' }, '\u0394C'),
              e('option', { value: 'dL' }, '\u0394L')
            )
          )
        )
      ),

      // Only show a quiet inline error message when the typed text cannot be parsed
      isInputInvalid
        ? e('div', { id: 'wm-input-error-msg', className: 'wm-invalid-hint', role: 'status' },
            _labels.invalidColor)
        : null,

      // Accessible live announcements (result summary + clipboard confirmation)
      e('div', { className: 'visually-hidden', 'aria-live': 'polite', 'aria-atomic': 'true' }, liveSummaryText),
      e('div', { className: 'visually-hidden', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, copyState.msg),

      // Serene two-line swatch rows matching the original layout
      e('ol', { className: 'wm-results-list', role: 'list' },
        results.map(function(c, i) {
          var isExact = _isExactFn === _defaultIsExact
            ? _defaultIsExact(c, inputHexLower)
            : (_defaultIsExact(c, inputHexLower) || !!_isExactFn(c, inputHexLower));
          var cOklchFmt = fmtOklch(c.oklch);
          var rowGradient = 'linear-gradient(78deg in oklch shorter hue, ' + cOklchFmt + ' 0%, 56%, ' + inputFmt + ' 100%)';
          var rowTxtCol = txtCol(c.hex);
          var lightFg = isLightForeground(rowTxtCol);
          var pillBg = lightFg ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.14)';

          var baseKey = c.name + '-' + c.hex;
          var itemKey = seenKeys[baseKey] ? (baseKey + '-' + i) : baseKey;
          seenKeys[baseKey] = true;

          var hexCopyKey = 'row-hex-' + itemKey;

          var dHDisplay = c.isAchromaticHue
            ? ('\u0394H\u202f' + _labels.achromaticHue)
            : ('\u0394H\u202f' + (c.dH >= 0 ? '+' : '') + c.dH.toFixed(1) + '\u00b0');

          return e('li', { key: itemKey },
            e('div', { className: 'wm-result-card', style: { background: c.hex } },
              e('div', {
                style: {
                  width: '3rem',
                  minHeight: '3.5rem',
                  background: c.hex,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }
              },
                e('span', { style: { color: rowTxtCol, fontSize: '1rem', fontWeight: 600, opacity: 0.87 } }, i + 1)
              ),

              e('div', {
                className: 'wm-result-body',
                style: {
                  flex: 1,
                  minWidth: 0,
                  padding: '0.875rem 0.625rem 0.5rem 0.125rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  color: rowTxtCol,
                  backgroundImage: rowGradient
                }
              },
                e('div', {
                  style: {
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '0.125rem'
                  }
                },
                  _readingIsRuby
                    ? e('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline' } },
                        e('ruby', {
                          style: {
                            fontSize: '1.25rem',
                            fontFamily: _nameFont,
                            fontWeight: 600,
                            lineHeight: 1.4,
                            whiteSpace: 'nowrap'
                          }
                        },
                          c.name,
                          e('rp', null, '（'),
                          e('rt', { style: { fontSize: '0.65em', fontWeight: 400, opacity: 0.87 } }, c.reading),
                          e('rp', null, '）')
                        )
                      )
                    : e('div', {
                        style: {
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'baseline',
                          columnGap: '0.75rem',
                          rowGap: '0.125rem'
                        }
                      },
                        e('span', {
                          style: {
                            fontSize: '1.25rem',
                            fontFamily: _nameFont,
                            fontWeight: 600,
                            whiteSpace: 'nowrap'
                          }
                        }, c.name),
                        e('span', {
                          style: {
                            fontSize: '0.875rem',
                            color: 'inherit',
                            opacity: 0.87,
                            minWidth: 0
                          }
                        }, c.reading)
                      ),

                  e('div', {
                    style: {
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      columnGap: '0.625rem',
                      rowGap: '0.25rem',
                      fontSize: '0.875rem'
                    }
                  },
                    e('button', {
                      type: 'button',
                      className: 'wm-hex-btn',
                      title: cOklchFmt + ' — ' + _labels.copyLabel + c.hex,
                      'aria-label': _labels.copyLabel + c.name + ' ' + c.hex,
                      onClick: function() { triggerCopy(hexCopyKey, c.hex); }
                    }, copyState.key === hexCopyKey ? _labels.copied : c.hex),

                    e('div', {
                      title: '\u0394E2000 ' + c.dE.toFixed(2) + ' \u00b7 ' + cOklchFmt,
                      style: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontFamily: "'Berkeley Mono','Fira Code',monospace",
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: pillBg,
                        padding: '0.125rem 0.5rem',
                        borderRadius: 4
                      }
                    },
                      e('span', null, '\u0394L\u202f' + (c.dL >= 0 ? '+' : '') + c.dL.toFixed(3)),
                      e('span', { style: { opacity: 0.35 }, 'aria-hidden': true }, '\u00b7'),
                      e('span', null, '\u0394C\u202f' + (c.dC >= 0 ? '+' : '') + c.dC.toFixed(3)),
                      e('span', { style: { opacity: 0.35 }, 'aria-hidden': true }, '\u00b7'),
                      e('span', null, dHDisplay)
                    )
                  )
                ),

                isExact
                  ? e('span', { className: 'wm-exact-stamp', style: { color: inputTxtCol } }, _labels.exactMatch)
                  : e('div', { className: 'wm-row-actions', style: { color: inputTxtCol } },
                      e('button', {
                        type: 'button',
                        className: 'wm-ghost-btn',
                        title: _labels.useAsBase,
                        onClick: function() {
                          setInputHex(c.hex);
                          setTextInput(c.hex);
                        }
                      },
                        _labels.useAsBase,
                        e('span', { className: 'visually-hidden' }, '（' + c.name + '）')
                      ),
                      _linkerUrl
                        ? e('a', {
                            className: 'wm-ghost-btn',
                            href: _linkerUrl + '#' + inputHexLower.slice(1) + '/' + c.hex.slice(1),
                            title: _labels.openLinker
                          },
                            _labels.openLinker,
                            e('span', { className: 'visually-hidden' }, '（' + c.name + '）')
                          )
                        : null
                    )
              )
            )
          );
        })
      ),

      // Footer — children injected by caller, styled with dark-mode-aware .wm-footer-note
      React.createElement.apply(React,
        ['div', { className: 'wm-footer-note' }].concat(_footerNodes(e))
      )
    );
  }

  return App;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    hexToRgb: hexToRgb,
    rgbToHex: rgbToHex,
    parseHexColor: parseHexColor,
    parseAnyColorToHex: parseAnyColorToHex,
    parseColorInput: parseColorInput,
    formatAsInputColor: formatAsInputColor,
    linearize: linearize,
    delinearize: delinearize,
    rgbToOklab: rgbToOklab,
    oklabToOklch: oklabToOklch,
    oklabToRgb: oklabToRgb,
    oklchToHex: oklchToHex,
    hexToOklch: hexToOklch,
    fmtOklch: fmtOklch,
    deltaOklch: deltaOklch,
    rgbToLab: rgbToLab,
    deltaE2000: deltaE2000,
    luminance: luminance,
    contrastRatio: contrastRatio,
    txtCol: txtCol,
    scoreCandidate: scoreCandidate,
    compareCandidates: compareCandidates,
    copyTextToClipboard: copyTextToClipboard,
    enhanceReferenceTable: enhanceReferenceTable,
    makeColorMatcherApp: makeColorMatcherApp
  };
}
