// Browser-only motion for the item lightbox. Opening morphs the card's thumbnail into the
// dialog's picture with the View Transitions API, and closing morphs it back onto the card
// of whatever item is showing then. Stepping slides the details out and the next ones in.

const NAME = "item-cover"
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)"

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const canMorph = () => !reducedMotion() && "startViewTransition" in document

const posterOf = (id: number) => document.querySelector<HTMLElement>(`[data-item-id="${id}"] .thumb`)
const dialogCover = () => document.querySelector<HTMLElement>(".lightbox .thumb")
const dialogParts = () => document.querySelectorAll<HTMLElement>(".lightbox, .lightbox-backdrop")

/** `update` must render the open dialog synchronously (flushSync). */
export function morphOpen(id: number, update: () => void) {
  const poster = posterOf(id)
  if (!canMorph() || !poster) {
    update()
    return
  }
  let cover: HTMLElement | null = null
  // The card carries the name in the old snapshot, the dialog's picture in the new one.
  poster.style.viewTransitionName = NAME
  const transition = document.startViewTransition(async () => {
    poster.style.viewTransitionName = ""
    update()
    // A close that hasn't finished unmounting may have hidden these.
    dialogParts().forEach((el) => (el.style.visibility = ""))
    cover = dialogCover()
    if (cover) cover.style.viewTransitionName = NAME
    // Capture the dialog only once its picture has decoded, or the morph lands on a blank box.
    await cover?.querySelector("img")?.decode().catch(() => {})
  })
  transition.finished.finally(() => {
    if (cover) cover.style.viewTransitionName = ""
  })
}

/** `update` must render the dialog closed synchronously (flushSync). */
export function morphClose(id: number, update: () => void) {
  const cover = dialogCover()
  if (!canMorph() || !cover) {
    update()
    return
  }
  // Back onto the card of the item showing now, which may not be the one that was clicked.
  const poster = posterOf(id)
  cover.style.viewTransitionName = NAME
  const transition = document.startViewTransition(() => {
    cover.style.viewTransitionName = ""
    update()
    // The dialog library keeps the popup mounted a moment longer; hide it so the new snapshot is the page.
    dialogParts().forEach((el) => (el.style.visibility = "hidden"))
    if (poster) poster.style.viewTransitionName = NAME
  })
  transition.finished.finally(() => {
    if (poster) poster.style.viewTransitionName = ""
  })
}

/**
 * Previous and next: the picture and details slide out the way you're going and the next item's
 * slide in from the other side, while the dialog eases to its new height. Arrows and count stay
 * put. Parts that move are marked data-lb-move. `update` must render synchronously (flushSync).
 */
export async function animateStep(direction: 1 | -1, update: () => void) {
  const popup = document.querySelector<HTMLElement>(".lightbox")
  if (reducedMotion() || !popup) {
    update()
    return
  }
  const moving = () => [...popup.querySelectorAll<HTMLElement>("[data-lb-move]")]

  const outs = moving().map((el, i) =>
    el.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: `${-direction * 14}px 0` }], {
      duration: 120,
      delay: i === 0 ? 0 : 15 * i,
      easing: "ease-in",
      fill: "forwards",
    }),
  )
  await Promise.all(outs.map((a) => a.finished.catch(() => {})))

  const from = popup.offsetHeight
  update()
  popup.querySelector("[data-lb-scroll]")?.scrollTo(0, 0)
  await popup.querySelector<HTMLImageElement>(".thumb img")?.decode().catch(() => {})
  const to = popup.offsetHeight
  if (from !== to) {
    popup.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 280, easing: EASE })
  }
  moving().forEach((el, i) => {
    el.animate([{ opacity: 0, translate: `${direction * 14}px 0` }, { opacity: 1, translate: "0 0" }], {
      duration: 280,
      delay: i === 0 ? 0 : 20 * i,
      easing: EASE,
      fill: "backwards",
    })
  })
  // The slide-in now covers them, so drop the held slide-out.
  outs.forEach((a) => a.cancel())
}
