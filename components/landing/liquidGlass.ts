// Draws one photo turning into another through a ball of liquid glass.
// Plain WebGL, no libraries. LiquidHeroPhotos decides when to call draw().

export type Point = { x: number; y: number }

// Where to keep the photo centred when it's cropped, 0 to 1 (like object-position)
export type Focus = Point

export type Frame = {
  from: number
  to: number
  // 0 to 1 through the swap
  progress: number
  // Centre of the ball, in CSS pixels from the top left
  center: Point
  // Seconds, drives the wobble
  time: number
  // 0 to 1, how much the pointer has stirred the liquid
  stir: number
}

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;

uniform sampler2D u_from;
uniform sampler2D u_to;
uniform vec2 u_fromSize;
uniform vec2 u_toSize;
uniform vec2 u_fromFocus;
uniform vec2 u_toFocus;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_radius;
uniform float u_glass;
uniform float u_time;
uniform float u_stir;

// Same crop as CSS object-fit: cover
vec2 coverUv(vec2 point, vec2 size, vec2 focus) {
  float scale = max(u_resolution.x / size.x, u_resolution.y / size.y);
  vec2 shown = size * scale;
  return (point - (u_resolution - shown) * focus) / shown;
}

vec3 fromPhoto(vec2 point) {
  return texture2D(u_from, coverUv(point, u_fromSize, u_fromFocus)).rgb;
}

vec3 toPhoto(vec2 point) {
  return texture2D(u_to, coverUv(point, u_toSize, u_toFocus)).rgb;
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);

  if (u_radius <= 0.5) {
    gl_FragColor = vec4(fromPhoto(point), 1.0);
    return;
  }

  vec2 offset = point - u_center;
  float angle = atan(offset.y, offset.x);

  // The outline of the ball sways like liquid
  float sway = 0.022 + 0.03 * u_stir;
  float radius = u_radius * (1.0 + u_glass * sway * (
    sin(angle * 2.0 + u_time * 2.1) +
    0.6 * sin(angle * 3.0 - u_time * 2.9) +
    0.35 * sin(angle * 5.0 + u_time * 3.7)
  ));

  float dist = length(offset);
  float q = dist / radius;
  vec2 outward = offset / max(dist, 0.001);

  // Outside: the old photo, with a soft shadow hugging the ball
  float shadow = 0.5 * u_glass * exp(-max(q - 1.0, 0.0) * 9.0);
  vec3 outside = fromPhoto(point) * (1.0 - shadow);

  // Inside: the new photo, bending harder towards the rim
  float rim = smoothstep(0.35, 1.0, q) * u_glass;
  float bend = rim * rim * rim * u_radius * 0.75;
  // Ripples and colour fringes stop growing once the ball is large
  float size = min(u_radius, 0.4 * min(u_resolution.x, u_resolution.y));
  float ripple = sin(q * 13.0 - u_time * 6.0) * rim * size * (0.006 + 0.035 * u_stir);
  vec2 drift = vec2(sin(point.y * 0.008 + u_time * 1.7), cos(point.x * 0.008 - u_time * 1.4))
    * u_radius * 0.012 * u_glass;
  vec2 bent = point - outward * (bend + ripple) + drift;

  // Each colour bends a little differently, as in real glass
  vec2 split = outward * rim * rim * size * 0.02;
  vec3 inside = vec3(
    toPhoto(bent - split).r,
    toPhoto(bent).g,
    toPhoto(bent + split).b
  );

  // Light: shade near the rim, a bright edge, and a highlight top left
  float inner = min(q, 1.0);
  vec3 normal = vec3(outward * inner, sqrt(1.0 - inner * inner));
  float facing = max(dot(normal, normalize(vec3(-0.5, -0.65, 0.57))), 0.0);
  float away = max(dot(normal, normalize(vec3(0.6, 0.7, 0.3))), 0.0);
  inside *= 1.0 - 0.35 * rim * rim;
  inside += u_glass * (
    0.75 * pow(facing, 42.0) +
    0.5 * pow(inner, 14.0) * facing +
    0.3 * pow(inner, 10.0) * pow(away, 3.0)
  );

  float edge = 1.5 / radius;
  gl_FragColor = vec4(mix(inside, outside, smoothstep(1.0 - edge, 1.0 + edge, q)), 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  console.error("Liquid glass shader:", gl.getShaderInfoLog(shader))
  return null
}

function smooth(value: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

// Null when WebGL isn't available
export function createLiquidGlass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false })
  if (!gl) return null

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null

  // One triangle big enough to cover the canvas
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "a_position")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, `u_${name}`)
  const uniforms = {
    from: uniform("from"),
    to: uniform("to"),
    fromSize: uniform("fromSize"),
    toSize: uniform("toSize"),
    fromFocus: uniform("fromFocus"),
    toFocus: uniform("toFocus"),
    resolution: uniform("resolution"),
    center: uniform("center"),
    radius: uniform("radius"),
    glass: uniform("glass"),
    time: uniform("time"),
    stir: uniform("stir"),
  }

  const photos: { texture: WebGLTexture; width: number; height: number; focus: Focus }[] = []

  return {
    addPhoto(image: HTMLImageElement, focus: Focus) {
      const texture = gl.createTexture()
      if (!texture) return
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      photos.push({ texture, width: image.naturalWidth, height: image.naturalHeight, focus })
    },

    draw({ from, to, progress, center, time, stir }: Frame) {
      const a = photos[from]
      const b = photos[to]
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!a || !b || !width || !height) return

      // Capped so large, sharp screens stay smooth
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      const pixelWidth = Math.round(width * ratio)
      const pixelHeight = Math.round(height * ratio)
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }

      // The ball swells up, hangs for a moment, then opens past the corners.
      // At the end it's large enough that the rim's bending is all off screen.
      const ball = Math.min(width, height) * 0.34
      const corner = Math.hypot(
        Math.max(center.x, width - center.x),
        Math.max(center.y, height - center.y)
      )
      const swell = smooth(progress, 0, 0.34)
      const open = smooth(progress, 0.42, 1) ** 2.6
      const radius = ball * (swell + 0.08 * Math.sin(swell * Math.PI)) + corner * 2.6 * open

      gl.viewport(0, 0, pixelWidth, pixelHeight)
      gl.useProgram(program)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, a.texture)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, b.texture)
      gl.uniform1i(uniforms.from, 0)
      gl.uniform1i(uniforms.to, 1)
      gl.uniform2f(uniforms.fromSize, a.width, a.height)
      gl.uniform2f(uniforms.toSize, b.width, b.height)
      gl.uniform2f(uniforms.fromFocus, a.focus.x, a.focus.y)
      gl.uniform2f(uniforms.toFocus, b.focus.x, b.focus.y)
      gl.uniform2f(uniforms.resolution, pixelWidth, pixelHeight)
      gl.uniform2f(uniforms.center, center.x * ratio, center.y * ratio)
      gl.uniform1f(uniforms.radius, radius * ratio)
      gl.uniform1f(uniforms.glass, 1 - smooth(progress, 0.85, 1))
      gl.uniform1f(uniforms.time, time)
      gl.uniform1f(uniforms.stir, stir)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },

    dispose() {
      photos.forEach(({ texture }) => gl.deleteTexture(texture))
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    },
  }
}
