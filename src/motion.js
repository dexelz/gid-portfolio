const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const $ = (s) => document.querySelector(s)
const ease = 'cubic-bezier(.16,.76,.24,1)'
const effects = new WeakMap()
function play(el, frames, delay, duration, easing = ease) {
  effects.get(el)?.cancel()
  if (reduce.matches) return
  const anim = el.animate(frames, { duration, delay, fill: 'backwards', easing })
  effects.set(el, anim)
}
function rise(el, delay, duration = 510) {
  play(
    el,
    [
      { clipPath: 'inset(0 0 100% 0)', translate: '0 100%', opacity: 1 },
      { clipPath: 'inset(0 0 0% 0)', translate: '0 0%', opacity: 1 },
    ],
    delay,
    duration,
  )
}
function flash(el, delay = 0) {
  play(
    el,
    [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }],
    delay,
    320,
    'steps(1)',
  )
}
// Each line rolls up behind its own clipping edge. Group by measured line
// breaks, including Japanese text where a word can wrap at any character.
function revealLines(el, delay) {
  if (reduce.matches) return
  const source = el.textContent
  const chars = Array.from(source)
  el.textContent = ''
  const text = document.createTextNode(source)
  el.append(text)
  const range = new Range(),
    rows = []
  let index = 0,
    baseline = -100
  for (const char of chars) {
    range.setStart(text, index)
    index += char.length
    range.setEnd(text, index)
    const { top, width } = range.getBoundingClientRect()
    if (width > 0 && top > baseline + 4) {
      rows.push('')
      baseline = top
    }
    if (rows.length) rows[rows.length - 1] += char
  }
  if (!rows.length) return
  const lines = rows.map((line, i) => {
    const span = document.createElement('span')
    span.textContent = line
    span.className = 'text-line'
    rise(span, delay + 72 * i)
    return span
  })
  el.replaceChildren(...lines)
  setTimeout(
    () => {
      if (el.firstChild === lines[0]) el.textContent = source
    },
    delay + 600 + 72 * rows.length,
  )
}

export function animateMenu(a) {
  if (reduce.matches) return
  clearTimeout(a.swap)
  a.dataset.original ??= a.textContent
  a.setAttribute('aria-label', a.dataset.original)
  a.textContent = a.dataset.jp
  a.classList.add('kana')
  a.swap = setTimeout(() => {
    a.textContent = a.dataset.original
    a.classList.remove('kana')
  }, 175)
}

export function enterPage(page, previous) {
  if (page === 'tutorial') {
    document.querySelectorAll('.demo [data-key]').forEach((el, i) => {
      el.classList.remove('used')
      play(
        el,
        [
          { opacity: 0, scale: '.38' },
          { opacity: 1, scale: '1' },
        ],
        250 + 85 * (i % 5),
        365,
      )
    })
    flash($('#skip'), 440)
    return
  }
  if (previous === 'tutorial' || !previous) {
    document.querySelectorAll('nav a').forEach((a, i) => {
      flash(a, i * 55)
      animateMenu(a)
    })
  }
  if (page !== 'works' || previous !== 'explore') {
    rise($('.brand h1'), 860, 530)
    for (const [i, s] of ['.brand .jp', '.role', '.tagline'].entries()) rise($(s), 1010 + i * 94)
  }
  if (page === 'explore') {
    document
      .querySelectorAll('.controls>*')
      .forEach((el, i) => flash(el, previous === 'tutorial' ? 230 + i * 54 : 1360 + i * 64))
  }
  if (page === 'about') {
    rise($('.big h2'), 1020, 490)
    rise($('.big .jp'), 1420)
    document.querySelectorAll('.english p').forEach((p, i) => revealLines(p, 1090 + i * 186))
    document.querySelectorAll('.translation p').forEach((p, i) => revealLines(p, 1450 + i * 174))
    rise($('.links'), 1870)
  }
}
export function exitWork() {
  const live = $('.project')
  if (reduce.matches || live.hidden || Number(getComputedStyle(live).opacity) < 0.6) return
  const outgoing = live.cloneNode(true)
  outgoing.inert = true
  outgoing.removeAttribute('aria-live')
  outgoing.setAttribute('aria-hidden', 'true')
  outgoing.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  live.after(outgoing)
  const anim = outgoing.animate(
    [
      { opacity: 1, translate: '0px 0px' },
      { opacity: 0, translate: '0px 0px' },
    ],
    { duration: 245, easing: 'ease-in' },
  )
  anim.onfinish = anim.oncancel = () => outgoing.remove()
}
export function enterWork(first) {
  const title = $('.project')
  const delay = first ? 670 : 1020
  play(
    title,
    [
      { opacity: 0, translate: first ? '0px 10px' : '0px 0px', offset: 0 },
      { opacity: 0.05, translate: '0px 6px', offset: 0.27 },
      { opacity: 1, translate: '0px 0px', offset: 1 },
    ],
    delay,
    420,
  )
  if (first) flash($('.prev-next'), 50)
}
export function enterDetails() {
  const body = $('.detail-body')
  rise($('#close-info'), 0, 240)
  revealLines(body.querySelector('h2'), 480)
  rise(body.querySelector('h3'), 710)
  revealLines(body.querySelector('p'), 786)
  flash($('#open-art'), 1090)
}
export function joystick(element, move) {
  const knob = element.firstElementChild
  function drag(e) {
    if (!element.hasPointerCapture(e.pointerId)) return
    const box = element.getBoundingClientRect()
    const dx = e.clientX - box.left - box.width * 0.5
    const dy = e.clientY - box.top - box.height * 0.5
    const r = Math.max(box.width * 0.34, Math.hypot(dx, dy))
    knob.style.translate = (dx / r) * 33 + 'px ' + (dy / r) * 33 + 'px'
    move(dx / r, dy / r)
  }
  element.addEventListener('pointerdown', (e) => {
    element.setPointerCapture(e.pointerId)
    drag(e)
  })
  element.addEventListener('pointermove', drag)
  element.addEventListener('lostpointercapture', () => {
    knob.style.translate = ''
    move(0, 0)
  })
}
