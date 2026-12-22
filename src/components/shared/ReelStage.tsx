import { useEffect, useRef } from 'react';
import { hashSeed, unit } from '../../game/content/archive';
import type { ReelItem } from '../../game/types';
import { readCrop } from './Pic';

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
/**
 * Moves a still like a phone clip: the hand wobbles and drifts, exposure hunts a little, and the
 * sensor grain never repeats. The whole frame moves as one rigid piece (translate, zoom, rotate).
 * Never offset pixels by their position in the frame: a flat photo has no depth to reveal, so
 * straight edges bend and the picture ripples.
 */
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D tex;uniform vec4 frame;uniform float roll,expo,time,aspect;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 q=v-.5;float c=cos(roll),s=sin(roll);
  q=vec2(q.x*c-q.y*s/aspect,q.x*s*aspect+q.y*c)+.5;
  vec3 col=texture2D(tex,frame.xy+q*frame.zw).rgb*expo;
  col+=(hash(floor(v*vec2(390.,780.))+fract(time)*91.7)-.5)*.055*(1.15-dot(col,vec3(.33)));
  gl_FragColor=vec4(col,1.);
}`;

/** Largest tilt of the hand, in radians. */
const MAX_ROLL = 0.0102;

const noise = (t: number, seed: number) => Math.sin(t * 1.13 + seed) * 0.5 + Math.sin(t * 2.71 + seed * 1.7) * 0.3 + Math.sin(t * 5.3 + seed * 0.6) * 0.12;

/** Rendered over the still. If WebGL is missing or the image fails, the CSS-animated still shows instead. */
export function ReelStage({ item, src, paused }: { item: ReelItem; src: string; paused: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    if (!host.current || src.startsWith('data:') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // A fresh canvas each time: once a WebGL context has been handed back, its canvas cannot be reused.
    const canvas = document.createElement('canvas');
    canvas.className = 'reel-media-img reel-stage';
    host.current.appendChild(canvas);
    // Draw at the size it is shown, so the browser never has to stretch the picture.
    const shownWidth = (host.current.closest('.reel-shell') || canvas).getBoundingClientRect().width * window.devicePixelRatio;
    canvas.width = Math.round(Math.min(1080, Math.max(390, shownWidth)));
    canvas.height = canvas.width * 2;
    const options = { alpha: false, antialias: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true };
    const gl2 = canvas.getContext('webgl2', options);
    const gl = (gl2 || canvas.getContext('webgl', options)) as WebGLRenderingContext | null;
    if (!gl) { canvas.remove(); return; }
    let raf = 0;
    let dead = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (dead) return;
      const compile = (type: number, code: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s); return s; };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      // Mipmaps stop fine detail from crawling as the frame drifts (WebGL 1 has none for these sizes).
      if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      const u = Object.fromEntries(['frame', 'roll', 'expo', 'time', 'aspect'].map((n) => [n, gl.getUniformLocation(prog, n)]));

      const seed = hashSeed(item.id) % 1000;
      const crop = readCrop(src) || { x: 50, y: 50, zoom: 1 };
      const calm = item.motion === 'static';
      const dur = item.duration || 13;
      // Hand-cut rhythm: talking clips jump-cut on lines, quiet clips hold the shot.
      const lines = (item.overlays || []).filter((o) => o.style === 'autocap').map((o) => (o.at || 0) * dur);
      const quiet = calm || item.tags.some((t) => t === 'asmr' || t === 'comfort' || t === 'meta');
      const cuts = lines.length > 1 ? [0, ...lines.slice(1)] : quiet ? [0] : [0, dur * (0.3 + unit(`${item.id}a`) * 0.12), dur * (0.62 + unit(`${item.id}b`) * 0.14)];
      const boxAspect = canvas.width / canvas.height;
      const imgAspect = img.width / img.height;
      const cw = imgAspect > boxAspect ? boxAspect / imgAspect : 1;
      const ch = imgAspect > boxAspect ? 1 : imgAspect / boxAspect;
      gl.uniform1f(u.aspect, boxAspect);
      let clock = 0;
      let last = performance.now();
      let shown = 0;
      let slow = 0;

      const draw = (now: number) => {
        raf = requestAnimationFrame(draw);
        // A struggling machine gets the plain moving still instead of a stuttering clip.
        if (shown && now - last > 160) slow++; else if (slow > 0) slow -= 0.25;
        if (slow > 14) { cancelAnimationFrame(raf); canvas.classList.remove('on'); return; }
        const dt = Math.min(0.1, (now - last) / 1000);
        // 30 fps, like the footage it imitates.
        if (now - shown < 31) return;
        last = now;
        if (pausedRef.current && shown) return;
        shown = now;
        clock += dt;
        const t = clock % (dur * 2);
        const local = t % dur;
        let shot = 0;
        while (shot + 1 < cuts.length && cuts[shot + 1] <= local) shot++;
        const since = local - cuts[shot];
        const shotSeed = seed + shot * 37;
        const push = quiet ? 0.05 * (local / dur) : 0.012 * since;
        const zoom = crop.zoom * (1.07 + (shot % 3) * 0.13 * (quiet ? 0 : 1) + push);
        const w = cw / zoom;
        const h = ch / zoom;
        const shake = calm ? 0.0015 : quiet ? 0.005 : 0.0105;
        // Quick tremor on top of a slower sway.
        const hx = noise(clock * 0.9, shotSeed) * shake + noise(clock * 0.4, seed + 9) * shake;
        const hy = noise(clock * 0.8, shotSeed + 40) * shake * 0.8 + noise(clock * 0.35, seed + 71) * shake * 0.7;
        const cx = (crop.x / 100) * (1 - w) + (unit(`${item.id}${shot}x`) - 0.5) * 0.06 * (shot ? 1 : 0) + hx;
        const cy = (crop.y / 100) * (1 - h) + (unit(`${item.id}${shot}y`) - 0.5) * 0.05 * (shot ? 1 : 0) + hy;
        // Leave room for the tilted corners, so an edge of the photo can never show.
        const mx = (0.5 * MAX_ROLL * w) / boxAspect;
        const my = 0.5 * MAX_ROLL * boxAspect * h;
        gl.uniform4f(u.frame, Math.max(mx, Math.min(1 - w - mx, cx)), Math.max(my, Math.min(1 - h - my, cy)), w, h);
        gl.uniform1f(u.roll, calm ? 0 : noise(clock * 0.6, seed + 5) * (MAX_ROLL / 0.92));
        gl.uniform1f(u.expo, 1 + noise(clock * 0.35, seed + 3) * 0.03 + (since < 0.5 && shot ? (0.5 - since) * 0.16 : 0));
        gl.uniform1f(u.time, clock);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!canvas.classList.contains('on')) canvas.classList.add('on');
      };
      raf = requestAnimationFrame(draw);
    };
    img.src = src.split('#')[0];
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      // Browsers cap live WebGL contexts; hand this one back straight away.
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [item, src]);

  return <div ref={host} className="reel-stage-host" aria-hidden />;
}
