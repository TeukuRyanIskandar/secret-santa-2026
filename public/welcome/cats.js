// The two Best Dressed tabbies dance to Jingle Bells. Each painting is cut into a few jointed parts and
// bent in WebGL. Without WebGL, or with reduced motion, the still pictures stay.
(() => {
  const scene = document.getElementById('dressed');
  const box = scene.querySelector('.cats');
  const song = document.getElementById('music');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI} = Math;
  // jingle-bells.mp3 is 114 beats a minute and loops after exactly 160 beats.
  const BEAT = 60/114, FIRST = .02;
  // Everything is in pixels of the 900 x 1095 paintings. BLEED is the room around them to move in.
  const W = 900, H = 1095, GAP = 192, BLEED = {x:150, top:190, bottom:20};
  const VIEW = {w:2*W+GAP+2*BLEED.x, h:H+BLEED.top+BLEED.bottom};

  // A joint turns what lies beyond `at` around it, more and more up to `to`. `reach` limits it to that far from `to`.
  // `cut` outlines a part. The painting keeps a disc (`keep`) under the joint so no gap opens there.
  const swing = (b,lag=0) => cos(PI*b-lag);
  const dip = b => Math.pow((1+cos(2*PI*b))/2,2);
  const CATS = [
    {
      foot:[330,1080], side:1, hopAt:7, eyes:[387,343,551,331], blinkAt:2.5,
      behind:[
        {cut:[662,668,700,655,722,600,715,400,900,400,900,640,720,745,700,738,700,712,680,702],keep:[690,702,26],
         joints:[{at:[690,705],to:[790,490],turn:b=>12*swing(b,.9)}]},
        {cut:[0,260,205,260,212,277,224,289,231,302,234,316,231,329,223,342,218,356,217,390,228,436,256,468,274,484,276,505,268,535,243,553,200,560,100,545,0,420],keep:[262,515,34],
         joints:[{at:[264,518],to:[205,475],turn:b=>-5+13*dip(b)}]},
        {cut:[548,896,578,880,600,856,660,858,682,862,720,850,745,820,830,820,830,1020,650,1020,540,912],keep:[600,880,24],
         joints:[{at:[600,880],to:[660,925],turn:b=>-15*Math.max(0,swing(b))}]},
      ],
      joints:[
        {at:[320,110],to:[225,88],reach:120,turn:b=>8*swing(b,1.3)},
        {at:[270,690],to:[70,740],reach:260,turn:b=>5*swing(b,1.6)},
        {at:[470,585],to:[470,490],turn:b=>4*swing(b,.5)},
      ],
      front:[],
      // Whole skirt edges over the tail and the kicking leg.
      patches:[
        {shape:[655,660,672,660,716,695,712,740,695,745,676,705],shift:[0,0]},
        {shape:[560,845,720,845,684,863,602,862,560,884],shift:[0,0]},
      ],
    },
    {
      foot:[485,1080], side:-1, hopAt:3, eyes:[370,398,-999,-999], blinkAt:5.5,
      behind:[
        {cut:[20,490,142,495,158,525,175,565,175,640,203,687,170,710,129,727,60,700,20,600],keep:[165,715,26],
         joints:[{at:[165,715],to:[105,540],turn:b=>-13*swing(b,.9)}]},
      ],
      joints:[
        {at:[345,115],to:[235,85],reach:120,turn:b=>-9*swing(b,1.3)},
        {at:[290,700],to:[80,800],reach:230,turn:b=>-4*swing(b,1.6)},
        {at:[455,640],to:[455,540],turn:b=>-4*swing(b,.5)},
      ],
      front:[
        {cut:[272,832,290,805,400,830,398,878,358,926,304,990,270,1020,215,1020,140,950,148,890,185,862,218,860,236,872,240,855,250,843],keep:[330,850,36],
         joints:[{at:[345,840],to:[265,890],turn:b=>14*Math.max(0,-swing(b))}]},
        {cut:[700,255,880,255,880,560,750,700,690,830,610,830,612,780,640,716,656,633,660,590,655,562,628,545,628,535,655,488,645,470,644,425,655,410,675,408,684,385,684,330],keep:[665,665,45],
         joints:[{at:[665,665],turn:b=>-2.5-4*dip(b)-1.5*swing(b,.5)}]},
      ],
      // The cheek the candy cane's bow hides, copied from the fur beside it.
      // Likewise the cape's trim behind the kicking boot.
      patches:[
        {shape:[636,400,675,398,676,425,671,455,661,482,648,498,636,498],shift:[34,6]},
        {shape:[212,838,285,838,285,862,225,858],shift:[50,0]},
        {shape:[285,795,410,795,410,885,345,885,300,838,268,838],shift:[0,0]},
      ],
    },
  ];

  const VERT = `
precision highp float;
attribute vec2 p;
uniform vec4 joint[3];
uniform vec2 turn[3];
uniform vec2 foot,size;
uniform vec4 body;
uniform float left;
varying vec2 at;
vec2 spin(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){
  at=p;
  vec2 q=p;
  for(int i=0;i<3;i++){
    vec2 a=joint[i].xy,b=joint[i].zw,d=b-a;
    float w=smoothstep(0.,1.,dot(p-a,d)/max(dot(d,d),1.));
    if(dot(d,d)<1.)w=1.;
    if(turn[i].y>0.)w*=1.-smoothstep(.55*turn[i].y,turn[i].y,distance(p,b));
    q=a+spin(q-a,turn[i].x*w);
  }
  q=foot+spin((q-foot)*vec2(1.+.6*body.y,1.-body.y),body.x)+vec2(0.,-body.z);
  q+=vec2(left,${BLEED.top}.);
  gl_Position=vec4(q.x/size.x*2.-1.,1.-q.y/size.y*2.,0.,1.);
}`;
  // A blink squeezes each eye to a line, over fur copied from the forehead.
  const FRAG = `
precision highp float;
uniform sampler2D art;
uniform vec4 eyes;
uniform float blink;
varying vec2 at;
vec2 lid(vec2 p,vec2 e){
  vec2 d=p-e;
  if(blink<=0.||length(d)>24.)return p;
  d.y*=1.+7.*blink;
  return length(d)<22.?e+d:p+vec2(e.x<450.?-20.:20.,-45.);
}
void main(){
  vec2 p=lid(lid(at,eyes.xy),eyes.zw);
  gl_FragColor=texture2D(art,p/vec2(${W}.,${H}.));
}`;

  function outline(c,pts){
    c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();
  }
  function sheet(draw){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    draw(canvas.getContext('2d'));
    return canvas;
  }
  /** The cat's parts from back to front. */
  function cutOut(cat,img){
    const part=({cut,joints})=>({joints,art:sheet(c=>{outline(c,cut);c.clip();c.drawImage(img,0,0)})});
    const holes=sheet(c=>{
      for(const {cut,keep:[x,y,r]} of [...cat.behind,...cat.front]){
        c.save();
        // Everything but the disc.
        c.beginPath();c.rect(0,0,W,H);c.arc(x,y,r,0,2*PI);c.clip('evenodd');
        outline(c,cut);c.fill();
        c.restore();
      }
    });
    const torso=sheet(c=>{
      c.drawImage(img,0,0);
      c.globalCompositeOperation='destination-out';
      c.drawImage(holes,0,0);
      c.globalCompositeOperation='destination-over';
      for(const {shape,shift} of cat.patches||[]){c.save();outline(c,shape);c.clip();c.drawImage(img,...shift);c.restore()}
    });
    return [...cat.behind.map(part),{joints:cat.joints,art:torso,face:true},...cat.front.map(part)];
  }

  function build(images){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
    if(!gl)throw new Error('No WebGL');
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Shader: '+gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u=name=>gl.getUniformLocation(program,name);
    const at={joint:u('joint'),turn:u('turn'),foot:u('foot'),size:u('size'),body:u('body'),left:u('left'),eyes:u('eyes'),blink:u('blink')};

    const cols=45,rows=55,points=[],faces=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      points.push(x*W/cols,y*H/rows);
      if(x<cols&&y<rows){const i=y*(cols+1)+x,j=i+cols+1;faces.push(i,i+1,j,i+1,j+1,j)}
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
    const p=gl.getAttribLocation(program,'p');
    gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.uniform2f(at.size,VIEW.w,VIEW.h);

    const cats=CATS.map((cat,i)=>({...cat,left:BLEED.x+i*(W+GAP),parts:cutOut(cat,images[i]).map(part=>{
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,part.art);
      return {...part,texture};
    })}));

    const joint=new Float32Array(12),turn=new Float32Array(6);
    function paint(b){
      const w=Math.min(VIEW.w,Math.round(canvas.clientWidth*(devicePixelRatio||1))),h=Math.round(w*VIEW.h/VIEW.w);
      if(!w)return;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for(const cat of cats){
        // Knees dip on every beat. The cats take turns to hop, once every eight beats, and land on the beat.
        const u=((b-cat.hopAt)%8+8)%8,air=u<1?4*u*(1-u):0;
        const squash=.05*dip(b)-.012-.03*air;
        const wink=((b-cat.blinkAt)%8+8)%8;
        gl.uniform2f(at.foot,...cat.foot);
        gl.uniform4f(at.body,cat.side*3*PI/180*swing(b),squash,70*air,0);
        gl.uniform1f(at.left,cat.left);
        gl.uniform4f(at.eyes,...cat.eyes);
        for(const part of cat.parts){
          joint.fill(0);turn.fill(0);
          part.joints.forEach((j,i)=>{
            joint.set([...j.at,...(j.to||j.at)],4*i);
            turn.set([j.turn(b)*PI/180,j.reach||0],2*i);
          });
          gl.uniform4fv(at.joint,joint);gl.uniform2fv(at.turn,turn);
          gl.uniform1f(at.blink,part.face&&wink<.4?sin(PI*wink/.4):0);
          gl.bindTexture(gl.TEXTURE_2D,part.texture);
          gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
        }
      }
    }
    return {canvas,paint};
  }

  let dance,failed=false,frame,last,beat=0;
  function still(){
    failed=true;
    cancelAnimationFrame(frame);
    box.classList.remove('dancing');
    dance?.canvas.remove();
  }
  function tick(now){
    beat+=last===undefined?0:Math.min(.1,(now-last)/1000)/BEAT;
    last=now;
    if(!song.paused&&song.readyState>2){
      // Ease onto the song's beat. The dance repeats every eight beats.
      let off=((song.currentTime-FIRST)/BEAT-beat)%8;
      if(off>4)off-=8;else if(off<-4)off+=8;
      beat+=off*.08;
    }
    dance.paint(beat);
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    cancelAnimationFrame(frame);last=undefined;
    if(!dance||failed)return;
    box.classList.toggle('dancing',!reduced.matches);
    if(!scene.hidden&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
  }
  const images=[...box.querySelectorAll('img')];
  Promise.all(images.map(img=>img.decode())).then(()=>{
    dance=build(images);
    dance.canvas.addEventListener('webglcontextlost',still);
    box.append(dance.canvas);
    dance.paint(0);
    resume();
  }).catch(still);
  new MutationObserver(resume).observe(scene,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
})();
