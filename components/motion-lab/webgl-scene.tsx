"use client";

import { useEffect, useRef } from "react";

type Props = { angle?: string; intensity?: number };

const vertexShader = `
attribute vec3 aPosition;
uniform float uTime;
uniform float uAngle;
uniform float uPower;
uniform float uAspect;
uniform float uScale;
void main() {
  float yaw = uAngle + uTime * (0.16 + uPower * 0.42);
  float pitch = 0.34 + sin(uTime * 0.22) * 0.08 * uPower;
  vec3 p = aPosition * uScale;
  float cy = cos(yaw), sy = sin(yaw);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cx = cos(pitch), sx = sin(pitch);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  p.z -= 3.65;
  float focal = 1.72;
  gl_Position = vec4(p.x * focal / uAspect, p.y * focal, (p.z + 4.6) * 0.12, -p.z);
  gl_PointSize = 2.0;
}`;

const fragmentShader = `
precision mediump float;
uniform vec3 uColor;
uniform float uPower;
void main() {
  gl_FragColor = vec4(uColor, 0.58 + uPower * 0.35);
}`;

function makeTorus(major: number, minor: number, uSteps: number, vSteps: number) {
  const values: number[] = [];
  const point = (u: number, v: number) => {
    const ring = major + minor * Math.cos(v);
    return [ring * Math.cos(u), minor * Math.sin(v), ring * Math.sin(u)];
  };
  for (let i = 0; i < uSteps; i++) {
    const u0 = (i / uSteps) * Math.PI * 2;
    const u1 = ((i + 1) / uSteps) * Math.PI * 2;
    for (let j = 0; j < vSteps; j++) {
      const v0 = (j / vSteps) * Math.PI * 2;
      const v1 = ((j + 1) / vSteps) * Math.PI * 2;
      values.push(...point(u0, v0), ...point(u1, v0));
      values.push(...point(u0, v0), ...point(u0, v1));
    }
  }
  return new Float32Array(values);
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create WebGL shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "WebGL shader compilation failed";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

export function WebGLScene({ angle = "Front", intensity = 65 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return;

    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let frame = 0;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const angleOffset = angle === "Side" ? 1.2 : angle === "Orbit" ? 0.62 : 0;
    const power = Math.max(0.1, intensity / 100);

    try {
      const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
      program = gl.createProgram();
      if (!program) throw new Error("Unable to create WebGL program");
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "WebGL program link failed");

      const geometry = makeTorus(0.92, 0.29, 64, 18);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error("Unable to create WebGL buffer");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW);
      gl.useProgram(program);
      const position = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const uniforms = {
        time: gl.getUniformLocation(program, "uTime"),
        angle: gl.getUniformLocation(program, "uAngle"),
        power: gl.getUniformLocation(program, "uPower"),
        aspect: gl.getUniformLocation(program, "uAspect"),
        scale: gl.getUniformLocation(program, "uScale"),
        color: gl.getUniformLocation(program, "uColor"),
      };
      const started = performance.now();
      const render = (now: number) => {
        if (disposed) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
        const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const elapsed = reduced.matches ? 0 : (now - started) / 1000;
        gl.uniform1f(uniforms.time, elapsed);
        gl.uniform1f(uniforms.angle, angleOffset);
        gl.uniform1f(uniforms.power, power);
        gl.uniform1f(uniforms.aspect, width / height);
        gl.uniform1f(uniforms.scale, 1);
        gl.uniform3f(uniforms.color, 0.76, 0.96, 0.48);
        gl.drawArrays(gl.LINES, 0, geometry.length / 3);
        gl.uniform1f(uniforms.scale, 0.72);
        gl.uniform1f(uniforms.angle, angleOffset + 1.35);
        gl.uniform3f(uniforms.color, 0.48, 0.76, 0.96);
        gl.drawArrays(gl.LINES, 0, geometry.length / 3);
        if (!reduced.matches) frame = window.requestAnimationFrame(render);
      };
      frame = window.requestAnimationFrame(render);
      const onMotionChange = () => {
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(render);
      };
      reduced.addEventListener?.("change", onMotionChange);
      return () => {
        disposed = true;
        window.cancelAnimationFrame(frame);
        reduced.removeEventListener?.("change", onMotionChange);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    } catch {
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      return;
    }
  }, [angle, intensity]);

  return <canvas ref={canvasRef} className="ml-webgl-canvas" aria-hidden="true" />;
}
