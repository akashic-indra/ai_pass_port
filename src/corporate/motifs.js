// Original contemporary drawings inspired by Đông Sơn rhythm, not artifact tracings.
// A single geometry source drives both the static SVG and the ASCII masks.
const sunPoints = Array.from({ length: 32 }, (_, i) => {
  const angle = (i * Math.PI) / 16 - Math.PI / 2;
  const radius = i % 2 ? 39 : 101;
  return `${(200 + Math.cos(angle) * radius).toFixed(2)},${(160 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(" ");

export const MOTIFS = {
  bird: {
    label: "Chim Lạc",
    number: "01",
    shapes: [
      [
        "path",
        {
          d: "M55 178 135 143 198 155 247 124 262 84 282 89 287 108 355 113 290 124 275 155 244 181 203 192 168 181 119 196 133 176Z",
        },
      ],
      [
        "path",
        {
          d: "M156 154 113 58 168 94 202 153 187 163Z M175 155 160 45 205 98 218 151 202 166Z M196 151 210 62 237 108 233 153 216 168Z",
        },
      ],
      [
        "path",
        {
          d: "M194 184 186 229 160 241 194 239 204 190 M220 185 230 221 216 239 247 223 232 182",
          fill: "none",
          "stroke-width": "6",
        },
      ],
      [
        "circle",
        { cx: "273", cy: "105", r: "3", fill: "#171A2F", stroke: "none" },
      ],
    ],
  },
  sun: {
    label: "Mặt trời 16 tia",
    number: "02",
    shapes: [
      ["polygon", { points: sunPoints }],
      [
        "circle",
        { cx: "200", cy: "160", r: "120", fill: "none", "stroke-width": "2" },
      ],
      [
        "circle",
        {
          cx: "200",
          cy: "160",
          r: "135",
          fill: "none",
          "stroke-width": "5",
          "stroke-dasharray": "2 12",
        },
      ],
    ],
  },
  rings: {
    label: "Vòng tròn tương liên",
    number: "03",
    shapes: [64, 132, 200, 268, 336].flatMap((cx) => [
      ["circle", { cx, cy: "160", r: "34", fill: "none", "stroke-width": "5" }],
      [
        "circle",
        { cx, cy: "160", r: "25", fill: "none", "stroke-width": "1.5" },
      ],
    ]),
  },
  warrior: {
    label: "Người đội mũ lông chim",
    number: "04",
    shapes: [
      [
        "path",
        {
          d: "M182 99 145 44 166 52 190 87 180 27 198 40 205 87 220 36 231 55 219 96 250 65 247 85 225 108Z",
        },
      ],
      ["circle", { cx: "205", cy: "115", r: "17" }],
      [
        "path",
        {
          d: "M189 136 215 135 234 187 213 205 179 194 181 161 155 183 130 166 137 155 154 164Z M218 146 252 169 272 138 282 147 256 190 226 174Z M186 195 202 203 183 248 156 264 149 254 170 238Z M207 201 224 196 236 239 263 253 258 266 223 250Z",
        },
      ],
      [
        "path",
        {
          d: "M118 119 137 119 145 216 133 228 122 214Z",
          fill: "none",
          "stroke-width": "5",
        },
      ],
    ],
  },
  elephant: {
    label: "Voi",
    number: "05",
    shapes: [
      [
        "path",
        {
          d: "M91 150Q91 94 157 92L238 94Q272 88 296 112Q318 124 316 164L319 206Q327 223 345 203L353 211Q334 251 309 234Q295 226 294 197L287 169 270 182 260 238 236 238 231 184 173 183 164 238 141 238 138 185 117 174 113 233 94 233 97 163Z",
        },
      ],
      [
        "path",
        {
          d: "M253 112Q212 114 232 160Q246 182 269 156Q278 139 268 120 M94 129Q69 133 75 177",
          fill: "none",
          "stroke-width": "5",
        },
      ],
      [
        "circle",
        { cx: "289", cy: "132", r: "3.5", fill: "#171A2F", stroke: "none" },
      ],
    ],
  },
};

export function motifSvg(kind) {
  const shapes = MOTIFS[kind].shapes
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([key, value]) => `${key}="${value}"`)
          .join(" ")}/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" fill="currentColor" stroke="currentColor" stroke-linejoin="round">${shapes}</svg>`;
}
