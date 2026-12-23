const $=i=>document.getElementById(i),map=L.map('m',{zoomControl:false}).setView([21.02,105.83],14);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
let me,dest,pts=[],cum=[],man=[],line,dot,run=false,demo=null,off=0,buzz=-1,last=0,busy=false,veh='motorcycle';
const dist=(a,b)=>map.distance(a,b);
const fmt=m=>{if(m>=1000)return(Math.round(m/100)/10).toFixed(1).replace('.',',')+' km';if(m>=100){const v=Math.round(m/50)*50;return v>=1000?'1,0 km':v+' m'}return Math.round(m)+' m'};
const KIND={4:'end',5:'end',6:'end',9:'sr',10:'r',11:'r',12:'u',13:'u',14:'l',15:'l',16:'sl',18:'sr',19:'sl',20:'sr',21:'sl',23:'sr',24:'sl',37:'sr',38:'sl'};
const VN={s:'Đi thẳng',r:'Rẽ phải',l:'Rẽ trái',sr:'Chếch phải',sl:'Chếch trái',u:'Quay đầu',end:'Đến nơi'};
function decode(s){let i=0,p=[0,0],o=[];while(i<s.length){for(let j=0;j<2;j++){let r=0,h=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<h;h+=5}while(b>=32);p[j]+=r&1?~(r>>1):r>>1}o.push([p[0]/1e6,p[1]/1e6])}return o}
async function route(){if(!me||!dest||busy)return;busy=true;$('info').textContent='Đang tính đường';
const x=$('av').checked?0:1,q={locations:[me,dest].map(p=>({lat:p[0],lon:p[1]})),costing:veh,costing_options:{[veh]:{use_highways:x,use_tolls:x,use_ferry:x}}};
try{const t=(await(await fetch('https://valhalla1.openstreetmap.de/route?json='+encodeURIComponent(JSON.stringify(q)),{signal:AbortSignal.timeout(15000)})).json()).trip,g=t.legs[0];
pts=decode(g.shape);cum=[0];for(let i=1;i<pts.length;i++)cum[i]=cum[i-1]+dist(pts[i-1],pts[i]);
man=g.maneuvers.slice(1).map(m=>({d:cum[m.begin_shape_index],k:KIND[m.type]||'s',n:(m.street_names||[])[0]||''}));man.total=t.summary.time;
line&&line.remove();line=L.polyline(pts,{color:'#0b57d0',weight:7}).addTo(map);map.fitBounds(line.getBounds(),{padding:[40,120]});buzz=-1;off=0;
$('info').textContent=fmt(cum.at(-1))+', khoảng '+Math.ceil(man.total/60)+' phút'}catch(e){$('info').textContent='Không tính được đường. Kiểm tra mạng rồi chọn lại điểm đến.'}busy=false}
function at(d){let i=1;while(i<pts.length-1&&cum[i]<d)i++;const a=pts[i-1],b=pts[i],t=Math.max(0,Math.min(1,(d-cum[i-1])/(cum[i]-cum[i-1]||1)));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function where(p){let best={e:1e9,d:0};const c=Math.cos(p[0]*Math.PI/180);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],x=(b[1]-a[1])*c,y=b[0]-a[0],t=Math.max(0,Math.min(1,((p[1]-a[1])*c*x+(p[0]-a[0])*y)/(x*x+y*y||1))),e=dist(p,[a[0]+y*t,a[1]+(b[1]-a[1])*t]);if(e<best.e)best={e,d:cum[i-1]+t*(cum[i]-cum[i-1])}}return best}
function move(p){dot?dot.setLatLng(p):dot=L.circleMarker(p,{radius:9,color:'#fff',fillColor:'#0b57d0',fillOpacity:1}).addTo(map);if(!run||!pts.length)return;map.panTo(p);
const w=where(p);off=w.e>50?off+1:0;if(off>2){me=p;route();return}
let i=man.findIndex(m=>m.d>w.d+8);if(i<0)i=man.length-1;const m=man[i],left=Math.max(0,m.d-w.d),rem=cum.at(-1)-w.d,v=left<=150&&buzz!==i;if(v)buzz=i;
$('a').src='a/'+m.k+'.png';$('d').textContent=fmt(left);$('r').textContent=VN[m.k]+(m.n?' vào '+m.n:'');
const e=fmt(rem)+', '+Math.ceil(man.total*rem/cum.at(-1)/60)+' phút';$('info').textContent=e;
if(localStorage.mac&&(v||Date.now()-last>2000)){last=Date.now();N.send(localStorage.mac,JSON.stringify({k:m.k,d:fmt(left),r:$('r').textContent,e,v}))}}
navigator.geolocation.watchPosition(g=>{if(demo)return;const first=!me;me=[g.coords.latitude,g.coords.longitude];if(first){map.setView(me,16);$('info').textContent='Chọn điểm đến';if(dest)route()}move(me)},()=>$('info').textContent='Chưa có GPS. Bật vị trí và cấp quyền.',{enableHighAccuracy:true});
function pick(p){dest=p;$('list').innerHTML='';me=me||[21.0152,105.8058];route()}
let tm;$('q').oninput=()=>{clearTimeout(tm);tm=setTimeout(async()=>{const q=$('q').value.trim(),c=q.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);if(c)return pick([+c[1],+c[2]]);if(q.length<2)return;
try{const j=await(await fetch('https://photon.komoot.io/api/?limit=5&lat=21.02&lon=105.83&q='+encodeURIComponent(q))).json();$('list').innerHTML='';j.features.forEach(f=>{const d=document.createElement('div');d.textContent=[f.properties.name,f.properties.street,f.properties.city].filter(Boolean).join(', ');d.onclick=()=>pick([f.geometry.coordinates[1],f.geometry.coordinates[0]]);$('list').append(d)})}catch(e){$('list').textContent='Không tìm được. Kiểm tra mạng.'}},600)};
function stop(){run=false;clearInterval(demo);demo=null;$('nav').style.display='none';$('top').style.display='block'}
$('go').onclick=()=>{if(!pts.length)return;run=true;$('nav').style.display='flex';$('top').style.display='none';if(me&&!demo)move(me)};
$('stop').onclick=stop;
$('demo').onclick=()=>{if(!pts.length)return;stop();let d=0;demo=1;$('go').onclick();demo=setInterval(()=>{d+=20;move(at(d));if(d>=cum.at(-1))stop()},1000)};
$('veh').onclick=()=>{veh=veh==='auto'?'motorcycle':'auto';$('veh').textContent=veh==='auto'?'Ô tô':'Xe máy';route()};$('av').onchange=route;
$('mac').onclick=()=>{const v=prompt('Địa chỉ Bluetooth của đồng hồ (xem trong Gadgetbridge)',localStorage.mac||'');if(v!==null)localStorage.mac=v.trim().toUpperCase()};
