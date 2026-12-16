// The original game’s SVG illustrations, separated from the examination controls.
import { jsx as s, jsxs as u } from "./engine.js";

export function TongueArt({
  tongue,
  face,
  branch,
  level,
  marker
}) {
  const width = tongue.swollen ? 62 : 52,
    outline = `M${160 - width} 148 C${160 - width - 4} 208 ${160 - width + 8} 256 138 282 Q160 296 182 282 C${160 + width - 8} 256 ${160 + width + 4} 208 ${160 + width} 148 Q160 168 ${160 - width} 148 Z`;
  return u("svg", {
    viewBox: "0 0 320 320",
    className: "exam-art",
    role: "group",
    "aria-label": `舌のクローズアップ（色は${tongue.bodyLabel}、苔は${tongue.coatingLabel}、形は${tongue.shapeLabel}）`,
    children: [s("ellipse", {
      cx: "160",
      cy: "150",
      rx: "138",
      ry: "142",
      fill: face.skin
    }), s("path", {
      d: "M148 62 Q160 84 152 92 Q160 98 168 92",
      fill: "none",
      stroke: "rgba(35,42,48,0.4)",
      strokeWidth: "3",
      strokeLinecap: "round"
    }), s("ellipse", {
      cx: "160",
      cy: "150",
      rx: "82",
      ry: "56",
      fill: "#8a4438"
    }), s("ellipse", {
      cx: "160",
      cy: "152",
      rx: "68",
      ry: "44",
      fill: "#47211d"
    }), s("path", {
      d: "M104 128 Q160 108 216 128 L212 142 Q160 124 108 142 Z",
      fill: "#f2efe6",
      stroke: "rgba(35,42,48,0.35)",
      strokeWidth: "1.5"
    }), s("path", {
      d: "M96 176 Q160 226 224 176 Q160 204 96 176 Z",
      fill: "#a85a48"
    }), s("path", {
      d: outline,
      fill: tongue.body,
      stroke: "#9c5546",
      strokeWidth: "2.5",
      strokeLinejoin: "round"
    }), tongue.coatingLevel > 0 && s("path", {
      d: "M138 162 C136 206 142 244 151 270 Q160 277 169 270 C178 244 184 206 182 162 Q160 173 138 162 Z",
      fill: tongue.coating,
      opacity: tongue.coatingLevel === 1 ? 0.5 : tongue.coatingLevel === 2 ? 0.78 : 0.96
    }), tongue.coatingLevel >= 3 && [0, 1, 2, 3, 4, 5].map(O => s("circle", {
      cx: 146 + O % 3 * 14,
      cy: 190 + Math.floor(O / 3) * 34,
      r: "3.4",
      fill: "#fffdf4",
      opacity: "0.75"
    }, O)), [0, 1, 2, 3].map(O => s("circle", {
      cx: 160 - width + 12 + O * 9,
      cy: 196 + O * 16,
      r: "1.8",
      fill: "#8a4438",
      opacity: "0.35"
    }, O)), tongue.redEdges && u("g", {
      fill: "none",
      stroke: "#b63727",
      strokeWidth: "5",
      strokeLinecap: "round",
      opacity: "0.85",
      children: [s("path", {
        d: `M${160 - width + 2} 168 C${160 - width - 1} 210 ${160 - width + 9} 248 136 276`
      }), s("path", {
        d: `M${160 + width - 2} 168 C${160 + width + 1} 210 ${160 + width - 9} 248 184 276`
      })]
    }), tongue.teeth && [186, 218, 248].map(O => u("g", {
      fill: face.skin,
      children: [s("circle", {
        cx: 160 - width + 1,
        cy: O,
        r: "7.5"
      }), s("circle", {
        cx: 160 + width - 1,
        cy: O,
        r: "7.5"
      })]
    }, O)), level >= 2 && tongue.coatingLevel > 0 && s("path", {
      d: "M138 162 C136 206 142 244 151 270 Q160 277 169 270 C178 244 184 206 182 162 Q160 173 138 162 Z",
      fill: "none",
      stroke: "var(--gold)",
      strokeWidth: "2.2",
      strokeDasharray: "5 4",
      opacity: "0.9"
    }), level >= 2 && tongue.teeth && [186, 218, 248].map(O => u("g", {
      fill: "none",
      stroke: "var(--gold)",
      strokeWidth: "2",
      opacity: "0.9",
      children: [s("circle", {
        cx: 160 - width + 1,
        cy: O,
        r: "10.5"
      }), s("circle", {
        cx: 160 + width - 1,
        cy: O,
        r: "10.5"
      })]
    }, `ring-${O}`)), level >= 2 && tongue.redEdges && u("g", {
      fill: "none",
      stroke: "var(--gold)",
      strokeWidth: "2",
      strokeDasharray: "4 4",
      opacity: "0.8",
      children: [s("path", {
        d: `M${160 - width - 6} 160 C${160 - width - 9} 210 ${160 - width + 3} 252 134 284`
      }), s("path", {
        d: `M${160 + width + 6} 160 C${160 + width + 9} 210 ${160 + width - 3} 252 186 284`
      })]
    }), level >= 3 && u("g", {
      opacity: "0.28",
      children: [s("ellipse", {
        cx: 160,
        cy: 278,
        rx: "26",
        ry: "13",
        fill: "#d3af5f"
      }), s("ellipse", {
        cx: 160 - width + 8,
        cy: 215,
        rx: "13",
        ry: "52",
        fill: "#e08a63"
      }), s("ellipse", {
        cx: 160 + width - 8,
        cy: 215,
        rx: "13",
        ry: "52",
        fill: "#e08a63"
      }), s("ellipse", {
        cx: 160,
        cy: 212,
        rx: "24",
        ry: "52",
        fill: "#8fb6cc"
      })]
    }), level === 2 && branch === "color" && u("g", {
      opacity: "0.28",
      children: [s("ellipse", {
        cx: 160,
        cy: 278,
        rx: "26",
        ry: "13",
        fill: "#d3af5f"
      }), s("ellipse", {
        cx: 160 - width + 8,
        cy: 215,
        rx: "13",
        ry: "52",
        fill: "#e08a63"
      }), s("ellipse", {
        cx: 160 + width - 8,
        cy: 215,
        rx: "13",
        ry: "52",
        fill: "#e08a63"
      })]
    }), level >= 2 && branch === "coat" && tongue.coatingLevel >= 2 && u("g", {
      fill: "none",
      stroke: "var(--gold)",
      strokeWidth: "1.8",
      strokeDasharray: "4 3",
      opacity: "0.85",
      children: [s("g", {
        transform: "translate(160 218) scale(0.78) translate(-160 -218)",
        children: s("path", {
          d: "M138 162 C136 206 142 244 151 270 Q160 277 169 270 C178 244 184 206 182 162 Q160 173 138 162 Z"
        })
      }), tongue.coatingLevel >= 3 && s("g", {
        transform: "translate(160 218) scale(0.55) translate(-160 -218)",
        children: s("path", {
          d: "M138 162 C136 206 142 244 151 270 Q160 277 169 270 C178 244 184 206 182 162 Q160 173 138 162 Z"
        })
      })]
    }), marker("shape", 160 - width - 16, 150, "舌の形をみる"), marker("coat", 160, 208, "苔をみる"), marker("edge", 160 + width + 16, 216, "舌の辺縁をみる"), marker("tip", 160, 292, "舌先をみる")]
  });
}

