import * as T from 'three'
import { projects } from './portfolio.js'
import { titleCard } from './signs.js'
import { sculpture } from './sculpture.js'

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
      clock: { value: 0 },
      study: { value: 0 },
      isStill: { value: 0 },
    },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D imageMap,shapeMap,card;
      uniform float clock,study,isStill;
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
          float tear=(.16*(slice-.5)+.058*sin(uv.y*123.+clock*34.)+.2*(coarse-.5))*edge;
          float shift=direction*smoothstep(.12,1.,progress);
          vec2 oldUV=uv+vec2(tear-shift,0.);
          vec3 old=texture2D(lastFrame,oldUV).rgb;
          old.r=texture2D(lastFrame,oldUV+vec2(tear*.21,0.)).r;
          old.b=texture2D(lastFrame,oldUV-vec2(tear*.21,0.)).b;
          float dissolve=step(0.,oldUV.x)*step(oldUV.x,1.)*step(progress*.83,slice+.16);
          col=mix(col,old,dissolve);
        }
        gl_FragColor=vec4(col*power,1.);
      }`,
  })
  function update(t, index, power, reduced) {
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
      screen.uniforms.isStill.value = reduced ? 1 : 0
      lastPaint = -1
    }
    uniforms.clock.value = t
    uniforms.progress.value = Math.min(1, (t - changed) / 0.71)
    uniforms.power.value = power
    if (t - lastPaint < 0.032) return
    lastPaint = t
    const clock = t - frameStart + 0.68
    screen.uniforms.clock.value = clock
    const original = renderer.getRenderTarget()
    if (projects[index].study || clock % 10 > 2.91) {
      renderer.setRenderTarget(volume)
      shot(renderer, index, clock, index === 0 ? 0.85 : 0)
    }
    renderer.setRenderTarget(current)
    renderer.render(scene, camera)
    renderer.setRenderTarget(original)
  }
  return { display, update }
}
