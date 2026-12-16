// Forecourt of the existing hotel. All positions use the tower SVG's coordinates.
// Bake the paving, canopy, trees and lamps once; only repaint the doors and guests.
(() => {
  const tower = document.querySelector('.tower');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const width = 1440, bottom = 1900;
  const layer = top => {
    const el = document.createElement('canvas');
    el.className = 'forecourt';
    el.style.height = (bottom-top)/19+'%';
    tower.append(el);
    return {el,top,ctx:el.getContext('2d')};
  };
  const scene = layer(1400), cast = layer(1530);
  const {min,max,sin,cos,abs,PI} = Math;
  const sat = n=>max(0,min(n,1));
  const ease = n=>{const s=sat(n); return s*s*(3-2*s)};
  const ink='#0a0e1b', brass='#ffcb78';
  let c;
  function group(x,y,draw,sx=1,sy=sx){
    c.save(); c.translate(x,y); c.scale(sx,sy); draw(); c.restore();
  }
  function box(x,y,w,h,fill){
    c.fillStyle=fill;
    c.fillRect(x,y,w,h);
  }
  function shape(fill,...xy){
    c.beginPath(); c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath(); c.fillStyle=fill; c.fill();
  }
  function line(stroke,w,...xy){
    c.beginPath(); c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.strokeStyle=stroke; c.lineWidth=w; c.stroke();
  }
  function fade(x,y,dx,dy,...colours){
    const g=c.createLinearGradient(x,y,x+dx,y+dy);
    colours.forEach((col,i)=>g.addColorStop(i/(colours.length-1),col));
    return g;
  }
  function pool(x,y,w,h,col){
    group(x,y,()=>{
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00');
      box(-1,-1,2,2,g);
    },w,h);
  }
  // Faceted clipped crowns, with the warm faces turned towards the entrance.
  function crown(x,y,r){
    const light=x<565?1:-1;
    group(x,y,()=>{
      shape('#10212a',-37,-8,-20,-30,9,-33,32,-14,38,9,22,29,-13,31,-35,14);
      shape('#172f32',-37,-8,-20,-30,0,-10,-13,10,-35,14);
      shape('#2c4642',-20,-30,9,-33,18,-21,0,-10);
      shape('#38534a',0,-10,18,-21,22,5,-13,10);
      shape('#636748',9,-33,32,-14,22,5,18,-21);
      shape('#283c38',22,5,32,-14,38,9,22,29);
      shape('#1a302e',-13,10,22,5,22,29,4,16);
      shape('#957349',9,-33,32,-14,26,-16);
    },light*r/35,r/35);
  }
  function planter(x,y,size){
    group(x,y,()=>{
      pool(0,1,82,10,'#020412ca');
      shape('#0b0e1b',-36,-38,35,-38,30,0,-31,0);
      shape('#202638',-35,-38,14,-38,11,0,-31,0);
      shape('#384052',-37,-37,-24,-45,36,-44,38,-37);
      box(-37,-38,75,3,'#4a5361');
      box(-5,-134,10,95,'#191522');
      line('#291e25',6,0,-75,-25,-112,0,-86,22,-123);
      crown(-23,-116,32); crown(19,-113,36);
      crown(0,-150,39); crown(-3,-115,26);
    },size);
  }

  function lamp(x,y,dir){
    group(x,y,()=>{
      pool(0,0,65,9,'#07081bc0');
      box(-6,-257,12,257,ink); box(-6,-251,2,249,'#54505a');
      box(-9,-46,18,46,ink);box(-12,-10,24,10,'#101222');
      box(-7,-44,3,32,'#353348');
      line(ink,9,0,-250,19,-274,62,-274);
      line('#556074',2,-4,-254,16,-279,63,-279);
      shape('#22283a',21,-276,67,-276,79,-265,13,-265);
      shape(ink,13,-265,79,-265,73,-258,17,-258);
      shape(fade(45,-260,0,263,'#ffd78c46','#ffbc6512','#ffb06200'),20,-259,71,-259,173,0,-84,0);
      box(20,-260,51,4,'#fff1c1'); pool(45,-257,66,37,'#ffbc5d85');
    },dir,1);
  }

  function bench(x,y){
    group(x,y,()=>{
      c.transform(1,-.04,0,1,0,0);
      pool(0,0,100,10,'#03071ac9');
      for(const s of [-60,58]){
        box(s,-55,6,55,ink);box(s+9,-30,7,30,ink);
        line('#303442',3,s,-35,s+11,-35,s+15,-30);
      }
      for(let i=0;i<3;i++){
        box(-74,-56+i*9,148,8,'#663e32');
        box(-74,-56+i*9,148,2,'#bd8052')
      }
      shape('#ae6d46',-75,-30,72,-30,80,-23,-66,-23);
      box(-66,-23,146,5,'#4f332e');
    });
  }

  function lobby(){
    // Recessed glazing behind a short projecting bronze awning.
    pool(563,1618,242,209,'#ff96224a');
    box(497,1502,135,233,ink);
    box(505,1510,118,217,fade(505,0,118,0,'#be692b','#ffd585','#ffb04c'));
    box(510,1510,107,26,fade(513,1510,0,26,'#ffba64','#ffe49a'));
    box(508,1535,111,9,'#37212a');
    box(516,1544,96,175,fade(0,1544,0,175,'#fff2b8','#ffb345','#c56931'));
    box(521,1644,86,38,'#ab5830');
    box(521,1643,86,4,'#743e27');
    box(521,1648,86,4,'#ffa547');
    shape('#f7ae52',520,1682,608,1682,622,1728,506,1728);
    for(const s of [536,589]){
      box(s,1544,1.7,34,'#724026');box(s-5,1577,12,4,'#a9642c');
      box(s-5,1581,12,7,'#fff8c9');pool(s,1585,30,34,'#fffcc488');
    }

    for(const x of [489,645]){
      pool(x,1603,51,128,'#ffa34569');
      box(x-6,1563,12,53,ink);
      box(x-4,1567,8,42,'#ffdc87');pool(x,1587,21,50,'#ffcb5a8f');
    }
    shape('#120f18',441,1496,663,1491,688,1509,468,1513);
    shape('#594539',441,1495,468,1513,468,1476,441,1460);
    shape('#121722',441,1460,663,1456,663,1495,441,1499);
    line('#667083',3,441,1460,663,1456);
    line('#ffc67a',3,445,1498,663,1494);
    line('#d69349',2,663,1494,688,1509);
    group(552,1485,()=>{
      c.rotate(-.017);c.fillStyle='#fbd69d';c.font='600 16px Arial';
      c.textAlign='center';c.fillText('H  O  T  E  L',0,0)
    });
    for(let i=0;i<5;i++){
      const x=480+i*42;
      box(x,1503-i,8,3,'#ffe8b2');
      pool(x,1507-i,28,21,'#ffb04761');
    }
    // Warm table lamps behind the ground-floor glass.
    for(const bay of [-390,-78,78,234]){
      const wall=bay<0;
      const k=1/(1+abs(bay)/(wall?6430:4570));
      const x=790+bay*k;
      group(x,1580-34*k,()=>{
        c.scale(k*k,k);
        c.transform(1,wall?-.006:.008,0,1,0,0);
        c.globalAlpha=wall?1:.56;
        box(-57,-1,114,123,fade(0,0,0,119,'#1a1822','#392832','#151622'));
        const u=wall?(bay===-390?-24:24):26;
        pool(u,69,61,72,'#ffa73576');
        box(u-1,63,3,30,'#30202a');
        shape('#ffd286',u-10,48,u+10,48,u+16,65,u-16,65);
        box(-57,91,114,32,'#13141f');box(-57,91,114,3,'#5d4541');
        box(-3,0,6,123,'#0c0f18');
      })
    }
  }

  const ground=x=>1772+(x-790)*(x<790?.03:-.042);
  const kerb=x=>1849+(x-790)*(x<790?.04:-.043);
  let lampInset;
  function street(){
    c=scene.ctx;
    box(0,1400,width,382,fade(0,1400,0,382,'#0d183000','#0c24505c','#0e1b389a'));
    lobby();
    box(0,1800,width,100,fade(0,1800,0,100,'#141f33','#0a152c','#101a2b'));
    lampInset=tower.clientWidth>innerWidth?117:0;
    const inset=lampInset;
    // A narrow strip of roadway and a bevel along the kerb.
    for(let x=-29;x<width;x+=150){
      shape('#72778670',x,kerb(x)+43,x+67,kerb(x+67)+43,x+71,kerb(x+67)+46,x+4,kerb(x)+46)
    }
    for(const [offset,col] of [[11,'#0a0e1d'],[8,'#1b2435'],[3,'#747985'],[0,'#323c55']]){
      shape(col,0,ground(0),790,1772,1440,ground(1440),1440,kerb(1440)+offset,790,1849+offset,0,kerb(0)+offset)
    }
    for(const x of [224+inset,1184-inset]){
      pool(x,ground(x)+47,222,70,'#ffad617c');
      pool(x,ground(x)+48,137,49,'#ffca898a');
      pool(x,kerb(x)+42,62,30,'#ffa75035');
    }
    shape('#070d2073',0,ground(0),790,1772,1440,ground(1440),1440,ground(1440)+6,790,1783,0,ground(0)+9);
    pool(562,1769,243,82,'#e498477a');
    shape(fade(0,1731,0,114,'#ffb844a8','#ffb54850','#ff974000'),505,1729,621,1729,719,1850,335,1841);
    for(let x=-50;x<1550;x+=91){
      const u=x+(x-730)*.069;
      line('#08102966',1.5,x,ground(x),u,kerb(u));
    }
    for(let row=1;row<4;row++){
      const h=row*.25;
      const y=x=>ground(x)*(1-h)+kerb(x)*h;
      line('#0c142b5e',1.4,0,y(0),790,y(790),1440,y(1440));
    }
    for(let j=0;j<3;j++){
      const x=467+10*j,y=1755-12*j,w=194-20*j;
      shape('#171b29',x,y,x+w,y+5,x+w,y+13,x,y+8);
      shape('#65616a',x,y,x+w,y+5,x+w-9,y-1,x+9,y-6);
      line('#f3cd936e',2,x,y,x+w,y+5);
    }
    pool(561,1749,122,45,'#ffbd6169');
    shape('#44212a',522,1728,606,1728,621,1765,498,1762);
    for(let i=0;i<3;i++)line('#a9503775',3,521-i*8,1734+i*12,609+i*5,1736+i*12);
    planter(92+inset,ground(92+inset)+5,1.22);planter(1318-inset,ground(1318-inset)+4,1.3);
    planter(453,1759,.55);planter(673,1766,.55);
    lamp(167+inset,1782,1);lamp(1238-inset,1779,-1);
    bench(1007,1770);
    // Feather the pools of light out into the cool edges of the pavement.
    pool(565,1780,204,56,'#ffb15749');
    pool(779,1808,147,37,'#05133136');
    pool(0,1680,214,377,'#050922a1');
    pool(1440,1680,226,378,'#050922b8');
  }

  function doors(open){
    c.save();
    c.beginPath();c.rect(505,1544,118,183);c.clip();
    for(const side of [-1,1]){
      group(564+side*open*48,1544,()=>{
        box(0,0,59,183,fade(0,0,59,0,'#f6aa3cb3','#925028ba'));
        shape('#ffeab024',5,1,55,1,55,84,5,148);
        box(0,0,3,183,'#281c20');
        box(12,64,4,35,'#51414a');box(12,64,1,35,brass);
        box(0,178,59,5,'#352630');
      },side,1)
    }
    c.restore();
  }

  // Silhouettes pick up the lights as they pass each pool on the pavement.
  const outfits=[
    // coat, lit face of coat, trousers, hair, skin
    ['#743b2b','#cb7441','#162235','#342129','#cf8454'],
    ['#234352','#467376','#1d2540','#281c23','#b46843'],
    ['#564139','#b0875e','#162035','#a14f2a','#eead71'],
    ['#222b46','#415581','#141831','#30202b','#b47a50'],
    ['#866026','#d59635','#252437','#331f21','#e0a371'],
    ['#46263b','#984655','#241932','#231a26','#834932'],
  ];
  function guest(x,y,style,dir,stride,k,front=0,opacity=1){
    const [coat,lit,pants,hair,skin]=outfits[style];
    const walk=1-abs(front),back=front<-.52;
    const hip=-53+1.6*cos(stride*2);
    const lamp=x<388?216+lampInset:x>888?1188-lampInset:563;
    const warm=sat(1-abs(lamp-x)/227);
    const swing=cos(stride);
    group(x,y,()=>{
      c.globalAlpha=opacity;
      const reach=(x-lamp)*dir*.22;
      shape('#070a1e70',-13,0,13,1,reach+16,15,reach-5,18);
      pool(0,0,36,6,'#09091de6');

      function leg(near){
        const phase=stride+(near?0:PI);
        const side=near?1:-1;
        const foot=side*8*(1-walk)+cos(phase)*walk*17;
        const ankle=-6+min(0,sin(phase))*8;
        const knee=(foot*.5)+walk*(4+max(0,-sin(phase))*7);
        const kneeY=hip+23-min(0,-cos(phase))*3;
        line(near?pants:ink,13,side*3,hip,knee,kneeY,foot,ankle);
        line(near?'#46516a':'#2e3144',2,knee+5,kneeY,foot+5,ankle);
        shape(ink,foot-7,ankle-4,foot+5,ankle-5,foot+12,ankle+2,foot+10,ankle+6,foot-7,ankle+6);
        line('#7d7070',1.2,foot-6,ankle+5,foot+10,ankle+5);
      }
      function arm(near){
        const carry=near&&style===0&&walk>.45;
        const ax=carry?-21:near?-14*swing*walk-18*(1-walk):14*swing*walk+18*(1-walk);
        const ay=hip+2-3*abs(swing);
        const sx=(near?-1:1)*(4+11*(1-walk)),elbow=ax*.6-4*walk;
        line(near?coat:'#151628',11,sx,hip-32,elbow,hip-14,ax,ay);
        if(near)line(lit,2,sx+3,hip-33,elbow+4,hip-13,ax+4,ay);
        if(carry)group(ax,ay,()=>{
          c.rotate(.41);
          line('#a4a2ab',2,0,0,1,22);
          box(-13,19,24,32,'#0a1125');
          box(-11,20,17,30,'#34435e');box(-13,19,21,3,'#727784');
          for(let i=-8;i<5;i+=5)box(i,24,2,24,'#212f4e');
          for(const i of [-8,7])box(i,50,5,4,ink)
        },1,-ay/52);
        if(near&&style===2){
          line('#1a1821',2,ax-5,ay+7,ax-5,ay,ax+5,ay,ax+5,ay+7);
          box(ax-14,ay+6,28,20,'#341e21');box(ax-14,ay+6,28,8,'#784331');
          box(ax-2,ay+12,4,4,brass);
        }
        box(ax-4,ay-2,8,8,skin);
      }
      leg(false); arm(false); leg(true);
      group(0,hip,()=>{
        const hem=style===2||style===5?14:2;
        shape(coat,-16,hem,-13,-33,-6,-40,9,-39,15,-27,14,hem);
        shape(lit,-6,-39,8,-40,15,-29,13,hem,5,hem,3,-31);
        shape('#060b2070',-16,hem,-13,-33,-6,-40,-1,hem);
        if(!back)line('#12142180',1.4,9*walk,-34,9*walk,hem);
        if(style===1||style===5){
          box(-13,-42,25,8,style===1?'#df9c54':'#eda58e');
          shape('#a45939',-12,-39,-27,-27,-20,-25,-3,-37);
        }
        group(walk*3,-54,()=>{
          shape(back?hair:skin,-11,-8,10,-9,13,3,8,13,-7,11,-12,5);
          shape(hair,-14,0,-12,-12,-4,-17,10,-14,15,-6,4,-6,1,3,-8,7,-10,12);
          shape('#ffffff19',-12,-12,-4,-17,10,-14,15,-6,0,-10);
          if(!back){
            box(-3,0,5,5,skin);
            if(walk>.56)shape(skin,10,-1,16,4,11,5);
            if(walk<.48)box(-5,-1,2,2,ink);
            box(8,-1,2,2,'#29222c');
            if(style===3)shape(hair,1,2,7,7,13,6,10,14,3,13);
          }
          if(style===5)shape(hair,-12,-12,-6,-6,-10,17,-21,14);
          if(style===1)shape(hair,-10,-9,-24,-11,-24,-19,-16,-24,-8,-21);
          if(style===4){box(-13,-13,25,10,'#d4862e');box(-14,-7,30,4,'#ffbb4b')}
          if(style===3){box(-14,-14,26,9,'#344866');box(-13,-8,32,4,'#0a1428')}
        })
      });
      arm(true);
      // Blue shade away from the door, amber edge lighting on the near side.
      c.globalAlpha=opacity*(.07+.4*(1-warm));
      shape('#0a1434',-10,hip-31,-7,hip-40,8,hip-40,14,hip-28,13,hip+2,-13,hip+2);
      const side=x<lamp?dir:-dir;
      c.globalAlpha=opacity*(.14+.72*warm);
      line('#ffcf85',1.6,walk*3+12*side,hip-64,walk*3+4*side,hip-70,walk*3-6*side,hip-69);
      line('#ffbd61',1.7,7*side,hip-39,14*side,hip-32,15*side,hip-22);
    },dir*k,k);
  }

  // Signed time from the threshold. Match the sliding leaves to each arrival.
  const trips = [
    // door time, style, street side, entering
    [-.88,2,1,false], [3.3,0,-1,true], [8,3,-1,false],
    [12.9,4,1,true], [17.4,5,1,false], [23.2,1,-1,true],
  ];
  function draw(t){
    c=cast.ctx;
    c.clearRect(0,cast.top,width,bottom-cast.top);
    const people=[];
    let open=0;
    for(const [at,style,side,enter] of trips){
      const delta=(t-at+42)%28-14;
      const age=enter?-delta:delta;
      if(age<-.8)continue;
      open=max(open,ease((age+.75)/.62)*(1-ease((age-.8)/.64)));
      if(age<-.16)continue;
      const progress=sat((age+.15)/1.66);
      const dist=age<.7?0:age<1.7?(age-.7)**2/2:age-1.2;
      const x=564+side*dist*91;
      if(x< -82||x>1522)continue;
      const facing=(enter?-1:1)*(1-ease((age-.59)/1.01));
      const y=1722+progress*(ground(x)+24-1722);
      people.push([x,y,style,side*(enter?-1:1),delta*9,.88+progress*.14,facing,ease((age+.16)/.48)]);
    }
    doors(open);
    for(const [start,speed,style,lane] of [[85,93,3,59],[838,-74,1,43],[914,-74,5,54],[1243,82,4,39]]){
      const x=((start+speed*t+90)%1620+1620)%1620-90;
      const k=.94+lane*.003;
      people.push([x,ground(x)+lane,style,Math.sign(speed),(start+abs(speed)*t)/(k*10.7),k])
    }
    people.sort((a,b)=>a[1]-b[1]);
    for(const person of people)guest(...person);
  }

  let time=0, last=null, frame=0, visible=false;
  function resize(){
    const resolution=min(2,tower.clientWidth*devicePixelRatio/width);
    for(const {el,ctx,top} of [scene,cast]){
      el.width=Math.ceil(width*resolution);
      el.height=Math.ceil((bottom-top)*resolution);
      const sy=el.height/(bottom-top);
      ctx.setTransform(el.width/width,0,0,sy,0,-top*sy);
    }
    street();
    draw(time);
  }
  function tick(now){
    if(last===null)last=now;
    if(now-last>=32){
      time+=min(.08,(now-last)/1000);
      last=now;draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=null;
    if(visible&&!document.hidden&&!still.matches)frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(tower);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  }).observe(cast.el);
  still.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
})();
