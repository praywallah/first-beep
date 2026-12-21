import * as T from 'three';
// Paired screen-space depth samples cancel out on flat tilted surfaces.
// Keep a direct rendering path for WebGL contexts without multisample depth.
export function depthPass(renderer){
 const target = new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:Math.min(4,renderer.capabilities.maxSamples)});
 const uniforms={ink:{value:target.texture},zbuffer:{value:target.depthTexture},texel:{value:new T.Vector2()},world:{value:1}};
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 st; void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
    varying vec2 st;
    uniform sampler2D ink,zbuffer;
    uniform vec2 texel;
    uniform float world;
    float sampleD(vec2 pos){return texture2D(zbuffer,pos).x*79.9;}
    float horizon(float dz, float len){
      float a=dz/max(len,.001);
      return a*inversesqrt(1.+a*a)*(1.-smoothstep(.15,.83,abs(dz)));
    }
    void main(){
      vec4 c=texture2D(ink,st);
      if(c.a<.001){gl_FragColor=vec4(0.);return;}
      float z=sampleD(st);
      float ao=0.;
      if(z<75.){
        float phi=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*3.14159;
        vec2 d=vec2(cos(phi),sin(phi));
        for(int i=0;i<10;i++){
          float r=(1.25+float(i*i)*.31)*clamp(7.5/world,.65,1.8);
          vec2 off=d*texel*r;
          float a=horizon(z-sampleD(st+off),r*world*texel.y);
          float b=horizon(z-sampleD(st-off),r*world*texel.y);
          ao+=max(0.,a+b-.05);
          d=mat2(-.73737,.67549,-.67549,-.73737)*d;
        }
      }
      vec3 rgb=c.rgb/c.a;
      rgb*=exp(-.094*ao);
      rgb=mix(rgb, rgb*vec3(1.09,1.08,1.06), smoothstep(.5,.95,rgb.r));
      rgb=clamp((rgb-.13)*1.055+.13,0.,1.);
      gl_FragColor=vec4(rgb,c.a);
      #include <colorspace_fragment>
      gl_FragColor.rgb*=c.a;
    }`
 }));
 const pass=new T.Scene(), flat=new T.Camera();plane.frustumCulled=false;pass.add(plane);
 return (scene,camera,scale)=>{
  const w=renderer.domElement.width,h=renderer.domElement.height;
  target.setSize(w,h);uniforms.texel.value.set(1/w,1/h);uniforms.world.value=scale;
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(pass,flat)
 }
}
