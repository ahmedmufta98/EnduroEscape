/* ==================================================================
   Enduro Escape — live hero scenes (home, riding, gallery)
   One sharp photo per page, split into layers: background + a data map
   (<name>-depth.webp: R depth, G sky, B how fast clouds flow) + riders.
   WebGL2 moves a camera through it and adds valley mist, sun rays,
   wind in the grass and dust in the light. Always as sharp as the
   screen, no video. Without WebGL2, with reduced motion or data saver
   the still photo (same layers as <img>) simply stays.
   The drawing runs in a worker (this same file), so the page never
   waits for it; browsers without OffscreenCanvas draw on the page.
   ================================================================== */
(function () {
  'use strict';

  /* sun + focus: position in the photo (0–1). riderDepth: depth of the ground under the riders.
     mist, rays, glow, wisps, shadow (cloud shadows on the land), wind, dust: strengths. flow: cloud drift (x, y, speed).
     fog: banks behind the rider, wisps in front, how much they hide and reveal the trees. lamp: headlight position + strength. air: colour of the dust. */
  var SCENES = {
    ridge:  { sun: [0.55, -0.06], focus: [0.62, 0.42], riderDepth: 0.571, mist: 1, rays: 1, glow: 1, wisps: 1, shadow: 0, wind: 1, dust: 1, flow: [0, 0, 0], gain: 1.10, rider: 1.16 },
    fog:    { sun: [0.70, 0.30], focus: [1.00, 0.50], riderDepth: 0.80, mist: 0, rays: 0, glow: 0, wisps: 0, shadow: 0, wind: 0.8, dust: 0.55, flow: [0, 0, 0], gain: 1.10, rider: 1.04, cam: 0.8, fog: [1, 0.5, 1], lamp: [0.806, 0.6927, 1], air: [0.80, 0.90, 1.00] },
    clouds: { sun: [0.628, 0.185], focus: [0.60, 0.46], riderDepth: 0, mist: 0, rays: 0.40, glow: 0.30, wisps: 0.35, shadow: 0, wind: 0.5, dust: 0.9, flow: [-0.040, 0.013, 0.036], gain: 1.12, rider: 1, gold: 1 },
    vranica: { sun: [0.40, -0.12], focus: [0.52, 0.42], riderDepth: 0, mist: 0.35, rays: 0.34, glow: 0.24, wisps: 0, shadow: 0.80, wind: 0.8, dust: 0.45, flow: [0.034, 0.003, 0.026], gain: 1.06, rider: 1 }
  };

  var VERT = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 v;out vec4 o;',
    'uniform sampler2D uBg,uDepth,uRider,uNoise;',
    'uniform vec4 uMap,uBox;',          // plate uv = v*uMap.xy+uMap.zw ; rider box in plate uv
    'uniform vec2 uCam,uSun,uRes,uFocus;',
    'uniform float uT,uZoom,uDolly,uRiderD,uAsp;',
    'uniform vec4 uFxA,uFxB;uniform vec3 uFlow,uFog,uLamp,uAir,uGain;',   // A: mist, rays, glow, wisps  B: shadow, wind, dust, riders?
    'const float D0=.22;',
    'float dep(vec2 q){return texture(uDepth,q).r;}',
    'vec2 view(vec2 p,float d){float k=d-D0;return uFocus+(p-uFocus)/(uZoom*(1.+uDolly*k))+uCam*k;}',
    // one layer of dust: a jittered grid, one soft dot per cell
    'float dust(vec2 p,float size,float seed){',
    '  vec2 c=floor(p),f=fract(p);vec4 r=textureLod(uNoise,(c+seed+.5)/256.,0.);r=fract(r*vec4(13.7,17.3,11.1,19.9));',
    '  vec2 m=vec2(.3)+.4*r.xy;float tw=.45+.55*sin(uT*(.5+r.z*1.4)+r.w*40.);',
    '  return smoothstep(size*(.5+r.z),0.,length(f-m))*tw*step(.42,r.w);}',
    'void main(){',
    // detail level from the smooth screen position (x0.66 = 0.6 sharper): edges in depth and the edge of the rider's own layer
    // never pick a blurred level, which phone graphics chips drew as thin lines around the rider
    '  vec2 p=v*uMap.xy+uMap.zw,gx=dFdx(p)*.66,gy=dFdy(p)*.66;',
    '  vec2 q=view(p,dep(p));q=view(p,dep(q));q=view(p,dep(q));q=view(p,dep(q));',
    '  vec3 g=texture(uDepth,q).rgb;float d=g.r,sky=g.g;',
    // wind: gusts run over the grass and bend it by a pixel or two
    '  float grass=smoothstep(.34,.5,d);',
    '  float gust=texture(uNoise,vec2(q.x*uAsp,q.y)*.55-vec2(uT*.035,uT*.006)).r;',
    '  float fl=texture(uNoise,vec2(q.x*uAsp,q.y)*3.1+vec2(uT*.11,-uT*.05)).a-.5;',
    '  float amp=grass*uFxB.y*(.35+1.5*smoothstep(.45,.75,gust));',
    '  q+=vec2(fl,fl*.35)*amp*.0032*d;vec3 c;',
    // real clouds drift: the same photo sampled twice along the flow, each copy fades out before it jumps back
    '  if(g.b>.004&&uFlow.z>0.){',
    '    vec2 fd=uFlow.xy*g.b*(1.+.5*(texture(uNoise,q*vec2(1.6,2.4)).r-.5));float a1=fract(uT*uFlow.z),a2=fract(uT*uFlow.z+.5);',
    '    vec2 bob=vec2(0.,(texture(uNoise,q*vec2(2.2,4.)+vec2(uT*.006,0.)).g-.5)*.010*g.b);',
    '    c=mix(textureGrad(uBg,q-fd*(a1-.5)+bob,gx,gy).rgb,textureGrad(uBg,q-fd*(a2-.5)+bob,gx,gy).rgb,abs(a1*2.-1.));',
    '  }else c=textureGrad(uBg,q,gx,gy).rgb;',
    '  c*=1.+grass*(gust-.5)*.22;',
    // thin moving cloud in the sky
    '  vec2 sp=vec2(q.x*uAsp,q.y*3.2);',
    '  float cl=texture(uNoise,sp*.22+vec2(uT*.0045,0.)).r*.62+texture(uNoise,sp*.61+vec2(uT*.0085,.3)).g*.38;',
    '  c=mix(c,vec3(1.,.93,.84),sky*smoothstep(.50,.78,cl)*.55*uFxA.w);',
    // cloud shadows wander over the land
    '  float shd=smoothstep(.40,.66,texture(uNoise,vec2(q.x*uAsp,q.y*2.6)*.30+vec2(-uT*.012,uT*.003)).r);',
    '  float lit=1.+uFxB.x*(.16-.46*shd);c*=mix(lit,1.,sky);',
    // mist: two layers, one far across the valley, one lower in the gorge, both behind the near ridge
    '  vec2 mp=vec2(q.x*uAsp,q.y*2.3);',
    '  float w=texture(uNoise,mp*.31+vec2(-uT*.004,uT*.002)).g-.5;',
    '  float m1=texture(uNoise,mp*.36+vec2(uT*.0062,w*.16)).r*.65+texture(uNoise,mp*.93+vec2(uT*.0105,-w*.2)).g*.35;',
    '  float m2=texture(uNoise,mp*.52+vec2(uT*.0098,.41+w*.22)).g*.6+texture(uNoise,mp*1.35+vec2(uT*.0165,.17)).r*.4;',
    '  float far=(1.-sky)*smoothstep(.17,.03,d),mid=smoothstep(.40,.27,d)*smoothstep(.05,.14,d);',
    '  float band=smoothstep(.10,.30,q.y)*smoothstep(.66,.40,q.y);',
    '  float mist=far*band*smoothstep(.40,.72,m1)*.62+mid*smoothstep(.47,.76,m2)*.40;',
    '  vec3 mc=mix(vec3(.72,.80,.90),vec3(1.,.90,.74),smoothstep(.75,.05,length((q-uSun)*vec2(uAsp*.62,1.))));',
    '  c=mix(c,mc,clamp(mist*uFxA.x,0.,.75));',
    // sun: soft breathing glow and slow rays
    '  vec2 sv=(q-uSun)*vec2(uAsp,1.);float sl=length(sv),an=atan(sv.x,sv.y);',
    '  float ry=texture(uNoise,vec2(an*.42+uT*.0035,.13)).r*.6+texture(uNoise,vec2(an*1.15-uT*.005,.57)).g*.4;',
    '  float rays=smoothstep(.42,.80,ry)*exp(-sl*1.35)*(1.-.62*smoothstep(.3,.8,d));',
    '  float glow=exp(-sl*sl*5.5)*(.30+.05*sin(uT*.4));',
    '  c=1.-(1.-c)*(1.-vec3(1.,.70,.36)*(rays*.72*uFxA.y+glow*.95*uFxA.z));',
    // fog banks: they roll through the trees, hide them and let them out again, and creep over the meadow
    '  vec2 rv=view(p,uRiderD),ld=(rv-uLamp.xy)*vec2(uAsp,1.);float f1=.5;vec3 fc=vec3(0.);',
    '  if(uFog.x>0.){',
    '    vec2 fp=vec2(q.x*uAsp,q.y*1.7);float fw=texture(uNoise,fp*.21+vec2(uT*.005,-uT*.003)).g-.5;',
    '    f1=texture(uNoise,fp*.27+vec2(-uT*.012,fw*.20)).r*.62+texture(uNoise,fp*.71+vec2(-uT*.021,.3-fw*.25)).g*.38;',
    '    float f2=texture(uNoise,fp*.43+vec2(-uT*.018,.6+fw*.3)).g*.6+texture(uNoise,fp*1.2+vec2(-uT*.032,.1)).r*.4;',
    '    float bank=smoothstep(.38,.68,f1),trees=smoothstep(.22,.12,d),lx=(q.x-.72)/.36;',
    '    fc=vec3(.50,.585,.68)*(.26+.84*exp(-lx*lx));',
    '    vec3 soft=textureLod(uBg,q,6.).rgb,df=c-soft;df*=smoothstep(.004,.020,abs(df.g));float am=1.9-1.75*bank;c=mix(c,soft+min(df,0.)*am+max(df,0.)*min(am,.8),trees*uFog.z);',
    '    float low=smoothstep(.66,.24,d)*(1.-trees);',
    '    c=mix(c,fc,clamp((trees*bank*.30+low*smoothstep(.42,.72,f2)*.62)*uFog.x,0.,.8));',
    '    float lx2=(ld.x+.34)/.36,ly2=(ld.y-.20)/.13;c*=1.+uLamp.z*grass*1.5*exp(-lx2*lx2-ly2*ly2);',   // the headlight on the grass
    '  }',
    // rider: his own layer, standing at the depth of the ground under him
    '  vec2 rq=(rv-uBox.xy)/uBox.zw,rgx=dFdx(rq)*.66,rgy=dFdy(rq)*.66;',
    '  if(uFxB.w>.5&&rq.x>0.&&rq.x<1.&&rq.y>0.&&rq.y<1.){vec4 r=textureGrad(uRider,rq,rgx,rgy);c=c*(1.-r.a)+r.rgb*(uGain.y+.16*uFxA.z*exp(-sl*1.4))*mix(1.,lit,.55);}',
    // headlight: the lens, its halo and a beam that the fog makes visible
    '  if(uLamp.z>0.){',
    '    vec2 e=mat2(.966,.259,-.259,.966)*ld/vec2(.034,.050);float r=length(ld),al=dot(ld,vec2(-.930,.368)),pe=dot(ld,vec2(.368,.930));',
    '    float wd=al*.33+.020,beam=al>0.?exp(-pe*pe/(wd*wd))*exp(-al*2.1)*smoothstep(0.,.07,al)*(.45+1.0*smoothstep(.30,.72,f1)):0.;',
    '    float l=exp(-dot(e,e)*1.3)*.34+exp(-r*r*2600.)*.95+exp(-r*15.)*.46+exp(-r*5.)*.16*(.6+.8*f1)+exp(-abs(ld.y)*210.)*exp(-abs(ld.x)*9.)*.22+beam*.46;',
    '    c=1.-(1.-min(c,1.))*(1.-clamp(vec3(.90,.96,1.)*l*uLamp.z,0.,1.));',
    '  }',
    // thin fog passes in front of the wheel, never over the face
    '  if(uFog.y>0.){',
    '    float fr=texture(uNoise,vec2(p.x*uAsp,p.y*1.5)*.50+uCam*1.4+vec2(-uT*.030,.2)).r*.6+texture(uNoise,vec2(p.x*uAsp,p.y*1.5)*1.3+uCam*2.+vec2(-uT*.052,.7)).g*.4;',
    '    c=mix(c,fc*.92,smoothstep(.42,.78,fr)*smoothstep(.56,.98,p.y)*uFog.y);',
    '  }',
    // dust in the light, closer than everything else
    '  vec2 a=vec2(uRes.x/uRes.y,1.),dp=v*a+uCam*vec2(1.2,.8);',
    '  float dst=dust(dp*15.+vec2(-uT*.075,uT*.035),.030,3.)*.60+dust(dp*8.+vec2(-uT*.085,uT*.040),.026,71.)*.85+dust(dp*3.3+vec2(-uT*.095,uT*.042),.030,133.)*.14;',
    '  c+=uAir*dst*uFxB.z*(.30+.70*exp(-sl*1.1));',
    '  c=mix(c,c*c*(3.-2.*c),.18)*uGain.x;',
    '  c=min(c,1.)*mix(vec3(1.),vec3(1.,.86,.64),uGain.z*exp(-sl*sl*9.));',   // a sun inside the photo: gold instead of blown-out grey
    '  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT)*43758.5453)-.5)/255.;',
    '  o=vec4(c,1.);}'
  ].join('\n');

  /* ---------- The engine: draws the scene on any canvas, on the page or in the worker ----------
     in:  { size } layout numbers, { move } camera target, { show } on screen or not, { bg } other photo file (phone turned)
     out: 'on' first frame is there, 'off' picture lost, 'slow' lower the resolution, 'no' cannot draw */
  function engine(canvas, cfg, files, force, send) {
    var gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force });
    if (!gl) { send('no'); return function () {}; }

    /* Seamless cloud noise, made once: R and G two different fbm fields, B random, A fine grain */
    function noise() {
      var N = 256, out = new Uint8Array(N * N * 4), ch = [[4, 5, 1], [5, 5, 2], null, [24, 3, 3]];
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      ch.forEach(function (c, k) {
        var f = new Float32Array(N * N), lo = 9, hi = -9, i;
        if (!c) { for (i = 0; i < N * N; i++) out[i * 4 + k] = rnd() * 256; return; }
        var n = c[0], amp = 1;
        for (var oct = 0; oct < c[1]; oct++, n *= 2, amp *= 0.52) {
          var g = new Float32Array(n * n); for (i = 0; i < n * n; i++) g[i] = rnd();
          for (var y = 0; y < N; y++) {
            var fy = y / N * n, iy = fy | 0, ty = fy - iy, y1 = (iy + 1) % n; ty = ty * ty * ty * (ty * (ty * 6 - 15) + 10);
            for (var x = 0; x < N; x++) {
              var fx = x / N * n, ix = fx | 0, tx = fx - ix, x1 = (ix + 1) % n; tx = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
              var a = g[iy * n + ix], b = g[iy * n + x1], cc = g[y1 * n + ix], dd = g[y1 * n + x1];
              f[y * N + x] += amp * (a + (b - a) * tx + (cc - a) * ty + (a - b - cc + dd) * tx * ty);
            }
          }
        }
        for (i = 0; i < N * N; i++) { if (f[i] < lo) lo = f[i]; if (f[i] > hi) hi = f[i]; }
        for (i = 0; i < N * N; i++) out[i * 4 + k] = (f[i] - lo) / (hi - lo) * 255;
      });
      return out;
    }

    function texture(unit, src, opt) {
      var t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!opt.pre);
      if (src.length) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      var wrap = opt.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, opt.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (opt.mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }

    /* Decoded off the main thread, so the page does not hitch while the photo loads */
    function bitmap(url, pre) {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); })
        .then(function (b) { return createImageBitmap(b, { premultiplyAlpha: pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); });
    }

    var U = {}, ready = false, L = null, W = 0, H = 0;
    function pause() { return new Promise(function (r) { setTimeout(r, 0); }); }   // lets the browser breathe between the heavy steps
    function build() {
      var vs = gl.createShader(gl.VERTEX_SHADER), fs = gl.createShader(gl.FRAGMENT_SHADER), pr = gl.createProgram();
      gl.shaderSource(vs, VERT); gl.shaderSource(fs, FRAG); gl.compileShader(vs); gl.compileShader(fs);
      gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
      var par = gl.getExtension('KHR_parallel_shader_compile');
      return new Promise(function (done, fail) {
        (function check() {
          if (gl.isContextLost()) return fail();
          if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(check, 30);
          if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('scene: ' + (gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(pr))); return fail(); }
          gl.useProgram(pr);
          gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
          'uBg,uDepth,uRider,uNoise,uMap,uBox,uCam,uSun,uRes,uFocus,uT,uZoom,uDolly,uRiderD,uAsp,uFxA,uFxB,uFlow,uGain,uFog,uLamp,uAir'.split(',').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
          ['uBg', 'uDepth', 'uRider', 'uNoise'].forEach(function (n, i) { gl.uniform1i(U[n], i); });
          done();
        })();
      });
    }

    var loading = false;
    function load() {
      if (loading) return;
      loading = true;
      var jobs = [bitmap(files.bg), bitmap(files.depth), build()];
      if (files.rider) jobs.push(bitmap(files.rider, true));
      Promise.all(jobs).then(function (b) {
        if (gl.isContextLost()) return;
        var steps = [
          function () { texture(3, noise(), { repeat: true, mip: true }); texture(1, b[1], {}); },
          function () { texture(0, b[0], { mip: true }); },
          function () { if (b[3]) texture(2, b[3], { mip: true, pre: true }); },
          function () { [b[0], b[1], b[3]].forEach(function (x) { if (x) x.close(); }); ready = true; W = H = 0; size(); wake(); }
        ];
        return steps.reduce(function (p, f) { return p.then(pause).then(f); }, Promise.resolve());
      }).catch(function () { loading = false; /* a file or the shader failed: the still photo stays */ });
    }

    function size() {
      if (!ready || !L) return;
      if (L.w !== W || L.h !== H) { W = canvas.width = L.w; H = canvas.height = L.h; gl.viewport(0, 0, W, H); }
      gl.uniform4fv(U.uMap, L.map);
      if (L.box) gl.uniform4fv(U.uBox, L.box);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uAsp, L.asp); gl.uniform1f(U.uRiderD, cfg.riderDepth);
      gl.uniform2f(U.uSun, cfg.sun[0], cfg.sun[1]);
      gl.uniform2f(U.uFocus, cfg.focus[0], cfg.focus[1]);
      gl.uniform4f(U.uFxA, cfg.mist, cfg.rays, cfg.glow, cfg.wisps);
      gl.uniform4f(U.uFxB, cfg.shadow, cfg.wind, cfg.dust, L.box ? 1 : 0);
      gl.uniform3f(U.uFlow, cfg.flow[0], cfg.flow[1], cfg.flow[2]);
      gl.uniform3f(U.uGain, cfg.gain, cfg.rider, cfg.gold || 0);
      gl.uniform3fv(U.uFog, cfg.fog || [0, 0, 0]); gl.uniform3fv(U.uAir, cfg.air || [1, 0.66, 0.30]);
    }

    var px = 0, py = 0, cx = 0, cy = 0, show = false, on = false, raf = 0, last = 0, T = 0, slow = 0, frames = 0;
    function frame(now) {
      raf = 0;
      if (!show || !ready) { last = 0; return; }
      var dt = last ? now - last : 16; last = now;
      T += Math.min(dt, 60) / 1000;
      var e = 1 - Math.exp(-dt / 420); cx += (px - cx) * e; cy += (py - cy) * e;
      var grow = Math.min(1, T / 4); grow = grow * grow * (3 - 2 * grow);
      var push = 0.5 - 0.5 * Math.cos(T * 0.135);                         // slow push-in and back, 46 s
      var ax = (L.narrow ? 0.028 : 0.020) * (cfg.cam || 1);
      if (cfg.lamp) {                                                     // switched on after a second, with a short flicker
        var lit = T < 1.1 ? 0 : T < 1.2 ? 0.7 : T < 1.32 ? 0.12 : Math.min(1, 0.35 + (T - 1.32) * 1.6);
        gl.uniform3f(U.uLamp, cfg.lamp[0], cfg.lamp[1], lit * cfg.lamp[2] * (0.96 + 0.04 * Math.sin(T * 1.7)));
      }
      gl.uniform2f(U.uCam, grow * (cx * ax + Math.sin(T * 0.21) * ax * 0.45), grow * (cy * 0.010 + Math.sin(T * 0.16 + 1) * 0.004));
      gl.uniform1f(U.uZoom, 1 + 0.035 * grow + push * 0.030);              // starts exactly like the still photo: no double outline while it fades in
      gl.uniform1f(U.uDolly, push * 0.085);
      gl.uniform1f(U.uT, T + 40);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!on) { on = true; send('on'); }
      /* Weak graphics chip: lower the resolution a step instead of stuttering */
      if (dt < 200 && ++frames > 20) {
        slow += dt > 27 ? 1 : -0.35; if (slow < 0) slow = 0;
        if (slow > 24) { slow = 0; frames = 0; send('slow'); }
      }
      raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && ready && L && show) { last = 0; raf = requestAnimationFrame(frame); } }

    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = on = false; send('off'); });
    canvas.addEventListener('webglcontextrestored', function () { loading = false; load(); });
    load();

    return function (m) {
      if (m.size) { L = m.size; size(); }
      if (m.move) { px = m.move[0]; py = m.move[1]; }
      if (m.bg && m.bg !== files.bg) { files.bg = m.bg; if (ready) bitmap(m.bg).then(function (b) { if (ready) texture(0, b, { mip: true }); b.close(); }).catch(function () {}); }
      if ('show' in m) show = m.show;
      wake();
    };
  }

  /* ---------- Worker side ---------- */
  if (typeof document === 'undefined') {
    var run;
    self.onmessage = function (e) {
      var m = e.data;
      if (m.canvas) run = engine(m.canvas, m.cfg, m.files, m.force, function (x) { self.postMessage(x); });
      else if (run) run(m);
    };
    return;
  }

  /* ---------- Page side ---------- */
  var root = document.querySelector('[data-scene]');
  if (!root) return;
  var plate = root.querySelector('[data-scene-plate]');
  var bgImg = root.querySelector('[data-scene-bg]');
  var riderImg = root.querySelector('[data-scene-rider]');
  var conn = navigator.connection || {};
  if (!plate || !bgImg || conn.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var here = document.currentScript && document.currentScript.src;
  var canvas, tell = null, worker = null, quality = 1, visible = true, wait = [0, 0], queued = false;

  function start(inWorker) {
    var src = bgImg.currentSrc || bgImg.src;                              // <name>.webp, smaller <name>-1600.webp, or <name>-phone.webp
    var files = { bg: src, depth: src.replace(/(-\d+|-phone)?\.webp(\?.*)?$/, '-depth.webp'), rider: riderImg ? riderImg.currentSrc || riderImg.src : '' };
    var cfg = SCENES[root.getAttribute('data-scene')] || SCENES.ridge, force = /[?&]scene=force/.test(location.search);
    canvas = document.createElement('canvas');
    canvas.className = 'scene__gl';
    canvas.setAttribute('aria-hidden', 'true');
    if (inWorker) {
      try {
        var off = canvas.transferControlToOffscreen();
        worker = new Worker(here);
        worker.onmessage = function (e) { heard(e.data); };
        worker.onerror = function () { heard('no'); };
        worker.postMessage({ canvas: off, cfg: cfg, files: files, force: force }, [off]);
        tell = function (m) { worker.postMessage(m); };
      } catch (e) { worker = null; return start(false); }
    } else tell = engine(canvas, cfg, files, force, heard);
    if (!canvas) { tell = null; return; }                                 // no WebGL2 here: the still photo stays
    root.appendChild(canvas);
    size();
    tell({ show: visible && !document.hidden });
  }

  function heard(x) {
    if (!canvas) return;
    if (x === 'on') canvas.classList.add('is-on');
    else if (x === 'off') canvas.classList.remove('is-on');
    else if (x === 'slow') { if (quality > 0.5) { quality -= 0.2; size(); } }
    else if (x === 'no') {
      if (canvas.parentNode) canvas.remove();
      canvas = null; tell = null;
      if (worker) { worker.terminate(); worker = null; start(false); }    // e.g. Safari 16: canvas in the worker, but no WebGL there
    }
  }

  /* The <img> plate is laid out by CSS (cover, anchored on the rider); the shader reads the same numbers */
  function size() {
    var rw = root.clientWidth, rh = root.clientHeight;
    if (!tell || !rw || !rh) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(dpr, Math.sqrt(3.4e6 / (rw * rh))) * quality;
    var w = Math.round(rw * k), h = Math.round(rh * k);
    canvas.style.width = w / k + 'px'; canvas.style.height = h / k + 'px';   // whole device pixels: no moiré at 125 % / 150 % zoom
    var pw = plate.offsetWidth, ph = plate.offsetHeight, m = new DOMMatrixReadOnly(getComputedStyle(plate).transform);
    var ox = plate.offsetLeft + m.m41, oy = plate.offsetTop + m.m42;
    tell({ size: {
      w: w, h: h, asp: pw / ph, narrow: rw < 700, map: [rw / pw, rh / ph, -ox / pw, -oy / ph],
      box: riderImg ? [riderImg.offsetLeft / pw, riderImg.offsetTop / ph, riderImg.offsetWidth / pw, riderImg.offsetHeight / ph] : null
    } });
  }

  function move(x, y) {                                                   // at most one message per frame
    wait = [x, y];
    if (!queued && tell && visible) { queued = true; requestAnimationFrame(function () { queued = false; if (tell) tell({ move: wait }); }); }
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch') move(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1);
  }, { passive: true });
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { // phones that need no permission: tilt moves the camera
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || Math.abs(e.gamma) > 70) return;
      move(Math.max(-1, Math.min(1, e.gamma / 28)), Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 35)));
    }, { passive: true });
  }
  function seen() { if (tell) tell({ show: visible && !document.hidden }); }
  new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; seen(); }).observe(root);
  document.addEventListener('visibilitychange', seen);
  new ResizeObserver(size).observe(root);
  bgImg.addEventListener('load', function () { if (tell && bgImg.currentSrc) tell({ bg: bgImg.currentSrc }); });   // phone turned: the wide photo

  /* The photo is the page; the live scene is prepared only when everything else has loaded and the browser is idle */
  function go() { start(!!here && 'Worker' in window && 'transferControlToOffscreen' in HTMLCanvasElement.prototype); }
  function calm() { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200); }
  if (document.readyState === 'complete') calm(); else window.addEventListener('load', calm, { once: true });
})();
