import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl'
import type { OGLRenderingContext } from 'ogl'

const vertex = /* glsl */`
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform sampler2D uDisplacementTexture;
uniform float uProg;
uniform vec2 uRatio;
varying vec2 vUv;
varying float vWave;

float quadraticInOut(float t) {
  float p = 2.0 * t * t;
  return t < 0.5 ? p : -p + (4.0 * t) - 1.0;
}

void main() {
  vUv = uv;
  vec2 rUv = vec2(0.5) + uv * uRatio - uRatio * 0.5;
  rUv.y += uRatio.y - uProg * uRatio.y * 2.0;
  vec4 displacement = texture2D(uDisplacementTexture, rUv);
  vWave = displacement.r * displacement.a * quadraticInOut(uProg);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, position.z + vWave * 0.75, 1.0);
}`

const fragment = /* glsl */`
precision highp float;
uniform sampler2D uTexture;
uniform sampler2D uRevealTexture;
uniform float uProg;
uniform float uOffset;
uniform vec2 uRatio;
varying vec2 vUv;
varying float vWave;

void main() {
  vec2 rUv = vec2(0.5) + vUv * uRatio - uRatio * 0.5;
  rUv.y += uRatio.y - uProg * uRatio.y * 2.0;
  float shift = (1.0 - sin(uProg * 1.5707963267948966)) * uOffset;
  float r = texture2D(uTexture, vUv + vec2(0.0, shift)).r;
  vec2 gb = texture2D(uTexture, vUv + vec2(0.0, vWave * 0.1 + shift * 0.5)).gb;
  float alpha = texture2D(uTexture, vUv).a * texture2D(uRevealTexture, rUv).a;
  gl_FragColor = vec4(r, gb, alpha);
}`

const FOV = 45
const CAMERA_Z = 50

/** Fenêtre flottante. `bounds` et `shift` sont en px d'écran, `reveal` va de 0 (masquée) à 1. */
export interface FloatingImage {
  bounds: { left: number, top: number, width: number, height: number }
  shift: number
  reveal: number
}

interface FloatingImageOptions {
  src: string
  /** Profondeur : plus elle est grande, plus l'image est proche et déformée */
  z: number
  rotateY?: number
}

/** Fenêtres en WebGL, dévoilées par une ondulation. Une seule scène pour toute la page. */
export function createFloatingImages (canvas: HTMLCanvasElement) {
  const renderer = new Renderer({ canvas, alpha: true, depth: false, dpr: Math.min(2, Math.max(1.5, window.devicePixelRatio)) })
  const gl: OGLRenderingContext = renderer.gl
  const camera = new Camera(gl, { fov: FOV, near: 0.1, far: 100 })
  camera.position.z = CAMERA_Z
  const scene = new Transform()
  const geometry = new Plane(gl, { widthSegments: 32, heightSegments: 32 })
  const pending: Promise<void>[] = []
  const textures = new Map<string, Texture>()

  function load (src: string) {
    const existing = textures.get(src)
    if (existing) { return existing }
    const texture = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR })
    textures.set(src, texture)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = src
    // Une image manquante laisse sa fenêtre vide, sans bloquer la page
    pending.push(image.decode().then(() => { texture.image = image }).catch(() => console.warn(`Image introuvable : ${src}`)))
    return texture
  }

  const uniforms = {
    uTexture: { value: new Texture(gl) },
    uDisplacementTexture: { value: load('/images/webgl/filter-displacement.webp') },
    uRevealTexture: { value: load('/images/webgl/filter-reveal.webp') },
    uProg: { value: 1 },
    uOffset: { value: 0.6 },
    uRatio: { value: [1, 1] },
  }
  // Sans test de profondeur : les parties encore transparentes d'une fenêtre découperaient celles dessinées après elle
  const program = new Program(gl, { vertex, fragment, uniforms, transparent: true, depthTest: false, depthWrite: false })
  program.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const items: { image: FloatingImage, mesh: Mesh, z: number }[] = []
  let width = 1
  let height = 1
  let drawn = false

  function create ({ src, z, rotateY = 0 }: FloatingImageOptions): FloatingImage {
    const image: FloatingImage = { bounds: { left: 0, top: 0, width: 0, height: 0 }, shift: 0, reveal: 1 }
    const mesh = new Mesh(gl, { geometry, program })
    const texture = load(src)
    mesh.position.z = z
    mesh.rotation.y = rotateY
    // Toutes les fenêtres partagent le même programme
    mesh.onBeforeRender(() => {
      uniforms.uTexture.value = texture
      uniforms.uProg.value = image.reveal
      uniforms.uRatio.value = [1, image.bounds.height / image.bounds.width]
    })
    items.push({ image, mesh, z })
    // Du fond vers l'avant, à profondeur égale dans l'ordre de création
    items.sort((a, b) => a.z - b.z)
    scene.children = []
    for (const item of items) { item.mesh.setParent(scene) }
    return image
  }

  function resize (newWidth: number, newHeight: number) {
    width = newWidth
    height = newHeight
    renderer.setSize(width, height)
    camera.perspective({ aspect: width / height })
    drawn = true
  }

  function render () {
    let visible = false
    for (const { image: { bounds, shift, reveal }, mesh, z } of items) {
      const top = bounds.top + shift
      // Marge d'une demi-fenêtre pour la perspective et l'ondulation
      mesh.visible = reveal > 0
        && bounds.left < width + bounds.width / 2 && bounds.left + bounds.width * 1.5 > 0
        && top < height + bounds.height / 2 && top + bounds.height * 1.5 > 0
      if (!mesh.visible) { continue }
      visible = true
      const viewHeight = 2 * Math.tan(FOV * Math.PI / 360) * (CAMERA_Z - z)
      const viewWidth = viewHeight * width / height
      mesh.scale.set(viewWidth * bounds.width / width, viewHeight * bounds.height / height, 1)
      mesh.position.x = viewWidth * ((bounds.left + bounds.width / 2) / width - 0.5)
      mesh.position.y = viewHeight * (0.5 - (top + bounds.height / 2) / height)
    }
    // Une dernière image vide efface les fenêtres sorties de l'écran
    if (visible || drawn) { renderer.render({ scene, camera, sort: false, frustumCull: false }) }
    drawn = visible
  }

  return {
    create,
    resize,
    render,
    ready: () => Promise.all(pending),
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

export type FloatingImages = ReturnType<typeof createFloatingImages>
