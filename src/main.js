import '@fontsource-variable/inter-tight'
import '@fontsource/anton/latin-400.css'
import './style.css'
import './motion.css'
import { profile, projects } from './portfolio.js'
import { chime, toggleSound } from './sound.js'
import { enterPage, enterDetails, enterWork, exitWork, animateMenu, joystick } from './motion.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => document.querySelectorAll(selector)
const pages = ['explore', 'works', 'about', 'tutorial']
const controls = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  Space: 'jump',
}
const artwork = $('#artwork')
const sound = $('#sound')
const near = $('#near')
const completed = new Set()
const sections = new Set()
const quests = {
  sections: 'Visit all sections!',
  walk: 'Walk 60 meters',
  jump: 'Jump five times',
  spin: 'Look all the way around',
  tutorial: 'Tutorial completed!',
  guide: 'Open a project from the city',
}
let jumps = 0
function unlock(quest) {
  if (completed.has(quest) || fallback) return
  completed.add(quest)
  toast('Quest completed ' + completed.size + '/' + Object.keys(quests).length, quests[quest])
}
let world = null,
  nearby = null,
  toastTimer,
  fallback = false
const urlPage = () => pages.find((page) => location.pathname.split('/')[1] === page) || 'explore'
const used = new Set()
const touch = matchMedia('(pointer:coarse)')
const state = {
  page: urlPage(),
  index: 0,
  open: openTarget,
  view: viewArtwork,
  event(key) {
    if (key === 'jump') {
      chime(true)
      if (++jumps < 5) return
    }
    unlock(key)
  },
  near(target) {
    nearby = target
    near.hidden = target === null
    if (!nearby && nearby !== 0) return
    $('#near span').textContent = target === 'about' ? 'About' : projects[target].title
  },
  stats(fps, connected) {
    if (fps > 0)
      $('#engine').textContent =
        'Connected: ' +
        connected +
        ', Engine: WebGL, Frame: ' +
        (1000 / fps).toFixed(1) +
        ' ms, ' +
        fps +
        ' FPS'
  },
}

function populate() {
  const keys = $('.demo')
  const mirror = keys.cloneNode(true)
  mirror.classList.add('echo')
  mirror.inert = true
  keys.after(mirror)
  all('.name').forEach((el) => (el.textContent = profile.name))
  $('.year').textContent = String(new Date().getFullYear()).slice(-2) + '’'
  all('.jp').forEach((el) => (el.textContent = profile.japanese))
  $('.role').textContent = profile.role
  $('.tagline').textContent = profile.tagline
  for (const [section, paragraphs] of [
    ['.english', profile.bio],
    ['.translation', profile.translation],
  ]) {
    for (const text of paragraphs) {
      const p = document.createElement('p')
      p.textContent = text
      $(section).appendChild(p)
    }
  }
  const link = (text, href, action) => {
    const a = document.createElement('a')
    a.textContent = '[' + text + ']'
    a.href = href
    if (action)
      a.addEventListener('click', (e) => {
        e.preventDefault()
        action()
      })
    else if (!href.startsWith('mailto:')) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    $('.links').appendChild(a)
  }
  if (profile.email) link('Contact', 'mailto:' + profile.email)
  profile.socials.filter((s) => s.url).forEach((s) => link(s.label, s.url))
  if (!$('.links').children.length) {
    link('Explore', '/', () => go('explore'))
    link('Selected works', '/works', () => go('works'))
  }
  projects.forEach((p, i) => {
    const b = document.createElement('button')
    b.setAttribute('aria-label', 'View ' + p.title)
    b.textContent = i + 1 + '. ' + p.title
    b.title = p.title
    b.addEventListener('click', () => selectProject(i))
    $('#rail').appendChild(b)
  })
}

