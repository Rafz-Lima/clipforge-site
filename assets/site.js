const menu = document.querySelector('.menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
document.querySelector('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false)
})

const steps = document.querySelectorAll('[data-step]')
const shots = document.querySelectorAll('[data-shot]')
const dialog = document.querySelector('dialog')
const zoom = dialog.querySelector('.zoom')
const tour = document.querySelector('.tour')
let currentStep = 0
let tourTimer
let tourPausedUntil = 0
function showStep(index) {
  currentStep = (index + steps.length) % steps.length
  steps.forEach((item, i) => item.setAttribute('aria-pressed', String(i === currentStep)))
  shots.forEach(shot => { shot.hidden = shot.dataset.shot !== steps[currentStep].dataset.step })
}
// Apresentação automática: avança a cada 4s enquanto a galeria está na tela.
// Pausa com mouse em cima, foco dentro, ampliação aberta ou movimento reduzido;
// clique manual segura a apresentação por 15s pra pessoa olhar com calma.
function scheduleTour() {
  clearTimeout(tourTimer)
  tourTimer = setTimeout(() => {
    const blocked = document.hidden || dialog.open || tour.matches(':hover') || tour.contains(document.activeElement) || matchMedia('(prefers-reduced-motion: reduce)').matches || Date.now() < tourPausedUntil || !tourVisible
    if (!blocked) showStep(currentStep + 1)
    scheduleTour()
  }, 4000)
}
let tourVisible = false
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => { tourVisible = entries[0].isIntersecting }, {threshold: 0.25}).observe(tour)
} else {
  tourVisible = true
}
steps.forEach((step, i) => step.addEventListener('click', () => {
  tourPausedUntil = Date.now() + 15000
  showStep(i)
}))
scheduleTour()
steps.forEach((step, i) => step.addEventListener('keydown', event => {
  const targets = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: steps.length - 1}
  if (!Object.hasOwn(targets, event.key)) return
  event.preventDefault()
  const next = steps[(targets[event.key] + steps.length) % steps.length]
  next.focus()
  next.click()
}))
document.querySelectorAll('.shot, [data-cover]').forEach(shot => shot.addEventListener('click', event => {
  if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  const target = zoom.querySelector('img')
  const key = shot.closest('[data-shot]').dataset.shot
  const focus = key === 'revisar' ? 0.4 : ['editor', 'projeto'].includes(key) ? 0.5 : 0
  target.onload = () => {
    zoom.scrollLeft = zoom.scrollWidth * focus - zoom.clientWidth / 2
    zoom.scrollTop = 0
  }
  target.width = 1440
  target.src = shot.href
  target.alt = shot.querySelector('img')?.alt ?? 'Capa vertical “Onde tudo começa” criada no LimaSlice para o corte do Estúdio Aberto.'
  dialog.showModal()
}))
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})

// Prévia silenciosa. A posição do corte muda junto com a fala.
const demo = document.querySelector('.demo')
const wave = demo.querySelector('.wave')
const player = demo.querySelector('button')
const portrait = demo.querySelector('.screen img')
const subtitle = demo.querySelector('.subtitle')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const cues = [
  ['O COMEÇO', 'DE'],
  ['UMA BOA', 'HISTÓRIA'],
  ['FAZ VOCÊ', 'PARAR'],
  ['PRA', 'OUVIR.'],
  ['COMO VOCÊ', 'ENCONTRA'],
  ['ESSE', 'COMEÇO?']
]
const svg = wave.querySelector('svg')
for (let x = 3; x < 400; x += 5) {
  const bar = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const height = 3 + Math.abs(Math.sin(x * .08) * 8 + Math.cos(x * .44) * 6 + Math.sin(x * 2) * 5)
  bar.setAttribute('d', 'M' + x + ' ' + (27 - height) + 'v' + 2 * height)
  bar.setAttribute('stroke-width', '3')
  bar.setAttribute('stroke', x > 64 && x < 356 ? '#fdac01' : '#847c73')
  svg.append(bar)
}
let elapsed = 0
let started
let frame
let previous = -1
function draw() {
  const index = Math.floor(elapsed / 1400)
  if (index !== previous) {
    subtitle.firstChild.data = cues[index][0]
    subtitle.querySelector('strong').textContent = cues[index][1]
    portrait.style.objectPosition = index >= 4 ? '1% center' : '84% center'
    previous = index
  }
  if (!reduced.matches) wave.style.setProperty('--at', (17 + 71 * elapsed / 8400) + '%')
}
function pause() {
  cancelAnimationFrame(frame)
  player.classList.remove('playing')
  player.title = 'Reproduzir demonstração sem som'
  player.setAttribute('aria-label', player.title)
}
function tick(now) {
  elapsed = Math.max(0, now - started)
  if (elapsed >= 8400) {
    pause()
    elapsed = 1750
    draw()
    wave.style.removeProperty('--at')
    elapsed = 0
    return
  }
  draw()
  frame = requestAnimationFrame(tick)
}
player.addEventListener('click', () => {
  if (player.classList.contains('playing')) return pause()
  player.classList.add('playing')
  player.title = 'Pausar demonstração'
  player.setAttribute('aria-label', player.title)
  started = performance.now() - elapsed
  frame = requestAnimationFrame(tick)
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add('active')
      else if (entry.target === demo) pause()
    }
  }, {threshold: 0.1})
  observer.observe(demo)
  observer.observe(document.querySelector('.features'))
}
// Exemplo local, sem persistência e sem conexão com provedores.
const routing = document.querySelector('.routing')
function showStrategy() {
  const external = routing.querySelectorAll('option[value="cloud"]:checked').length
  routing.querySelector('[role="status"]').textContent = external
    ? `${external} de 4 com sua conta. O provedor recebe dados e pode cobrar pelo uso.`
    : 'Tudo local nas quatro etapas.'
}
routing.addEventListener('change', showStrategy)
showStrategy()
