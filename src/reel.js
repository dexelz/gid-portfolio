import * as T from 'three'
import { profile, projects } from './portfolio.js'
import { titleCard, paint, technical, random } from './signs.js'
import { sculpture } from './sculpture.js'

function motionPlate() {
  const rand = random(393)
  return paint(1536, 864, (c, w, h) => {
    c.fillStyle = '#fff'
    c.font = 'bold 22px monospace'
    c.letterSpacing = '5px'
    c.fillText('S E R I E S    /    0 1', 242, 219)
    c.font = '195px Anton'
    c.letterSpacing = '-1px'
    c.fillText('01286', 237, 437, 450)
    c.fillStyle = '#cb1125'
    c.fillRect(245, 479, 90, 25)
    c.fillStyle = 'white'
    c.font = 'bold 17px monospace'
    c.letterSpacing = '1px'
    c.fillText(profile.name.toUpperCase() + '  /  CONCEPT', 355, 499)
    c.fillText('V I S O R     T E S T     2 6', 241, 587)
    technical(c, 241, 608, 350, 55, rand)
    c.strokeStyle = '#ffdad8'
    c.beginPath()
    c.moveTo(238, 475)
    c.lineTo(708, 475)
    c.lineTo(947, 119)
    c.stroke()
  })
}

// Render the current project to a texture, then hold the last frame in the
// second buffer during the horizontal signal-tear transition.
export function reel(renderer, photos) {
  const shot = sculpture()
  let active = -1,
    changed = 0,
    lastPaint = -1,
    frameStart = 0
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const target = () => new T.WebGLRenderTarget(1024, 576, { depthBuffer: false })
  let current = target(),
    previous = target()
  const volume = new T.WebGLRenderTarget(960, 540)
  const screen = new T.ShaderMaterial({
    uniforms: {
      imageMap: { value: photos[0] },
      shapeMap: { value: volume.texture },
      card: { value: null },
      plate: { value: motionPlate() },
      feature: { value: 0 },
      clock: { value: 0 },
      study: { value: 0 },
      isStill: { value: 0 },
    },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D imageMap,shapeMap,card,plate;
      uniform float clock,study,isStill,feature;
      varying vec2 vUv;
      float hash(float n){return fract(sin(n*97.98)*17821.742);}
      void main(){
        float t=mod(clock,10.);
        vec2 uv=vUv;
        float cue=smoothstep(.03,1.34,t)-smoothstep(2.44,2.77,t);
        float lane=floor(uv.x*15.);
        float key=step(hash(lane)*.4+.12,cue);
        float roll=1.-smoothstep(.0,.32,abs(t-3.));
        float bend=hash(floor(uv.y*53.)+floor(40.*t));
        vec3 still=texture2D(imageMap,uv).rgb;
        vec3 shape=texture2D(shapeMap,uv).rgb;
        float cut=smoothstep(3.,3.25,t)-smoothstep(7.,7.25,t);
        vec3 col=mix(still,shape,max(study,cut));
        if(t>7.5&&t<9.3&&study<.5){
          vec2 tile=vec2(4.,3.);
          vec2 pos=uv*tile+vec2(-.82*t,.08*t);
          vec3 sampleA=texture2D(imageMap,fract(pos)*.94+.03).rgb;
          vec3 sampleB=texture2D(shapeMap,fract(pos)).rgb;
          float frame=step(.024,fract(pos.x))*step(.042,fract(pos.y));
          col=mix(sampleA,sampleB,step(.56,hash(floor(pos.x)+6.*floor(pos.y))))*frame;
        }
        vec4 type=texture2D(card,uv);
        float label=step(.24,uv.y)*step(uv.y,.82);
        if(label>.5)col*=1.-.55*cue;
        col=mix(col,type.rgb,type.a*mix(1.,key,label));
        if(t>3.18&&t<7.13){
          float arc=length((uv-vec2(.5,.5))*vec2(1.7778,1.));
          float mask=1.-smoothstep(.0012,.003,abs(arc-.31-.02*sin(clock*1.6)));
          col+=.13*mask+step(.9993,fract(uv.x*7.+clock*.15))*.06;
        }
        col+=vec3(.11,.01,.04)*roll*step(.75,bend);
        // The first poster plays a sequence of graphic cuts. All labels and
        // registration marks stay fixed in the surface of the screen.
        if(feature>.5){
          float sec=mod(clock,13.);
          float bar=uv.x+.31*(1.-uv.y);
          float pulse=smoothstep(.35,1.58,sec)-smoothstep(2.94,3.55,sec);
          vec3 red=vec3(.69,.018,.024);
          vec3 light=vec3(.034,.083,.32);
          float metal=smoothstep(.02,.59,still.r);
          vec3 cover=mix(still*.81,vec3(.015,.006,.011)+red*metal*.69,.28);
          if(sec<3.52){
            float gate=step(.02+.075*bend,sec*.57);
            float slice=hash(floor(uv.x*9.));
            float h=step(.38,bar)*step(bar,1.12);
            float slit=step(.06,fract(bar*3.));
            col=cover*(.045+.53*(1.-pulse))*slit+.015*shape;
            col+=red*(1.-h)*slit*(.52-.26*pulse);
            float shutter=step(slice*.55+.08,pulse);
            vec2 titleUV=vec2((uv.x-.5)*1.31+.5,uv.y);
            titleUV.y+=(1.-smoothstep(.0,.68,pulse))*slice*.26;
            vec4 headline=texture2D(card,clamp(titleUV,0.,1.));
            if(label>.5)col=mix(col,headline.rgb,headline.a*shutter);
            col*=gate;
          }else if(sec<6.56){
            col=cover;
            float edge=abs(bar-.51-.12*cos(sec*1.6));
            col+=light*.87*(1.-smoothstep(.001,.0035,edge));
            float rings=length((uv-vec2(.34,.52))*vec2(1.7778,1.));
            col+=vec3(.26)*(1.-smoothstep(.0008,.002,abs(rings-.133)))*step(4.63,sec);
            col+=vec3(.20,.01,.01)*step(.9994,fract(rings*8.-clock*.5));
          }else if(sec<10.35){
            float sweep=clamp((sec-6.56)*2.42,0.,1.);
            float rule=step(bar,1.74*sweep-.09*bend);
            vec3 cool=still.b*vec3(.22,.38,1.28)+still.r*vec3(.12,.014,.026);
            col=mix(cover,cool+.016*shape,rule);
            float stripe=abs(uv.x-uv.y*.37-.327-.017*sin(sec*2.7));
            col+=red*(1.-smoothstep(.001,.006,stripe));
            vec4 ink=texture2D(plate,uv);
            float lines=step(1.-uv.y,clamp((sec-6.98)*2.22,0.,1.));
            col=mix(col,ink.rgb,lines*ink.a);
          }else{
            vec2 poster=vec2(uv.x+uv.y*.18-1.6*sec,uv.y-.18*sec);
            poster*=vec2(4.,3.);
            vec2 cell=fract(poster);
            float id=hash(dot(floor(poster),vec2(8.,3.)));
            vec3 alternate=texture2D(imageMap,cell).rgb;
            vec3 faceted=texture2D(shapeMap,cell).rgb;
            col=mix(alternate,faceted+alternate*.15,step(.47,id));
            col=mix(col,col.bgr,step(.74,id))*step(.02,cell.x)*step(.03,cell.y);
            col*=1.-smoothstep(12.55,13.,sec);
          }
          if(label<.5)col=mix(col,type.rgb,type.a);
          col*=.94+.06*cos(uv.y*970.);
        }
        gl_FragColor=vec4(mix(col,still,isStill),1.);
      }`,
  })
  const geometry = new T.PlaneGeometry(2, 2)
  scene.add(new T.Mesh(geometry, screen))
  const display = new T.ShaderMaterial({
    uniforms: {
      nextFrame: { value: current.texture },
      lastFrame: { value: previous.texture },
      progress: { value: 1 },
      clock: { value: 0 },
      direction: { value: 1 },
      power: { value: 1 },
    },
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D nextFrame,lastFrame;
      uniform float progress,clock,direction,power;
      float hash(float n){return fract(sin(n*87.13)*47123.54);}
      void main(){
        vec2 uv=vUv;
        vec3 col=texture2D(nextFrame,uv).rgb;
        if(progress<1.){
          float edge=sin(progress*3.14159);
          float slice=hash(floor(uv.y*165.)+floor(clock*32.));
          float coarse=hash(floor(uv.y*24.)+floor(clock*18.));
          float tear=(.064*(slice-.5)+.013*sin(uv.y*123.+clock*34.)+.1*(coarse-.5))*edge;
          float shift=direction*pow(progress,1.77);
          vec2 oldUV=uv+vec2(tear-shift,0.);
          vec3 old=texture2D(lastFrame,oldUV).rgb;
          old.r=texture2D(lastFrame,oldUV+vec2(tear*.21,0.)).r;
          old.b=texture2D(lastFrame,oldUV-vec2(tear*.21,0.)).b;
          float dissolve=step(0.,oldUV.x)*step(oldUV.x,1.)*step(progress*.98,slice+.22);
          col=mix(col,old,dissolve);
        }
        gl_FragColor=vec4(col*power,1.);
      }`,
  })
  let visible = false
  function update(t, index, power, reduced) {
    if (power === 0) {
      visible = false
      display.uniforms.power.value = 0
      return
    }
    if (!visible) {
      visible = true
      frameStart = t
    }
    const uniforms = display.uniforms
    if (active !== index) {
      const first = active < 0
      uniforms.direction.value =
        (index - active + projects.length) % projects.length === projects.length - 1 ? -1 : 1
      active = index
      changed = first || reduced ? t - 1 : t
      frameStart = t
      ;[previous, current] = [current, previous]
      uniforms.lastFrame.value = previous.texture
      uniforms.nextFrame.value = current.texture
      screen.uniforms.card.value?.dispose()
      screen.uniforms.card.value = titleCard(projects[index], index)
      screen.uniforms.imageMap.value = photos[index] || photos[0]
      screen.uniforms.study.value = projects[index].study ? 1 : 0
      screen.uniforms.feature.value = index === 0 ? 1 : 0
      screen.uniforms.isStill.value = reduced ? 1 : 0
      lastPaint = -1
    }
    uniforms.clock.value = t
    uniforms.progress.value = Math.min(1, (t - changed) / 0.71)
    uniforms.power.value = power
    if (t - lastPaint < 0.032) return
    lastPaint = t
    const clock = t - frameStart + (index === 0 ? 0.08 : 0.68)
    screen.uniforms.clock.value = clock
    const original = renderer.getRenderTarget()
    if (!reduced && (projects[index].study || index === 0 || clock % 10 > 2.91)) {
      renderer.setRenderTarget(volume)
      shot(renderer, index, clock, index === 0 ? 0.85 : 0)
    }
    renderer.setRenderTarget(current)
    renderer.render(scene, camera)
    renderer.setRenderTarget(original)
  }
  return { display, update }
}
