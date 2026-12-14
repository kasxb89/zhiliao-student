import * as THREE from 'three';
import type { SceneProps } from '../../types';
export type SceneUpdate = (props: SceneProps, seconds: number, delta: number) => void;
export function label(text: string, color = '#365072', size = .35): THREE.Sprite {
  const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d')!;
  const font='600 38px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';ctx.font=font;
  canvas.width=Math.ceil(ctx.measureText(text).width+36);canvas.height=66;
  ctx.fillStyle='rgba(255,255,255,.94)';ctx.beginPath();ctx.roundRect(0,0,canvas.width,66,16);ctx.fill();
  ctx.font=font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,canvas.width/2,34);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,depthWrite:false,transparent:true}));
  sprite.scale.set(size*canvas.width/66,size,1);sprite.renderOrder=30;return sprite;
}
export function stroke(points: THREE.Vector3[],color:string,radius=.025):THREE.Group {
  const group=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color,roughness:.4});
  for(let i=1;i<points.length;i++) {const dir=new THREE.Vector3().subVectors(points[i],points[i-1]);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,dir.length(),10),mat);mesh.position.copy(points[i]).add(points[i-1]).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());group.add(mesh);}
  return group;
}
