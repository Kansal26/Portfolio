(() => {
  const QUAD_VS = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`;

  // Procedural gingham picnic mat with cloth folds, interactive drag, and swaying tree-canopy shadows
  const MAT_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;

  uniform vec2 uRes;
  uniform vec2 uCam;
  uniform float uZoom;
  uniform float uTime;
  uniform float uGust;
  uniform vec2 uDragPos;
  uniform vec2 uDragVec;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float clothHeight(vec2 w) {
    // Folded blanket creases along a 660x560 grid
    float cx = abs(fract((w.x + 330.0) / 660.0) - 0.5);
    float cy = abs(fract((w.y + 280.0) / 560.0) - 0.5);
    float creaseX = exp(-cx * cx * 260.0) * 0.65;
    float creaseY = exp(-cy * cy * 260.0) * 0.55;
    float ripples = fbm(w * 0.0045) * 0.45 + fbm(w * 0.018) * 0.14;
    return ripples - creaseX - creaseY;
  }

  vec3 gingham(vec2 w) {
    float cell = 42.0;
    vec2 g = fract(w / cell);
    float sx = smoothstep(0.46, 0.50, g.x) * (1.0 - smoothstep(0.96, 1.0, g.x));
    float sy = smoothstep(0.46, 0.50, g.y) * (1.0 - smoothstep(0.96, 1.0, g.y));

    // Fine woven thread texture
    float weaveX = sin(w.x * 2.2) * 0.5 + 0.5;
    float weaveY = sin(w.y * 2.2) * 0.5 + 0.5;
    float weave = mix(weaveX, weaveY, 0.5) * 0.045;

    vec3 cream = vec3(0.935, 0.905, 0.845);
    vec3 crimson = vec3(0.785, 0.165, 0.235);
    vec3 deep = vec3(0.56, 0.09, 0.145);

    vec3 col = cream;
    col = mix(col, mix(cream, crimson, 0.58), sx);
    col = mix(col, mix(cream, crimson, 0.58), sy);
    col = mix(col, deep, sx * sy * 0.85);
    return col - weave;
  }

  float canopyShadow(vec2 w) {
    float swayX = sin(uTime * 0.55 + w.y * 0.002) * (18.0 + uGust * 26.0);
    float swayY = cos(uTime * 0.43 + w.x * 0.002) * (12.0 + uGust * 18.0);
    vec2 p = (w + vec2(swayX, swayY)) * 0.0024;

    float n1 = fbm(p + vec2(0.0, uTime * 0.015));
    float n2 = fbm(p * 2.1 - vec2(uTime * 0.02, 0.0));
    float dappled = smoothstep(0.38, 0.68, n1 * 0.65 + n2 * 0.35);
    return dappled;
  }

  void main() {
    vec2 px = (vUv - 0.5) * uRes;
    vec2 world = px / uZoom + uCam;

    // Interactive cloth drag displacement
    vec2 d = world - uDragPos;
    float dist = length(d);
    float pull = exp(-(dist * dist) / 26000.0);
    world -= uDragVec * pull * 0.55;

    // Normal from cloth height
    float eps = 3.5;
    float hC = clothHeight(world);
    float hX = clothHeight(world + vec2(eps, 0.0));
    float hY = clothHeight(world + vec2(0.0, eps));
    vec3 N = normalize(vec3((hC - hX) * 0.85, (hC - hY) * 0.85, 1.0));

    vec3 L = normalize(vec3(-0.36, -0.46, 0.81));
    float diff = max(dot(N, L), 0.0);

    vec3 base = gingham(world);
    float canopy = canopyShadow(world);

    vec3 sun = vec3(1.0, 0.99, 0.965);
    vec3 amb = vec3(0.56, 0.56, 0.62);
    vec3 light = mix(amb * 0.82, sun * (0.72 + diff * 0.38), mix(0.46, 1.0, canopy));

    // Soft vignette at edges
    float vig = 1.0 - smoothstep(0.55, 1.35, length(vUv - 0.5) * 1.45) * 0.18;
    outColor = vec4(base * light * vig, 1.0);
  }`;

  // 3D Card/Paper Shader with bend, curl, elevation, and drop shadow
  const CARD_VS = `#version 300 es
  in vec2 aPos;
  in vec2 aUv;
  out vec2 vUv;
  out float vShade;

  uniform vec2 uRes;
  uniform vec2 uCam;
  uniform float uZoom;
  uniform vec3 uPos;     // world x, y, z
  uniform vec2 uSize;    // width, height
  uniform float uRot;    // z-rotation radians
  uniform float uTiltX;
  uniform float uTiltY;
  uniform float uCurl;
  uniform float uShadow; // 1.0 if shadow pass

  void main() {
    vUv = aUv;
    vec2 local = aPos * uSize * 0.5;

    // Page curl / bend
    float bend = (aPos.x * aPos.x + aPos.y * aPos.y) * uCurl * 18.0;
    float lz = bend + local.x * uTiltY + local.y * uTiltX;

    float c = cos(uRot);
    float s = sin(uRot);
    vec2 rot = vec2(local.x * c - local.y * s, local.x * s + local.y * c);

    vec3 world = vec3(uPos.xy + rot, uPos.z + lz);

    if (uShadow > 0.5) {
      // Project onto z=0 along sunlight direction
      world.xy += vec2(0.36, 0.46) * (world.z * 0.95 + 6.0);
      world.z = 0.0;
    }

    float persp = 1800.0 / max(200.0, 1800.0 - world.z);
    vec2 screen = (world.xy - uCam) * uZoom * persp;
    vec2 ndc = (screen / (uRes * 0.5));
    ndc.y = -ndc.y;

    vShade = clamp(1.0 + uCurl * aPos.x * 0.12 - abs(uTiltX) * 0.08, 0.85, 1.08);
    gl_Position = vec4(ndc, 0.0, 1.0);
  }`;

  const CARD_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  in float vShade;
  out vec4 outColor;

  uniform sampler2D uTex;
  uniform float uAlpha;
  uniform float uShadow;

  void main() {
    vec4 tex = texture(uTex, vUv);
    if (tex.a < 0.02) discard;
    if (uShadow > 0.5) {
      outColor = vec4(0.18, 0.04, 0.06, tex.a * uAlpha);
    } else {
      outColor = vec4(tex.rgb * vShade, tex.a * uAlpha);
    }
  }`;

  // 3D Prop Mesh Shader with directional sun + sky/lawn reflection
  const MESH_VS = `#version 300 es
  in vec3 aPos;
  in vec3 aNorm;
  out vec3 vNorm;

  uniform vec2 uRes;
  uniform vec2 uCam;
  uniform float uZoom;
  uniform vec3 uPos;
  uniform float uScale;
  uniform float uRotZ;
  uniform float uRotX;

  void main() {
    // Rotate X then Z
    float cx = cos(uRotX), sx = sin(uRotX);
    vec3 p1 = vec3(aPos.x, aPos.y * cx - aPos.z * sx, aPos.y * sx + aPos.z * cx);
    vec3 n1 = vec3(aNorm.x, aNorm.y * cx - aNorm.z * sx, aNorm.y * sx + aNorm.z * cx);

    float cz = cos(uRotZ), sz = sin(uRotZ);
    vec3 p2 = vec3(p1.x * cz - p1.y * sz, p1.x * sz + p1.y * cz, p1.z);
    vec3 n2 = vec3(n1.x * cz - n1.y * sz, n1.x * sz + n1.y * cz, n1.z);

    vec3 world = uPos + p2 * uScale;
    float persp = 1800.0 / max(200.0, 1800.0 - world.z);
    vec2 screen = (world.xy - uCam) * uZoom * persp;
    vec2 ndc = screen / (uRes * 0.5);
    ndc.y = -ndc.y;

    vNorm = normalize(n2);
    gl_Position = vec4(ndc, clamp(-world.z / 2000.0, -0.95, 0.95), 1.0);
  }`;

  const MESH_FS = `#version 300 es
  precision highp float;
  in vec3 vNorm;
  out vec4 outColor;

  uniform vec3 uColor;
  uniform float uGloss;

  void main() {
    vec3 N = normalize(vNorm);
    vec3 L = normalize(vec3(-0.36, -0.46, 0.81));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, H), 0.0), mix(12.0, 64.0, uGloss)) * uGloss * 0.65;

    vec3 R = reflect(-V, N);
    vec3 sky = mix(vec3(0.42, 0.22, 0.24), vec3(0.88, 0.94, 1.0), clamp(R.z * 0.5 + 0.5, 0.0, 1.0));

    vec3 col = uColor * (0.42 + diff * 0.68) + sky * uGloss * 0.16 + vec3(1.0, 0.98, 0.94) * spec;
    outColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function link(gl, vsSrc, fsSrc) {
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function buildSubdividedQuad(segs) {
    const pos = [];
    const uv = [];
    const idx = [];
    for (let y = 0; y <= segs; y++) {
      for (let x = 0; x <= segs; x++) {
        const u = x / segs;
        const v = y / segs;
        pos.push(u * 2 - 1, v * 2 - 1);
        uv.push(u, v);
      }
    }
    for (let y = 0; y < segs; y++) {
      for (let x = 0; x < segs; x++) {
        const a = y * (segs + 1) + x;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    return {
      pos: new Float32Array(pos),
      uv: new Float32Array(uv),
      idx: new Uint16Array(idx)
    };
  }

  function create(canvas) {
    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    if (!gl) return null;

    const matProg = link(gl, QUAD_VS, MAT_FS);
    const cardProg = link(gl, CARD_VS, CARD_FS);
    const meshProg = link(gl, MESH_VS, MESH_FS);
    if (!matProg || !cardProg || !meshProg) return null;

    // Fullscreen quad VAO
    const fsVao = gl.createVertexArray();
    gl.bindVertexArray(fsVao);
    const fsBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, fsBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const fsLoc = gl.getAttribLocation(matProg, "aPos");
    gl.enableVertexAttribArray(fsLoc);
    gl.vertexAttribPointer(fsLoc, 2, gl.FLOAT, false, 0, 0);

    // Subdivided card VAO (for smooth curling/bending)
    const grid = buildSubdividedQuad(10);
    const cardVao = gl.createVertexArray();
    gl.bindVertexArray(cardVao);

    const cPosBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, grid.pos, gl.STATIC_DRAW);
    const cPosLoc = gl.getAttribLocation(cardProg, "aPos");
    gl.enableVertexAttribArray(cPosLoc);
    gl.vertexAttribPointer(cPosLoc, 2, gl.FLOAT, false, 0, 0);

    const cUvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, grid.uv, gl.STATIC_DRAW);
    const cUvLoc = gl.getAttribLocation(cardProg, "aUv");
    gl.enableVertexAttribArray(cUvLoc);
    gl.vertexAttribPointer(cUvLoc, 2, gl.FLOAT, false, 0, 0);

    const cIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    const state = {
      width: 1,
      height: 1,
      dpr: 1,
      camX: 0,
      camY: 0,
      zoom: 1,
      dragPos: [0, 0],
      dragVec: [0, 0]
    };

    function resize() {
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      canvas.width = Math.floor(state.width * state.dpr);
      canvas.height = Math.floor(state.height * state.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function createTexture(source) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    }

    function updateTexture(tex, source) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    function createMesh(positions, normals, indices) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const pBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
      const pLoc = gl.getAttribLocation(meshProg, "aPos");
      gl.enableVertexAttribArray(pLoc);
      gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, 0, 0);

      const nBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nBuf);
      gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);
      const nLoc = gl.getAttribLocation(meshProg, "aNorm");
      gl.enableVertexAttribArray(nLoc);
      gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, 0, 0);

      const iBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

      gl.bindVertexArray(null);
      return { vao, count: indices.length };
    }

    function drawMat(time, gust) {
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(matProg);
      gl.bindVertexArray(fsVao);
      gl.uniform2f(gl.getUniformLocation(matProg, "uRes"), state.width, state.height);
      gl.uniform2f(gl.getUniformLocation(matProg, "uCam"), state.camX, state.camY);
      gl.uniform1f(gl.getUniformLocation(matProg, "uZoom"), state.zoom);
      gl.uniform1f(gl.getUniformLocation(matProg, "uTime"), time);
      gl.uniform1f(gl.getUniformLocation(matProg, "uGust"), gust);
      gl.uniform2f(gl.getUniformLocation(matProg, "uDragPos"), state.dragPos[0], state.dragPos[1]);
      gl.uniform2f(gl.getUniformLocation(matProg, "uDragVec"), state.dragVec[0], state.dragVec[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function drawCard(card) {
      if (card.hidden) return;
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(cardProg);
      gl.bindVertexArray(cardVao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, card.tex);
      gl.uniform1i(gl.getUniformLocation(cardProg, "uTex"), 0);
      gl.uniform2f(gl.getUniformLocation(cardProg, "uRes"), state.width, state.height);
      gl.uniform2f(gl.getUniformLocation(cardProg, "uCam"), state.camX, state.camY);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uZoom"), state.zoom);
      gl.uniform3f(gl.getUniformLocation(cardProg, "uPos"), card.x, card.y, card.z || 0);
      gl.uniform2f(gl.getUniformLocation(cardProg, "uSize"), card.w, card.h);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uRot"), card.rot || 0);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uTiltX"), card.tiltX || 0);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uTiltY"), card.tiltY || 0);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uCurl"), card.curl || 0);

      // Shadow pass
      if (card.shadow !== false) {
        gl.uniform1f(gl.getUniformLocation(cardProg, "uShadow"), 1.0);
        gl.uniform1f(gl.getUniformLocation(cardProg, "uAlpha"), (card.alpha ?? 1) * 0.24);
        gl.drawElements(gl.TRIANGLES, grid.idx.length, gl.UNSIGNED_SHORT, 0);
      }

      // Main card pass
      gl.uniform1f(gl.getUniformLocation(cardProg, "uShadow"), 0.0);
      gl.uniform1f(gl.getUniformLocation(cardProg, "uAlpha"), card.alpha ?? 1);
      gl.drawElements(gl.TRIANGLES, grid.idx.length, gl.UNSIGNED_SHORT, 0);
    }

    function drawMesh(mesh, opts) {
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.useProgram(meshProg);
      gl.bindVertexArray(mesh.vao);
      gl.uniform2f(gl.getUniformLocation(meshProg, "uRes"), state.width, state.height);
      gl.uniform2f(gl.getUniformLocation(meshProg, "uCam"), state.camX, state.camY);
      gl.uniform1f(gl.getUniformLocation(meshProg, "uZoom"), state.zoom);
      gl.uniform3f(gl.getUniformLocation(meshProg, "uPos"), opts.x, opts.y, opts.z || 20);
      gl.uniform1f(gl.getUniformLocation(meshProg, "uScale"), opts.scale || 1);
      gl.uniform1f(gl.getUniformLocation(meshProg, "uRotZ"), opts.rotZ || 0);
      gl.uniform1f(gl.getUniformLocation(meshProg, "uRotX"), opts.rotX || 0);
      gl.uniform3fv(gl.getUniformLocation(meshProg, "uColor"), opts.color || [0.9, 0.9, 0.9]);
      gl.uniform1f(gl.getUniformLocation(meshProg, "uGloss"), opts.gloss ?? 0.5);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    function screenToWorld(sx, sy) {
      return {
        x: (sx - state.width * 0.5) / state.zoom + state.camX,
        y: (sy - state.height * 0.5) / state.zoom + state.camY
      };
    }

    function worldToScreen(wx, wy, wz = 0) {
      const persp = 1800 / Math.max(200, 1800 - wz);
      return {
        x: (wx - state.camX) * state.zoom * persp + state.width * 0.5,
        y: (wy - state.camY) * state.zoom * persp + state.height * 0.5,
        scale: state.zoom * persp
      };
    }

    function hitCard(card, wx, wy) {
      if (card.hidden) return null;
      const dx = wx - card.x;
      const dy = wy - card.y;
      const c = Math.cos(-(card.rot || 0));
      const s = Math.sin(-(card.rot || 0));
      const lx = dx * c - dy * s;
      const ly = dx * s + dy * c;
      if (Math.abs(lx) <= card.w * 0.5 && Math.abs(ly) <= card.h * 0.5) {
        return {
          u: lx / card.w + 0.5,
          v: ly / card.h + 0.5
        };
      }
      return null;
    }

    resize();

    return {
      gl,
      state,
      resize,
      createTexture,
      updateTexture,
      createMesh,
      drawMat,
      drawCard,
      drawMesh,
      screenToWorld,
      worldToScreen,
      hitCard
    };
  }

  window.Scene = { create };
})();