export function PulseArt({
  caseDef,
  depth,
  beat
}) {
  return u("svg", {
    viewBox: "0 0 320 150",
    className: "exam-art",
    role: "img",
    "aria-label": "手首に指を当てたクローズアップ。押し込むほど指が沈み、鼓動で指先が膨らむ",
    children: [s("path", {
      d: "M-6 96 Q90 78 190 84 L330 92 L330 156 L-6 156 Z",
      fill: caseDef.face.skin,
      stroke: "rgba(35,42,48,0.5)",
      strokeWidth: "2"
    }), s("path", {
      d: "M-6 96 Q60 84 120 82 L120 156 L-6 156 Z",
      fill: caseDef.face.skin,
      opacity: "0.92"
    }), s("path", {
      d: "M96 156 Q104 116 128 88",
      fill: "none",
      stroke: "rgba(35,42,48,0.3)",
      strokeWidth: "7",
      strokeLinecap: "round"
    }), s("path", {
      d: "M118 156 Q124 118 142 92",
      fill: "none",
      stroke: "#b63727",
      strokeWidth: "3.4",
      strokeLinecap: "round",
      opacity: 0.35 + beat * 0.5
    }), s("ellipse", {
      cx: "162",
      cy: "90",
      rx: 26 + depth * 13,
      ry: 4.5 + depth * 5.5,
      fill: "rgba(120,70,40,0.28)",
      opacity: 0.25 + depth * 0.75
    }), s("circle", {
      cx: "146",
      cy: "96",
      r: 13 + beat * 13,
      fill: "none",
      stroke: "var(--vermillion)",
      strokeWidth: "2.4",
      opacity: 0.1 + beat * 0.6
    }), s("circle", {
      cx: "146",
      cy: "96",
      r: "6.5",
      fill: "var(--vermillion)",
      opacity: 0.25 + beat * 0.6
    }), u("g", {
      transform: `translate(0 ${(depth * 11).toFixed(1)})`,
      children: [u("g", {
        fill: "#eec39a",
        stroke: "#8a6a52",
        strokeWidth: "2",
        children: [s("path", {
          d: "M128 6 Q142 4 146 22 L148 74 Q138 84 128 74 L124 24 Q124 10 128 6 Z"
        }), s("path", {
          d: "M156 2 Q171 1 174 20 L176 78 Q165 88 155 77 L152 20 Q152 6 156 2 Z"
        }), s("path", {
          d: "M184 8 Q197 8 199 25 L200 72 Q190 81 181 71 L179 26 Q179 12 184 8 Z"
        })]
      }), s("ellipse", {
        cx: "163",
        cy: "80",
        rx: 12 + beat * 9,
        ry: 7 + beat * 5,
        fill: "rgba(224,138,99,0.5)"
      })]
    })]
  });
}

