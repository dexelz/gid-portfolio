import * as T from 'three'

// Horizontal mirror camera. With zero roll, the reflected frame lines up
// with the main frame simply by reversing its vertical texture coordinate.
export function createPipeline(canvas, scene, camera) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance', alpha: false })
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const target = () =>
    new T.WebGLRenderTarget(1, 1, {
      type: hdr ? T.HalfFloatType : T.UnsignedByteType,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    })
  const mirror = target(),
    color = target()
  const reflected = camera.clone()
  const resolution = new T.Vector2()
  const time = { value: 0 }
  const floor = new T.Mesh(
    new T.PlaneGeometry(660, 660),
    new T.ShaderMaterial({
      uniforms: {
        reflection: { value: mirror.texture },
        resolution: { value: resolution },
        time,
        night: { value: 0 },
        contact: { value: new T.Vector3() },
      },
      vertexShader: `
      varying vec3 pos;
      void main(){
        pos = (modelMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.);
      }`,
      fragmentShader: `
      uniform sampler2D reflection;
      uniform vec2 resolution;
      uniform float time;
      uniform vec3 contact;
      uniform float night;
      varying vec3 pos;
      float hash(vec2 p){
        vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=pos.xz;
        float dist=length(pos-cameraPosition);
        vec2 uv=gl_FragCoord.xy/resolution;
        uv.y=1.-uv.y;
        float r=noise(p*vec2(1.7,10.)+vec2(0.,time*.24));
        float w=noise(p*vec2(.5,2.1));
        float m=noise(p*vec2(4.,38.)-vec2(time*.1,0.));
        float rain=noise(p*vec2(.8,8.)-vec2(.2,.52)*time);
        float ripple=smoothstep(.25,.78,w)*smoothstep(.0,.68,rain);
        uv+=vec2(m-.5, r-.5)*(.0005+.006*ripple) + vec2(.001,.003)*(w-.5)+vec2(.0006,.002)*(rain-.5);
        // Vary the roughness across the plaza to break up long reflections.
        float roughness=.24+.54*w+.47*r;
        vec3 reflected=textureLod(reflection,uv,roughness).rgb;
        reflected=mix(reflected,textureLod(reflection,uv,3.8).rgb,.15);
        vec2 grid=abs(fract(p/3.5-.5)-.5)/max(fwidth(p/3.5),vec2(.0001));
        float seam=(1.-smoothstep(.0,.75,min(grid.x,grid.y)))*(1.-smoothstep(10.,28.,dist));
        vec3 base=vec3(.001,.001,.002)+vec3(.0015,.002,.003)*w;
        float patchiness=mix(.47,1.,smoothstep(.05,.81,w*.6+rain*.4));
        vec3 col=base + reflected*vec3(.4,.36,.71)*(.83+.29*r)*patchiness;
        col.gb += vec2(.15,.31)*max(0.,col.r-col.b)*smoothstep(.085,.67,col.r);
        col*=1.-night*.51;
        col*=1.-.33*seam;
        col*=1.-.84*exp(-dot(p-contact.xz,p-contact.xz)*3.1)/(1.+contact.y*3.);
        gl_FragColor=vec4(col,1.);
      }`,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  scene.add(floor)
  const screen = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const post = new T.ShaderMaterial({
    uniforms: { frame: { value: color.texture }, resolution: { value: resolution }, time },
    vertexShader: `
      varying vec2 vUv;
      void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      uniform sampler2D frame;
      uniform vec2 resolution;
      uniform float time;
      varying vec2 vUv;
      vec3 blur(vec2 p,float lod){
        vec2 d=exp2(lod)*.72/resolution;
        vec3 v=textureLod(frame,p,lod).rgb*4.;
        v+=2.*(textureLod(frame,p+vec2(d.x,0.),lod).rgb+textureLod(frame,p-vec2(d.x,0.),lod).rgb+
          textureLod(frame,p+vec2(0.,d.y),lod).rgb+textureLod(frame,p-vec2(0.,d.y),lod).rgb);
        v+=textureLod(frame,p+d,lod).rgb+textureLod(frame,p-d,lod).rgb+
          textureLod(frame,p+vec2(d.x,-d.y),lod).rgb+textureLod(frame,p+vec2(-d.x,d.y),lod).rgb;
        return v/16.;
      }
      void main(){
        vec2 p=vUv,q=p-.5;
        float scale=log2(resolution.y/850.);
        vec2 shift=q*.0018;
        vec3 c=textureLod(frame,p,.0).rgb;
        c.r=textureLod(frame,p+shift,.0).r;
        c.b=textureLod(frame,p-shift,.0).b;
        vec3 glow=.14*blur(p,2.1+scale)+.29*blur(p,4.+scale)+.37*blur(p,5.6+scale);
        float red=max(0.,glow.r-glow.b);
        glow.gb*=.11+.89/(1.+12.*red);
        glow.r*=.43+.57/(1.+6.*red);
        c+=glow*smoothstep(vec3(.002),vec3(.04),glow);
        c+=vec3(.013,.0125,.0118);
        c=pow(max(c,vec3(0.)),vec3(.4545));
        float vignette=1.-.93*smoothstep(.042,.326,dot(q,q));
        c=mix(vec3(.091,.088,.09),c,vignette);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*18.),vec2(.06711,.005837))));
        gl_FragColor=vec4(c+(grain-.5)*.012,1.);
      }`,
  })
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), post))
  function resize(quality = 1) {
    const w = innerWidth,
      h = innerHeight
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(2250000 / (w * h))) * quality
    resolution.set(Math.round(w * ratio), Math.round(h * ratio))
    renderer.setSize(resolution.x, resolution.y, false)
    color.setSize(resolution.x, resolution.y)
    mirror.setSize(Math.round(resolution.x * 0.8), Math.round(resolution.y * 0.8))
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function draw(t, player, tutorial = false, about = false) {
    time.value = t
    floor.material.uniforms.night.value = tutorial ? 1 : 0
    floor.material.uniforms.contact.value.copy(player)
    floor.visible = false
    if (!about) {
      reflected.copy(camera)
      reflected.position.y *= -1
      reflected.rotation.x *= -1
      renderer.setRenderTarget(mirror)
      renderer.render(scene, reflected)
      floor.visible = true
    }
    renderer.setRenderTarget(color)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, flat)
  }
  return { draw, resize, renderer }
}
