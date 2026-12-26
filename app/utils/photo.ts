import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl'

const vertex = /* glsl */`
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`

const fragment = /* glsl */`
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uCover;
uniform float uSplit;
varying vec2 vUv;

// Recadrage de l'image comme \`object-fit: cover\`
vec4 photo(vec2 p) {
  return texture2D(uTexture, (p - 0.5) * uCover + 0.5);
}

void main() {
  // L'image monte un peu avec le décalage, sans changer d'échelle : il ne manque de matière qu'en bas,
  // hors de l'écran tant que les canaux sont écartés
  vec2 shift = vec2(0.0, uSplit);
  gl_FragColor = vec4(photo(vUv - 2.0 * shift).r, photo(vUv - shift).g, photo(vUv).b, 1.0);
}`

/**
 * Dessine une photo dont le rouge monte et le bleu descend de `split`, en part de la hauteur.
 * En WebGL plutôt qu'avec des modes de fusion CSS, qui calculent dans l'espace colorimétrique
 * de l'écran : sur un écran P3, la teinte de la photo changerait pendant le décalage.
 */
export function createPhoto (canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const renderer = new Renderer({ canvas, alpha: false, depth: false, dpr: Math.min(2, window.devicePixelRatio) })
  const gl = renderer.gl
  const uniforms = {
    uTexture: { value: new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR }) },
    uCover: { value: [1, 1] },
    uSplit: { value: 0 },
  }
  const scene = new Mesh(gl, { geometry: new Triangle(gl), program: new Program(gl, { vertex, fragment, uniforms, depthTest: false }) })
  let drawn = ''

  return {
    /** À appeler une fois l'image décodée */
    load () { uniforms.uTexture.value.image = image },
    draw (width: number, height: number, split: number) {
      // Rien à redessiner tant que la photo est en place
      const state = [width, height, split].join()
      if (state === drawn) { return }
      drawn = state
      if (renderer.width !== width || renderer.height !== height) { renderer.setSize(width, height) }
      const ratio = image.naturalWidth / image.naturalHeight * height / width
      uniforms.uCover.value = [Math.min(1, 1 / ratio), Math.min(1, ratio)]
      uniforms.uSplit.value = split
      renderer.render({ scene })
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
