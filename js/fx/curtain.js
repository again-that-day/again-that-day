/* 커튼 이미지를 아래로 갈수록 조금씩 밀어 바람에 흔들리게 한다.
   WebGL을 쓸 수 없으면 멈춰 있는 커튼 이미지가 그대로 보인다. */
(() => {
  const img = VN.$('scene-curtain'), canvas = VN.$('curtain-canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  let ready = false, raf = 0, last = 0, clock = 0, uT;

  const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform float t;
    void main(){
      float w=smoothstep(.12,.68,v.y);
      float gust=.65+.35*sin(t*.23);
      float dx=sin(t*.75-v.y*4.+v.x*7.)*.0052+sin(t*1.25-v.y*9.+v.x*21.)*.0016;
      float dy=sin(t*.6+v.x*11.)*.0034;
      gl_FragColor=texture2D(tex,v+vec2(dx,dy)*w*gust);
    }`;

  function setup() {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    uT = gl.getUniformLocation(prog, 't');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    return true;
  }
  const usable = gl && setup();

  function draw() { gl.uniform1f(uT, clock); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  function size() {
    if (!ready) return;
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.min(canvas.clientWidth * k, img.naturalWidth);
    canvas.width = w; canvas.height = w * img.naturalHeight / img.naturalWidth;
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }

  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (t - last < 30) return; // 느린 움직임이라 초당 30장이면 충분하다
    clock += Math.min((t - last) / 1000, .1); last = t;
    draw();
  }

  function sync() {
    cancelAnimationFrame(raf);
    const moving = ready && VN.settings.get('motion') === 'on';
    if (moving) raf = requestAnimationFrame(t => { last = t; tick(t); });
  }

  // 배경이 바뀔 때마다 main.js 가 부른다
  VN.curtainLoaded = () => {
    ready = false;
    if (usable && img.naturalWidth) {
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); ready = !gl.getError(); } catch { ready = false; }
    }
    canvas.hidden = !ready;
    img.style.visibility = ready ? 'hidden' : '';
    size(); sync();
  };
  new ResizeObserver(size).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => { ready = false; canvas.hidden = true; img.style.visibility = ''; sync(); });
  VN.settings.watch(sync);
})();
