/* 눈물이 고인 시야. 카메라가 그린 화면을 받아 물기에 번지고 일렁이게 다시 그린다.
   카메라와 같은 칸(.view-room)에 놓이므로 색감과 밝기 효과를 함께 받는다. WebGL 이 없으면 CSS 흐림으로 대신한다. */
VN.createTears = host => {
  const src = host.querySelector('canvas'), canvas = document.createElement('canvas');
  canvas.hidden = true; host.append(canvas);
  const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision mediump float;
varying vec2 v;uniform sampler2D pic;uniform float a,t,r;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  // 물은 아래 눈꺼풀 쪽부터 차오른다
  float edge=a*.42+.025*a*sin(v.x*5.+t*.7)+.05*a*(noise(vec2(v.x*2.5,t*.25))-.5)+.10*a*(v.x-.5)*(v.x-.5)*4.;
  float under=1.-smoothstep(edge-.10,edge+.05,v.y);
  float wet=a*mix(.55,1.,under);
  vec2 q=vec2(v.x*r,v.y);
  vec2 d=vec2(noise(q*2.6+vec2(0.,t*.22)),noise(q*2.6+vec2(7.3,-t*.19)))-.5;
  d+=.45*(vec2(noise(q*6.+vec2(3.1,t*.3)),noise(q*6.+vec2(t*.26,9.)))-.5);
  vec2 uv=v+d*wet*vec2(.055/r,.075);
  // 고인 물의 윗선에서는 빛이 크게 꺾인다
  float rim=exp(-pow((v.y-edge)/.035,2.))*a;
  uv.y+=rim*.045-under*a*.03;
  float size=wet*.034;
  vec3 sum=vec3(0.);float n=0.,turn=6.283*fract(52.98*fract(.0671*gl_FragCoord.x+.00584*gl_FragCoord.y)); // 점마다 방향을 달리해 줄무늬가 생기지 않게
  for(int i=0;i<28;i++){
    float k=float(i),R=sqrt((k+.5)/28.)*size,g=k*2.39996+turn;
    vec2 o=vec2(cos(g)*R/r,sin(g)*R);
    vec3 c=texture2D(pic,clamp(uv+o,.002,.998)).rgb;
    float w=1.+3.*pow(dot(c,vec3(.33)),4.);          // 밝은 곳이 더 넓게 번진다
    sum+=c*w;n+=w;
  }
  vec3 c=sum/n;
  vec3 ghost=texture2D(pic,clamp(uv+vec2(.022*wet/r,.008*wet),.002,.998)).rgb;
  c=mix(c,max(c,ghost),.28*wet);
  c+=rim*.10+under*a*.035;
  gl_FragColor=vec4(c,1.);
}`;
  let gl = null, prog, at = {}, raf = 0, amount = 0, move = null, last = 0;
  const small = document.createElement('canvas'), sx = small.getContext('2d');
  function setup() {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return false;
    const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    for (const n of ['a', 't', 'r']) at[n] = gl.getUniformLocation(prog, n);
    return true;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (move) { move.t0 ??= t; const k = Math.min(1, (t - move.t0) / move.ms); amount = move.from + (move.to - move.from) * k * k * (3 - 2 * k); if (k === 1) move = null; }
    // 번진 화면이라 원본보다 작게 그려도 차이가 없다
    if (t - last < 30 || !src.width || !gl) return; last = t;
    const k = Math.min(1, 960 / Math.max(src.width, src.height)), W = Math.round(src.width * k), H = Math.round(src.height * k);
    if (small.width !== W || small.height !== H) { small.width = canvas.width = W; small.height = canvas.height = H; gl.viewport(0, 0, W, H); }
    sx.drawImage(src, 0, 0, W, H);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, small);
    gl.uniform1f(at.a, amount); gl.uniform1f(at.t, t / 1000 % 600); gl.uniform1f(at.r, W / H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.opacity = Math.min(1, amount / .1); canvas.hidden = false;
  }
  return {
    // 고인 정도 0~1. ms 를 적으면 서서히 바뀐다
    to(v, ms = 0) {
      if (!gl && !setup()) { src.style.transition = `filter ${ms}ms`; src.style.filter = v ? `blur(${v * 14}px)` : ''; return; }
      if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      if (ms) move = { from: amount, to: v, ms }; else { move = null; amount = v; }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; move = null; amount = 0; canvas.hidden = true; src.style.filter = src.style.transition = ''; },
  };
};
