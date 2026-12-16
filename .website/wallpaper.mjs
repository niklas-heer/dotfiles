// A 400 × 200 pixel panorama, redrawn in two palettes. All coordinates are fixed.
export function wallpaper(night) {
  const [sky, haze, glow, sun, far, mid, near, ink] = night
    ? ["#111743", "#207ea0", "#8cebc8", "#e7fff6", "#357e93", "#23516d", "#142e4b", "#09192f"]
    : ["#4c45a5", "#e47eab", "#ffbd83", "#fff4b8", "#b56390", "#714880", "#422e66", "#221d40"];
  let seed = 41;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const gradient = (id, stops) =>
    '<linearGradient id="' + id + '" x2="0" y2="1">' +
    stops.map((c, i) => '<stop offset="' + i / (stops.length - 1) + '" stop-color="' + c + '"/>').join("") +
    '</linearGradient>';
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" shape-rendering="crispEdges">' +
    gradient("sky", [sky, haze, glow]) + gradient("water", [glow, mid]) +
    '<rect width="400" height="132" fill="url(#sky)"/><rect y="132" width="400" height="68" fill="url(#water)"/>';
  function path(fill, d, opacity = 1) {
    svg += '<path fill="' + fill + '" opacity="' + opacity + '" d="' + d + '"/>';
  }
  const bar = (x, y, w, h = 1) => "M" + x + " " + y + "h" + w + "v" + h + "h-" + w + "z";
  function repeat(n, draw) {
    return Array.from({ length: n }, (_, i) => draw(i)).join("");
  }
  path(sun, repeat(115, () => {
    const x = Math.floor(random() * 400), y = Math.floor(random() * 63);
    return random() > .93 ? bar(x, y, 3) + bar(x + 1, y - 1, 1, 3) : bar(x, y, 1);
  }), .72);
  for (const [radius, opacity] of [[43, .06], [34, .12], [23, 1]]) {
    path(sun, repeat(radius * 2, i => {
      const w = Math.round(Math.sqrt(radius ** 2 - (i - radius) ** 2));
      return bar(335 - w, i + 72 - radius, w * 2);
    }), opacity);
  }
  path(glow, repeat(32, () => bar(Math.floor(random() * 410) - 25,
    42 + Math.floor(random() * 62), Math.floor(random() * 48) + 10, 1 + Math.floor(3 * random()))), .5);
  path(sun, repeat(65, () => bar(Math.floor(318 + random() * 30), 132 + Math.floor(random() * 48),
    1 + Math.floor(random() * 10))), .6);

  function pine(x, y, h) {
    let d = bar(x, y - h, 1, h);
    for (let i = 3; i < h * .9; i++) {
      const w = Math.floor(i * .22 + (i % 5) * .65);
      d += bar(x - w, y - h + i, 2 * w + 1);
    }
    return d;
  }
  function ridge(color, points, base, treeSize) {
    let d = "", drift = 0;
    for (let i = 1; i < points.length; i++) {
      const [x0, start] = points[i - 1], [x1, end] = points[i];
      for (let x = x0; x < x1; x++) {
        drift = .82 * drift + (random() - .5) * 3;
        const y = Math.min(base, Math.round(start + (end - start) * (x - x0) / (x1 - x0) + drift));
        d += bar(x, y, 1, base - y);
        if (treeSize && random() < .18 && base - y > 6) d += pine(x, y + 3, 5 + Math.floor(random() * treeSize));
      }
    }
    path(color, d);
  }
  ridge(far, [[0, 76], [63, 113], [153, 63], [241, 97], [284, 78], [342, 115], [369, 91], [400, 104]], 132, 0);
  ridge(mid, [[0, 108], [95, 78], [240, 119], [273, 100], [319, 128], [340, 133]], 135, 4);
  ridge(mid, [[341, 136], [384, 108], [400, 117]], 137, 4);
  ridge(near, [[0, 100], [57, 134], [163, 106], [264, 125], [312, 154]], 154, 9);
  ridge(near, [[341, 158], [400, 124]], 159, 13);
  ridge(ink, [[0, 147], [50, 165], [132, 171], [268, 152], [323, 196], [363, 172], [400, 149]], 201, 26);
  path(ink, pine(392, 171, 83) + pine(374, 178, 51) + pine(8, 177, 80) + pine(284, 189, 43));
  return svg + "</svg>";
}
