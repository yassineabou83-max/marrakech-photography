import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Project } from '../data/projects';

interface CurvedCarouselProps {
  projects: Project[];
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
in vec2 aUV;
in float aA;
uniform vec2 uRes;
out vec2 vUV;
out float vA;
void main() {
    vUV = aUV;
    vA = aA;
    gl_Position = vec4(aPos.x / uRes.x * 2.0 - 1.0, 1.0 - aPos.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
uniform float uGray;
uniform float uBright;
uniform float uAlpha;
in vec2 vUV;
in float vA;
out vec4 outColor;
void main() {
    vec4 c = texture(uTex, vUV);
    float g = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 rgb = mix(c.rgb, vec3(g), uGray) * uBright;
    float a = vA * uAlpha;
    outColor = vec4(rgb * a, a);
}`;

interface WebGLRenderer {
  setSource: (index: number, source: HTMLCanvasElement) => void;
  hasSource: (index: number) => boolean;
  resize: (width: number, height: number) => void;
  begin: (width: number, height: number) => void;
  card: (
    index: number,
    vertices: Float32Array,
    vertexCount: number,
    gray: number,
    brightness: number,
    alpha: number
  ) => void;
  dispose: () => void;
}

function createWebGLRenderer(canvas: HTMLCanvasElement): WebGLRenderer | null {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      antialias: true,
      premultipliedAlpha: true,
      alpha: true,
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

  const bindAttr = (name: string, size: number, offset: number) => {
    const loc = gl!.getAttribLocation(program, name);
    gl!.enableVertexAttribArray(loc);
    gl!.vertexAttribPointer(loc, size, gl!.FLOAT, false, 20, offset);
  };
  bindAttr('aPos', 2, 0);
  bindAttr('aUV', 2, 8);
  bindAttr('aA', 1, 16);

  const uRes = gl.getUniformLocation(program, 'uRes');
  const uGray = gl.getUniformLocation(program, 'uGray');
  const uBright = gl.getUniformLocation(program, 'uBright');
  const uAlpha = gl.getUniformLocation(program, 'uAlpha');
  gl.uniform1i(gl.getUniformLocation(program, 'uTex'), 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures = new Map<number, WebGLTexture>();

  return {
    setSource(index, source) {
      let tex = textures.get(index);
      if (!tex) {
        const created = gl!.createTexture();
        if (!created) return;
        tex = created;
      }
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      try {
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
      } catch {
        gl!.deleteTexture(tex);
        textures.delete(index);
        return;
      }
      textures.set(index, tex);
      gl!.generateMipmap(gl!.TEXTURE_2D);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    },
    hasSource(index) {
      return textures.has(index);
    },
    resize(width, height) {
      gl!.viewport(0, 0, width, height);
    },
    begin(width, height) {
      gl!.uniform2f(uRes, width, height);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    },
    card(index, vertices, vertexCount, gray, brightness, alpha) {
      const tex = textures.get(index);
      if (!tex || vertexCount < 4) return;
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.uniform1f(uGray, gray);
      gl!.uniform1f(uBright, brightness);
      gl!.uniform1f(uAlpha, alpha);
      gl!.bufferData(gl!.ARRAY_BUFFER, vertices.subarray(0, vertexCount * 5), gl!.DYNAMIC_DRAW);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, vertexCount);
    },
    dispose() {
      textures.forEach((tex) => gl!.deleteTexture(tex));
      textures.clear();
      if (buffer) gl!.deleteBuffer(buffer);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
      gl!.deleteProgram(program);
    },
  };
}

// Aren Vale exact geometry constants
const REF_HEIGHT = 720;
const REF_WIDTH = 1260;
const CARD_WIDTH = 214;
const CARD_HEIGHT = 266;
const GAP = 10;
const BEND = 1.0;
const BEND_REACH = 1.0;
const EDGE_ZONE = 0.1;
const EDGE_STRETCH = 2.5;
const EDGE_FADE = true;
const DRIFT_SPEED = 24; // px/sec at reference scale
const INTRO_SPEED = 220;
const INTRO_LENGTH = 260;
const SCROLL_SPEED = 0.65;
const SCROLL_WEIGHT = 0.55;
const DIM_AMOUNT = 0.6;

export function CurvedCarousel({ projects }: CurvedCarouselProps) {
  const navigate = useNavigate();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const captionTitleRef = useRef<HTMLSpanElement>(null);
  const captionMetaRef = useRef<HTMLSpanElement>(null);
  const captionIndexRef = useRef<HTMLSpanElement>(null);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!wrap || !canvas || !projects.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSafari = /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(
      navigator.userAgent
    );
    const glRenderer = createWebGLRenderer(canvas);
    const ctx2d = glRenderer ? null : canvas.getContext('2d');
    const overlayCtx = glRenderer ? null : overlayCanvas?.getContext('2d') ?? null;

    if (!glRenderer && !ctx2d) return;

    const images = projects.map((project) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = project.cover;
      return im;
    });

    const aspect = CARD_WIDTH / CARD_HEIGHT;
    const offscreens: Array<HTMLCanvasElement | null> = images.map(() => null);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let targetTexH = 0;
    let insetBottom = window.innerWidth <= 809 ? 110 : 88;

    const calcMaxCardHeight = () => {
      const avail = Math.max(height - insetBottom, 1);
      const scale = Math.min(avail / REF_HEIGHT, width / 560);
      const raw = (CARD_HEIGHT + 0.94 * BEND * Math.exp(0.0045 * BEND_REACH * REF_WIDTH)) * scale;
      return Math.min(raw, Math.max(height, 1));
    };

    const prepareTexture = (index: number) => {
      const im = images[index];
      if (!im.complete || !im.naturalWidth || !targetTexH) return;
      const nw = im.naturalWidth;
      const nh = im.naturalHeight;
      let sw = nw;
      let sh = nh;
      if (nw / nh > aspect) {
        sw = nh * aspect;
      } else {
        sh = nw / aspect;
      }
      const ch = Math.max(1, Math.round(Math.min(sh, targetTexH)));
      const cw = Math.max(1, Math.round(ch * aspect));
      const c = offscreens[index] || document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const cctx = c.getContext('2d');
      if (cctx) {
        cctx.imageSmoothingEnabled = true;
        cctx.imageSmoothingQuality = 'high';
        cctx.drawImage(im, (nw - sw) / 2, (nh - sh) / 2, sw, sh, 0, 0, cw, ch);
        offscreens[index] = c;
        glRenderer?.setSource(index, c);
      }
    };

    const refreshTextures = () => {
      const nextH = Math.ceil(calcMaxCardHeight() * dpr);
      if (targetTexH && Math.abs(nextH - targetTexH) / Math.max(targetTexH, 1) < 0.15) return;
      targetTexH = nextH;
      images.forEach((_, idx) => prepareTexture(idx));
    };

    const resize = () => {
      insetBottom = window.innerWidth <= 809 ? 116 : 92;
      dpr = Math.min(window.devicePixelRatio || 1, isSafari && !glRenderer ? 1.5 : 2);
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      glRenderer?.resize(canvas.width, canvas.height);
      if (overlayCanvas) {
        overlayCanvas.width = canvas.width;
        overlayCanvas.height = canvas.height;
      }
      refreshTextures();
    };
    resize();

    images.forEach((im, idx) => {
      im.onload = () => {
        prepareTexture(idx);
      };
      if (im.complete) prepareTexture(idx);
    });

    // Interaction state
    let pointer: { x: number; y: number } | null = null;
    let hoveredSlot: number | null = null;
    let activeDimSlot: number | null = null;
    let hoverBlend = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMoved = 0;
    let lastPointerX = 0;
    let targetOffset = 0;
    let smoothOffset = 0;
    let cursorX = width * 0.5;
    let cursorY = height * 0.5;
    let cursorScale = 0;
    let lastCaptionSlot: number | null = null;

    let geometry: {
      warp: (x: number) => number;
      hAt: (x: number) => number;
      offset: number;
      step: number;
      cw: number;
      cy: number;
    } | null = null;

    let vertexBuffer = new Float32Array(8192);
    let lastFilter = '';
    let lastOpacity = '1';

    const hitTest = (x: number, y: number): number | null => {
      if (!geometry || x < 0 || x >= width) return null;
      const { warp, hAt, offset, step, cw, cy } = geometry;
      const u = (warp(x) + warp(x + 1)) / 2 - offset;
      const slot = Math.floor(u / step);
      const frac = (u - slot * step) / cw;
      if (frac >= 0 && frac < 1 && Math.abs(y - cy) < hAt(x) / 2) {
        return slot;
      }
      return null;
    };

    const renderFrame = (scrollOffset: number, dimAmount: number, highlightSlot: number | null) => {
      if (!width || !height) return;
      const avail = Math.max(height - insetBottom, 1);
      const scale = Math.min(avail / REF_HEIGHT, width / 560);
      const cw = CARD_WIDTH * scale;
      const step = (CARD_WIDTH + GAP) * scale;
      const count = projects.length;
      // Slightly shifted above optical center so curved arc balances bottom editorial text
      const cy = avail * (359 / REF_HEIGHT);
      const k = 0.0045 * BEND_REACH;
      const hAt = (x: number) =>
        (CARD_HEIGHT + 0.94 * BEND * Math.exp(k * REF_WIDTH * (x / width))) * scale;

      const zoneW = EDGE_ZONE * width;
      const stretchK = zoneW / Math.max(EDGE_STRETCH, 1);
      const stretchPow = Math.max(EDGE_STRETCH, 1);

      const warp = (x: number): number => {
        if (zoneW <= 0) return x;
        if (x < zoneW) return zoneW - stretchK * (1 - Math.pow(Math.max(0, x / zoneW), stretchPow));
        if (x > width - zoneW) {
          return (
            width -
            zoneW +
            stretchK * (1 - Math.pow(Math.max(0, (width - x) / zoneW), stretchPow))
          );
        }
        return x;
      };

      const edgeAlpha = (x: number): number => {
        if (!EDGE_FADE || zoneW <= 0) return 1;
        const d = Math.max(Math.min(x, width - x), 0);
        return Math.min(1, Math.pow(d / (zoneW * 0.45), 1.5));
      };

      geometry = { warp, hAt, offset: scrollOffset, step, cw, cy };
      hoveredSlot = pointer ? hitTest(pointer.x, pointer.y) : null;

      if (glRenderer) {
        glRenderer.begin(width, height);
        const wMin = warp(0);
        const wMax = warp(width);
        const invWarp = (target: number): number => {
          if (target <= wMin) return 0;
          if (target >= wMax) return width;
          let lo = 0;
          let hi = width;
          for (let i = 0; i < 22; i++) {
            const mid = (lo + hi) * 0.5;
            if (warp(mid) < target) lo = mid;
            else hi = mid;
          }
          return (lo + hi) * 0.5;
        };

        const firstSlot = Math.floor((wMin - scrollOffset) / step);
        const lastSlot = Math.floor((wMax - scrollOffset) / step);

        for (let slot = firstSlot; slot <= lastSlot; slot++) {
          const itemIdx = ((slot % count) + count) % count;
          if (!glRenderer.hasSource(itemIdx)) continue;
          const cardStart = scrollOffset + slot * step;
          const x0 = invWarp(cardStart);
          const x1 = invWarp(cardStart + cw);
          if (x1 - x0 < 0.01) continue;

          const needed = (Math.ceil((x1 - x0) / 3) + 3) * 10;
          if (vertexBuffer.length < needed) {
            vertexBuffer = new Float32Array(needed * 2);
          }

          let vCount = 0;
          const pushCol = (x: number) => {
            const uvX = Math.min(Math.max((warp(x) - cardStart) / cw, 0), 1);
            const h = hAt(x);
            const a = edgeAlpha(x);
            const o = vCount * 5;
            vertexBuffer[o] = x;
            vertexBuffer[o + 1] = cy - h * 0.5;
            vertexBuffer[o + 2] = uvX;
            vertexBuffer[o + 3] = 0;
            vertexBuffer[o + 4] = a;
            vertexBuffer[o + 5] = x;
            vertexBuffer[o + 6] = cy + h * 0.5;
            vertexBuffer[o + 7] = uvX;
            vertexBuffer[o + 8] = 1;
            vertexBuffer[o + 9] = a;
            vCount += 2;
          };

          pushCol(x0);
          for (let x = Math.floor(x0 / 3) * 3 + 3; x < x1; x += 3) {
            pushCol(x);
          }
          pushCol(x1);

          const isHighlighted = highlightSlot !== null && slot === highlightSlot;
          const gray = isHighlighted ? 0 : dimAmount;
          const alpha = isHighlighted ? 1 : 1 - dimAmount * DIM_AMOUNT;
          glRenderer.card(itemIdx, vertexBuffer, vCount, gray, 1, alpha);
        }
        return;
      }

      // Canvas 2D fallback
      const draw2D = (targetCtx: CanvasRenderingContext2D, onlySlot: number | null) => {
        targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        targetCtx.clearRect(0, 0, width, height);
        const xs: number[] = [];
        const flush = (slot: number) => {
          if (!xs.length) return;
          const itemIdx = ((slot % count) + count) % count;
          const src = offscreens[itemIdx];
          if (!src) {
            xs.length = 0;
            return;
          }
          const sw = src.width;
          const sh = src.height;
          const xStart = xs[0];
          const xEnd = xs[xs.length - 1] + 1;
          targetCtx.save();
          targetCtx.beginPath();
          targetCtx.moveTo(xStart, cy - hAt(xStart) / 2);
          for (let x = xStart + 4; x < xEnd; x += 4) {
            targetCtx.lineTo(x, cy - hAt(x) / 2);
          }
          targetCtx.lineTo(xEnd, cy - hAt(xEnd) / 2);
          targetCtx.lineTo(xEnd, cy + hAt(xEnd) / 2);
          for (let x = xEnd - 4; x > xStart; x -= 4) {
            targetCtx.lineTo(x, cy + hAt(x) / 2);
          }
          targetCtx.closePath();
          targetCtx.clip();

          for (const x of xs) {
            const w0 = warp(x);
            const w1 = warp(x + 1);
            const u = ((w0 + w1) * 0.5 - scrollOffset - slot * step) / cw;
            const h = hAt(x + 0.5);
            targetCtx.globalAlpha = edgeAlpha(x);
            targetCtx.drawImage(
              src,
              Math.min(Math.max(u * sw, 0), sw - 0.3),
              0,
              Math.max(((w1 - w0) / cw) * sw, 0.3),
              sh,
              x,
              cy - h / 2 - 1,
              1.35,
              h + 2
            );
          }
          targetCtx.restore();
          xs.length = 0;
        };

        let activeSlot = NaN;
        for (let x = 0; x < width; x++) {
          const u = (warp(x) + warp(x + 1)) * 0.5 - scrollOffset;
          const slot = Math.floor(u / step);
          const inside = (u - slot * step) / cw < 1 && (onlySlot === null || slot === onlySlot);
          const itemIdx = ((slot % count) + count) % count;
          const ok = inside && Boolean(offscreens[itemIdx]);
          if (!ok || slot !== activeSlot) {
            if (!Number.isNaN(activeSlot)) flush(activeSlot);
            activeSlot = ok ? slot : NaN;
          }
          if (ok) xs.push(x);
        }
        if (!Number.isNaN(activeSlot)) flush(activeSlot);
        targetCtx.globalAlpha = 1;
      };

      if (ctx2d) {
        draw2D(ctx2d, null);
        const filterStr = dimAmount <= 0.001 ? '' : `grayscale(${dimAmount.toFixed(3)})`;
        const opacityStr = (1 - dimAmount * DIM_AMOUNT).toFixed(3);
        if (filterStr !== lastFilter) {
          canvas.style.filter = filterStr;
          lastFilter = filterStr;
        }
        if (opacityStr !== lastOpacity) {
          canvas.style.opacity = opacityStr;
          lastOpacity = opacityStr;
        }
      }
      if (overlayCtx) {
        overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        overlayCtx.clearRect(0, 0, width, height);
        if (dimAmount > 0.001 && highlightSlot !== null) {
          draw2D(overlayCtx, highlightSlot);
        }
      }
    };

    const updateCaption = () => {
      const cap = captionRef.current;
      if (!cap) return;
      if (hoveredSlot === null || isDragging) {
        cap.style.opacity = '0';
        return;
      }
      cap.style.opacity = '1';
      if (hoveredSlot === lastCaptionSlot) return;
      lastCaptionSlot = hoveredSlot;
      const count = projects.length;
      const idx = ((hoveredSlot % count) + count) % count;
      const project = projects[idx];
      if (captionTitleRef.current) captionTitleRef.current.textContent = project.title;
      if (captionMetaRef.current) {
        captionMetaRef.current.textContent = project.year
          ? `${project.category}, ${project.year}`
          : project.category;
      }
      if (captionIndexRef.current) {
        captionIndexRef.current.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(
          count
        ).padStart(2, '0')}`;
      }
    };

