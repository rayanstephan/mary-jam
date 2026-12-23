// Stops phones and tablets zooming the page on fast taps or a pinch. Safari ignores user-scalable=no and
// can still zoom with touch-action set, so the touches themselves are cancelled. If the page is already
// zoomed in, everything here steps aside so the player can zoom back out.
const vv=window.visualViewport,zoomed=()=>!!vv&&vv.scale>1.01,opt={passive:false,capture:true};
const stop=e=>{if(!zoomed()&&e.cancelable)e.preventDefault()};
let last=-1e9,sx=0,sy=0;
addEventListener('touchstart',e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;
  // In a game only Pause needs a normal tap. The other controls use pointer events, which still arrive.
  if(document.body.dataset.screen==='game'&&!e.target.closest('#pause'))stop(e)},opt);
addEventListener('touchmove',e=>{if(e.touches.length>1)stop(e)},opt);
addEventListener('touchend',e=>{const quick=e.timeStamp-last<500,el=e.target,t=e.changedTouches[0];last=e.timeStamp;
  if(!quick||e.defaultPrevented||!e.cancelable||zoomed()||el.matches('input:not([type=checkbox]):not([type=file])'))return;
  e.preventDefault(); // this also cancels the tap's click, so send it by hand
  if(document.body.dataset.screen==='game'&&!el.closest('#pause'))return;
  if(!e.touches.length&&Math.hypot(t.clientX-sx,t.clientY-sy)<12)el.click()},opt);
for(const n of['gesturestart','gesturechange','dblclick'])addEventListener(n,stop,opt);
if(vv)vv.addEventListener('resize',()=>document.documentElement.classList.toggle('zoomed',zoomed()));