export function AbdomenArt({
  zones,
  skin,
  seen,
  active,
  choose,
  level,
  branch
}) {
  return u("svg", {
    viewBox: "0 0 320 360",
    className: "exam-art",
    role: "group",
    "aria-label": "腹部のクローズアップ。季肋部・心下・下腹を押して反応をみる",
    children: [s("path", {
      d: "M62 18 Q160 2 258 18 L246 128 Q240 210 248 342 L72 342 Q80 210 74 128 Z",
      fill: skin,
      stroke: "rgba(35,42,48,0.5)",
      strokeWidth: "2"
    }), u("g", {
      fill: "none",
      stroke: "rgba(35,42,48,0.35)",
      strokeWidth: "2.4",
      children: [s("path", {
        d: "M84 74 Q160 104 236 74"
      }), s("path", {
        d: "M80 100 Q160 132 240 100"
      }), s("path", {
        d: "M82 128 Q160 158 238 128"
      })]
    }), s("line", {
      x1: "160",
      y1: "120",
      x2: "160",
      y2: "330",
      stroke: "rgba(35,42,48,0.25)",
      strokeWidth: "2"
    }), s("ellipse", {
      cx: "160",
      cy: "208",
      rx: "7",
      ry: "9",
      fill: "none",
      stroke: "rgba(35,42,48,0.55)",
      strokeWidth: "2.2"
    }), zones.map(h => {
      let p = seen.includes(h.id),
        x = active?.id === h.id,
        M = level >= 2 && p && h.sev >= 1,
        z = branch === "pain" ? 0.16 : 0,
        f = x ? "rgba(224,138,99,0.45)" : M ? h.sev >= 2 ? `rgba(224,138,99,${0.5 + z})` : `rgba(211,175,95,${0.45 + z})` : p ? "rgba(211,175,95,0.3)" : "rgba(211,175,95,0.14)";
      return u("g", {
        role: "button",
        "aria-label": `${h.label}を押す`,
        tabIndex: 0,
        className: "cursor-pointer",
        "aria-pressed": x,
        style: x ? {
          transform: "scale(0.93)",
          transformOrigin: `${h.x}px ${h.y}px`
        } : {
          transformOrigin: `${h.x}px ${h.y}px`
        },
        onClick: () => choose(h),
        onKeyDown: y => {
          if (y.key === "Enter" || y.key === " ") { y.preventDefault(); choose(h); }
        },
        children: [(level >= 3 || branch === "tension" && level >= 2) && p && h.sev >= 1 && s("ellipse", {
          cx: h.x,
          cy: h.y,
          rx: "95",
          ry: "58",
          pointerEvents: "none",
          fill: h.sev >= 2 ? "rgba(224,138,99,0.22)" : "rgba(211,175,95,0.2)",
          style: {
            filter: "blur(7px)"
          }
        }), s("ellipse", {
          cx: h.x,
          cy: h.y,
          rx: "47",
          ry: "27",
          fill: f,
          stroke: x ? "#713027" : "#774522",
          strokeWidth: x ? 3 : 2,
          strokeDasharray: "6 4"
        }), s("text", {
          x: h.x,
          y: h.y + 4,
          textAnchor: "middle",
          fontSize: "12.5",
          fontWeight: "800",
          fill: "#fff",
          stroke: "#402925",
          strokeWidth: "3",
          paintOrder: "stroke",
          children: h.label
        })]
      }, h.id);
    })]
  });
}
