import * as T from 'three'
import { paint, random, technical } from './signs.js'
import { profile } from './portfolio.js'

// Different depths for the freestanding boards, the back of the square and
// the roof signs keep the perspective moving when the camera orbits.
function dashboard(title, subtitle, seed, tint) {
  const rand = random(seed)
  return paint(512, 684, (c, w, h) => {
    c.fillStyle = '#0a0e12'
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = tint
    c.lineWidth = 3
    c.font = 'bold 34px monospace'
    c.fillText('///    ' + profile.name.toUpperCase() + '     ' + seed, 16, 34, w - 26)
    c.fillRect(15, 48, w - 30, 4)
    c.font = '1000 91px Arial'
    c.fillText(title, 12, 152, w - 24)
    c.font = 'bold 24px monospace'
    c.fillText(subtitle, 18, 195, w - 40)
    c.fillRect(14, 206, w - 28, 3)
    for (let i = 0; i < 4; i++) {
      const left = 18 + i * 119
      c.globalAlpha = 0.5 + rand() * 0.45
      technical(c, left, 219, 106, 82, rand)
      c.fillRect(left, 313, 89, 6)
    }
    c.globalAlpha = 0.53
    c.strokeRect(19, 341, 475, 315)
    c.font = 'bold 28px Arial'
    c.fillText('N° ' + seed + '   /   ' + subtitle.slice(0, 14), 34, 384, 420)
    for (let i = 0; i < 15; i++) {
      c.globalAlpha = 0.09 + rand() ** 3 * 0.9
      c.fillRect(42, 407 + i * 15, 45 + rand() * 120, 6)
      c.fillRect(252, 407 + i * 15, 30 + rand() * 180, 7)
      c.fillRect(465, 407 + i * 15, 10, 9)
    }
    c.fillRect(76, 510, 108, 22)
  })
}

function arrayPanel() {
  const rand = random(121)
  return paint(460, 614, (c, w, h) => {
    c.fillStyle = '#111421'
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = '#cdecff'
    c.lineWidth = 5
    c.strokeRect(4, 4, w - 8, h - 8)
    c.font = 'bold 44px monospace'
    c.fillText('SAVE DATA', 26, 60, 395)
    c.fillText('SERIES  23', 26, 104, 355)
    c.fillText('ONLINE', 26, 152)
    c.fillRect(22, 169, 388, 4)
    for (let i = 0; i < 10; i++) {
      c.globalAlpha = 0.28 + rand() * 0.64
      c.fillRect(18, 193 + i * 40, 32 + 220 * rand(), 7)
      c.fillRect(312, 192 + i * 40, 52 + 80 * rand(), 12)
      technical(c, 20, 206 + i * 40, 394, 12, rand)
    }
  })
}
function rooftop() {
  return paint(632, 435, (c, w, h) => {
    c.fillStyle = '#090c15'
    c.fillRect(0, 0, w, h)
    c.translate(300, 215)
    c.rotate(-0.43)
    c.fillStyle = c.strokeStyle = '#c6dcff'
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side * 148, 0)
      c.scale(0.72, 1)
      c.lineWidth = 4
      for (let d = -3; d <= 3; d++) {
        c.beginPath()
        c.ellipse(0, 0, 157, Math.abs(22 + d * 45), 0, 0, 2 * Math.PI)
        c.stroke()
        c.beginPath()
        c.ellipse(0, 0, Math.abs(22 + d * 45), 158, 0, 0, 2 * Math.PI)
        c.stroke()
      }
      c.fillStyle = '#92aeef'
      c.fillRect(-161, -49, 322, 98)
      c.fillStyle = '#111725'
      c.font = '82px Anton'
      c.fillText(side > 0 ? 'NIGHT' : 'CITY', -142, 35, 285)
      c.restore()
    }
    c.fillRect(-294, -3, 574, 5)
  })
}
function tower(photo, seed, color) {
  const rand = random(seed)
  return paint(624, 1080, (c, w, h) => {
    c.fillStyle = '#080916'
    c.fillRect(0, 0, w, h)
    c.filter = 'saturate(.6) contrast(1.38) brightness(1.25)'
    for (let i = 0; i < 12; i++) {
      const dx = rand() * w * 0.78,
        dy = rand() * 1010
      const len = 90 + rand() * 360
      c.drawImage(
        photo,
        rand() * photo.width * 0.63,
        rand() * photo.height * 0.66,
        photo.width * 0.33,
        photo.height * 0.29,
        dx,
        dy,
        len,
        90 + rand() * 190,
      )
    }
    c.filter = 'none'
    c.fillStyle = '#07061291'
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'screen'
    for (let i = 0; i < 105; i++) {
      const x = rand() * w,
        y = rand() * h
      c.fillStyle = rand() < 0.24 ? '#fff' : color
      c.globalAlpha = 0.08 + rand() ** 3 * 0.94
      if (i % 4 === 0) technical(c, x, y, 40 + 115 * rand(), 33 + 64 * rand(), rand)
      else if (i % 5 === 0) c.fillRect(x, y, rand() * 44 + 6, rand() * 160)
      else if (i % 3) c.fillRect(x, y, rand() * 9 + 2, rand() * 120)
      else c.fillRect(x, y, 17 + rand() * 132, rand() * 24 + 1)
    }
    c.fillStyle = color
    c.globalAlpha = 0.9
    for (let y = 680; y < 990; y += 19) c.fillRect(16, y, rand() * 176, 10)
    c.fillStyle = '#fff'
    c.fillRect(9, 8, 105, 6)
    c.fillRect(9, 41, 97, 5)
    c.font = 'bold 42px monospace'
    c.fillText('電 脳       01', 44, 808, 408)
    const pulse = c.createRadialGradient(99, 760, 26, 99, 760, 208)
    pulse.addColorStop(0, color)
    pulse.addColorStop(1, '#00000000')
    c.fillStyle = pulse
    c.globalAlpha = 0.55
    c.fillRect(0, 530, 350, 460)
  })
}

