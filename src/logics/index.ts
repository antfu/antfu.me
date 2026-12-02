import type { ParallaxOptions } from 'img-auto-parallax/types'
import dayjs from 'dayjs'

export const isDark = useDark()
export const englishOnly = useLocalStorage('antfu-english-only', false)
export const galleryView = useLocalStorage<'cover' | 'contain'>('antfu-gallery-view', 'cover')

/**
 * Settings shared by every `<img-auto-parallax>` on the site (photo grid, slides and the zoomed-in view).
 * @see https://img-auto-parallax.vercel.app
 */
export const parallaxOptions: ParallaxOptions = {
  focusBlur: 0.3,
  focusBlurOn: 'hover',
  smoothing: 400,
}

/**
 * Kebab-case attribute map for `v-bind` on `<img-auto-parallax>` so options apply
 * during SSR and before the custom element is asynchronously defined on the client.
 */
export const parallaxAttrs = Object.fromEntries(
  Object.entries(parallaxOptions).map(([k, v]) => [
    k.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`),
    v,
  ]),
)

/**
 * Credit to [@hooray](https://github.com/hooray)
 * @see https://github.com/vuejs/vitepress/pull/2347
 */
export function toggleDark(event: MouseEvent) {
  // @ts-expect-error experimental API
  const isAppearanceTransition = document.startViewTransition
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!isAppearanceTransition) {
    isDark.value = !isDark.value
    return
  }

  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  )
  const transition = document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  })
  transition.ready
    .then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ]
      document.documentElement.animate(
        {
          clipPath: isDark.value
            ? [...clipPath].reverse()
            : clipPath,
        },
        {
          duration: 400,
          easing: 'ease-out',
          fill: 'forwards',
          pseudoElement: isDark.value
            ? '::view-transition-old(root)'
            : '::view-transition-new(root)',
        },
      )
    })
}

export function formatDate(d: string | Date, onlyDate = true) {
  const date = dayjs(d)
  if (onlyDate || date.year() === dayjs().year())
    return date.format('MMM D')
  return date.format('MMM D, YYYY')
}
