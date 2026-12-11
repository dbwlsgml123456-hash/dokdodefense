'use strict';
// Rotate one same-origin viewport, so canvas/pads/stars/tutorial share coordinates.
const gameFrame=document.getElementById('gameFrame');
let mobileLandscape=false,portraitFallback=false,locking=false,lastLogicalSize='';
function landscapeGeometry(width,height,coarse){
 const mobile=coarse||Math.min(width,height)<=600||(width<height&&width<=1024);
 const rotate=mobile&&width<height;
 return {mobile,rotate,width:rotate?height:width,height:rotate?width:height};
}
function updateLandscape(){
 const viewport=window.visualViewport,w=Math.round(viewport?.width||innerWidth),h=Math.round(viewport?.height||innerHeight);
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const geometry=landscapeGeometry(w,h,touch);mobileLandscape=geometry.mobile;portraitFallback=geometry.rotate;
 Object.assign(gameFrame.style,{left:geometry.rotate?w+'px':'0px',top:'0px',right:'auto',bottom:'auto',width:geometry.width+'px',height:geometry.height+'px',transform:geometry.rotate?'rotate(90deg)':'none'});
 document.documentElement.dataset.gameOrientation=geometry.rotate?'rotated-landscape':'landscape';
 try{const root=gameFrame.contentDocument?.documentElement;if(root){const value=geometry.mobile?'true':'false';if(root.dataset.landscapeGame!==value){root.dataset.landscapeGame=value;gameFrame.contentWindow.dispatchEvent(new Event('resize'))}}}catch{}
 lastLogicalSize=geometry.width+'x'+geometry.height;
}
async function tryNativeLandscape(){
 if(!mobileLandscape||locking||(!matchMedia('(pointer:coarse)').matches&&!navigator.maxTouchPoints))return;
 locking=true;
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});
  if(screen.orientation?.lock&&document.fullscreenElement)await screen.orientation.lock('landscape');
 }catch{
  // In-app browsers and iOS may reject either API; rotated play remains available.
 }finally{locking=false;updateLandscape()}
}
gameFrame.addEventListener('load',()=>{
 updateLandscape();
 try{gameFrame.contentDocument.addEventListener('pointerdown',event=>{if(event.target.closest('#titleStart'))void tryNativeLandscape()},{passive:true})}catch{}
});
window.addEventListener('resize',updateLandscape);window.addEventListener('orientationchange',updateLandscape);window.visualViewport?.addEventListener('resize',updateLandscape);document.addEventListener('fullscreenchange',updateLandscape);
updateLandscape();gameFrame.src='play.html?v=20261211-landscape'+(mobileLandscape?'&layout=landscape':'');
