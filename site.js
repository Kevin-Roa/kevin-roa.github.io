const root = document.documentElement
const toggle = document.querySelector('#theme')
const light = () => root.dataset.theme === 'light'
function updateTheme() {
  toggle.ariaLabel = toggle.title = light() ? 'Switch to dark mode' : 'Switch to light mode'
  draw()
}
toggle.onclick = () => {
  root.dataset.theme = light() ? 'dark' : 'light'
  try { localStorage.theme = root.dataset.theme } catch {}
  updateTheme()
}
document.querySelector('footer span').textContent = new Date().getFullYear()

// Rasterize at native pixel resolution. Each shade specifies ink coverage.
const ctx = document.querySelector('canvas').getContext('2d')
const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
function dot(x,y,shade) {
  x = Math.round(x)
  y = Math.round(y)
  ctx.fillStyle = shade > bayer[y&3][x&3] ? ink : paper
  ctx.fillRect(x,y,1,1)
}
function line(x,y,a,b,shade) {
  const n = Math.max(Math.abs(a-x),Math.abs(b-y),1)
  for(let i=0;i<=n;i++) dot(x+(a-x)*i/n,y+(b-y)*i/n,shade)
}
function poly(shade,...points) {
  for(let y=0;y<168;y++){
    const xs=[]
    for(let i=0;i<points.length;i+=2){
      const j=(i+2)%points.length
      const a=points[i+1], b=points[j+1]
      if((a>y)!==(b>y)) xs.push(Math.round(points[i]+(y-a)*(points[j]-points[i])/(b-a)))
    }
    xs.sort((a,b)=>a-b)
    for(let i=0;i<xs.length;i+=2)
      for(let x=xs[i];x<xs[i+1];x++) dot(x,y,shade)
  }
}
// Front panel coordinates follow the slope of the case.
function panel(x,y,w,h,s,r=0) {
  for(let i=0;i<w;i++)
    for(let j=0;j<h;j++)
      if(Math.min(i,w-1-i)+Math.min(j,h-1-j)>=r)
        dot(x+i,y+j+(x+i-45)*.085,s)
}
let ink,paper,frame=0,eyeX=0,eyeY=0
function draw() {
  paper = light() ? '#f7f5ed' : '#111112'
  ink = light() ? '#14753e' : '#80ec99'
  ctx.clearRect(0,0,200,168)
  // Ground and mouse cable
  poly(3,9,138,92,106,163,114,195,130,126,157,32,149)
  poly(7,28,135,79,111,157,114,172,127,110,150)
  for(const i of [-1,1,0]){
    let x=139,y=109+i
    for(const [a,b] of [[166,108],[176,111],[179,116],[175,120],[149,123],[144,127],[145,135]]){
      line(x,y,a,b+i,i===0?16:0);x=a;y=b+i
    }
  }
  // Plinth, top and vented right wall
  poly(16,48,110,153,98,152,115,120,131,48,125)
  poly(5,50,114,150,101,150,114,119,129,50,123)
  poly(16,44,25,47,22,84,11,153,17,157,21,157,106,123,123,44,116)
  poly(12,47,23,84,12,153,18,122,29)
  poly(5,123,30,156,20,156,105,123,121)
  poly(2,128,31,131,30,131,116,128,118)
  for(let x=134;x<155;x+=3){
    const y=32-Math.round((x-134)*.36)
    line(x,y,x,y+22,0)
    line(x+1,y,x+1,y+21,0)
    line(x+2,y,x+2,y+22,12)
    line(x,92-(x-134)*.45,x,110-(x-134)*.45,0)
  }
  // Beveled housing and CRT
  panel(43,22,82,95,16,3)
  panel(45,24,78,91,13,2)
  panel(46,25,76,87,15,2)
  panel(49,29,70,59,7,5)
  panel(51,31,67,56,0,5)
  panel(53,34,63,52,16,6)
  panel(54,34,62,51,2,6)
  panel(55,35,60,49,0,6)
  panel(58,38,54,43,1,5)
  panel(60,40,50,39,0,4)
  // Face
  const blink=frame%48===39
  for(const x of [73,94])panel(x+eyeX,(blink?56:49)+eyeY,4,blink?2:9,16)
  // Let the smile follow the gaze by at most one pixel per axis.
  const smileX=Math.round(eyeX/7), smileY=Math.round(eyeY/4)
  for(const [x,y,w] of [[72,63,3],[75,66,3],[78,68,13],[91,66,3],[94,63,3]])panel(x+smileX,y+smileY,w,3,16)
  panel(91,97,26,4,6)
  panel(91,97,26,3,0)
  panel(54,96,8,8,0)
  panel(56,98,4,4,16)
  panel(54,106,8,1,5)
  panel(46,112,76,2,8)
  // Keyboard
  poly(16,17,138,41,123,117,130,117,136,96,153,17,145)
  poly(5,18,140,95,147,116,132,116,135,95,152,18,144)
  poly(0,21,138,42,125,113,131,94,145)
  for(let row=0;row<4;row++){
    for(let k=0;k<12;k++){
      const x=43+6*k-row*5, y=126+row*3+Math.round(k*.53)
      if(row===3&&k>2&&k<8)continue
      const w=row===3&&k===2?34:4
      poly(16,x,y,x+w,y+Math.round(w*.09),x+w-3,y+2+Math.round(w*.09),x-3,y+2)
    }
  }
  // Mouse
  poly(16,125,143,141,131,151,132,157,137,157,142,143,152,130,150,125,147)
  poly(6,126,144,141,147,156,137,156,141,142,151,130,149,126,147)
  line(135,136,151,140,0);line(142,137,148,133,0)
  // Twinkling pixels
  for(const [x,y,size,phase] of [[23,52,5,0],[168,68,5,2],[140,6,2,1],[32,99,2,3],[183,47,1,1],[16,81,1,0],[65,9,1,2]]){
    const r=size+((Math.floor(frame/9)+phase)%4===0?1:0)
    for(let i=-r;i<=r;i++){
      const w=Math.floor(r/(2+Math.abs(i)*2))
      line(x-w,y+i,x+w,y+i,16)
      line(x+i,y-w,x+i,y+w,16)
    }
  }
}
updateTheme()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = document.querySelector('#motion')
function setPaused(paused) {
  root.classList.toggle('paused',paused)
  motion.title = motion.ariaLabel = paused ? 'Play motion' : 'Pause motion'
  frame=eyeX=eyeY=0
  draw()
}
setPaused(reduced.matches)
reduced.onchange = () => setPaused(reduced.matches)
motion.onclick = () => setPaused(!root.classList.contains('paused'))
setInterval(()=>{
  if(document.hidden || root.classList.contains('paused') || ctx.canvas.getBoundingClientRect().bottom<0)return
  frame++
  if(frame%6===0||[39,40].includes(frame%48))draw()
},110)

