import type { InjectionKey, ShallowRef } from 'vue'
import type { FloatingImages } from '~/utils/floating-images'

export const floatingImagesKey: InjectionKey<ShallowRef<FloatingImages | undefined>> = Symbol('floating-images')

/** Appelle `create` dès que la scène WebGL existe ; jamais si WebGL est indisponible. */
export function useFloatingImages (create: (images: FloatingImages) => void) {
  watch(inject(floatingImagesKey)!, images => images && create(images), { once: true })
}