function cornerAd(text, ink, outline = false) {
  const rand = random(84)
  return paint(720, 303, (c, w, h) => {
    c.fillStyle = '#090b12'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = ink
    c.lineWidth = 3
    if (outline) c.strokeRect(8, 10, 703, 282)
    c.fillStyle = ink
    for (let i = 0; i < 4; i++) c.fillRect(i % 2 ? 682 : 14, i < 2 ? 14 : 271, 24, 16)
    c.transform(1, 0, -0.27, 1, 0, 0)
    c.font = 'italic 1000 136px Arial'
    c.fillText(text, 130, 202, 505)
    c.fillRect(139, 103, 432, 4)
    c.fillStyle = '#080811'
    c.fillRect(120, 158, 509, 10)
    c.fillStyle = ink
    technical(c, 158, 216, 374, 19, rand)
  })
}
function chevron() {
  return paint(92, 112, (c) => {
    c.strokeStyle = '#ff5949'
    c.lineWidth = 17
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      c.moveTo(11, 10 + i * 47)
      c.lineTo(46, 45 + i * 47)
      c.lineTo(80, 10 + i * 47)
      c.stroke()
    }
  })
}
function street(tint, text) {
  const rand = random(17)
  return paint(440, 824, (c, w, h) => {
    c.fillStyle = '#0c0b17'
    c.fillRect(0, 0, w, h)
    c.fillStyle = tint
    c.font = 'bold 66px sans-serif'
    c.fillText(text, 12, 105, 411)
    c.font = '29px monospace'
    c.fillText('第23号  /  CITY FM', 14, 153)
    c.fillRect(13, 185, 281, 6)
    for (let i = 0; i < 4; i++) {
      technical(c, 14 + 109 * i, 228, 92, 510, rand)
      c.fillRect(21 + 109 * i, 201, 97, 9)
    }
    c.fillRect(416, 17, 14, 753)
  })
}
const vs = `varying vec2 v;void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const fs = `
  varying vec2 v;
  uniform sampler2D ink;
  uniform float t,gain,seed,distort;
  float hash(float a){return fract(sin(a*32.719)*6583.42);}
  void main(){
    float phase=mod(t+seed*3.153,6.85);
    float hit=distort*max(0.,1.-abs(phase-3.1)*2.65);
    float row=floor(v.y*98.);
    float stagger=hash(row+floor(t*19.)*91.);
    vec2 p=v;
    p.x+=hit*(stagger-.5)*.081;
    vec3 col=texture2D(ink,p).rgb;
    if(hit>0.){
      col.r=texture2D(ink,p+vec2(hit*.02,0.)).r;
      col.b=texture2D(ink,p-vec2(hit*.024,0.)).b;
      col*=1.-hit*step(.74,stagger);
    }
    float led=.81+.19*sin(p.y*720.+t*4.);
    float pass=1.-smoothstep(.0,.11,abs(p.y-fract(t*.29+seed*.83)));
    gl_FragColor=vec4(col*gain*(led+.27*pass),1.);
  }`

export function district(scene, images) {
  const plane = new T.PlaneGeometry()
  const signs = []
  const clock = { value: 0 }
  // A 1440-by-900 elevation projected onto the individual board planes.
  // Reference coordinates are converted to real geometry once, at setup.
  function add(map, x, y, w, h, z, turn, level, night = 0, distort = 0.35) {
    const material = new T.ShaderMaterial({
      vertexShader: vs,
      fragmentShader: fs,
      uniforms: {
        ink: { value: map },
        gain: { value: 0 },
        t: clock,
        seed: { value: signs.length },
        distort: { value: distort },
      },
    })
    const screen = new T.Mesh(plane, material)
    const meters = z / 864
    screen.position.set((x - 720) * meters, 0.78 + (465 - y) * meters, 10 - z)
    screen.scale.set(
      (w * meters) / Math.max(0.5, Math.abs(Math.cos(turn) - ((x - 720) / 864) * Math.sin(turn))),
      h * meters,
      1,
    )
    screen.rotation.y = turn
    scene.add(screen)
    signs.push({ material, level, night })
    return screen
  }
  const ad = tower(images[1]?.image || images[0].image, 16, '#b069ff')
  const blue = tower(images[2]?.image || images[0].image, 32, '#597adf')
  const red = tower(images[0].image, 29, '#c24af1')
  const arrow = chevron()
  const roof = rooftop()
  add(ad, 550, 151, 178, 244, 56, 0.02, 4.6)
  add(blue, 520, 382, 71, 151, 50, 0.0, 2.4)
  add(street('#dfefff', '夜行列車'), 363, 323, 38, 151, 49, 1.36, 1.95)
  add(red, 270, 190, 115, 89, 54, 1.32, 3.8)
  add(street('#6098fe', 'ネオン街'), 348, 247, 90, 54, 49, 1.13, 3.7)
  add(ad, 394, 332, 17, 125, 47, 1.41, 4.4)
  add(street('#ad92ff', '深夜ラジオ'), 425, 438, 53, 28, 47, 0.23, 1.12)
  add(cornerAd('DREAM', '#c5f6ff', true), 244, 431, 150, 62, 47, 0.02, 1.4, 0.15, 1)
  add(arrow, 165, 422, 24, 28, 46, 0.36, 4, 0.26)
  add(dashboard('IMPACT', '# ARCHIVE 01', 21, '#ad9bff'), 510, 440, 53, 36, 46, 0, 3.8)
  add(dashboard('USER FONT', '  2.0   /   STUDIO', 18, '#bcf7ff'), 921, 398, 69, 121, 44, -0.04, 1.21)
  add(dashboard('VIRTUAL', 'NETWORK  /  012', 37, '#c7ffff'), 1018, 389, 97, 147, 45, -0.03, 3.2)
  add(dashboard('メタバース', 'デジタル・アーカイブ', 36, '#efffff'), 1126, 388, 128, 154, 46, -0.01, 1.35)
  add(arrayPanel(), 1105, 403, 83, 110, 44, -0.01, 1.06, 0, 0.96)
  add(street('#bbecff', 'デザイン'), 1009, 308, 15, 51, 48, -1.45, 1.41)
  add(blue, 1195, 334, 74, 158, 47, -1.34, 4.05, 0.13)
  add(red, 1238, 351, 62, 195, 46, -1.14, 3.3, 0.08)
  add(roof, 1230, 218, 101, 74, 46, -0.89, 3.15)
  add(arrow, 1293, 291, 24, 31, 53, -0.63, 3.24, 0.26)
  add(cornerAd('超高速', '#ffe333'), 1259, 415, 117, 43, 42, -0.15, 1.53, 0.39, 1)
  add(red, 1424, 407, 58, 98, 48, 0.09, 1.19, 0.25)
  add(blue, 1516, 380, 116, 175, 54, -0.27, 1.71)
  add(dashboard('ZONE', 'CITY 02', 51, '#62bfcd'), 27, 401, 96, 152, 52, 0.16, 0.29, 0.12)
  add(red, 55, 195, 91, 92, 57, 0.48, 0.53, 0.16)
  add(ad, 1658, 305, 189, 193, 51, -0.61, 1.96)
  add(roof, 1755, 155, 177, 142, 54, -0.42, 1.18)
  add(blue, -200, 273, 158, 206, 53, 0.42, 1.86)
  add(street('#ffc7ed', 'ナイト'), -68, 434, 62, 116, 41, 0.25, 1.5)
  // Soft atmospheric scattering around the lit faces of the towers.
  const aura = paint(192, 192, (c) => {
    const g = c.createRadialGradient(96, 96, 0, 96, 96, 96)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.33, '#ffffff8c')
    g.addColorStop(0.72, '#ffffff1d')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 192, 192)
  })
  const haze = [
    [438, 265, 641, 526, 0x9238ef, 0.044],
    [291, 196, 460, 410, 0xf11478, 0.056],
    [1037, 348, 650, 508, 0x5afaff, 0.044],
    [1250, 280, 487, 415, 0xab7cff, 0.033],
    [753, 184, 584, 475, 0x56eec0, 0.027],
    [520, 345, 164, 335, 0x8364ff, 0.028],
  ].map(([x, y, w, h, tint, strength]) => {
    const mat = new T.SpriteMaterial({
      map: aura,
      color: tint,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    })
    const sprite = new T.Sprite(mat)
    sprite.scale.set(w / 24, h / 24, 1)
    sprite.position.set((x - 720) / 24, 0.78 + (465 - y) / 24, -26)
    scene.add(sprite)
    return { mat, strength }
  })
  return (time, fade, blend) => {
    clock.value = time
    for (const { mat, strength } of haze) mat.opacity = strength * fade * (1 - 0.76 * blend)
    for (const { material, level, night } of signs) {
      material.uniforms.gain.value = level * (night + (1 - night) * fade) * (1 - 0.992 * blend)
    }
  }
}
