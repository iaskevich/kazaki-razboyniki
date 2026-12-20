// Precompute short fixed-step physical responses off the render path.
// The match owns hit timing and recovery, the client samples at its frame rate.
export function bakeImpact(R,car){
 const w=new R.World({x:0,y:-9.81,z:0});
 try{
 w.timestep=1/45;
 w.createCollider(R.ColliderDesc.cuboid(12,.1,12).setTranslation(0,-.1,0));
 function body(x,y,rx,ry,rz,mass){
 const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,0).setAngularDamping(.38));
 w.createCollider(R.ColliderDesc.cuboid(rx,ry,rz).setMass(mass).setRestitution(.13).setFriction(.66),b);
 return b
 }
 const rows=[];
 if(car){
 const b=body(0,1.02,.89,.77,2.07,1550);
 b.setLinvel({x:-1.6,y:4.45,z:0},true);
 b.setAngvel({x:.08,y:0,z:4.12},true);
 for(let i=0;i<=90;i++){
 const q=b.rotation(),a=2*Math.atan2(q.z,q.w);
 rows.push([a<0?a+2*Math.PI:a,b.translation().y]);w.step()
 }
 }else{
 const chest=body(0,1.2,.169,.298,.12,38),parts=[];
 for(const s of [-1,1])for(const arm of [true,false]){
 const l=arm?.256:.426,x=s*(arm?.265:.113),y=arm?1.413:.893;
 const radius=arm?.054:.078;
 const limb=body(x,y-l*.5,radius,l*.5,.077,arm?2.5:8);
 const tip=body(x,y-1.5*l,radius*.84,l*.5,.069,arm?1.6:5);
 w.createImpulseJoint(R.JointData.spherical({x,y:y-1.2,z:0},{x:0,y:l*.5,z:0}),chest,limb,true).setContactsEnabled(false);
 const hinge=w.createImpulseJoint(R.JointData.revolute({x:0,y:-l*.5,z:0},{x:0,y:l*.5,z:0},{x:1,y:0,z:0}),limb,tip,true);
 hinge.setContactsEnabled(false);hinge.setLimits(arm?-2.2:-.05,arm?.05:2.3);
 parts.push(limb,tip)
 }
 const head=body(0,1.657,.092,.132,.102,5);
 w.createImpulseJoint(R.JointData.spherical({x:0,y:.30,z:0},{x:0,y:-.157,z:0}),chest,head,true).setContactsEnabled(false);
 parts.push(head);
 chest.setLinvel({x:3.1,y:1.3,z:-1.5},true);
 chest.setAngvel({x:2.7,y:0,z:-3.2},true);
 for(let i=0;i<=36;i++){
 rows.push([chest,...parts].map(b=>{
 const q=b.rotation();return Math.max(-1,Math.min(1,2*q.x*q.w+q.z*q.w))
 }));w.step()
 }
 }
 return rows
 }finally{w.free()}
}
