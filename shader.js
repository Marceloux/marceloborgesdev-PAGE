      // Shader animado da página — WebGL puro (sem bibliotecas): ruído fluido
      // (fbm) em tela cheia, fixo atrás de todo o conteúdo, que MORFA de
      // paleta conforme a rolagem (uma paleta por seção, interpolada).
      // Se o WebGL falhar ou houver preferência por movimento reduzido, o
      // hero fica com o gradiente estático azul (.hero--static) e nada quebra.
      (function () {
        var hero = document.querySelector(".hero");
        var canvas = document.getElementById("page-shader");
        var scrollHint = document.querySelector(".scroll-hint");
        if (!hero || !canvas) return;

        var prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        if (prefersReducedMotion) {
          hero.classList.add("hero--static");
          canvas.remove();
          return;
        }

        var gl = canvas.getContext("webgl", {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: "low-power",
        });
        if (!gl) {
          hero.classList.add("hero--static");
          canvas.remove();
          return;
        }

        var vertexSrc = [
          "attribute vec2 a_pos;",
          "void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }",
        ].join("\n");

        var fragmentSrc = [
          "precision highp float;",
          "uniform vec2 u_res;",
          "uniform float u_time;",
          "uniform vec2 u_mouse;",
          "uniform vec3 u_deep;",
          "uniform vec3 u_blue;",
          "uniform vec3 u_bright;",
          "uniform vec3 u_cyan;",
          "uniform float u_flow;",
          "uniform float u_scroll;",
          "",
          "float hash(vec2 p) {",
          "  p = fract(p * vec2(123.34, 456.21));",
          "  p += dot(p, p + 45.32);",
          "  return fract(p.x * p.y);",
          "}",
          "",
          "float noise(vec2 p) {",
          "  vec2 i = floor(p);",
          "  vec2 f = fract(p);",
          "  vec2 u = f * f * (3.0 - 2.0 * f);",
          "  float a = hash(i);",
          "  float b = hash(i + vec2(1.0, 0.0));",
          "  float c = hash(i + vec2(0.0, 1.0));",
          "  float d = hash(i + vec2(1.0, 1.0));",
          "  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);",
          "}",
          "",
          "float fbm(vec2 p) {",
          "  float v = 0.0;",
          "  float a = 0.5;",
          "  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);",
          "  for (int i = 0; i < 5; i++) {",
          "    v += a * noise(p);",
          "    p = rot * p * 2.02;",
          "    a *= 0.5;",
          "  }",
          "  return v;",
          "}",
          "",
          "void main() {",
          "  vec2 uv = gl_FragCoord.xy / u_res.xy;",
          "  vec2 p = uv;",
          "  p.x *= u_res.x / u_res.y;",
          "  float t = u_time * u_flow;",
          "  p.y += u_scroll * 0.15;",
          "",
          "  // Cursor no mesmo espaço do domínio",
          "  vec2 m = u_mouse / u_res;",
          "  m.x *= u_res.x / u_res.y;",
          "  float md = distance(p, m);",
          "  float influence = exp(-md * 2.0);",
          "  vec2 dir = md > 0.0001 ? normalize(p - m) : vec2(0.0);",
          "",
          "  // Domínio deformado pelo fluxo + atração suave em direção ao cursor",
          "  vec2 q = vec2(",
          "    fbm(p * 1.3 + vec2(0.0, t * 0.05)),",
          "    fbm(p * 1.3 + vec2(5.2, -t * 0.04))",
          "  );",
          "  vec2 r = vec2(",
          "    fbm(p * 1.3 + 2.6 * q + vec2(1.7, 9.2) + 0.14 * t + dir * influence * 0.55),",
          "    fbm(p * 1.3 + 2.6 * q + vec2(8.3, 2.8) - 0.11 * t - dir * influence * 0.45)",
          "  );",
          "  float f = fbm(p * 1.3 + 2.4 * r);",
          "",
          "  // Paleta da seção atual (uniforms interpolados pelo scroll)",
          "  vec3 col = mix(u_deep, u_blue, clamp(f * f * 2.4, 0.0, 1.0));",
          "  col = mix(col, u_bright, clamp(f * f * 1.5 - 0.18, 0.0, 1.0) * 0.75);",
          "  col = mix(col, u_cyan, clamp(pow(f, 3.0) * 1.8, 0.0, 1.0) * 0.55);",
          "",
          "  // Brilho que segue o cursor, na cor da paleta atual",
          "  col += u_bright * influence * 0.35;",
          "",
          "  // Vinheta suave para o conteúdo respirar nas bordas",
          "  float vig = 1.0 - smoothstep(0.3, 1.3, distance(uv, vec2(0.5)));",
          "  col *= mix(0.72, 1.0, vig);",
          "",
          "  gl_FragColor = vec4(col, 1.0);",
          "}",
        ].join("\n");

        function compile(type, src) {
          var shader = gl.createShader(type);
          gl.shaderSource(shader, src);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw new Error("shader: " + gl.getShaderInfoLog(shader));
          }
          return shader;
        }

        var program;
        try {
          program = gl.createProgram();
          gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSrc));
          gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSrc));
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error("link: " + gl.getProgramInfoLog(program));
          }
        } catch (error) {
          hero.classList.add("hero--static");
          canvas.remove();
          return;
        }
        gl.useProgram(program);

        // Quad em tela cheia (triangle strip)
        var buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW,
        );
        var locPos = gl.getAttribLocation(program, "a_pos");
        gl.enableVertexAttribArray(locPos);
        gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

        var locRes = gl.getUniformLocation(program, "u_res");
        var locTime = gl.getUniformLocation(program, "u_time");
        var locMouse = gl.getUniformLocation(program, "u_mouse");
        var locDeep = gl.getUniformLocation(program, "u_deep");
        var locBlue = gl.getUniformLocation(program, "u_blue");
        var locBright = gl.getUniformLocation(program, "u_bright");
        var locCyan = gl.getUniformLocation(program, "u_cyan");
        var locFlow = gl.getUniformLocation(program, "u_flow");
        var locScroll = gl.getUniformLocation(program, "u_scroll");

        // Paletas por seção (ordem do DOM): o shader morfa de uma para a
        // outra conforme o centro da tela atravessa as seções.
        var PALETTES = [
          { sel: ".hero", deep: [0.016, 0.027, 0.059], blue: [0.043, 0.310, 0.839], bright: [0.184, 0.482, 1.0], cyan: [0.220, 0.741, 0.973], flow: 1.0 },
          { sel: ".section--services", deep: [0.008, 0.014, 0.045], blue: [0.020, 0.180, 0.620], bright: [0.100, 0.330, 0.900], cyan: [0.160, 0.520, 0.900], flow: 0.9 },
          { sel: ".section--bibi", deep: [0.010, 0.032, 0.022], blue: [0.030, 0.320, 0.300], bright: [0.150, 0.650, 0.550], cyan: [0.300, 0.850, 0.650], flow: 1.05 },
          { sel: ".section--teste-bibi", deep: [0.008, 0.028, 0.020], blue: [0.025, 0.300, 0.260], bright: [0.120, 0.600, 0.480], cyan: [0.280, 0.800, 0.580], flow: 1.05 },
          { sel: ".section--benefits", deep: [0.012, 0.020, 0.050], blue: [0.030, 0.220, 0.700], bright: [0.140, 0.400, 0.950], cyan: [0.200, 0.650, 0.950], flow: 0.95 },
          { sel: ".section--process", deep: [0.010, 0.018, 0.048], blue: [0.025, 0.200, 0.660], bright: [0.120, 0.360, 0.920], cyan: [0.180, 0.600, 0.920], flow: 0.95 },
          { sel: ".section--portfolio", deep: [0.016, 0.040, 0.090], blue: [0.080, 0.360, 0.900], bright: [0.300, 0.580, 1.0], cyan: [0.420, 0.820, 1.0], flow: 1.1 },
          { sel: ".section--about", deep: [0.018, 0.018, 0.035], blue: [0.060, 0.100, 0.320], bright: [0.220, 0.320, 0.700], cyan: [0.330, 0.520, 0.820], flow: 0.8 },
          { sel: ".section--cta", deep: [0.008, 0.016, 0.055], blue: [0.025, 0.220, 0.750], bright: [0.130, 0.420, 0.980], cyan: [0.200, 0.680, 0.960], flow: 1.0 },
        ];

        var stops = [];
        function computeStops() {
          stops = PALETTES.map(function (entry) {
            var el = document.querySelector(entry.sel);
            return {
              top: el ? el.getBoundingClientRect().top + window.scrollY : 0,
              pal: entry,
            };
          }).sort(function (a, b) {
            return a.top - b.top;
          });
        }

        function mix3(a, b, t) {
          return [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t,
          ];
        }

        function copyPal(pal) {
          return {
            deep: pal.deep.slice(),
            blue: pal.blue.slice(),
            bright: pal.bright.slice(),
            cyan: pal.cyan.slice(),
            flow: pal.flow,
          };
        }

        function targetPalette() {
          if (!stops.length) return copyPal(PALETTES[0]);
          var center = window.scrollY + window.innerHeight * 0.5;
          var idx = 0;
          for (var i = 0; i < stops.length; i++) {
            if (center >= stops[i].top) idx = i;
            else break;
          }
          var cur = stops[idx].pal;
          var nxt = stops[idx + 1];
          if (!nxt) return copyPal(cur);
          var span = Math.max(1, nxt.top - stops[idx].top);
          var p = (center - stops[idx].top) / span;
          var t = Math.min(1, Math.max(0, (p - 0.45) / 0.45));
          t = t * t * (3 - 2 * t);
          return {
            deep: mix3(cur.deep, nxt.pal.deep, t),
            blue: mix3(cur.blue, nxt.pal.blue, t),
            bright: mix3(cur.bright, nxt.pal.bright, t),
            cyan: mix3(cur.cyan, nxt.pal.cyan, t),
            flow: cur.flow + (nxt.pal.flow - cur.flow) * t,
          };
        }

        // Paleta atual (interpolada a cada frame em direção ao alvo)
        var curPal = copyPal(PALETTES[0]);

        // Mouse com easing + deriva lenta quando parado (o fluxo nunca congela)
        var mouseTarget = { x: 0.5, y: 0.62 };
        var mouseSmooth = { x: 0.5, y: 0.62 };
        var lastPointerAt = 0;
        var startTime = performance.now();

        window.addEventListener(
          "pointermove",
          function (event) {
            mouseTarget.x = event.clientX / window.innerWidth;
            mouseTarget.y = event.clientY / window.innerHeight;
            lastPointerAt = performance.now();
          },
          { passive: true },
        );

        function resize() {
          var isSmall = window.innerWidth < 700;
          // DPR limitado; no celular a resolução do shader é menor ainda
          var dpr =
            Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.75) *
            (isSmall ? 0.65 : 1);
          var w = Math.max(1, Math.round(window.innerWidth * dpr));
          var h = Math.max(1, Math.round(window.innerHeight * dpr));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          gl.viewport(0, 0, w, h);
          computeStops();
        }
        resize();
        window.addEventListener("resize", resize);
        window.addEventListener("load", computeStops);

        var running = true;
        var rafId = 0;

        function tick() {
          rafId = 0;
          if (!running) return;
          var now = performance.now();
          var t = (now - startTime) / 1000;

          // Sem movimento do mouse há 5s: o ponto de atração deriva devagar
          if (now - lastPointerAt > 5000) {
            mouseTarget.x = 0.5 + Math.sin(t * 0.12) * 0.3;
            mouseTarget.y = 0.55 + Math.cos(t * 0.09) * 0.22;
          }
          mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.035;
          mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.035;

          // Morfa a paleta em direção à seção atual (suave, com inércia)
          var target = targetPalette();
          var k = 0.045;
          curPal.deep = mix3(curPal.deep, target.deep, k);
          curPal.blue = mix3(curPal.blue, target.blue, k);
          curPal.bright = mix3(curPal.bright, target.bright, k);
          curPal.cyan = mix3(curPal.cyan, target.cyan, k);
          curPal.flow += (target.flow - curPal.flow) * k;

          var maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          var scrollP = Math.min(
            1,
            Math.max(0, window.scrollY / maxScroll),
          );

          gl.uniform2f(locRes, canvas.width, canvas.height);
          gl.uniform1f(locTime, t);
          // gl_FragCoord tem origem no canto inferior esquerdo
          gl.uniform2f(
            locMouse,
            mouseSmooth.x * canvas.width,
            (1 - mouseSmooth.y) * canvas.height,
          );
          gl.uniform3f(locDeep, curPal.deep[0], curPal.deep[1], curPal.deep[2]);
          gl.uniform3f(locBlue, curPal.blue[0], curPal.blue[1], curPal.blue[2]);
          gl.uniform3f(locBright, curPal.bright[0], curPal.bright[1], curPal.bright[2]);
          gl.uniform3f(locCyan, curPal.cyan[0], curPal.cyan[1], curPal.cyan[2]);
          gl.uniform1f(locFlow, curPal.flow);
          gl.uniform1f(locScroll, scrollP);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (scrollHint) {
            scrollHint.classList.toggle("is-hidden", window.scrollY > 120);
          }

          rafId = requestAnimationFrame(tick);
        }

        function play() {
          if (!rafId && running) rafId = requestAnimationFrame(tick);
        }

        document.addEventListener("visibilitychange", function () {
          running = !document.hidden;
          if (running) play();
        });

        play();
      })();
