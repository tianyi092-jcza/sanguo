// 在線底圖（高德街道／衛星）共用輔助：視圖一律以 WGS-84 保存，
// 僅高德底圖在換算時轉 GCJ-02（w2g 定義在 legacy.html 主腳本）。
const MAP_TILE_SIZE=256;
const wrapMapLongitude=lon=>((lon+180)%360+360)%360-180;
const mapLatitudeFromPixel=(y,scale)=>Math.atan(Math.sinh(Math.PI*(1-2*y/scale)))*180/Math.PI;
function onlineMapCoordinates(lon,lat,base=$("#baseSel").value){
  return base==="amap"||base==="asat"?w2g(lon,lat):[lon,lat];
}
function amapToWgs(lon,lat){
  let x=lon,y=lat;
  for(let i=0;i<6;i++){
    const g=w2g(x,y),dx=g[0]-lon,dy=g[1]-lat;
    x-=dx;y-=dy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<1e-8)break;
  }
  return [x,y];
}
function panOnlineMap(dx,dy){
  const base=$("#baseSel").value,scale=MAP_TILE_SIZE*2**view.z;
  const p=onlineMapCoordinates(view.lon,view.lat,base);
  const lon=wrapMapLongitude(p[0]-dx/scale*360);
  const lat=Math.max(-75,Math.min(75,mapLatitudeFromPixel(mercY(p[1])*scale-dy,scale)));
  const w=base==="amap"||base==="asat"?amapToWgs(lon,lat):[lon,lat];
  view.lon=wrapMapLongitude(w[0]);view.lat=w[1];
}
let mapRenderFrame=0;
function scheduleMapRender(){
  if(mapRenderFrame)return;
  mapRenderFrame=requestAnimationFrame(()=>{mapRenderFrame=0;if(curView==="map")renderMap();});
}
