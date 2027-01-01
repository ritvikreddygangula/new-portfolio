import * as THREE from "three";
import { ISLES } from "./plan";

// How far a point is from the nearest island, in the same shapes the ground is built from.
const SHORE = Object.values(ISLES)
  .map(([x, z, a, b, r]) => `d=min(d,box(p,vec2(${[x, z]}),vec2(${[a - r, b - r].map((n) => n.toFixed(2))}))-${r.toFixed(2)});`)
  .join("");

const NOISE = `
float th(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float tn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(th(i),th(i+vec3(1,0,0)),f.x),mix(th(i+vec3(0,1,0)),th(i+vec3(1,1,0)),f.x),f.y),mix(mix(th(i+vec3(0,0,1)),th(i+vec3(1,0,1)),f.x),mix(th(i+vec3(0,1,1)),th(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

/** Painted plaster: vertex colour with a little mottling, like limewash. */
export function solidMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, shadowSide: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vAt;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vAt;${NOISE}`)
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\nfloat q=tn(vAt*1.7)*.6+tn(vAt*6.)*.28+tn(vAt*22.)*.12;diffuseColor.rgb*=.9+.2*q;",
      );
  };
  return m;
}

/** Sea: turquoise shallows that follow the quay, foam, a rippled mirror, and a fade into the page. */
export function waterMaterial(mirror: THREE.Texture, paper: THREE.Color) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      tMirror: { value: mirror },
      uMirror: { value: new THREE.Matrix4() },
      uTime: { value: 0 },
      uNight: { value: 0 },
      uPaper: { value: paper },
      uDeep: { value: new THREE.Color() },
      uShallow: { value: new THREE.Color() },
    },
    vertexShader: `varying vec3 vAt;varying vec4 vM;uniform mat4 uMirror;
      void main(){vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;vM=uMirror*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 vAt;varying vec4 vM;uniform sampler2D tMirror;uniform float uTime,uNight;uniform vec3 uPaper,uDeep,uShallow;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float box(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
      float shore(vec2 p){float d=1e3;${SHORE}return d;}
      void main(){
        vec2 p=vAt.xz;
        float a=n(p*vec2(.9,1.6)+uTime*.25),b=n(p*vec2(2.3,3.4)-uTime*.35),r=(a-.5)*.7+(b-.5)*.4;
        float d=shore(p);
        vec3 c=mix(uShallow,uDeep,smoothstep(0.,6.5,d+r*2.));
        c=mix(c,texture2D(tMirror,vM.xy/vM.w+vec2(r*.012,r*.02)).rgb,.34*smoothstep(30.,4.,d));
        float glint=smoothstep(.64,.88,n(p*vec2(1.2,4.)+vec2(uTime*.3,uTime*.12)))*smoothstep(.45,.8,n(p*.35+4.));
        c+=glint*mix(vec3(.13,.11,.07),vec3(.05,.07,.1),uNight);
        float foam=smoothstep(.16,.02,abs(fract(d*.62-uTime*.11+r*.5)-.5))*smoothstep(1.9,.1,d)*(.55+.6*a);
        c=mix(c,vec3(1.,.98,.93)*mix(1.,.5,uNight),clamp(foam*.5+smoothstep(.16,0.,d+r*.12)*.5,0.,1.));
        float far=smoothstep(8.,33.,length(max(abs(p-vec2(6.,1.))-vec2(15.,17.),0.)));
        gl_FragColor=vec4(mix(c,uPaper,far),1.);
        #include <colorspace_fragment>
      }`,
  });
  m.toneMapped = false;
  return m;
}
