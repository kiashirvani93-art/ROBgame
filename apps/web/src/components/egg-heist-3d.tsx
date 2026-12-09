"use client";

import { useEffect, useRef, useState } from "react";

type V3 = [number, number, number];
type Cube = { p: V3; s: V3; c: [number, number, number] };

const vertex = `
attribute vec3 aPosition;
uniform mat4 uMvp;
void main(){ gl_Position = uMvp * vec4(aPosition,1.0); }
`;
const fragment = `
precision mediump float;
uniform vec3 uColor;
void main(){ gl_FragColor = vec4(uColor,1.0); }
`;

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, source); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "Shader error");
  return s;
}
function mul(a: number[], b: number[]) {
  const o = new Array(16).fill(0);
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) for (let k=0;k<4;k++) o[c*4+r] += a[k*4+r]*b[c*4+k];
  return o;
}
function perspective(f: number, aspect: number, near: number, far: number) {
  const t=1/Math.tan(f/2), nf=1/(near-far);
  return [t/aspect,0,0,0, 0,t,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0];
}
function lookAt(eye: V3, center: V3) {
  const norm=(v:V3):V3=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
  const cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const z=norm(sub(eye,center)), x=norm(cross([0,1,0],z)), y=cross(z,x);
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*eye[0]+x[1]*eye[1]+x[2]*eye[2]),-(y[0]*eye[0]+y[1]*eye[1]+y[2]*eye[2]),-(z[0]*eye[0]+z[1]*eye[1]+z[2]*eye[2]),1];
}
function model(c: Cube): number[] {
  const [x,y,z]=c.p,[sx,sy,sz]=c.s;
  return [sx,0,0,0, 0,sy,0,0, 0,0,sz,0, x,y,z,1];
}

