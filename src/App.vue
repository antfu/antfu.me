<script setup lang="ts">
import { parallaxAttrs } from './logics'

const route = useRoute()

const imageModel = ref<HTMLElement>()
const imageAlt = ref<string>()

function setImageModel(img: HTMLElement) {
  imageModel.value = img
  imageAlt.value = img.getAttribute('alt') || undefined
  const figure = img.closest('figure')
  if (figure) {
    const caption = figure.querySelector('figcaption')
    if (caption?.textContent)
      imageAlt.value ||= caption.textContent
  }
}

useEventListener('click', async (e) => {
  const path = Array.from(e.composedPath())
  let first = path[0] as HTMLElement
  if (!(first instanceof HTMLElement))
    return
  if (first.tagName !== 'IMG')
    return
  // <img-auto-parallax> renders its <img> inside a shadow root, use the host as the source
  const root = first.getRootNode()
  if (root instanceof ShadowRoot && root.host instanceof HTMLElement)
    first = root.host
  if (first.classList.contains('no-preview'))
    return
  if (path.some(el => el instanceof HTMLElement && ['A', 'BUTTON'].includes(el.tagName)))
    return
  if (!path.some(el => el instanceof HTMLElement && (el.classList.contains('prose') || el.classList.contains('photos'))))
    return

  // Do not open image when they are moving. Mainly for mobile to avoid conflict with hovering behavior.
  const pos = first.getBoundingClientRect()
  await new Promise(resolve => setTimeout(resolve, 50))
  const newPos = first.getBoundingClientRect()
  if (pos.left !== newPos.left || pos.top !== newPos.top)
    return

  setImageModel(first)
})

onKeyStroke('ArrowRight', (e) => {
  if (!imageModel.value || imageModel.value.dataset.photoIndex == null)
    return

  const index = Number.parseInt(imageModel.value.dataset.photoIndex)
  const nextIndex = index + 1
  const nextImg = document.querySelector(`[data-photo-index="${nextIndex}"]`) as HTMLElement | null
  if (nextImg) {
    setImageModel(nextImg)
    e.preventDefault()
  }
})

onKeyStroke('ArrowLeft', (e) => {
  if (!imageModel.value || imageModel.value.dataset.photoIndex == null)
    return

  const index = Number.parseInt(imageModel.value.dataset.photoIndex)
  const prevIndex = index - 1
  const prevImg = document.querySelector(`[data-photo-index="${prevIndex}"]`) as HTMLElement | null
  if (prevImg) {
    setImageModel(prevImg)
    e.preventDefault()
  }
})

onKeyStroke('Escape', (e) => {
  if (imageModel.value) {
    imageModel.value = undefined
    e.preventDefault()
  }
})
</script>

<template>
  <NavBar />
  <main class="px-7 py-10 of-x-hidden">
    <RouterView />
    <Footer :key="route.path" />
  </main>
  <Transition name="fade">
    <div v-if="imageModel" fixed top-0 left-0 right-0 bottom-0 z-500 backdrop-blur-7 @click="imageModel = undefined">
      <div absolute top-0 left-0 right-0 bottom-0 bg-white:75 dark:bg-black:50 z--1 />
      <!-- Photos keep their depth effect when zoomed in -->
      <img-auto-parallax
        v-if="imageModel.tagName === 'IMG-AUTO-PARALLAX'"
        v-bind="parallaxAttrs"
        :key="imageModel.getAttribute('src')"
        :src="imageModel.getAttribute('src') || undefined"
        :src-depth="imageModel.getAttribute('src-depth') || undefined"
        :disabled="imageModel.hasAttribute('disabled')"
        :alt="imageAlt"
        trigger="hover gyro"
        trigger-hover-target="document"
        block max-w-screen max-h-screen w-full h-full object-contain
      />
      <img v-else :src="imageModel.getAttribute('src') || undefined" :alt="imageAlt" :class="imageModel.className" max-w-screen max-h-screen w-full h-full object-contain>
      <div v-if="imageAlt" text-white bg-white:75 dark:bg-black:50 absolute right-5 bottom-5 px2 py1 flex justify-center items-center>
        {{ imageAlt }}
      </div>
    </div>
  </Transition>
</template>
