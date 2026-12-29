/* Riflesso planare dell’armadio: la stanza vista da una camera al di là del vetro. */

import { schermoTattile } from '../nucleo/dom.js';
import { camera, disegnaSu, renderer, scena } from './renderer.js';
import { THREE } from './three.js';

/** Livello di rendering visibile solo nello specchio. */
export const SOLO_SPECCHIO = 2;

let vetro = null;
let riflesso = null;
let fotogramma = 0;

const cameraRiflessa = new THREE.PerspectiveCamera(),
  mp0 = new THREE.Vector3(),
  mn = new THREE.Vector3(),
  mc0 = new THREE.Vector3(),
  mv = new THREE.Vector3(),
  mt = new THREE.Vector3(),
  mr = new THREE.Matrix4(),
  mq = new THREE.Vector4(),
  mk = new THREE.Vector4(),
  mpl = new THREE.Plane();

cameraRiflessa.layers.enable(SOLO_SPECCHIO);

/** Vetro soffiato: ondeggia, sdoppia ai bordi, vira al verde. */
export function materialeSpecchio() {
  return (vetro ||= new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, m: { value: new THREE.Matrix4() }, k: { value: 0 } },
    vertexShader:
      'uniform mat4 m;varying vec4 p;varying vec2 q;void main(){q=uv;p=m*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',

    fragmentShader:
      'uniform sampler2D t;uniform float k;varying vec4 p;varying vec2 q;void main(){vec2 o=vec2(sin(q.y*19.+q.x*3.)*.0016+sin(q.y*53.)*.0005,cos(q.x*11.+q.y*7.)*.0014);vec2 e=q*2.-1.;float b=max(smoothstep(.9,.93,abs(e.x)),smoothstep(.972,.981,abs(e.y)));vec2 s=p.xy/p.w+o+b*vec2(sign(e.x)*.013,0.);vec3 c=texture2D(t,s).rgb;vec3 d=(texture2D(t,s+vec2(.0034,.001)).rgb+texture2D(t,s-vec2(.0034,.001)).rgb+texture2D(t,s+vec2(0.,.004)).rgb)/3.;c=mix(c,d,.18);float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g),.12)*vec3(.92,.96,.86);c+=vec3(.012,.016,.012)+b*.035;float f=dot(e*vec2(.8,.72),e*vec2(.8,.72));c*=1.-.42*f*f;gl_FragColor=vec4(c*k,1.);}',
  }));
}

/** Da chiamare a ogni fotogramma: ridisegna il riflesso solo se lo specchio è inquadrato. */
export function specchio(stanza) {
  const o = stanza.specchio;
  if (!o || !o.parent) return;
  o.updateWorldMatrix(true, false);
  mp0.setFromMatrixPosition(o.matrixWorld);
  mc0.setFromMatrixPosition(camera.matrixWorld);
  mr.extractRotation(o.matrixWorld);
  mn.set(0, 0, 1).applyMatrix4(mr);
  mv.subVectors(mp0, mc0);
  if (mv.dot(mn) > 0) return;
  let vis = false;
  for (const y of [-0.8, 0, 0.8]) {
    mt.set(0, y, 0).applyMatrix4(o.matrixWorld).project(camera);
    if (mt.z < 1 && Math.abs(mt.x) < 1.35 && Math.abs(mt.y) < 1.8) vis = true;
  }
  if (!vis) return;
  if (riflesso && fotogramma++ & 1 && schermoTattile) return;
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2()),
    q = schermoTattile ? 0.65 : 1,
    w = Math.max(64, (sz.x * q) | 0),
    h = Math.max(64, (sz.y * q) | 0);
  if (!riflesso) {
    riflesso = new THREE.WebGLRenderTarget(w, h);
    riflesso.texture.encoding = THREE.sRGBEncoding;
  } else if (riflesso.width !== w || riflesso.height !== h) riflesso.setSize(w, h);
  mv.reflect(mn).negate().add(mp0);
  mr.extractRotation(camera.matrixWorld);
  mt.set(0, 0, -1).applyMatrix4(mr).add(mc0);
  const tg = mp0.clone().sub(mt).reflect(mn).negate().add(mp0);
  cameraRiflessa.position.copy(mv);
  cameraRiflessa.up.set(0, 1, 0).applyMatrix4(mr).reflect(mn);
  cameraRiflessa.lookAt(tg);
  cameraRiflessa.near = camera.near;
  cameraRiflessa.far = camera.far;
  cameraRiflessa.updateMatrixWorld();
  cameraRiflessa.projectionMatrix.copy(camera.projectionMatrix);
  const M4 = vetro.uniforms.m.value;
  M4.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  M4.multiply(cameraRiflessa.projectionMatrix).multiply(cameraRiflessa.matrixWorldInverse).multiply(o.matrixWorld);
  /* taglia tutto ciò che sta dietro il vetro */
  mpl.setFromNormalAndCoplanarPoint(mn, mp0);
  mpl.applyMatrix4(cameraRiflessa.matrixWorldInverse);
  mk.set(mpl.normal.x, mpl.normal.y, mpl.normal.z, mpl.constant);
  const E0 = cameraRiflessa.projectionMatrix.elements;
  mq.x = (Math.sign(mk.x) + E0[8]) / E0[0];
  mq.y = (Math.sign(mk.y) + E0[9]) / E0[5];
  mq.z = -1;
  mq.w = (1 + E0[10]) / E0[14];
  mk.multiplyScalar(2 / mk.dot(mq));
  E0[2] = mk.x;
  E0[6] = mk.y;
  E0[10] = mk.z + 1 - 0.003;
  E0[14] = mk.w;
  vetro.uniforms.k.value = renderer.toneMappingExposure * 1.75;
  vetro.uniforms.t.value = riflesso.texture;
  o.visible = false;
  disegnaSu(riflesso, scena, cameraRiflessa);
  o.visible = true;
}
