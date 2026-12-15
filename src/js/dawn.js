// Рассвет на первом экране: свет расходится от солнца, солнце выходит из-за хребта, в долинах плывёт туман.
// Без WebGL или при отключённой анимации остаётся обычное фото.
const dawn = $('.dawn');
if (dawn) {
  const img = $('img', dawn), cv = $('canvas', dawn), still = () => { dawn.classList.add('still'); cv.remove(); };
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `precision highp float;uniform sampler2D pic;uniform vec2 size,off,span;uniform vec4 crop;uniform float t,up;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .52*n(p)+.27*n(p*2.1+7.3)+.14*n(p*4.3+3.1)+.07*n(p*8.7+1.7);}
void main(){
  vec2 s=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size,uv=off+s*span,p=crop.xy+uv*crop.zw;
  vec3 day=texture2D(pic,uv).rgb;float L=dot(day,vec3(.333)),sky=smoothstep(.80,.87,L);
  vec2 sun=vec2(.752,.352-.052*smoothstep(.12,1.,up)),v=(p-sun)*vec2(1.5,1.);float d=length(v),e=length((p-vec2(.752,.34))*vec2(1.5,1.));
  vec3 dusk=mix(vec3(.07,.25,.29),vec3(.98,.66,.42),exp(-e*2.3)*(.35+.65*smoothstep(0.,.45,up)));
  vec3 night=mix(day*vec3(.26,.46,.50)+vec3(0.,.012,.018),dusk,sky);
  vec3 c=mix(night,day,smoothstep(0.,1.,up*2.5-e*1.15-.25));
  c=mix(c,c*vec3(.985,.955,.90),sky*up);
  vec2 r=v/max(d,.001);float beam=n(r*3.2+vec2(t*.04,5.))*n(r*8.5+vec2(9.,-t*.06)),live=smoothstep(.1,.8,up),pulse=1.+.07*sin(t*.55);
  c+=vec3(1.,.80,.50)*beam*exp(-d*2.3)*(crop.z<1.?.2:.34)*live*(1.-.78*sky);
  c+=vec3(1.,.78,.46)*exp(-d*9.)*.34*live*pulse*(1.-.6*sky);
  c=mix(c,vec3(1.,.985,.93),smoothstep(.041,.030,d)*sky*live);
  float m=fbm(vec2(p.x*3.4-t*.022,p.y*9.+.35*sin(p.x*5.+t*.05)))*.62+fbm(vec2(p.x*6.2+t*.03,p.y*15.))*.38;
  float low=smoothstep(.33,.5,p.y)*smoothstep(1.02,.62,p.y),fog=smoothstep(.40,.74,m)*low*(1.-sky)*mix(.16,.46,smoothstep(.25,.8,p.x));
  c=mix(c,mix(vec3(.52,.76,.74),vec3(1.,.86,.66),exp(-d*3.2))*mix(.45,1.,up),fog);
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/160.,1.);
}`;
  const start = () => {
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return still();
    const prog = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return still(); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['size', 'off', 'span', 'crop', 't', 'up'].map(n => [n, gl.getUniformLocation(prog, n)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    let file = ''; const load = () => { file = img.currentSrc; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); };
    const fit = () => {
      const w = dawn.clientWidth, hh = dawn.clientHeight, k = Math.min(1.5, devicePixelRatio || 1, 1920 / w), iw = img.naturalWidth, ih = img.naturalHeight, z = Math.max(w / iw, hh / ih), pos = getComputedStyle(img).objectPosition.split(' ').map(x => parseFloat(x) / 100);
      cv.width = Math.round(w * k); cv.height = Math.round(hh * k); gl.viewport(0, 0, cv.width, cv.height); const sx = w / (iw * z), sy = hh / (ih * z);
      gl.uniform2f(u.size, cv.width, cv.height); gl.uniform2f(u.span, sx, sy); gl.uniform2f(u.off, (1 - sx) * pos[0], (1 - sy) * pos[1]);
      // телефонный кадр вырезан из большого: так солнце остаётся на своём месте
      if (img.currentSrc.includes('-tel')) gl.uniform4f(u.crop, 1180 / 2400, 300 / 1600, 900 / 2400, 1300 / 1600); else gl.uniform4f(u.crop, 0, 0, 1, 1);
    };
    let t = 0, last = 0, id = 0, seenNow = true;
    const frame = now => { id = seenNow && !document.hidden ? requestAnimationFrame(frame) : 0; if (now - last < (t < 4 ? 14 : 30)) return; t += Math.min(0.1, (now - last) / 1000); last = now; const q = Math.min(1, t / 3.8); gl.uniform1f(u.t, t * 2); gl.uniform1f(u.up, Math.sin(q * Math.PI / 2) ** 1.4); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const go = () => { if (!id) id = requestAnimationFrame(frame); };
    load(); fit(); go(); cv.classList.add('on');
    new ResizeObserver(fit).observe(dawn); img.addEventListener('load', () => { if (img.currentSrc !== file) { load(); fit(); } });
    new IntersectionObserver(([e]) => { seenNow = e.isIntersecting; if (seenNow) go(); }).observe(dawn); document.addEventListener('visibilitychange', go); cv.addEventListener('webglcontextlost', still);
  };
  if (calm) still(); else img.decode().then(start).catch(still);
}

// наезд камеры в css; здесь параллакс 0.3 на компьютере и солнце, которое светлеет при прокрутке
if (dawn && !calm) {
  const sun = $('.dawn-sun', dawn); let wait = 0;
  const move = () => { wait = 0; const h = dawn.offsetHeight, y = Math.min(scrollY, h), wide = innerWidth >= 1024;
    for (const n of $$('img, canvas', dawn)) n.style.translate = wide ? `0 ${Math.round(y * 0.3)}px` : '';
    if (sun) sun.style.opacity = String(0.12 + 0.6 * (y / h)); };
  addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(move); }, { passive: true }); move();
}
