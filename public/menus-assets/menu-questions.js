(() => {
// One disclosure group. Measure both states synchronously; never animate to a guessed max-height.
function makeAccordion(list, {rows=':scope > details', header, heading, onOpen, framePage=true} = {}) {
  const entries = [...list.querySelectorAll(rows)].map(row => {
    const native = row.matches('details')
    const key = row.querySelector(native ? 'summary' : 'button[aria-controls]')
    const body = native ? row.lastElementChild : document.getElementById(key.getAttribute('aria-controls'))
    if (native) row.removeAttribute('name') // let the outgoing row finish folding
    return {row, key, body, native}
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const expanded = e => e.native ? e.row.open : !e.body.hidden
  let next, frame = 0, follow = false
  const stopFollowing = () => { follow = false }
  for (const type of ['wheel','pointerdown','touchstart','keydown']) {
    addEventListener(type, stopFollowing, {capture:true, passive:true})
  }

  function setState(e, open) {
    if (e.native) e.row.open = open
    else e.body.hidden = !open
    e.key.setAttribute('aria-expanded', String(open))
    e.body.inert = !open
  }
  function clear(e) {
    e.row.style.height = ''
    e.row.style.overflow = ''
    e.row.classList.remove('closing')
    e.body.style.opacity = ''
    e.body.style.transform = ''
  }
  function settle() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const e of entries) {
      setState(e, e === next)
      clear(e)
      if (e.native) {
        e.key.removeAttribute('aria-expanded')
        e.body.inert = false
      }
    }
    list.classList.remove('folding')
  }

  // Share the open panel's height between the rows. CSS sets the minimum
  // padding and touch target; overflow stays in the normal document flow.
  function share(active) {
    if (!active || !framePage) return 0
    const style = getComputedStyle(active.body)
    const height = active.body.getBoundingClientRect().height
      + parseFloat(style.marginTop) + parseFloat(style.marginBottom)
    return Math.max(0, height / (2 * entries.length))
  }
  function distribute(value) {
    if (framePage) list.style.setProperty('--fold-share', value+'px')
  }
  if (framePage) {
    const refit = () => { if (!frame) distribute(share(entries.find(expanded))) }
    refit()
    const observer = new ResizeObserver(refit)
    for (const e of entries) observer.observe(e.body)
  }

  // Never centre the list or chase inactive rows. Only reveal obscured
  // active content, preserving a visible section title over spare margins.
  function destination(active, start) {
    const bar = header && ['fixed','sticky'].includes(getComputedStyle(header).position)
    const vp = window.visualViewport
    const top = Math.max(bar ? header.getBoundingClientRect().bottom : 0, vp?.offsetTop || 0)
    const bottom = Math.min(innerHeight, (vp?.height || innerHeight) + (vp?.offsetTop || 0))
    const box = active.row.getBoundingClientRect()
    if (box.top >= top && box.bottom <= bottom) return start
    const headroom = (heading?.getBoundingClientRect().top ?? -1) - top
    let shift = box.top - top - 12
    if (box.top >= top) {
      const needed = box.bottom - bottom
      const spare = headroom >= needed ? Math.min(16, headroom - needed) : 16
      shift = Math.max(0, Math.min(shift, needed + spare))
    }
    return Math.max(0, Math.min(start + shift, document.documentElement.scrollHeight - innerHeight))
  }

  function show(row, open = true, animate = true, align = true) {
    const selected = entries.find(e => e.row === row)
    if (!selected) return
    cancelAnimationFrame(frame)
    next = open ? selected : null
    const start = scrollY
    const before = parseFloat(list.style.getPropertyValue('--fold-share')) || 0
    list.classList.add('folding')
    const moving = entries.filter(e => e === selected || expanded(e)).map(e => ({
      e, from:e.row.getBoundingClientRect().height,
      alpha:expanded(e) ? Number(getComputedStyle(e.body).opacity) : 0
    }))
    for (const {e} of moving) {
      clear(e)
      setState(e, e === next)
    }
    const after = share(next)
    distribute(after)
    for (const m of moving) m.to = m.e.row.getBoundingClientRect().height
    const dest = framePage && align && open ? destination(selected, start) : start
    if (open) onOpen?.(row, entries.indexOf(selected))
    follow = Math.abs(dest - start) > 1
    if (!animate || reduced.matches || document.documentElement.dataset.menuMotionPaused === "true") {
      settle()
      if (follow) window.scrollTo({top:dest, behavior:'instant'})
      return
    }
    for (const {e} of moving) {
      if (e.native) e.row.open = true
      else e.body.hidden = false
      e.row.classList.toggle('closing', e !== next)
      e.row.style.overflow = 'clip'
    }
    const began = performance.now()
    function tick(now) {
      const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - began) / 440))
      const k = t*t*(3-2*t)
      distribute(before + (after-before)*k)
      for (const {e,from,to,alpha} of moving) {
        const opacity = alpha + (Number(e === next) - alpha)*k
        e.row.style.height = (from + (to-from)*k) + 'px'
        e.body.style.opacity = opacity
        e.body.style.transform = 'translateY(' + (opacity-1)*6 + 'px)'
      }
      if (follow) window.scrollTo({top:start + (dest-start)*k, behavior:'instant'})
      if (t < 1) frame = requestAnimationFrame(tick)
      else settle()
    }
    tick(began)
  }
  for (const e of entries) e.key.addEventListener('click', event => {
    event.preventDefault()
    show(e.row, frame ? next !== e : !expanded(e))
  })
  return show
}

  const list = document.querySelector('#questions > div')
  if (list) makeAccordion(list, {
    heading: document.querySelector('#questions h2'),
    header: document.querySelector('.mr-header')
  })
})()
