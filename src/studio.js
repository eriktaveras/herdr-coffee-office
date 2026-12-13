import * as T from 'three';
import {rboxGeo} from './materials.js';
export const desks=[[-4.42,-1.89],[-1.72,-1.89],[.98,-1.89],[-4.42,1.21],[-1.72,1.21],[.98,1.21]];
export const seats=[[3.25,-1.85],[4.32,-1.85],[5.38,-1.85],[3.25,1.42],[4.32,1.42],[5.38,1.42]];
export const eye=[5.52,11.64,15],center=[2.46,1.21,0],frame=20.15;
export function studio(mode=1){
 const night=mode===0,day=mode===2;
 let seed=23148;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const root=new T.Group(),mats=new Map(),geos=new Map();
 function add(g,c,x,y,z,glow=0){
   const key=c+':'+glow;
   if(!mats.has(key)){
    const m=new T.MeshStandardMaterial({color:c,roughness:.57,emissive:glow?c:0,emissiveIntensity:glow*.54});
    m.userData.energy=glow;mats.set(key,m);
   }
   const mesh=new T.Mesh(g,mats.get(key));mesh.position.set(x,y,z);root.add(mesh);return mesh;
 }
 function cached(k,make){if(!geos.has(k))geos.set(k,make());return geos.get(k)}
 function box(x,y,z,w,h,d,c,r=0,l=0){return add(r?rboxGeo(w,h,d,r):cached([w,h,d].join(),()=>new T.BoxGeometry(w,h,d)),c,x,y,z,l)}
 function tube(x,y,z,rad,h,c,top=rad,l=0){return add(cached('t'+[rad,top,h],()=>new T.CylinderGeometry(top,rad,h,24)),c,x,y,z,l)}
 function ball(x,y,z,w,h,d,c,l=0){const a=add(cached('s',()=>new T.SphereGeometry(1,14,10)),c,x,y,z,l);a.scale.set(w,h,d);return a}
 const ink=0x17233c,metal=0x324562,wood=0xb86c45,oak=0xe6a774,bone=0xffe7c5,mint=0x53ffda,amber=0xffb450,white=0xfff0ce;
 function plant(x,y,z,s=1){
  tube(x,y+s*.234,z,.187*s,.46*s,bone,.26*s);
  tube(x,y+s*.46,z,.24*s,.028*s,0x4d3238);
  for(let i=0;i<13;i++){
   const u=i*2.4,d=s*(.04+rand()*.255),h=s*(.16+rand()*.33);
   const leaf=ball(x+Math.cos(u)*d,y+.45*s+h*.91,z+Math.sin(u)*d,.088*s,h,.055*s,[0x1b735f,0x439871,0x83c354,0x33885c][i%4]);
   leaf.rotation.order='YXZ';leaf.rotation.y=-u;leaf.rotation.z=-Math.min(1,d/h);
  }
 }
 // Floating walnut plinth with a brass inlay and individual boards.
 box(0,-.27,0,12.6,.42,7.76,ink,.13);box(0,-.084,0,12.5,.076,7.68,wood,.032);
 box(0,-.179,3.873,12,.025,.015,amber,0,1.35);
 for(let i=0;i<20;i++){
  const z=-3.61+i*.38;let x=-6.20;
  while(x<6.19){const w=Math.min(1.35+rand()*2.15,6.2-x);
   if(w>.03)box(x+w/2,-.03,z,w-.012,.06,.372,[0xb2755c,0xa96957,0xc98b66,0xb47761,0xc3896f][Math.floor(rand()*5)]);
   x+=w;
  }
 }
 box(0,1.78,-3.74,12.52,3.62,.22,ink,.04);
 box(-6.16,1.78,0,.20,3.62,7.64,ink,.04);
 box(-6.16,3.593,0,.255,.082,7.69,oak,.025);box(.02,3.6,-3.74,12.65,.082,.27,oak,.025);
 box(-6.16,1.78,3.79,.235,3.63,.12,wood,.024);
 // Sunset city beyond the steel windows.
 for(let i=0;i<60;i++){
  const col=new T.Color(night?0x3f51af:day?0xbdedff:0xff8c47).lerp(new T.Color(night?0x091445:day?0x2684e7:0x873986),i/59);
  box(-.15,.58+i*.047,-3.612,6.98,.049,.021,col.getHex(),0,day?1.36:night?.43:.92);
 }
 const radius=night?.294:day?.33:.474;
 tube(1.39,night?2.42:2.19,-3.56,radius,.035,night?0xc1eaff:0xffde88,radius,night?2.15:3).rotation.x=Math.PI/2;
 if(night){
  for(let k=0;k<53;k++){
   let x=-3.5+6.66*((k*.618)%1),y=2.06+1.32*((k*.387)%1);
   if(Math.hypot(x-1.39,y-2.42)>.36)ball(x,y,-3.566,.011,.013,.01,0xbfe4ff,2.55);
  }
 }else{
  for(const [x,y] of [[-2.94,2.6],[-.67,3.15],[2.41,2.37]]){
   for(let j=0;j<4;j++)ball(x+j*.17,y+Math.sin(j*1.4)*.023,-3.57,.21,.068+Math.sin(j)*.06,.028,day?0xf6fcff:0xffb68d,day?1.04:.58);
  }
 }
 for(let layer=0;layer<2;layer++){
  let x=-3.62;
  while(x<3.24){
   const w=.21+rand()*.42,h=.44+rand()*(layer?1.23:1.68),z=-3.509+layer*.073;
   box(x+w/2,.49+h/2,z,w,h,.044,night?(layer?0x101530:0x272359):day?(layer?0x648bac:0x9fb9d5):(layer?0x343258:0x785678));
   if(rand()>.67)box(x+w/2,.58+h,z,.028,.25,.026,ink);
   for(let k=0;k<w-.10;k+=.12)for(let j=.22;j<h-.08;j+=.176)if(rand()>.55)
   box(x+.069+k,.49+j,z+.03,.052,.08,.02,rand()>.4?0xffb36f:0xa89cff,0,day?.19:night?2.38:1.42);
   x+=w+.018;
  }
 }
 for(let i=0;i<6;i++)box(-3.66+i*1.4,1.946,-3.355,.079,2.95,.16,ink,.012);
 for(const y of [.56,2.86,3.4])box(-.15,y,-3.35,7.08,.087,.15,ink);
 box(-.13,.545,-3.34,7.19,.102,.57,oak,.024);
 box(-.13,.46,-3.098,7.14,.036,.025,amber,0,3);
 for(const x of [-3.29,2.8])plant(x,.60,-3.32,.65);
 // Slatted wall and individually lettered, illuminated Taveras sign.
 for(let i=0;i<18;i++)box(3.44+i*.163,1.78,-3.51,.111,3.52,.19,wood,.014);
 box(4.75,2.21,-3.332,2.80,1.21,.152,0x11273a,.092);
 const letters={T:['11111','00100','00100','00100','00100','00100','00100'],'/':['00001','00001','00010','00100','01000','10000','10000'],H:['10001','10001','10001','11111','10001','10001','10001'],Q:['01110','10001','10001','10001','10101','10010','01101']};
 for(const [i,key] of [...'T/HQ'].entries())letters[key].forEach((r,j)=>[...r].forEach((v,k)=>{if(v==='1')box(3.604+i*.618+k*.096,2.51-j*.098,-3.237,.098,.10,.052,i<2?mint:white,0,2.7)}));
 for(const x of [-2.1,.63,3.96]){
  const y=3.04+(x>0?.09:0);
  tube(x,y+.30,-2.77,.017,.61,ink);
  tube(x,y,-2.77,.29,.235,ink,.104);tube(x,y-.114,-2.77,.29,.036,amber,.29,3.2);ball(x,y-.146,-2.77,.11,.08,.11,white,4);
 }
 // Server bay and books on the west wall.
 box(-4.94,1.79,-3.396,2.28,3.46,.39,metal,.036);
 for(const x of [-5.45,-4.43]){
  box(x,1.74,-3.142,.95,3.14,.22,ink,.041);
  for(let i=0;i<10;i++){
   const y=.43+i*.274;box(x,y,-3,.855,.231,.091,metal,.025);
   for(let j=0;j<6;j++)box(x-.32+j*.064,y,-2.947,.027,.107,.016,ink);
   for(let j=0;j<3;j++)box(x+.186+j*.075,y,-2.943,.036,.04,.02,rand()>.24?mint:amber,0,2.6);
  }
 }
 for(const z of [-2.15,-.17,1.82,3.29])box(-5.92,1.73,z,.29,3.46,.085,wood,.015);
 for(let i=0;i<5;i++){
  const y=.33+i*.638;box(-5.85,y,.56,.49,.067,5.6,oak,.016);
  box(-5.625,y-.042,.56,.024,.021,5.49,amber,0,1.88);
  for(let j=0;j<3;j++){
   let z=-2.05+j*1.98;
   if((j+i)%3===1){plant(-5.82,y+.04,z+.59,.48);continue}
   for(let k=0;k<8;k++){
    if(z>3)break;
    const h=.23+rand()*.278,th=.095+rand()*.063;
    box(-5.816,y+.04+h/2,z,.293,h,th,[0xdb785a,0x438c88,0xf0c285,0x454e76,0xefd9b7][Math.floor(rand()*5)]);
    box(-5.664,y+.023+h*.75,z,.012,.028,th*.87,bone);
    z+=th+.025;
   }
  }
 }
 plant(-5.61,0,3.26,1.13);plant(5.74,0,-2.964,1.08);
 // Two work islands. Tactile accessories, mechanical keys, articulated displays.
 const tints=[0x33dfcc,0xc3a5ff,0xffb166,0x66baff,0xff926b,0xfbcc63];
 desks.forEach(([x,z],i)=>{
  const color=tints[i];
  box(x,.012,z+.29,2.41,.027,2.18,0x3a4056,.013);
  box(x,.028,z+.29,2.33,.015,2.1,0x2e364c);
  box(x,.71,z+.768,2.24,.108,.942,oak,.041);
  box(x,.65,z+1.22,2.084,.032,.024,color,0,1.5);
  for(const d of [-.92,.92]){
   box(x+d,.36,z+.76,.115,.65,.569,ink,.025);
   box(x+d,.084,z+.76,.169,.077,.78,metal,.023);
  }
  box(x,.772,z+.725,1.35,.022,.701,0x252b44,.01);
  box(x,.825,z+.489,.81,.062,.236,0x475775,.017);
  for(let n=0;n<3;n++)for(let k=0;k<10;k++)box(x-.349+k*.077,.866,z+.413+n*.067,.065,.025,.048,k===9?color:bone);
  ball(x+.541,.81,z+.478,.059,.052,.102,bone);
  box(x-.346,.815,z+.911,.475,.063,.212,metal,.018);
  box(x-.346,1.017,z+.904,.092,.426,.079,ink,.012);
  box(x-.346,1.233,z+.947,1.268,.731,.084,ink,.047);
  box(x-.346,1.22,z+.991,1.124,.611,.018,metal,.009);
  box(x-.346,1.234,z+1.006,.198,.052,.015,color,0,1.8);
  box(x-.346,1.233,z+.901,1.169,.637,.01,0x182435);
  for(let j=0;j<7;j++)box(x-.666+rand()*.114,1.473-j*.08,z+.888,.15+rand()*.42,.025,.012,j%3===0?color:white,0,.9);
  tube(x+.85,.88,z+.59,.111,.221,color);
  tube(x+.85,.994,z+.59,.093,.009,0x482917);
  box(x+.98,.886,z+.59,.089,.118,.054,color,.026);
  if(i%2===0)plant(x+.725,.763,z+1.034,.43);
  else{
   box(x+.713,1.033,z+1.04,.298,.53,.276,ink,.036);
   for(let n=0;n<5;n++)box(x+.713,.907+n*.063,z+1.18,.18,.017,.01,color,0,1.3);
  }
  // Swivel chairs and casters.
  tube(x,.228,z,.064,.317,metal);
  for(let j=0;j<5;j++){
   const q=j*1.2566;box(x+Math.sin(q)*.162,.115,z+Math.cos(q)*.162,.064,.061,.371,ink,.024).rotation.y=q;
   ball(x+Math.sin(q)*.285,.078,z+Math.cos(q)*.285,.056,.054,.057,0x122035);
  }
  box(x,.4,z,.682,.138,.568,metal,.061);
  box(x,.667,z-.287,.641,.665,.148,ink,.071).rotation.x=-.09;
  box(x,.82,z-.195,.497,.054,.019,color,.009);
 });
 // Lounge island with stitched velvet cushions and a travertine coffee table.
 box(4.31,.019,-.19,3.677,.042,4.948,0x1a5961,.021);
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)box(2.62+i*3.37+(i?-1:1)*j*.049,.042,-.19,.021,.006,4.73,0xd9c699);
 for(const [i,[x,z]] of seats.entries()){
  const f=i<3?1:-1;
  box(x,.18,z,1.07,.285,1.03,0x174455,.076);
  box(x,.393,z,1.055,.235,.882,0x45aaa0,.111);
  box(x,.681,z-.438*f,1.055,.825,.26,0x257b81,.121).rotation.x=-.107*f;
  box(x,.69,z-.29*f,.914,.566,.171,0x429896,.082).rotation.x=-.142*f;
  if(i%3!==1)box(x+(i%3===0?-.5:.5),.474,z,.111,.46,.849,0x2e807d,.05);
 }
 tube(4.3,.255,-.2,.463,.44,wood,.328);tube(4.3,.483,-.2,.846,.104,bone);
 tube(4.3,.431,-.2,.813,.046,amber,.813,1.52);
 plant(4.46,.538,-.36,.555);box(4.02,.565,-.031,.51,.062,.31,0x4777ad,.022).rotation.y=-.25;
 for(let k=0;k<4;k++)box(3.34+k*.506,.033,3.17,.28,.026,.046,mint,0,.94);
 plant(5.83,0,2.31,1.03);
 // Curved brass guardrail and a canopy of trailing vines.
 box(-5.91,3.52,.41,.55,.13,6.33,wood,.041);
 for(let j=0;j<13;j++){
   const z=-2.43+j*.48,n=3+(j*3)%7;
   for(let k=0;k<n;k++){
    const x=-5.73+Math.min(k*.07,.23),y=3.71-k*.089;
    const o=ball(x,y,z+Math.sin(k*3)*.098,.088,.16,.077,[0x158571,0x559b45,0x79bb5d,0x33876c][(j+k)%4]);
    o.rotation.x=Math.sin(k*2.3+j)*.99;o.rotation.z=.36;
   }
 }
 for(let j=0;j<9;j++)box(-5.87,3.71,-2.63+j*.767,.019,.3,.022,amber);
 box(-5.87,3.85,.435,.023,.028,6.15,amber);
 // Pillows, two vinyl records, a table lamp and a patterned woven runner.
 for(const [x,z,col] of [[2.997,-1.97,0xf6a94e],[5.618,-1.97,0xe97855],[3.034,1.48,0xe2a65d],[5.65,1.48,0x93d8c6]]){
  const q=box(x,.726,z,.406,.44,.155,col,.072);q.rotation.z=(x>4?1:-1)*.23;q.rotation.x=z<0?-.21:.21;
 }
 for(let j=0;j<3;j++)box(4.42,.572+j*.04,.156,.43,.037,.263,[0xd95f39,0x3c5261,0xe0bfa7][j],.015).rotation.y=-.19*j;
 for(const x of [3.76,4.82])tube(x,.594,-.2,.064,.112,bone,.076);
 for(const [x,z] of [[5.948,.53],[5.948,-.76]]){
  tube(x,.09,z,.149,.122,ink);tube(x,.77,z,.019,1.32,amber);
  tube(x,1.42,z,.199,.234,bone,.114,1.15);
  ball(x,1.317,z,.081,.073,.081,amber,2.38);
 }
 for(let i=0;i<19;i++)for(let j=0;j<2;j++)box(3.04+.141*i,.049,(j?1:-1)*2.217-.19,.071,.009,.071,bone).rotation.y=.785;
 for(let j=0;j<2;j++){
  const z=.14+j*.77;
  tube(-5.59,2.06,z,.259,.053,ink,.259).rotation.z=Math.PI/2;
  tube(-5.55,2.06,z,.11,.049,j?amber:mint,.11).rotation.z=Math.PI/2;
 }
 // Personal objects and brass numbers at the front edge of the desks.
 desks.forEach(([x,z],j)=>{
   const accent=tints[j];box(x+.38,.809,z+.954,.265,.052,.342,accent,.015).rotation.y=.19;
   box(x+.38,.834,z+.954,.239,.009,.319,bone).rotation.y=.19;
   box(x+.37,.85,z+.941,.021,.021,.283,ink,.008).rotation.y=.4;
   box(x+.78,.709,z+1.245,.311,.085,.022,ink,.011);
   for(let k=0;k<j+1;k++)box(x+.663+k*.046,.71,z+1.26,.023,.038,.011,accent,0,1.52);
 });
 // Coffee bar annex: tiled floor, terracotta cabinetry, brass fittings.
 const jade=0x18635e,terracotta=0xd85836,brass=0xf3b84e,cream=0xffedcf;
 box(8.676,-.27,0,5.06,.42,7.76,ink,.12);
 box(8.677,-.074,0,4.994,.067,7.68,wood,.02);
 box(8.61,-.179,3.873,4.91,.025,.012,amber,0,1.35);
 for(let i=0;i<10;i++)for(let j=0;j<15;j++){
  const x=6.448+i*.496,z=-3.53+j*.504;
  box(x,-.019,z,.484,.039,.493,(i+j)%2?0xdebd94:0xffe4b6);
  if(i&&j)box(x-.249,.003,z-.25,.101,.01,.101,0x375969).rotation.y=.785;
 }
 box(8.682,1.78,-3.74,5,3.62,.22,0x244b49,.032);
 box(8.681,3.6,-3.74,5.01,.082,.27,oak,.021);
 for(let a=0;a<16;a++)for(let j=0;j<6;j++)box(6.383+a*.295,1.19+j*.16,-3.596,.285,.15,.062,[0xc67451,0xb95739,0xd98457][(a+2*j)%3],.012);
 // A retro mint refrigerator.
 box(10.519,1.237,-3,1.111,2.47,1.153,0x539b8c,.145);
 for(const [y,h] of [[.881,1.61],[2.062,.697]]){
  box(10.486,y,-2.437,1.074,h,.244,0x8ccfb2,.112);
  box(10.132,y+.052,-2.297,.06,.42,.088,cream,.029);
 }
 box(10.636,2.127,-2.307,.26,.133,.041,brass,.02);
 for(let k=0;k<3;k++)box(10.421+k*.188,1.398-k*.132,-2.307,.159,.214,.023,[cream,terracotta,0x427073][k],.01).rotation.z=k*.27-.21;
 plant(10.448,2.46,-3,.723);
 // Backsplash and storage, open shelves and a row of ceramic mugs.
 box(8.08,.512,-3,3.59,1.012,1.12,jade,.046);
 box(8.08,1.047,-3,3.722,.124,1.239,cream,.042);
 for(let i=0;i<6;i++){
  const x=6.615+i*.577;
  box(x,.554,-2.424,.542,.87,.092,0x2b8070,.035);box(x,.835,-2.352,.261,.033,.042,brass,.015);
 }
 box(8.072,2.09,-3.402,3.657,.08,.478,oak,.02);box(8.072,2.046,-3.2,3.602,.026,.029,amber,0,3.47);
 const coffeeCup=(x,y,z,c)=>{
  tube(x,y+.096,z,.081,.183,c,.107);
  tube(x,y+.189,z,.088,.009,0x542613);
  for(let j=0;j<6;j++)ball(x+.091+.06*Math.sin(j*.63),y+.103+.061*Math.cos(j*.63),z,.02,.022,.019,c);
 };
 for(let i=0;i<4;i++)coffeeCup(6.604+.347*i,2.13,-3.35,[cream,terracotta,0x96ded1,cream][i]);
 for(let i=0;i<4;i++){
  const x=8.368+i*.327;const h=.23+.105*(i%2);
  tube(x,2.13+h*.5,-3.36,.118,h,[0xb0714a,cream,0x855742,ink][i]);
  tube(x,2.148+h,-3.36,.127,.05,brass);box(x,2.245,-3.24,.128,.075,.009,bone);
 }
 // Espresso machine with group heads, pressure gauge, steam wand and grinder.
 box(7.091,1.484,-2.96,1.296,.743,.68,terracotta,.102);
 box(7.091,1.391,-2.593,1.152,.48,.24,ink,.024);
 box(7.091,1.724,-2.562,1.266,.243,.294,terracotta,.068);
 box(7.091,1.163,-2.476,1.32,.074,.51,metal,.028);
 for(let i=0;i<11;i++)box(6.563+.106*i,1.204,-2.49,.034,.01,.372,0x9ea6b0);
 for(let i=0;i<2;i++){
  const x=6.842+i*.464;tube(x,1.557,-2.448,.099,.143,metal);
  box(x+.112,1.505,-2.446,.246,.038,.051,ink,.014);coffeeCup(x,1.209,-2.439,cream);
  tube(x,1.721,-2.4,.069,.042,mint,.069,2.5).rotation.x=Math.PI/2;
 }
 tube(7.088,1.72,-2.419,.108,.063,ink).rotation.x=Math.PI/2;
 tube(7.088,1.72,-2.381,.086,.013,cream).rotation.x=Math.PI/2;
 box(7.083,1.723,-2.37,.013,.121,.016,terracotta).rotation.z=-.47;
 tube(7.92,1.389,-2.792,.137,.561,ink);tube(7.92,1.77,-2.792,.102,.311,0x6c412d,.187);
 tube(7.92,1.938,-2.792,.194,.053,brass);
 box(8.995,1.117,-2.94,.888,.019,.613,metal,.009);
 box(8.995,1.131,-2.94,.753,.019,.516,ink,.009);
 tube(9,1.331,-3.229,.032,.424,brass);box(9,1.545,-3.076,.063,.063,.367,brass,.026);tube(9,1.48,-2.92,.029,.114,brass);
 plant(9.637,1.113,-2.827,.536);
 // Illuminated café sign, pendants and hanging herbs.
 box(8.591,3,-3.47,3.94,.943,.157,0x133b38,.075);
 const cafe=['0111/1000/1000/1000/0111','0110/1001/1111/1001/1001','1111/1000/1110/1000/1000','1111/1000/1110/1000/1111'];
 cafe.forEach((a,i)=>a.split('/').forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='1')box(7.264+i*.732+k*.134,3.222-j*.126,-3.354,.135,.126,.052,i===3?mint:0xffb556,.008,2.77)})));
 box(9.757,3.382,-3.343,.188,.058,.051,mint,.016,2.38).rotation.z=.48;
 for(const x of [7.05,10.65]){
  tube(x,3.29,-1.84,.018,.63,ink);tube(x,2.973,-1.84,.268,.29,0x23675c,.073);
  tube(x,2.834,-1.84,.273,.049,brass,.273,2.64);ball(x,2.816,-1.84,.114,.113,.114,cream,3.25);
 }
 // Breakfast bar, fluted oak front and three swivelling velvet stools.
 box(8.957,.52,1.27,3.41,.991,.804,jade,.054);
 for(let i=0;i<29;i++)box(7.323+i*.117,.53,1.697,.071,.86,.07,wood,.014);
 box(8.957,.973,1.706,3.467,.048,.042,amber,0,2.6);
 box(8.957,1.052,1.251,3.794,.139,1.013,cream,.042);
 for(const x of [7.71,8.95,10.19]){
  tube(x,.063,.359,.298,.095,metal);tube(x,.346,.359,.067,.577,brass);
  tube(x,.588,.359,.328,.108,wood);tube(x,.675,.359,.348,.105,terracotta);
  tube(x,1.13,1.135,.18,.017,0xc2a382);tube(x,1.143,1.135,.138,.014,cream);
 }
 plant(7.273,1.123,1.448,.482);
 tube(10.42,1.143,1.432,.242,.052,0x497b8e,.28);
 for(let j=0;j<6;j++)ball(10.42+.144*Math.sin(j*1.22),1.25+(j%2)*.047,1.43+.141*Math.cos(j*1.22),.101,.112,.104,j%2?0xff8a2c:0xfcc137);
 plant(10.712,0,3.197,1.09);

 root.updateMatrixWorld(true);return root;
}