function toast(heading, text, icon = '◬') {
  clearTimeout(toastTimer)
  $('#toast b').textContent = heading
  $('#toast div:last-child span').textContent = text
  $('#toast').dataset.notice = icon === '♫' ? 'audio' : icon === '◬' ? 'quest' : 'notice'
  $('.notice-symbol').textContent = $('#toast').dataset.notice === 'notice' ? icon : ''
  $('#toast').classList.add('visible')
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3200)
}
function setInfo(show, changeURL = true) {
  if (!show && changeURL && history.state?.fromWorks && location.pathname === '/works/infos') {
    history.back()
    return
  }
  $('#info').setAttribute('aria-expanded', show)
  $('#description').hidden = !show
  document.body.classList.toggle('details', show)
  $('.project').hidden = show
  if (show) {
    $('#description').scrollTop = 0
    enterDetails()
  }
  if (changeURL && state.page === 'works') {
    const url = show ? '/works/infos' : '/works'
    if (location.pathname !== url)
      history[show ? 'pushState' : 'replaceState'](show ? { fromWorks: true } : null, '', url)
  }
}
function selectProject(index) {
  const previous = state.index
  state.index = (index + projects.length) % projects.length
  if (previous !== state.index && state.page === 'works' && $('#description').hidden) exitWork()
  const p = projects[state.index]
  $('.project h2').textContent = p.title
  $('#description h2').textContent = p.title
  $('#description h3').textContent = '[ ' + p.category + ' ]'
  $('#description p').textContent = p.description
  $('#visit').hidden = !p.url
  if (p.url) $('#visit').href = p.url
  $('#view').hidden = Boolean(p.url)
  all('#rail button').forEach((el, i) =>
    el.setAttribute('aria-current', i === state.index ? 'true' : 'false'),
  )
  requestAnimationFrame(() => {
    const rail = $('#rail'),
      chosen = rail.children[state.index]
    if (rail.clientWidth)
      rail.scrollTo({ left: chosen.offsetLeft - rail.clientWidth / 2 + 74, behavior: 'smooth' })
  })
  $('#fallback').style.setProperty('--art', 'url("' + p.image + '")')
  $('#fallback').setAttribute('aria-label', p.alt)
  if (state.page === 'works' && previous !== state.index) {
    chime()
    if (document.body.classList.contains('details')) enterDetails()
    else enterWork(false)
  }
}
function viewArtwork() {
  const p = projects[state.index]
  $('#artwork img').src = p.image
  $('#artwork img').alt = p.alt
  artwork.showModal()
}
function openTarget(target) {
  if (typeof target === 'number') {
    if (state.page === 'explore') unlock('guide')
    selectProject(target)
    if (state.page !== 'works') go('works')
  } else if (target === 'about') go('about')
}
function go(page, historyMode = 'push') {
  const previous = state.page
  if (page === 'tutorial') {
    used.clear()
    all('.stick-demo .used').forEach((el) => el.classList.remove('used'))
  }
  if (page === 'tutorial' && fallback) page = 'explore'
  if (page === 'explore' && state.page === 'explore') world?.reset()
  world?.release()
  all('.held').forEach((button) => button.classList.remove('held'))
  const path = page === 'explore' ? '/' : '/' + page
  if (location.pathname !== path && historyMode !== 'none') {
    history[historyMode + 'State'](null, '', path)
  }
  state.page = page
  document.body.dataset.page = page
  document.title =
    profile.name +
    ' — ' +
    (page === 'explore' ? 'Interactive portfolio' : page[0].toUpperCase() + page.slice(1))
  pages.forEach((key) => ($('#' + key).hidden = key !== page))
  for (const a of all('nav a')) {
    if (a.dataset.route === page) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  $('#about').scrollTop = 0
  setInfo(page === 'works' && location.pathname.startsWith('/works/infos'), false)
  if (document.body.classList.contains('ready')) {
    if (previous !== page) enterPage(page, previous)
    if (page === 'works' && previous !== page) enterWork(true)
  }
  if (page !== 'tutorial') {
    chime()
    sections.add(page)
    if (sections.size === 3) unlock('sections')
  }
}
function closeIntro() {
  go('explore', 'replace')
}
function practice(key) {
  if (state.page !== 'tutorial' || used.has(key)) return
  used.add(key)
  all('.demo [data-key="' + key + '"]').forEach((el) => el.classList.add('used'))
  if (touch.matches) {
    $('.stick-demo i:first-child').classList.toggle('used', used.has('move'))
    $('.stick-demo i:last-child').classList.toggle('used', used.has('jump'))
  }
  if (used.size >= 5 || (touch.matches && used.has('move') && used.has('jump'))) {
    closeIntro()
    unlock('tutorial')
  }
}
function keyAction(key, pressed) {
  if (pressed && state.page === 'tutorial') practice(key)
  if (!pressed || state.page === 'explore' || state.page === 'tutorial') {
    world?.input(key, pressed)
    const button = $('.controls [data-key="' + key + '"]')
    if (button) button.classList.toggle('held', pressed)
  } else if (pressed && state.page === 'works' && key !== 'jump') {
    selectProject(state.index + (key === 'right' || key === 'down' ? 1 : -1))
  }
}

function listen() {
  let tabNavigation = false
  let audioTried = false
  function startAudio(e) {
    if (audioTried || state.page !== 'tutorial' || e.target.closest?.('#sound')) return
    if (e.type === 'keydown' && !controls[e.code]) return
    audioTried = true
    sound.click()
  }
  window.addEventListener('keydown', startAudio, true)
  window.addEventListener('pointerup', startAudio, true)
  window.addEventListener('pointerdown', () => {
    tabNavigation = false
  })
  window.addEventListener('popstate', () => go(urlPage(), 'none'))
  for (const a of all('nav a'))
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') animateMenu(a)
    })
  all('[data-route]').forEach((a) => {
    // Mobile browsers can discard the first synthetic click following a swipe.
    // Recognize a stationary one-finger tap and leave swipes and long presses alone.
    let press
    a.addEventListener(
      'touchstart',
      (e) => {
        press = e.touches.length === 1 ? e.touches[0] : null
      },
      { passive: true },
    )
    a.addEventListener('touchcancel', () => {
      press = null
    })
    a.addEventListener('contextmenu', () => {
      press = null
    })
    a.addEventListener(
      'touchend',
      (e) => {
        const start = press,
          end = e.changedTouches[0]
        press = null
        if (!start || !e.cancelable || e.touches.length || start.identifier !== end.identifier) return
        if (Math.hypot(start.clientX - end.clientX, start.clientY - end.clientY) > 10) return
        e.preventDefault()
        go(a.dataset.route)
      },
      { passive: false },
    )
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      go(a.dataset.route)
    })
  })
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || artwork.open) return
    if (e.code === 'Tab') tabNavigation = true
    if (e.code === 'Escape') {
      document.activeElement.blur()
      if (!$('#description').hidden) setInfo(false)
      else if (state.page === 'tutorial') closeIntro()
      else go('explore')
      return
    }
    if (state.page === 'about') return
    if (e.code === 'KeyG') openTarget(nearby)
    if (e.code === 'Space' && tabNavigation && e.target.matches('button')) return
    const key = controls[e.code]
    if (!key) return
    if (!tabNavigation && e.target.matches('button,a')) e.target.blur()
    e.preventDefault()
    if (!e.repeat) keyAction(key, true)
  })
  window.addEventListener('keyup', (e) => {
    if (controls[e.code]) keyAction(controls[e.code], false)
  })
  window.addEventListener('blur', () => all('.held').forEach((b) => b.classList.remove('held')))
  for (const button of all('.controls [data-key]')) {
    const key = button.dataset.key
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      keyAction(key, true)
    })
    button.addEventListener('lostpointercapture', () => keyAction(key, false))
    button.addEventListener('click', (e) => {
      if (e.detail === 0) {
        keyAction(key, true)
        setTimeout(() => keyAction(key, false), 250)
      }
    })
  }
  $('#jump').onclick = () => {
    keyAction('jump', true)
    keyAction('jump', false)
  }
  $('#help').onclick = () => go('tutorial')
  $('#skip').onclick = closeIntro
  for (const demo of all('.demo:not(.echo) [data-key]')) {
    demo.addEventListener('pointerdown', (e) => {
      demo.setPointerCapture(e.pointerId)
      keyAction(demo.dataset.key, true)
    })
    demo.addEventListener('lostpointercapture', () => keyAction(demo.dataset.key, false))
  }
  joystick($('#stick'), (x, y) => {
    if (Math.hypot(x, y) > 0.12) practice('move')
    world?.move(x, y)
  })
  $('#tap-jump').onpointerdown = () => {
    keyAction('jump', true)
    keyAction('jump', false)
  }
  near.onclick = () => openTarget(nearby)
  $('#info').onclick = () => setInfo(true)
  $('#close-info').onclick = $('.esc').onclick = () => setInfo(false)
  $('#open-art').onclick = () => (projects[state.index].url ? $('#visit').click() : viewArtwork())
  $('#view').onclick = viewArtwork
  artwork.onclick = () => artwork.close()
  $('.prev-next .left').onclick = () => selectProject(state.index - 1)
  $('.prev-next .right').onclick = () => selectProject(state.index + 1)
  let lastWheel = 0
  window.addEventListener(
    'wheel',
    (e) => {
      if (
        state.page !== 'works' ||
        artwork.open ||
        e.target.closest('#description') ||
        performance.now() - lastWheel < 600 ||
        Math.abs(e.deltaY) < 9
      )
        return
      lastWheel = performance.now()
      selectProject(state.index + Math.sign(e.deltaY))
    },
    { passive: true },
  )
  sound.onclick = async () => {
    audioTried = true
    try {
      const active = await toggleSound()
      sound.setAttribute('aria-pressed', active)
      sound.setAttribute('aria-label', active ? 'Mute sound' : 'Enable sound')
      if (active) {
        toast('Now playing...', profile.name + ' — Midnight Loop', '♫')
        clearTimeout(toastTimer)
        toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 4900)
      } else $('#toast').classList.remove('visible')
    } catch {
      toast('Sound unavailable', 'Audio could not start')
    }
  }
}

function showStaticSite() {
  fallback = true
  document.body.classList.add('static', 'ready')
  $('#city').hidden = true
  $('#fallback').hidden = false
  $('#fallback').onclick = () => (state.page === 'works' ? viewArtwork() : go('works'))
  if (state.page === 'tutorial') closeIntro()
}

async function start() {
  populate()
  selectProject(0)
  listen()
  go(state.page, 'none')
  try {
    if (!$('#city').getContext('webgl2', { powerPreference: 'high-performance', alpha: false }))
      return showStaticSite()
    const [{ createWorld }] = await Promise.all([
      import('./world.js'),
      document.fonts.load('36px Anton'),
      document.fonts.load('700 36px "Inter Tight Variable"'),
    ])
    world = await createWorld($('#city'), state)
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (motion && state.page === 'explore') {
      go('tutorial', 'replace')
    }
    if (motion) await new Promise((resolve) => setTimeout(resolve, Math.max(0, 1640 - performance.now())))
  } catch (error) {
    console.error(error)
    return showStaticSite()
  }
  document.body.classList.add('ready')
  enterPage(state.page, null)
  if (state.page === 'works') enterWork(true)
  if (!$('#description').hidden) enterDetails()
}
start()
