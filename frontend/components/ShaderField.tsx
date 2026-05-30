"use client";
import { useEffect, useRef } from "react";

/**
 * Bespoke WebGL field — "Liquid Mercury" domain-warped flow with a faint
 * "Capital Field" lattice. Dependency-light (OGL), DPR-capped, paused when
 * offscreen / tab hidden, and reduced-motion safe (renders a single frame).
 */
interface ShaderFieldProps {
  isDark: boolean;
  reduced: boolean;
  className?: string;
}

const VERT = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2  uResolution;
  uniform vec2  uMouse;
  uniform float uTheme;    // 0 = light, 1 = dark
  uniform float uReduced;

  float hash(vec2 p){ p = fract(p*vec2(123.34,345.45)); p += dot(p,p+34.345); return fract(p.x*p.y); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p);
    float a=hash(i), b=hash(i+vec2(1.0,0.0)), c=hash(i+vec2(0.0,1.0)), d=hash(i+vec2(1.0,1.0));
    vec2 u=f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }
  float fbm(vec2 p){
    float v=0.0, a=0.5;
    mat2 m=mat2(1.6,1.2,-1.2,1.6);
    for(int i=0;i<4;i++){ v+=a*noise(p); p=m*p; a*=0.5; }
    return v;
  }

  void main(){
    vec2 uv = vUv;
    float agitate = (uReduced > 0.5) ? 0.0 : 1.0;
    float t = uTime * 0.04 * agitate;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = uv * vec2(aspect, 1.0) * 1.4;
    vec2 mo = (uMouse - 0.5) * 0.28;

    // liquid mercury — iterated domain warp
    vec2 q = vec2(fbm(p + mo + vec2(0.0, t)), fbm(p + mo + vec2(5.2, 1.3) - t));
    vec2 r = vec2(fbm(p + 1.5*q + vec2(1.7, 9.2) + 0.15*t), fbm(p + 1.5*q + vec2(8.3, 2.8) - 0.12*t));
    float f = fbm(p + 1.8*r);

    vec3 deep, mid, hi;
    if (uTheme > 0.5) {
      deep = vec3(0.012, 0.031, 0.063);
      mid  = vec3(0.094, 0.125, 0.435);
      hi   = vec3(0.69, 0.78, 0.95);
    } else {
      deep = vec3(0.965, 0.975, 0.992);
      mid  = vec3(0.80, 0.86, 0.97);
      hi   = vec3(0.10, 0.13, 0.44);
    }

    float fa = clamp(f*1.1, 0.0, 1.0);
    vec3 col = mix(deep, mid, smoothstep(0.2, 0.72, fa));
    col = mix(col, hi, smoothstep(0.6, 0.96, f) * 0.55);

    // metallic specular streak
    float spec = pow(clamp(dot(normalize(vec2(0.6, 0.8)), r), 0.0, 1.0), 3.0);
    col += hi * spec * 0.12 * (uTheme > 0.5 ? 1.0 : 0.4);

    // capital field — faint lattice that appears in the brighter mercury regions
    float cell = 24.0;
    vec2 gp = uv * vec2(aspect, 1.0) * cell;
    vec2 gf = fract(gp) - 0.5;
    float jitter = (noise(floor(gp)*0.5 + t*2.0) - 0.5) * 0.35 * agitate;
    float dpt = smoothstep(0.15, 0.0, length(gf - jitter));
    float fieldMask = smoothstep(0.25, 0.85, f);
    vec3 dotCol = (uTheme > 0.5) ? vec3(0.55, 0.72, 1.0) : vec3(0.10, 0.13, 0.44);
    col += dotCol * dpt * fieldMask * 0.11;

    // film grain
    float g = hash(uv * uResolution + uTime);
    col += (g - 0.5) * 0.025;

    // vignette
    float vig = smoothstep(1.2, 0.3, length((uv - 0.5) * vec2(1.1, 1.0)));
    col *= mix(0.82, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function ShaderField({ isDark, reduced, className }: ShaderFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(isDark ? 1 : 0);
  const reducedRef = useRef(reduced);
  const mouse = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => { themeRef.current = isDark ? 1 : 0; }, [isDark]);
  useEffect(() => { reducedRef.current = reduced; }, [reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf = 0;
    let running = true;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      let mod;
      try {
        mod = await import("ogl");
      } catch {
        return;
      }
      const { Renderer, Program, Mesh, Triangle, Vec2 } = mod;

      let renderer;
      try {
        renderer = new Renderer({
          canvas,
          alpha: true,
          antialias: false,
          dpr: Math.min(window.devicePixelRatio || 1, 1.25),
        });
      } catch {
        return; // no WebGL — CSS fallback remains
      }
      const gl = renderer.gl;
      const program = new Program(gl, {
        vertex: VERT,
        fragment: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: new Vec2(1, 1) },
          uMouse: { value: new Vec2(0.5, 0.5) },
          uTheme: { value: themeRef.current },
          uReduced: { value: reducedRef.current ? 1 : 0 },
        },
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      const resize = () => {
        const host = canvas.parentElement;
        const w = host?.clientWidth || window.innerWidth;
        const h = host?.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        program.uniforms.uResolution.value.set(renderer.width, renderer.height);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement || canvas);
      resize();

      const onMove = (e: PointerEvent) => {
        mouse.current.tx = e.clientX / window.innerWidth;
        mouse.current.ty = 1 - e.clientY / window.innerHeight;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const start = performance.now();
      const loop = () => {
        if (disposed || !running) return;
        program.uniforms.uTime.value = (performance.now() - start) / 1000;
        program.uniforms.uTheme.value = themeRef.current;
        program.uniforms.uReduced.value = reducedRef.current ? 1 : 0;
        const m = mouse.current;
        m.x += (m.tx - m.x) * 0.04;
        m.y += (m.ty - m.y) * 0.04;
        program.uniforms.uMouse.value.set(m.x, m.y);
        renderer.render({ scene: mesh });
        if (reducedRef.current) { running = false; return; }
        raf = requestAnimationFrame(loop);
      };

      const setRunning = (v: boolean) => {
        const next = v && !document.hidden;
        if (next && !running) { running = true; loop(); }
        else running = next;
      };
      const onVis = () => setRunning(!document.hidden);
      document.addEventListener("visibilitychange", onVis);
      const io = new IntersectionObserver(
        ([entry]) => setRunning(!!entry?.isIntersecting),
        { threshold: 0 }
      );
      io.observe(canvas);

      loop();

      cleanup = () => {
        disposed = true;
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
        io.disconnect();
        ro.disconnect();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    })();

    return () => {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    />
  );
}