export function EggHeist3D() {
  const canvas=useRef<HTMLCanvasElement>(null);
  const keys=useRef<Record<string,boolean>>({});
  const player=useRef({x:0,z:4,eggs:0,alive:true});
  const beasts=useRef([{x:-5,z:-5},{x:5,z:-7},{x:0,z:-11}]);
  const [eggs,setEggs]=useState(0);
  const [status,setStatus]=useState("ready");
  const [hint,setHint]=useState("Collect eggs and get back to your base!");
  const [tick,setTick]=useState(0);\n  const statusRef=useRef(status);\n  useEffect(()=>{statusRef.current=status;},[status]);

  useEffect(()=>{
    const el=canvas.current; if(!el) return;
    const gl=el.getContext("webgl",{antialias:true}); if(!gl) {setStatus("unsupported");return;}
    let program:WebGLProgram;
    try { program=gl.createProgram()!; gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vertex)); gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fragment)); gl.linkProgram(program); if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error("WebGL link failed"); }
    catch {setStatus("unsupported");return;}
    gl.useProgram(program);
    const vertices=new Float32Array([
      -0.5,-0.5,-0.5, .5,-.5,-.5, .5,.5,-.5, -.5,-.5,-.5, .5,.5,-.5, -.5,.5,-.5,
      -.5,-.5,.5, .5,.5,.5, .5,-.5,.5, -.5,-.5,.5, -.5,.5,.5, .5,.5,.5,
      -.5,-.5,-.5, -.5,.5,-.5, -.5,.5,.5, -.5,-.5,-.5, -.5,.5,.5, -.5,-.5,.5,
      .5,-.5,-.5, .5,-.5,.5, .5,.5,.5, .5,-.5,-.5, .5,.5,.5, .5,.5,-.5,
      -.5,-.5,-.5, -.5,-.5,.5, .5,-.5,.5, -.5,-.5,-.5, .5,-.5,.5, .5,-.5,-.5,
      -.5,.5,-.5, .5,.5,.5, -.5,.5,.5, -.5,.5,-.5, .5,.5,-.5, .5,.5,.5
    ]);
    const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,"aPosition"); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
    const mvpLoc=gl.getUniformLocation(program,"uMvp"), colorLoc=gl.getUniformLocation(program,"uColor");
    const draw=(cube:Cube,vp:number[])=>{gl.uniformMatrix4fv(mvpLoc,false,new Float32Array(mul(vp,model(cube))));gl.uniform3fv(colorLoc,new Float32Array(cube.c));gl.drawArrays(gl.TRIANGLES,0,36);};
    let raf=0, last=0, frame=0;
    const onDown=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();keys.current[k]=true;if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault();if(k==="e"&&statusRef.current==="playing")steal();if(k==="enter"&&statusRef.current!=="playing")startGame();if(k==="p")setStatus(s=>s==="playing"?"paused":s==="paused"?"playing":s);};
    const onUp=(e:KeyboardEvent)=>{keys.current[e.key.toLowerCase()]=false};
    window.addEventListener("keydown",onDown);window.addEventListener("keyup",onUp);
    const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,2);const w=el.clientWidth,h=el.clientHeight;el.width=Math.floor(w*dpr);el.height=Math.floor(h*dpr);gl.viewport(0,0,el.width,el.height)};
    resize();window.addEventListener("resize",resize);
    const statusRef={current:status};
    const startGame=()=>{player.current={x:0,z:4,eggs:0,alive:true};beasts.current=[{x:-5,z:-5},{x:5,z:-7},{x:0,z:-11}];setEggs(0);setHint("Find a glowing egg, press E, then return to the blue base.");setStatus("playing");statusRef.current="playing";};
    const steal=()=>{const p=player.current;const nearest=eggSpots.reduce((best,e)=>Math.hypot(e.x-p.x,e.z-p.z)<Math.hypot(best.x-p.x,best.z-p.z)?e:best,eggSpots[0]);if(nearest&&Math.hypot(nearest.x-p.x,nearest.z-p.z)<2.1&&!nearest.taken){nearest.taken=true;p.eggs++;setEggs(p.eggs);setHint("Egg secured! Return to the glowing blue base.");}else if(Math.hypot(p.x,p.z-4)<2&&p.eggs>0){p.eggs=0;setEggs(0);setHint("Great! Eggs delivered. Find another one.");}}
    const eggSpots=[{x:-7,z:-5,taken:false},{x:7,z:-8,taken:false},{x:0,z:-13,taken:false},{x:9,z:2,taken:false},{x:-9,z:3,taken:false}];
    const cube=(p:V3,s:V3,c:[number,number,number]):Cube=>({p,s,c});
    const drawBeast=(x:number,z:number)=>[
      cube([x,.95,z],[2.1,1.8,1.7],[.10,.14,.22]),cube([x,2.05,z-.2],[1.55,1.1,1.35],[.12,.18,.29]),
      cube([x-.43,2.18,z-.9],[.22,.18,.08],[.05,.75,1]),cube([x+.43,2.18,z-.9],[.22,.18,.08],[.05,.75,1]),
      cube([x-.72,.32,z-.35],[.48,.65,.55],[.08,.12,.2]),cube([x+.72,.32,z-.35],[.48,.65,.55],[.08,.12,.2]),
      cube([x-.72,.18,z-.62],[.55,.25,.65],[.62,.7,.78]),cube([x+.72,.18,z-.62],[.55,.25,.65],[.62,.7,.78])
    ];
    const drawPlayer=(x:number,z:number)=>[
      cube([x,.75,z],[.75,.9,.5],[.04,.48,.9]),cube([x,1.42,z],[.58,.55,.55],[.9,.72,.52]),
      cube([x-.15,1.48,z-.28],[.08,.08,.04],[.02,.04,.08]),cube([x+.15,1.48,z-.28],[.08,.08,.04],[.02,.04,.08]),
      cube([x-.2,.2,z],[.25,.4,.3],[.04,.08,.16]),cube([x+.2,.2,z],[.25,.4,.3],[.04,.08,.16])
    ];
    const render=(time:number)=>{
      const dt=Math.min((time-last)/16.67||1,2);last=time;
      const p=player.current;
      if(statusRef.current==="playing"){
        const dx=(keys.current["d"]||keys.current["arrowright"]?1:0)-(keys.current["a"]||keys.current["arrowleft"]?1:0);
        const dz=(keys.current["s"]||keys.current["arrowdown"]?1:0)-(keys.current["w"]||keys.current["arrowup"]?1:0);
        const len=Math.hypot(dx,dz)||1;p.x=Math.max(-11,Math.min(11,p.x+dx/len*.12*dt));p.z=Math.max(-16,Math.min(8,p.z+dz/len*.12*dt));
        beasts.current.forEach(b=>{const x=p.x-b.x,z=p.z-b.z,d=Math.hypot(x,z);if(d<9&&d>.8){b.x+=x/d*.025*dt;b.z+=z/d*.025*dt;}if(d<.9){statusRef.current="over";setStatus("over");setHint("A guardian caught you! Try again and keep your distance.");}});
        if(Math.hypot(p.x,p.z-4)<1.5&&p.eggs>0){p.eggs=0;setEggs(0);setHint("Egg delivered to base! Keep collecting.");}
      }
      gl.enable(gl.DEPTH_TEST);gl.clearColor(.42,.72,.9,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const aspect=el.width/el.height;const proj=perspective(Math.PI/3,aspect,.1,100);
      const view=lookAt([p.x+8,9,p.z+11],[p.x,0,p.z-3]);const vp=mul(proj,view);
      const ground=cube([0,-.3,-4],[26,.5,29],[.78,.59,.3]);draw(ground,vp);
      for(let i=-12;i<=12;i+=2)draw(cube([i,-.025,-4],[.035,.03,28],[.87,.7,.42]),vp);
      draw(cube([0,.04,4],[3,.18,2.5],[.04,.35,.8]),vp);
      draw(cube([0,.18,4],[1.6,.18,1.2],[.1,.7,1]),vp);
      eggSpots.forEach(e=>{if(!e.taken){draw(cube([e.x,.45,e.z],[.55,.75,.55],[.95,.85,.42]),vp);draw(cube([e.x,.88,e.z],[.42,.2,.42],[.12,.85,1]),vp);}});
      beasts.current.forEach(b=>drawBeast(b.x,b.z).forEach(c=>draw(c,vp)));
      drawPlayer(p.x,p.z).forEach(c=>draw(c,vp));
      frame++;if(frame%12===0)setTick(v=>v+1);
      raf=requestAnimationFrame(render);
    };
    raf=requestAnimationFrame(render);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("keydown",onDown);window.removeEventListener("keyup",onUp);window.removeEventListener("resize",resize);gl.deleteProgram(program);};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  void tick;
  return <section className="game-player">
    <div className="game-player-top"><div><span className="section-kicker">3D ROBGAME ORIGINAL</span><h2>Steal an Egg: 3D Heist</h2></div><div className="game-score">EGGS <b>{eggs}</b></div></div>
    <canvas ref={canvas} className="game-canvas" aria-label="3D egg heist game" />
    <p className="control-hint">{status==="ready"?"Press Start to enter the arena":hint}</p>
    {status==="unsupported"&&<p>Your browser does not support WebGL. Try a modern browser with hardware acceleration enabled.</p>}
    <div className="game-player-controls"><div className="control-hint">W A S D / ARROWS · MOVE <span>E · COLLECT / DELIVER · P · PAUSE</span></div>
    <div className="game-actions"><button className="button button-primary button-large" onClick={()=>{player.current={x:0,z:4,eggs:0,alive:true};setEggs(0);setHint("Find eggs, avoid guardians, return to base.");setStatus("playing");}}> {status==="playing"?"Playing":status==="ready"?"Start 3D game":"Play again"}</button><button className="button button-outline" onClick={()=>setStatus("paused")}>Pause</button></div></div>
  </section>;
}