const menu = document.querySelector('#menu')
function openMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  menu.textContent=open?'Close':'Menu'
  document.querySelector('#links').classList.toggle('open',open)
}
menu.onclick=()=>openMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
    openMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('nav'))openMenu(false)
})

// Project the cursor into the CRT's pixel grid and limit eye travel inside the bezel.
let cursor=null, pending=false
function trackEyes(){
  if(pending || root.classList.contains('paused')) return
  pending=true
  requestAnimationFrame(()=>{
    pending=false
    if(root.classList.contains('paused'))return
    const box=ctx.canvas.getBoundingClientRect()
    const dx=cursor ? (cursor.clientX-box.left)*200/box.width-85 : 0
    const dy=cursor ? (cursor.clientY-box.top)*168/box.height-56 : 0
    const scale=Math.max(44,Math.hypot(dx,dy))
    const x=Math.round(7*dx/scale), y=Math.round(4*dy/scale)
    if(x===eyeX && y===eyeY)return
    eyeX=x
    eyeY=y
    draw()
  })
}
window.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch')return
  cursor=event
  trackEyes()
})
function centerEyes(){cursor=null;trackEyes()}
document.documentElement.addEventListener('pointerleave',centerEyes)
window.addEventListener('blur',centerEyes)
window.addEventListener('scroll',trackEyes,{passive:true})
window.addEventListener('resize',trackEyes)

const copy=document.querySelector('#copy')
let resetCopy
copy.onclick=async()=>{
  const link=document.querySelector('.email a')
  try{
    await navigator.clipboard.writeText(link.textContent.trim())
    copy.textContent='Copied!'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(link.firstChild)
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent='Email selected'
  }
  clearTimeout(resetCopy)
  resetCopy=setTimeout(()=>copy.textContent='Copy email',2400)
}

