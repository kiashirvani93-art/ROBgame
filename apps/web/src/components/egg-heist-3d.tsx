"use client";

import { useEffect, useRef, useState } from "react";

type V3 = [number, number, number];
type Cube = { p: V3; s: V3; c: [number, number, number] };
const vs = `attribute vec3 aPosition; uniform mat4 uMvp; void main(){gl_Position=uMvp*vec4(aPosition,1.0);}`;
const fs = `precision mediump float; uniform vec3 uColor; void main(){gl_FragColor=vec4(uColor,1.0);}`;
const verts = new Float32Array([
 -1,-1,1,1,-1,1,1,1,1,-1,-1,1,1,1,1,-1,1,1, 1,-1,-1,-1,-1,-1,-1,1,-1,1,-1,-1,-1,1,-1,1,1,-1,
 -1,-1,-1,-1,-1,1,-1,1,1,-1,-1,-1,-1,1,1,-1,1,-1, 1,-1,1,1,-1,-1,1,1,-1,1,-1,1,1,1,-1,1,1,1,
 -1,1,1,1,1,1,1,1,-1,-1,1,1,1,1,-1,-1,1,-1, -1,-1,-1,1,-1,-1,1,-1,1,-1,-1,-1,1,-1,1,-1,-1,1
]);
function compile(gl: WebGLRenderingContext, type:number, source:string) { const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||"Shader error");return s; }
function multiply(a:number[],b:number[]) { const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o; }
function projection(f:number,aspect:number,n:number,far:number) { const t=1/Math.tan(f/2),nf=1/(n-far);return [t/aspect,0,0,0,0,t,0,0,0,0,(far+n)*nf,-1,0,0,2*far*n*nf,0]; }
function camera(eye:V3,target:V3) {
 const norm=(v:V3):V3=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
 const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x[0]*eye[0]-x[1]*eye[1]-x[2]*eye[2],-y[0]*eye[0]-y[1]*eye[1]-y[2]*eye[2],-z[0]*eye[0]-z[1]*eye[1]-z[2]*eye[2],1];
}
function transform(c:Cube) { const [x,y,z]=c.p,[sx,sy,sz]=c.s;return [sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]; }
const initialEggs: V3[]=[[-6,0,-5],[-2,0,3],[3,0,-7],[7,0,2],[0,0,-12]];

