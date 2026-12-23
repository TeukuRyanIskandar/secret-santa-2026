(() => {
  const intro = document.getElementById('intro');
  let queued;
  intro.depart=done=>{queued=done};
  const screen = document.getElementById('ride');
  const ctx = screen.getContext('2d');
  const W = screen.width, H = screen.height;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI} = Math;
  function layer(w,h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext('2d');
  }
  function load(src) {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
  }
  Promise.all([load('/welcome/santa-drive.webp'),load('/welcome/santa-cat.webp'),load('/welcome/firs.webp'),load('/welcome/tabby.webp')])
    .then(([card, car, trees, kitten]) => {
    // Reuse the original lettering and painted blue paper, without the old car.
    const wall = layer(W,H);
    for(let row=0;row<6;row++) for(let col=0;col<4;col++){
      wall.save();
      wall.translate((col+col%2)*508,(row+row%2)*176);
      wall.scale(col%2?-1:1,row%2?-1:1);
      wall.drawImage(card,128,439,508,176,0,0,508,176);
      wall.restore();
    }
    const title = layer(797,612);
    title.drawImage(card,0,0);
    title.globalCompositeOperation='destination-in';
    const fade = title.createLinearGradient(773,0,797,0);
    fade.addColorStop(0,'white'); fade.addColorStop(1,'transparent');
    title.fillStyle=fade;title.fillRect(0,0,797,612);
    const low = title.createLinearGradient(0,480,0,612);
    low.addColorStop(0,'white');low.addColorStop(1,'transparent');
    title.fillStyle=low;title.fillRect(0,0,797,612);


    let seed=2718;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    function oval(c,x,y,rx,ry,color){
      c.beginPath();c.fillStyle=color;c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill();
    }
    function stroke(c,x,y,u,v,color,width) {
      c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    }
    function fir(c,x,y,h,style){
      const w=h*.82;
      c.drawImage(trees,style*723,0,723,725,x-w/2,y-h,w,h);
    }
    function cottage(c,x,y,scale,color) {
      c.save();c.translate(x,y);c.scale(scale,scale);
      c.fillStyle=color;c.fillRect(-39,-48,78,56);c.fillRect(16,-78,12,41);
      c.beginPath();c.moveTo(-46,-45);c.lineTo(-2,-83);c.lineTo(46,-45);c.fill();
      c.fillStyle='#1b3366';c.fillRect(-8,-28,16,32);
      for(const u of [-25,25]){
        c.fillStyle='#ffdf80';c.fillRect(u-8,-33,16,19);
        stroke(c,u,-33,u,-14,color,2);stroke(c,u-8,-23,u+8,-23,color,2);
      }
      oval(c,0,-51,6,6,'#fff2bd');
      stroke(c,-46,-43,-2,-81,'#d3e9ff',13);
      stroke(c,-2,-81,46,-43,'#d3e9ff',13);
      stroke(c,16,-78,28,-78,'white',7);
      stroke(c,-46,-47,-2,-85,'white',9);
      stroke(c,-2,-85,46,-47,'white',9);
      c.restore();
    }
    // The scenery wraps in world coordinates, so it has no reset at the screen edges.
    const L=2460, horizon=layer(L,230);
    horizon.fillStyle='#9bc9fc';
    horizon.beginPath();horizon.moveTo(0,230);
    for(let x=0;x<=L;x+=3)horizon.lineTo(x,139+19*sin(4*PI*x/L)+8*cos(10*PI*x/L)+rand()*1.5);
    horizon.lineTo(L,230);horizon.fill();
    horizon.globalAlpha=.68;
    for(let i=0;i<65;i++) {
      const x=i*L/65, h=24+rand()*61;
      for(const dx of [-L,0,L]) fir(horizon,x+dx,172+14*sin(4*PI*x/L),h,i%3);
    }
    horizon.globalAlpha=1;
    for(const [x,s,col] of [[358,.77,'#f36764'],[464,1,'#ba384b'],[900,.9,'#9a5286'],[1322,.76,'#aa4764'],[1550,1.04,'#ed5148'],[1652,.7,'#2252a1'],[2180,.85,'#d54142']])
      cottage(horizon,x,175,s,col);
    const woods=layer(L,210);
    for(const [i,[x,h]] of [[66,193],[180,125],[320,92],[619,115],[690,170],[784,96],[1000,125],[1124,92],[1350,170],[1480,116],[1680,112],[1770,151],[2060,176],[2140,116],[2324,97]].entries()){
      for(const dx of [-L,0,L])fir(woods,x+dx,199,h,i%3);
    }
    // Fade the front row into the sky behind the load before it reaches the text.
    const lane=layer(W-785,750);
    const mist=lane.createLinearGradient(0,0,350,0);
    mist.addColorStop(0,'transparent');mist.addColorStop(.38,'rgba(0,0,0,.1)');
    mist.addColorStop(1,'#000');
    const near = layer(1870,750);
    for(const [i,[x,h]] of [[267,470],[556,562],[833,724],[1155,431],[1470,662],[1690,357]].entries())
      fir(near,x,750,h,i%3);
    const flakes=Array.from({length:110},()=>[rand()*W,rand()*H,1.2+rand()*4,rand()]);
    const speed=274;
    function terrain(x){
      const phase=2*PI*x/3264;
      return 905 + 7.2*sin(7*phase)+4.7*sin(16*phase)+1.4*cos(27*phase);
    }
    const track=layer(3264,156);
    const N=track.canvas.width;
    function bank(y,color,ripple,roughness) {
      track.fillStyle=color;track.beginPath();track.moveTo(0,156);
      for(let x=0;x<=N;x+=2)track.lineTo(x,y+ripple*(sin(8*PI*x/N)+.46*cos(18*PI*x/N))+(rand()-.5)*roughness);
      track.lineTo(N,156);track.fill();
    }
    bank(32,'#eff9ff',9,4);bank(48,'#d9edff',7,3);
    bank(75,'#93d1ff',5,5);bank(109,'#dff3ff',5,4);
    bank(122,'#9edaff',4,4);
    for(let i=0;i<148;i++){
      const x=50+rand()*(N-100),y=55+rand()*100;
      oval(track,x,y,4+rand()*39,1+rand()*2.8,i%3?'#ffffffa8':'#559ddb70');
    }
    for(let i=0;i<18000;i++){
      track.fillStyle=i%2?'#ffffff30':'#479dd21c';
      track.fillRect(rand()*N,55+rand()*105,rand()*4,rand()*2);
    }
    function tile(src,distance,x=0,y=0) {
      const n=src.canvas.width;
      for(let pos=x-distance%n;pos<W;pos+=n)ctx.drawImage(src.canvas,pos,y);
    }
    // The bright ridge under the wheels uses the same height field as the axles.
    track.beginPath();
    for(let x=0;x<=N;x++)track.lineTo(x,terrain(x)-785+rand()*1.9);
    track.lineWidth=6;track.strokeStyle='#e8f6ff';track.stroke();
    // Two independent rolling tires. Their contact heights set the chassis pitch.
    const scale=.698, radius=134*scale, axle=677*scale;
    const body=layer(1254,1254);
    body.drawImage(car,0,0);
    // Keep the window transparent around the new passenger.
    body.save();
    body.beginPath();
    body.moveTo(375,700);body.lineTo(515,700);body.lineTo(516,719);
    body.lineTo(609,694);body.lineTo(617,829);body.lineTo(603,879);
    body.lineTo(388,879);body.closePath();body.clip();
    body.clearRect(360,680,270,200);body.restore();
    body.drawImage(car,365,885,62,31,432,878,170,31);
    body.drawImage(kitten,376,668,247,249);
    const wheels=[276,953].map(x=>{
      const wheel=layer(276,276);
      wheel.beginPath();wheel.arc(138,138,134,0,2*PI);wheel.clip();
      wheel.drawImage(car,138-x,138-1105);
      wheel.strokeStyle='#455683';wheel.lineWidth=8;wheel.lineCap='round';
      for(const a of [0,PI]){
        wheel.beginPath();wheel.arc(138,138,108,a,a+.41);wheel.stroke();
      }
      oval(wheel,152,108,8,7,'#ffcf63');
      body.globalCompositeOperation='destination-out';
      oval(body,x,1105,136,136,'black');
      return wheel.canvas;
    });
    body.clearRect(0,1112,1254,142);
    body.globalCompositeOperation='destination-over';
    body.fillStyle='#ff8cca';
    for(const x of [276,953])body.fillRect(x-144,949,288,157);
    function twinkle(x,y,t,offset){
      let a=Math.pow((1+cos(t*2.65+offset))/2,4);
      ctx.save();ctx.translate(x,y);ctx.rotate(.4*sin(t*2.65+offset));
      ctx.globalAlpha=.22+.78*a;ctx.scale(.45+a,.45+a);
      ctx.fillStyle='#fffde0';ctx.shadowColor='#fff496';ctx.shadowBlur=15;
      ctx.beginPath();ctx.moveTo(0,-24);ctx.quadraticCurveTo(2,-2,21,0);
      ctx.quadraticCurveTo(2,2,0,24);ctx.quadraticCurveTo(-2,2,-21,0);
      ctx.quadraticCurveTo(-2,-2,0,-24);ctx.fill();ctx.restore();
    }
    function paint(t,exit=0){
      // A brief wind-up, acceleration to the right and then a view of the village.
      const drive=Math.max(0,(exit-.12)/.88);
      const advance=1535*drive*drive - 23*sin(PI*Math.min(1,exit/.36));
      const fade=Math.min(1,exit/.66);
      let land=Math.max(0,(exit-.715)/.285);
      land=land*land*(3-2*land);
      const s=t*speed;
      ctx.drawImage(wall.canvas,0,0);
      ctx.globalAlpha=1-fade*fade;
      ctx.drawImage(title.canvas,-130*fade*fade,0);
      ctx.globalAlpha=1;
      tile(horizon,t*26,0,640+80*land);
      tile(woods,t*69,0,645+108*land);
      lane.clearRect(0,0,lane.canvas.width,750);
      const offset=(t*114+36)%near.canvas.width;
      lane.drawImage(near.canvas,-offset,0);
      lane.drawImage(near.canvas,near.canvas.width-offset,0);
      lane.globalCompositeOperation='destination-in';
      lane.fillStyle=mist;lane.fillRect(0,0,lane.canvas.width,750);
      lane.globalCompositeOperation='source-over';
      ctx.globalAlpha=1-land;
      ctx.drawImage(lane.canvas,785,85);
      ctx.globalAlpha=land;
      if(land>0) {
        fir(ctx,1660,920,324,0);
        fir(ctx,1556,919,183,1);
        fir(ctx,7,927,214,1);
      }
      ctx.globalAlpha=1;
      tile(track,s,0,785+93*land);
      for(const [u,v,r,z] of flakes){
        const x=((u-t*(57+z*100))%W+W)%W, y=(v+t*(24+z*62))%H;
        const alpha=(x<767 && x>82 && y>65 && y<718) ? .15 : .94;
        ctx.globalAlpha=alpha*(1-land*.86);
        oval(ctx,x,y,r,r*.94,'#fff');
      }
      ctx.globalAlpha=1;
      if(exit>=1)return;
      const back=890+12*sin(1.14*t)+advance, front=back+axle;
      const left=terrain(s+back)-radius+93*land,right=terrain(s+front)-radius+93*land;
      const mx=(front+back)/2,my=(left+right)/2;
      const pitch=Math.atan2(right-left,axle)+.008*sin(t*5.3)-.028*sin(drive*PI);
      drawCar(t,back,front,left,right,mx,my+3.6*sin(t*7.4),pitch,(s+back-890)/radius,908+93*land);
    }
    function drawCar(t,back,front,left,right,mx,my,pitch,angle,ground,sprite=body.canvas,tires=wheels){
      oval(ctx,mx,ground,357,13,'#446cb742');
      ctx.save();ctx.translate(mx,my);ctx.rotate(pitch);ctx.scale(scale,scale);
      ctx.translate(-614.5,-1105);
      ctx.drawImage(sprite,0,0,1254,1254);
      twinkle(1082,454,t,0);twinkle(623,253,t,3.2);twinkle(559,984,t,1.8);
      ctx.restore();
      for(const [i,x,y] of [[0,back,left],[1,front,right]]){
        ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
        ctx.drawImage(tires[i],-138,-138,276,276);ctx.restore();
      }
      for(let i=0;i<22;i++) {
        const life=(t*1.65+i*.38197)%1;
        const x=back-48-life*(142+42*sin(i*864));
        const y=left+radius-6-life*(1-life)*(110+90*sin(i*13.4));
        ctx.globalAlpha=(1-life)*.89;
        const r=3+i%6;
        oval(ctx,x,y,r,r*.86,'#fff');
      }
      ctx.globalAlpha=1;
    }
    // Only refresh the snowy strip on the screens after the welcome. The village stays still.
    const roadTop=780, strip=layer(W,H-roadTop), miniature=.143;
    // Prepare the small artwork once, so the long-running loop stays inexpensive.
    function shrink(src,size){
      const small=layer(size,size);
      small.imageSmoothingQuality='high';
      small.drawImage(src,0,0,size,size);
      return small.canvas;
    }
    const tinyCar=shrink(body.canvas,252);
    const tinyWheels=wheels.map(w=>shrink(w,56));
    let journey=0;
    function smallDrive(time){
      if(last!==undefined)journey+=Math.max(0,(time-last)/1000);
      last=time;
      const phase=reduced.matches?4.5:journey%16;
      const x=phase*132-72;
      ctx.drawImage(strip.canvas,0,roadTop);
      if(x<W+95){
        const trackY=u=>923+2.1*sin(u*.033)+1.1*cos(u*.068);
        const span=miniature*axle/2;
        const a=trackY(x-span),b=trackY(x+span);
        const lean=Math.atan2(b-a,2*span);
        const axleY=(a+b)/2-radius*miniature;
        ctx.save();
        ctx.translate(x,axleY);
        ctx.scale(miniature,miniature);
        drawCar(journey,-axle/2,axle/2,(a-b)/(2*miniature),(b-a)/(2*miniature),
          0,4*sin(journey*8),lean,x/(radius*miniature),radius,tinyCar,tinyWheels);
        ctx.restore();
      }
      if(!reduced.matches)frame=requestAnimationFrame(smallDrive);
    }
    function startGuide(){
      paint(elapsed,1);
      strip.drawImage(screen,0,-roadTop);
      smallDrive(performance.now());
    }
    let frame,elapsed=0,last,departure=null;
    // The next screen comes in while the big car is still driving off.
    function handOver(){
      if(departure.handed)return;
      departure.handed=true;
      intro.classList.remove('leaving');
      departure.done();
    }
    function finish(){
      handOver();
      departure=null;
      startGuide();
    }
    function tick(time) {
      if(last!==undefined)elapsed+=Math.min(.08,(time-last)/1000);
      last=time;
      const exit=departure?Math.max(0,(time-departure.start)/1150):0;
      if(exit>=.5)handOver();
      if(exit>=1){finish();return}
      paint(elapsed,exit);
      frame=requestAnimationFrame(tick);
    }
    function resume(){
      cancelAnimationFrame(frame);last=undefined;
      if(document.hidden)return;
      if(departure?.handed&&!intro.hidden)departure=null; // back on the welcome before the car was gone
      if(intro.hidden&&!departure){startGuide();return}
      journey=0;
      if(reduced.matches){
        if(departure)finish();
        else paint(0);
      }else frame=requestAnimationFrame(tick);
    }
    intro.depart=done=>{
      if(departure)return;
      if(reduced.matches){done();return}
      departure={start:performance.now(),done};
      intro.classList.add('leaving');
    };
    new MutationObserver(resume).observe(intro,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('visibilitychange',resume);
    reduced.addEventListener('change',resume);
    resume();
    if(queued)intro.depart(queued);
  }).catch(()=>{
    intro.classList.add('still');
    intro.depart=done=>done();
    if(queued)queued();
  });
})();