// LinkedIn counts both the first and current calendar months.
const tenure = document.querySelector('#tenure')
const [startYear, startMonth] = tenure.previousElementSibling.dateTime.split('-').map(Number)
let tenureTimer
function updateTenure() {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const total = (now.getFullYear() - startYear) * 12 + (currentMonth - startMonth) + 1
  const years = Math.floor(total / 12)
  const months = total % 12
  tenure.textContent = [
    years && years + (years === 1 ? ' yr' : ' yrs'),
    months && months + (months === 1 ? ' mo' : ' mos')
  ].filter(Boolean).join(' ')
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  clearTimeout(tenureTimer)
  tenureTimer = setTimeout(updateTenure, midnight - now)
}
updateTenure()
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateTenure()
})

// Keep audio silent until the browser allows playback.
const soundButton = document.querySelector('#sound')
const AudioEngine = window.AudioContext || window.webkitAudioContext
let audioContext
let soundEnabled = true
try { soundEnabled = localStorage.getItem('sound') !== 'off' } catch {}
function showSoundState() {
  soundButton.setAttribute('aria-pressed', String(soundEnabled))
  soundButton.title = soundEnabled ? 'Mute sound effects' : 'Enable sound effects'
}
if (!AudioEngine) soundButton.hidden = true
showSoundState()

// A brief surface tap followed by a softer, lower impact for switches.
const taps = {
  hover:  [[0,  .038, 510, .004]],
  click:  [[0,  .105, 285, .009]],
  switch: [[0,  .085, 410, .005], [.022, .085, 215, .010]],
  open:   [[0,  .110, 250, .010], [.029, .050, 385, .005]],
  close:  [[0,  .075, 355, .005], [.018, .100, 185, .011]]
}
const samples = new Map()
function tapSample(ctx, name) {
  if (samples.has(name)) return samples.get(name)
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .10), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (const [delay, volume, frequency, decay] of taps[name]) {
    let noise = 0
    const start = Math.round(delay * ctx.sampleRate)
    for (let i = start; i < data.length; i++) {
      const t = (i - start) / ctx.sampleRate
      noise += .38 * (Math.random() * 2 - 1 - noise)
      const texture = noise * 2.5 * Math.exp(-t / (decay * .65))
      const body = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t / decay)
      data[i] += volume * Math.min(1, t / .0005) * (texture + .65 * body)
    }
  }
  samples.set(name, buffer)
  return buffer
}

function enableAudio() {
  if (!soundEnabled || !AudioEngine) return
  try {
    audioContext ??= new AudioEngine()
    if (audioContext.state === 'suspended') audioContext.resume().catch(()=>{})
  } catch { /* Audio may be disabled by browser settings. */ }
}
document.addEventListener('pointerdown', enableAudio, {passive:true})
document.addEventListener('keydown', enableAudio)

function playCue(name) {
  if (!soundEnabled || !audioContext) return
  const source = audioContext.createBufferSource()
  source.buffer = tapSample(audioContext, name)
  source.playbackRate.value = .96 + Math.random() * .08
  source.connect(audioContext.destination)
  source.start()
}

let lastHover = -Infinity
document.addEventListener('pointerover', event => {
  if (!soundEnabled || event.pointerType !== 'mouse' || event.buttons) return
  const control = event.target.closest('a, button, summary')
  if (!control || control.contains(event.relatedTarget)) return
  if (audioContext?.state !== 'running' || event.timeStamp - lastHover < 85) return
  lastHover = event.timeStamp
  playCue('hover')
})

document.addEventListener('click', event => {
  const control = event.target.closest('a, button, summary')
  if (!control || event.defaultPrevented) return
  if (control === soundButton) {
    soundEnabled = !soundEnabled
    try { localStorage.setItem('sound', soundEnabled ? 'on' : 'off') } catch {}
    showSoundState()
    if (!soundEnabled) {
      audioContext?.close().catch(()=>{})
      audioContext = undefined
      return
    }
  }
  enableAudio()
  if (control.matches('summary')) {
    playCue(control.parentElement.open ? 'close' : 'open')
  } else if (control.matches('button') && control !== copy) {
    playCue('switch')
  } else {
    playCue('click')
  }
})
