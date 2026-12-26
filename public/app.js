const form = document.querySelector('form')
if (form) {
  const puppy = document.querySelector('.jack-russell')
  const drawing = puppy.querySelector('object')
  puppy.onclick = () => {
    const svg = drawing.contentDocument
    if (!svg?.getElementById('head') || drawing.getAnimations().length) return
    const timing = {duration:1200, easing:'ease-in-out'}
    const hearts = svg.getElementById('kisses')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hearts.animate({opacity:[0,1,1,0]}, timing)
      return
    }
    drawing.animate({translate:['0 0','0 -22px','0 0','0 -9px','0 0']}, timing)
    svg.getElementById('head').animate({
      transform:['rotate(-6deg)','rotate(10deg)','rotate(-12deg)','rotate(4deg)','rotate(-6deg)']
    }, timing)
    for (const [ear, angle] of [['left-ear',16], ['right-ear',-16]]) {
      svg.getElementById(ear).animate({
        transform:['rotate(0deg)', 'rotate(' + angle + 'deg)', 'rotate(0deg)']
      }, {duration:300, iterations:4})
    }
    hearts.animate({opacity:[0,1,1,0]}, timing)
    for (const [index, heart] of Array.from(hearts.children).entries()) {
      const direction = index === 0 ? -1 : 1
      heart.animate({
        transform:['translate(' + (-54 * direction) + 'px,22px)', 'translate(' + (25 * direction) + 'px,-90px)']
      }, timing)
    }
  }

  const password = document.querySelector('#password')
  const eye = document.querySelector('#eye')
  const forgot = document.querySelector('#forgot')
  const hint = document.querySelector('#hint')
  const error = document.querySelector('[role=alert]')
  const submit = document.querySelector('.enter')

  eye.onclick = () => {
    const show = password.type === 'password'
    password.type = show ? 'text' : 'password'
    eye.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль')
  }
  forgot.onclick = () => {
    hint.hidden = !hint.hidden
    forgot.setAttribute('aria-expanded', String(!hint.hidden))
  }
  password.oninput = () => error.textContent = ''
  form.onsubmit = async event => {
    event.preventDefault()
    submit.disabled = true
    try {
      const result = await fetch('/login', {method:'POST', body:password.value})
      if (result.ok) {
        location.assign('/letter')
        return
      }
      error.textContent = result.status === 429
        ? 'Попробуй ещё раз через минутку.'
        : 'Неверный пароль ♡'
      password.select()
    } catch {
      error.textContent = 'Проверь соединение и попробуй ещё раз.'
    } finally {
      submit.disabled = false
    }
  }
}

const repeat = (count, shape) => Array.from({length:count}, (_, i) =>
  '<g transform="rotate(' + i * 360 / count + ' 30 30)">' + shape + '</g>').join('')
const flower = repeat(6, '<ellipse cx="30" cy="15" rx="9" ry="13" fill="#fffdf8" stroke="#f8c1c2"/>') +
  '<circle cx="30" cy="30" r="9" fill="#ffc859" stroke="#eca34d" stroke-width="2"/>'
const snow = repeat(6, '<path d="M30 30V3M21 10L30 18L39 10" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>')
const gift = '<g stroke="#eb7896" stroke-width="2.4" fill="#ffb5c5"><rect x="9" y="24" width="42" height="31" rx="4"/><rect x="5" y="17" width="50" height="12" rx="3"/><path fill="#fff6ef" d="M25 17h10v38H25zM30 17C-6 15 18 -13 30 17C42 -13 66 15 30 17Z"/></g>'
const heart = '<path fill="#ff95b2" d="M30 54C-25 16 17 -10 30 14C43 -10 85 16 30 54"/>'
const star = '<path fill="#fff" d="M30 0Q33 27 54 30Q33 33 30 60Q27 33 6 30Q27 27 30 0"/>'
const dot = '<circle cx="30" cy="30" r="27" fill="white"/>'
const sky = document.createElement('div')
sky.className = 'sky'
sky.setAttribute('aria-hidden','true')
const shapes = [gift, snow, flower, heart, star, snow, heart, flower, star]
const sizes = [49, 42, 44, 21, 28, 29, 15, 33, 18]
const columns = innerWidth < 650 ? 4 : 8
const count = columns * 6
for (let i = 0; i < count + 95; i++) {
  const type = (i + 3 * Math.floor(i / columns)) % shapes.length
  const size = i < count ? sizes[type] : 3 + Math.random() * 7
  const x = i < count ? (i % columns + .12 + Math.random() * .6) * 100 / columns : Math.random() * 100
  const duration = 24 + Math.random() * 22
  const phase = i < count ? (Math.floor(i / columns) + .18 + Math.random() * .64) / 6 : Math.random()
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox','0 0 60 60')
  svg.setAttribute('width',size)
  svg.style.left = x + '%'
  svg.style.animationDuration = duration + 's'
  svg.style.animationDelay = -phase * duration + 's'
  svg.innerHTML = i < count ? shapes[type] : dot
  sky.append(svg)
}
document.body.prepend(sky)

const album = document.querySelector('.album')
if (album) {
  const slides = document.querySelector('#memories').content.children
  const prev = album.querySelector('#prev')
  const next = album.querySelector('#next')
  const photos = album.querySelector('.photos')
  const caption = album.querySelector('figcaption')
  const frames = Array.from(slides, (slide, index) =>
    slide.dataset.photos.split(' ').map(id => {
      const photo = new Image()
      photo.alt = 'Фотография ' + id
      photo.fetchPriority = index === 0 ? 'high' : 'low'
      photo.src = '/photos/' + id + '.webp'
      return photo
    })
  )

  function alignCaption() {
    if (album.hidden) return
    const paragraph = caption.firstElementChild
    paragraph.classList.remove('balanced')
    const text = paragraph.firstChild
    const maxGap = parseFloat(getComputedStyle(paragraph).fontSize) / 2
    const range = document.createRange()
    for (const {index} of text.data.matchAll(/ /g)) {
      range.setStart(text, index)
      range.setEnd(text, index + 1)
      if (range.getBoundingClientRect().width > maxGap) {
        paragraph.classList.add('balanced')
        return
      }
    }
  }

  function renderSlide() {
    const number = Number(location.hash.slice(1))
    const slide = slides[number - 1]
    document.querySelector('.letter').hidden = Boolean(slide)
    album.hidden = !slide
    window.scrollTo(0, 0)
    if (!slide) return

    const current = frames[number - 1]
    for (const photo of current) {
      if (photo.complete && !photo.naturalWidth) photo.src = photo.src
    }
    photos.replaceChildren(...current)
    caption.replaceChildren(slide.cloneNode(true))
    alignCaption()
    album.querySelector('#counter').textContent = number + ' из ' + slides.length
    prev.href = number === 1 ? '#' : '#' + (number - 1)
    next.href = number === slides.length ? '#' : '#' + (number + 1)
    next.textContent = number === slides.length ? 'К письму' : 'Далее →'
  }
  window.addEventListener('hashchange', renderSlide)
  window.addEventListener('resize', alignCaption)
  window.addEventListener('keydown', event => {
    if (album.hidden || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowRight') next.click()
    if (event.key === 'ArrowLeft') prev.click()
  })
  renderSlide()
}
