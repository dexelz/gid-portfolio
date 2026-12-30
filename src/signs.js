import * as T from 'three'
import { profile } from './portfolio.js'

export function random(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function stripes(c, x, y, w, h, color) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.strokeStyle = color
  c.lineWidth = 12
  for (let i = 0; i < w + h; i += 28) {
    c.beginPath()
    c.moveTo(x + i, y)
    c.lineTo(x + i - h, y + h)
    c.stroke()
  }
  c.restore()
}

function barcode(c, x, y, w, h, rand) {
  for (let i = 0; i < w; i += 6) {
    if (rand() < 0.52) c.fillRect(x + i, y, rand() * 3 + 1, h)
  }
}

export function technical(c, x, y, w, h, rand) {
  c.save()
  for (let j = y; j < y + h; j += 12) {
    c.globalAlpha = 0.4 + 0.6 * rand()
    for (let i = x; i < x + w; i += 6) {
      if (rand() < 0.51) c.fillRect(i, j, rand() * 5 + 1, 4)
    }
  }
  c.restore()
}

// Small emissive displays are canvas textures, so changing the handle
// updates the 3D signs as well as the page.
export function marquee() {
  const rand = random(5)
  return paint(1200, 440, (c, w, h) => {
    c.fillStyle = '#0a181a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = '#abfaff'
    c.lineWidth = 2
    c.strokeStyle = '#82b9c277'
    c.strokeRect(4, 4, w - 8, h - 8)
    c.strokeStyle = '#c2fbff'
    c.font = 'bold 34px monospace'
    c.fillText('サイバースペース', 30, 52)
    c.font = 'bold 72px sans-serif'
    c.fillText('超 電 脳', 803, 84)
    c.font = '22px monospace'
    c.fillText('S / 026', 32, 130)
    technical(c, 30, 158, 240, 102, rand)
    technical(c, 329, 15, 123, 80, rand)
    technical(c, 678, 32, 80, 30, rand)
    technical(c, 920, 141, 230, 200, rand)
    stripes(c, 1080, 6, 114, 106, '#e1ff52')
    stripes(c, 6, 322, 114, 112, '#ffb341')
    c.lineWidth = 7
    c.strokeRect(492, 152, 119, 119)
    c.font = '900 48px Arial'
    c.fillText(profile.name.toUpperCase(), 506, 228, 90)
    c.save()
    c.transform(1, 0, -0.28, 1, 0, 0)
    c.font = '1000 52px Arial'
    c.fillText('CYBER', 709, 202)
    c.fillText('CITY', 710, 253)
    c.fillRect(707, 152, 185, 6)
    c.fillRect(707, 262, 185, 6)
    c.restore()
    c.beginPath()
    c.arc(378, 207, 54, 0, Math.PI * 2)
    c.stroke()
    for (const i of [-1, 1]) {
      c.beginPath()
      c.ellipse(378, 207, 27, 54, i * 0.6, 0, Math.PI * 2)
      c.stroke()
      c.fillRect(322, 207 + i * 14, 112, 4)
    }
    c.font = 'bold 19px monospace'
    c.fillText('●  NETWORK ONLINE    /    DIGITAL TERRITORY    /    JP — 01', 305, 349)
    technical(c, 305, 370, 545, 22, rand)
    c.fillRect(305, 405, 550, 15)
    c.fillRect(421, 405, 401, 16)
    c.fillRect(926, 376, 208, 3)
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.arc(161 + i * 25, 355, 11, 0, Math.PI * 2)
      c.stroke()
    }
  })
}

export function ad(title, color, vertical = false, index = 0) {
  const rand = random(index + 21)
  return paint(vertical ? 320 : 720, vertical ? 904 : 310, (c, w, h) => {
    c.fillStyle = '#0c0b18'
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = color
    c.lineWidth = 2
    if (index % 3) c.strokeRect(6, 6, w - 12, h - 12)
    c.font = 'bold 17px monospace'
    c.fillText('S P E C T R A   ///   0' + index, 22, 36)
    c.textAlign = 'center'
    if (vertical) {
      stripes(c, 20, 56, 280, 30, color)
      c.font = '900 122px sans-serif'
      const letters = Array.from(title)
      letters.forEach((v, i) => c.fillText(v, w / 2, 179 + i * 126))
      if (letters.length < 5) technical(c, 24, 584, w - 48, 140, rand)
      barcode(c, 30, 752, w - 60, 48, rand)
      technical(c, 30, 819, w - 60, 48, rand)
    } else {
      barcode(c, 498, 20, 190, 20, rand)
      if (index % 2) {
        c.transform(1, 0, -0.29, 1, 0, 0)
        c.font = 'italic 900 138px Arial'
        c.fillText(title, w / 2 + 45, 206, w - 100)
        c.fillRect(90, 148, w - 94, 5)
        c.fillStyle = '#0c0b18'
        c.fillRect(85, 163, w - 90, 8)
      } else {
        c.font = '96px Anton'
        c.fillText(title, w / 2, 191, w - 75)
      }
      c.font = '22px monospace'
      c.fillText('デジタル   /   ' + String(index).padStart(3, '0') + '   FUTURE SOUND', w / 2 + 20, 264)
    }
    for (let i = 0; i < 10; i++) c.fillRect(w - 16, 16 + i * 13, 6, 6)
    for (let i = 0; i < h; i += 6) {
      c.fillStyle = '#0304167a'
      c.fillRect(0, i, w, 2)
    }
  })
}

