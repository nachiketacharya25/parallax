// PARALLAX — 5x7 bitmap font (HD44780-style). Each glyph: 7 rows as hex, bit 4 = leftmost pixel.
// Cell is 6x8. Lowercase renders as uppercase.

(function () {
  var G = {
    'A': '0E11111F111111', 'B': '1E11111E11111E', 'C': '0E11101010110E', 'D': '1C12111111121C',
    'E': '1F10101E10101F', 'F': '1F10101E101010', 'G': '0E11101711110F', 'H': '1111111F111111',
    'I': '0E04040404040E', 'J': '0702020202120C', 'K': '11121418141211', 'L': '1010101010101F',
    'M': '111B1515111111', 'N': '11111915131111', 'O': '0E11111111110E', 'P': '1E11111E101010',
    'Q': '0E11111115120D', 'R': '1E11111E141211', 'S': '0F10100E01011E', 'T': '1F040404040404',
    'U': '1111111111110E', 'V': '11111111110A04', 'W': '1111111515150A', 'X': '11110A040A1111',
    'Y': '1111110A040404', 'Z': '1F01020408101F',
    '0': '0E11131519110E', '1': '040C040404040E', '2': '0E11010204081F', '3': '1F02040201110E',
    '4': '02060A121F0202', '5': '1F101E0101110E', '6': '0608101E11110E', '7': '1F010204080808',
    '8': '0E11110E11110E', '9': '0E11110F01020C',
    ' ': '00000000000000', '.': '00000000000C0C', ',': '000000000C0408', ':': '000C0C000C0C00',
    '!': '04040404000004', '?': '0E110102040004', '-': '0000001F000000', '/': '00010204081000',
    "'": '0C040800000000', '(': '02040808080402', ')': '08040202020408', '[': '0E08080808080E',
    ']': '0E02020202020E', '>': '08040201020408', '<': '02040810080402', '=': '00001F001F0000',
    '_': '0000000000001F', '#': '0A0A1F0A1F0A0A', '+': '0004041F040400', '*': '0004150E150400',
    '%': '18190204081303', '"': '0A0A0A00000000', '@': '0E11010D15150E', '&': '0C12140815120D',
    '█': '1F1F1F1F1F1F1F', // block cursor
  };
  var rows = {};
  Object.keys(G).forEach(function (k) {
    var hex = G[k].replace(/\s/g, ''), r = [];
    for (var i = 0; i < 7; i++) r.push(parseInt(hex.substr(i * 2, 2), 16));
    rows[k] = r;
  });

  PX.font = {
    width: function (text, scale) { return text.length * 6 * (scale || 1); },

    // align: 'left' | 'center' | 'right'
    draw: function (ctx, text, x, y, color, scale, align) {
      scale = scale || 1;
      text = String(text).toUpperCase();
      if (align === 'center') x -= Math.floor(this.width(text, scale) / 2);
      else if (align === 'right') x -= this.width(text, scale);
      ctx.fillStyle = color;
      for (var i = 0; i < text.length; i++) {
        var g = rows[text[i]] || rows['?'];
        for (var ry = 0; ry < 7; ry++) {
          var bits = g[ry];
          if (!bits) continue;
          for (var rx = 0; rx < 5; rx++) {
            if (bits & (16 >> rx)) ctx.fillRect(x + (i * 6 + rx) * scale, y + ry * scale, scale, scale);
          }
        }
      }
    },
  };
})();