export function EggHeist3D() {
 const canvas=useRef<HTMLCanvasElement>(null);
 const keys=useRef<Record<string,boolean>>({});
 const position=useRef<V3>([0,0,7]);
 const collected=useRef<boolean[]>(initialEggs.map(()=>false));
 const phase=useRef<"ready"|"playing"|"paused"|"won">("ready");
 const [status,setStatus]=useState("ready");
 const [score,setScore]=useState(0);
 const [error,setError]=useState("");
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  const gl=el.getContext("webgl",{antialias:true});
  if(!gl){setError("WebGL is not available. Enable hardware acceleration in your browser.");return;}
  let program:WebGLProgram;
  try { program=gl.createProgram()!;gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Unable to start 3D renderer"); }
  catch(e){setError(e instanceof Error?e.message:"3D renderer error");return;}
  gl.useProgram(program);
  const buffer=gl.createBuffer()!;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(program,"aPosition");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
  const mvp=gl.getUniformLocation(program,"uMvp"),color=gl.getUniformLocation(program,"uColor");gl.enable(gl.DEPTH_TEST);
  const draw=(vp:number[],c:Cube)=>{gl.uniformMatrix4fv(mvp,false,new Float32Array(multiply(vp,transform(c))));gl.uniform3fv(color,new Float32Array(c.c));gl.drawArrays(gl.TRIANGLES,0,36);};
  const box=(p:V3,s:V3,c:[number,number,number]):Cube=>({p,s,c});
  const keydown=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.current[k]=true;if(k==="p"){phase.current=phase.current==="playing"?"paused":"playing";setStatus(phase.current);}};
  const keyup=(e:KeyboardEvent)=>{keys.current[e.key.toLowerCase()]=false;};
  window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);
  let raf=0,last=0;
  const render=(time:number)=>{
   const dt=Math.min((time-last)/16.67||1,2);last=time;
   const p=position.current;
   if(phase.current==="playing"){
    const dx=(keys.current.d||keys.current.arrowright?1:0)-(keys.current.a||keys.current.arrowleft?1:0);
    const dz=(keys.current.s||keys.current.arrowdown?1:0)-(keys.current.w||keys.current.arrowup?1:0);
    const l=Math.hypot(dx,dz)||1;p[0]=Math.max(-9,Math.min(9,p[0]+dx/l*.14*dt));p[2]=Math.max(-15,Math.min(8,p[2]+dz/l*.14*dt));
    let n=0;initialEggs.forEach((e,i)=>{if(!collected.current[i]&&Math.hypot(p[0]-e[0],p[2]-e[2])<1.1){collected.current[i]=true;n++;}});
    if(n){const total=collected.current.filter(Boolean).length;setScore(total);if(total===5){phase.current="won";setStatus("won");}}
   }
   const dpr=Math.min(window.devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;
   if(el.width!==Math.floor(w*dpr)||el.height!==Math.floor(h*dpr)){el.width=Math.floor(w*dpr);el.height=Math.floor(h*dpr);}
   gl.viewport(0,0,el.width,el.height);gl.clearColor(.46,.72,.88,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const vp=multiply(projection(Math.PI/3,el.width/el.height,.1,100),camera([p[0]+9,10,p[2]+12],[p[0],0,p[2]-2]));
   draw(vp,box([0,-.35,-3],[11,.35,14],[.68,.48,.27]));
   for(let i=-10;i<=10;i+=2){draw(vp,box([i,-.01,-3],[.025,.012,13],[.82,.65,.39]));draw(vp,box([0,-.01,i-3],[10,.012,.025],[.82,.65,.39]));}
   // Safe blue home platform
   draw(vp,box([0,.02,7],[2,.12,1.7],[.05,.28,.72]));draw(vp,box([0,.17,7],[1.25,.08,1.05],[.1,.7,1]));
   // Five collectible eggs
   initialEggs.forEach((e,i)=>{if(!collected.current[i]){draw(vp,box([e[0],.48,e[2]],[.34,.48,.34],[.96,.86,.61]));draw(vp,box([e[0],.89,e[2]],[.22,.08,.22],[.2,.85,1]));draw(vp,box([e[0],.48,e[2]],[.39,.07,.39],[.44,.25,.12]));}});
   // Original giant block guardian
   draw(vp,box([0,1.25,-8],[1.25,1.35,.85],[.055,.085,.14]));draw(vp,box([0,2.55,-8],[.95,.75,.72],[.08,.13,.22]));
   for(const side of [-1,1]){draw(vp,box([side*.48,2.62,-8.72],[.16,.12,.06],[.05,.8,1]));draw(vp,box([side*.9,.32,-8],[.36,.65,.4],[.07,.11,.18]));draw(vp,box([side*1.3,1.45,-8],[.28,.9,.3],[.07,.11,.18]));}
   // Blocky player avatar
   draw(vp,box([p[0],.8,p[2]],[.42,.55,.32],[.04,.36,.82]));draw(vp,box([p[0],1.55,p[2]],[.32,.32,.3],[.9,.68,.49]));
   draw(vp,box([p[0]-.2,.2,p[2]],[.16,.35,.18],[.07,.09,.16]));draw(vp,box([p[0]+.2,.2,p[2]],[.16,.35,.18],[.07,.09,.16]));
   raf=requestAnimationFrame(render);
  };
  raf=requestAnimationFrame(render);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener("keydown",keydown);window.removeEventListener("keyup",keyup);gl.deleteProgram(program);gl.deleteBuffer(buffer);};
 },[]);
 const start=()=>{position.current=[0,0,7];collected.current=initialEggs.map(()=>false);setScore(0);phase.current="playing";setStatus("playing");};
 const hold=(key:string,on:boolean)=>{keys.current[key]=on;};
 return <section className="game-player egg-heist">
  <div className="game-player-top"><div><span className="section-kicker">ORIGINAL 3D BLOCK WORLD</span><h2>Steal an Egg</h2></div><div className="game-score">EGGS <b>{score}/5</b></div></div>
  {error?<p className="game-error">{error}</p>:<div className="egg-stage"><canvas ref={canvas} className="game-canvas egg-canvas" aria-label="Three dimensional egg heist game"/>{status!=="playing"&&<div className="egg-overlay"><b>{status==="won"?"ALL EGGS COLLECTED!":status==="paused"?"PAUSED":"STEAL THE EGGS"}</b><span>{status==="won"?"You completed the egg heist!":"Explore the 3D arena, collect all five eggs, and return to your blue base."}</span></div>}</div>}
  <div className="game-player-controls"><div className="control-hint">W A S D / ARROWS · MOVE <span>P · PAUSE</span></div><div className="touch-controls">{[["w","↑"],["a","←"],["s","↓"],["d","→"]].map(([k,label])=><button key={k} className="touch-control" onPointerDown={()=>hold(k,true)} onPointerUp={()=>hold(k,false)} onPointerLeave={()=>hold(k,false)}>{label}</button>)}</div><div className="game-actions"><button className="button button-primary button-large" onClick={()=>status==="playing"?(phase.current="paused",setStatus("paused")):start()}>{status==="ready"?"Start 3D game":status==="playing"?"Pause":status==="paused"?"Resume":"Play again"}</button><button className="button button-outline" onClick={start}>Restart</button></div></div>
 </section>;
}