export function towerAd(bitmap, color) {
  const rand = random(31)
  return paint(520, 1150, (c, w, h) => {
    c.fillStyle = '#0c0d19'
    c.fillRect(0, 0, w, h)
    c.filter = 'saturate(.6) contrast(1.35) brightness(1.62)'
    c.drawImage(bitmap, bitmap.width * 0.39, 0, bitmap.width * 0.48, bitmap.height, 56, 22, 445, 622)
    c.drawImage(bitmap, 0, bitmap.height * 0.29, bitmap.width * 0.86, bitmap.height * 0.59, 78, 770, 376, 336)
    c.filter = 'none'
    c.globalCompositeOperation = 'screen'
    c.fillStyle = c.strokeStyle = color
    c.globalAlpha = 0.35
    c.fillRect(75, 0, w - 75, h)
    c.globalAlpha = 1
    c.font = '86px Anton'
    c.fillText('SIGNAL  /  08', 62, 744, 400)
    c.fillStyle = '#fff'
    barcode(c, 320, 73, 170, 54, rand)
    technical(c, 21, 154, 96, 431, rand)
    for (let i = 0; i < 15; i++) c.fillRect(10, 21 + 73 * i, rand() * 105 + 12, 3)
    stripes(c, 0, 820, 108, 224, '#9b93ff')
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 32; i++) {
      c.fillStyle = rand() < 0.75 ? '#070811' : '#fff4'
      c.fillRect(rand() * 112, rand() * h, rand() * w + 130, rand() * 12 + 3)
    }
    c.fillStyle = '#0908138c'
    for (let i = 0; i < h; i += 6) c.fillRect(0, i, w, 2)
  })
}

export function titleCard(entry, index) {
  return paint(1536, 864, (c, w, h) => {
    const shade = c.createLinearGradient(0, 0, w, 0)
    shade.addColorStop(0, '#0303138c')
    shade.addColorStop(1, '#02040a00')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'white'
    c.font = 'bold 20px monospace'
    c.fillText(profile.name.toUpperCase() + '     /     ' + String(index + 1).padStart(2, '0'), 44, 56)
    c.fillText('◉   ' + entry.category.toUpperCase(), 44, h - 42)
    c.textAlign = 'center'
    c.font = '298px Anton'
    c.letterSpacing = '-8px'
    c.fillText(entry.title.toUpperCase(), w / 2, h * 0.61, w * 0.74)
    c.letterSpacing = '5px'
    c.font = '20px monospace'
    c.fillText('S E L E C T E D    W O R K S', w / 2, h * 0.69)
    c.fillRect(w - 109, h - 82, 70, 44)
    c.fillStyle = 'black'
    c.font = 'bold 30px monospace'
    c.fillText('↗', w - 72, h - 50)
  })
}

export function billboard(entry, index, photo) {
  photo.colorSpace = T.SRGBColorSpace
  const aspect = photo.image.width / photo.image.height
  return new T.ShaderMaterial({
    uniforms: {
      photo: { value: photo },
      card: { value: titleCard(entry, index) },
      crop: { value: new T.Vector2(Math.min(1, 16 / 9 / aspect), Math.min(1, (aspect * 9) / 16)) },
      intensity: { value: 1 },
      time: { value: 0 },
      focus: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D photo, card;
      uniform float intensity, time, focus;
      uniform vec2 crop;
      float hash(float p){return fract(sin(p*77.63)*3874.45);}
      void main(){
        float clock=mod(time,9.);
        float fade=smoothstep(4.,4.5,clock)-smoothstep(8.35,8.85,clock);
        float reveal=max(focus,fade);
        float split=sin(reveal*3.14159);
        float id=floor(vUv.y*52.)+floor(time*17.)*217.;
        vec2 st=vUv;
        st.x+=split*step(.76,hash(id))*(hash(id+1.)-.5)*.24;
        vec3 base=texture2D(photo,(st-.5)*crop+.5).rgb;
        vec4 type=texture2D(card,st);
        vec3 col=mix(base,type.rgb,type.a*(1.-reveal));
        float band=1.-smoothstep(0.,.03,abs(st.y-fract(time*.21)));
        col+=band*vec3(.007,.009,.012);
        gl_FragColor=vec4(col*intensity,1.);
      }`,
  })
}

export function windowMap(seed) {
  const rand = random(seed)
  return paint(320, 768, (c, w, h) => {
    c.fillStyle = '#0a0a13'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = rand() < 0.5 ? '#131322' : '#0e0e1e'
      c.fillRect(rand() * w, 0, rand() * 60, h)
    }
    for (let i = 0; i < 38; i++) {
      for (let j = 0; j < 20; j++) {
        c.fillStyle = rand() < 0.02 ? '#c9ddff' : rand() < 0.23 ? '#433764' : '#18192e'
        c.fillRect(j * 16 + 1, i * 20 + 3, rand() * 12 + 3, rand() * 7 + 1)
      }
      if (rand() < 0.21) {
        c.fillStyle = rand() < 0.5 ? '#455b99' : '#542950'
        c.fillRect(0, i * 20, w, 2)
      }
    }
  })
}
