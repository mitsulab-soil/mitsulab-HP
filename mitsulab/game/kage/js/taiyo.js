/* © mitsulab. さいたま市の空の、ほんとうの太陽の向き（NOAA の略式）。x 右・y 上・z 奥 */
const LAT = 35.91 * Math.PI / 180, LON = 139.63;
export const taiyo = (n, ji, kita) => { // n=1月1日からの日数、ji=日本時間、kita=道の奥が真北から東へ何度か
  const { sin, cos, PI } = Math, g = 2 * PI / 365 * (n - 1 + (ji - 12) / 24), k = kita * PI / 180;
  const e = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g) - .014615 * cos(2 * g) - .040849 * sin(2 * g));
  const d = .006918 - .399912 * cos(g) + .070257 * sin(g) - .006758 * cos(2 * g) + .000907 * sin(2 * g) - .002697 * cos(3 * g) + .00148 * sin(3 * g);
  const h = ((ji * 60 + e + 4 * (LON - 135)) / 4 - 180) * PI / 180, E = -cos(d) * sin(h), N = cos(LAT) * sin(d) - sin(LAT) * cos(d) * cos(h), U = sin(LAT) * sin(d) + cos(LAT) * cos(d) * cos(h);
  return [E * cos(k) - N * sin(k), U, E * sin(k) + N * cos(k)];
};
