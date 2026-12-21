import * as T from './three.module.js'
// Group stationary copies under their original parent, retaining per-instance colours.
export function batch(parent,geometry){
 const pieces=parent.children.filter(m=>m.geometry===geometry&&!m.isInstancedMesh&&!m.material.map)
 for(const type of new Set(pieces.map(m=>m.material.type))){
  const matches=pieces.filter(m=>m.material.type===type)
  if(matches.length<2)continue
  const material=matches[0].material.clone()
  material.color.set(0xffffff)
  const copies=new T.InstancedMesh(geometry,material,matches.length)
  matches.forEach((m,i)=>{
   m.updateMatrix();copies.setMatrixAt(i,m.matrix);copies.setColorAt(i,m.material.color)
   parent.remove(m)
  })
  parent.add(copies)
 }
}