    let introReady = Boolean(window.__bendIntroDone) || reducedMotion;
    const onIntroDone = () => {
      introReady = true;
    };
    window.addEventListener('bend:intro', onIntroDone);
    const introFallback = window.setTimeout(onIntroDone, 4000);

    let rafId = 0;
    let startTime = -1;
    let pauseStart = 0;
    let pausedTotal = 0;
    let lastTime = -1;
    let alive = true;

    const introDist = (elapsedSec: number) => {
      if (reducedMotion) return 0;
      const len = Math.max(INTRO_LENGTH, 1);
      return (
        DRIFT_SPEED * elapsedSec +
        Math.max(INTRO_SPEED - DRIFT_SPEED, 0) * len * (1 - Math.exp(-elapsedSec / len))
      );
    };

    const loop = (now: number) => {
      if (!alive) return;
      if (startTime < 0 || !introReady) startTime = now;
      const dt = lastTime < 0 ? 0 : Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      smoothOffset += (targetOffset - smoothOffset) * (1 - Math.exp(-dt / SCROLL_WEIGHT));

      const isPaused = hoveredSlot !== null || isDragging;
      if (isPaused) {
        if (!pauseStart) pauseStart = now;
      } else if (pauseStart) {
        pausedTotal += now - pauseStart;
        pauseStart = 0;
      }

      const elapsed = ((pauseStart || now) - startTime - pausedTotal) / 1000;
      const avail = Math.max(height - insetBottom, 1);
      const scale = Math.min(avail / REF_HEIGHT, width / 560);

      if (hoveredSlot !== null && !isDragging) activeDimSlot = hoveredSlot;
      const targetDim = hoveredSlot !== null && !isDragging ? 1 : 0;
      hoverBlend += (targetDim - hoverBlend) * (1 - Math.exp(-dt / 0.18));
      if (hoverBlend < 0.001) activeDimSlot = null;

      renderFrame(-introDist(elapsed) * scale + smoothOffset, hoverBlend, activeDimSlot);
      updateCaption();

      const pill = cursorRef.current;
      const showPill = Boolean(pill) && hoveredSlot !== null && !isDragging && pointer !== null;
      wrap.style.cursor = isDragging
        ? 'grabbing'
        : showPill
          ? 'none'
          : hoveredSlot !== null
            ? 'pointer'
            : 'grab';

      if (pill) {
        if (pointer) {
          cursorX += (pointer.x - cursorX) * (1 - Math.exp(-dt / 0.06));
          cursorY += (pointer.y - cursorY) * (1 - Math.exp(-dt / 0.06));
        }
        cursorScale += ((showPill ? 1 : 0) - cursorScale) * (1 - Math.exp(-dt / 0.12));
        pill.style.transform = `translate3d(${cursorX + 14}px, ${cursorY + 14}px, 0) scale(${cursorScale})`;
        pill.style.opacity = String(Math.min(1, cursorScale * 1.4));
      }

      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    // Event handlers
    const getLocalPos = (e: PointerEvent | MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      targetOffset -= delta * SCROLL_SPEED;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastPointerX = e.clientX;
      pointer = getLocalPos(e);
      wrap.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || isDragging) {
        pointer = getLocalPos(e);
      }
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        lastPointerX = e.clientX;
        dragMoved = Math.max(
          dragMoved,
          Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY)
        );
        targetOffset += dx * 1.25;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragMoved < 6) {
        const pos = getLocalPos(e);
        const slot = hitTest(pos.x, pos.y);
        if (slot !== null) {
          const count = projects.length;
          const idx = ((slot % count) + count) % count;
          navigateRef.current(`/work/${projects[idx].slug}`);
        }
      }
      if (e.pointerType !== 'mouse') {
        pointer = null;
      }
    };

    const onPointerLeave = () => {
      if (!isDragging) pointer = null;
    };

    wrap.addEventListener('wheel', onWheel, { passive: false });
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', onPointerUp);
    wrap.addEventListener('pointercancel', onPointerUp);
    wrap.addEventListener('pointerleave', onPointerLeave);

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(introFallback);
      window.removeEventListener('bend:intro', onIntroDone);
      ro.disconnect();
      wrap.removeEventListener('wheel', onWheel);
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', onPointerUp);
      wrap.removeEventListener('pointercancel', onPointerUp);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      glRenderer?.dispose();
    };
  }, [projects]);

  return (
    <div ref={wrapRef} className="home-carousel-wrap" role="region" aria-label="Featured projects carousel">
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />
      <canvas
        ref={overlayCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* Hover caption strip */}
      <div
        ref={captionRef}
        className="text-ui"
        style={{
          position: 'fixed',
          left: 'var(--gutter)',
          right: 'var(--gutter)',
          top: 'calc(var(--header-height) + 18px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 0.28s ease',
          zIndex: 15,
        }}
      >
        <span>
          <span ref={captionTitleRef} style={{ color: 'var(--color-ink)' }} />
          <span ref={captionMetaRef} style={{ color: 'var(--color-muted)', marginLeft: '0.5em' }} />
        </span>
        <span ref={captionIndexRef} className="tabular" style={{ color: 'var(--color-muted)' }} />
      </div>

      {/* Custom floating cursor pill */}
      <div
        ref={cursorRef}
        className="text-micro"
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          padding: '8px 12px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          transformOrigin: '0 0',
          borderRadius: 999,
          backgroundColor: 'var(--color-ink)',
          color: 'var(--color-bg)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          opacity: 0,
          transform: 'scale(0)',
          willChange: 'transform, opacity',
          zIndex: 30,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            backgroundColor: 'var(--color-bg)',
          }}
        />
        View project
      </div>
    </div>
  );
}
