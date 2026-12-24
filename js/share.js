// Sharing the game: a link to the game itself, or an invite that carries the code of a game that is waiting for players.
// Phones and tablets get their own share sheet. Computers copy the link.
const SITE='https://rayanstephan.github.io/mary-jam/',KEY='game';
export const canInvite=()=>!window.claude; // the website can't reach a game started inside Claude
const home=()=>window.claude?SITE:location.origin+location.pathname.replace(/index\.html$/,'');
export const link=code=>home()+(code?`?${KEY}=${code}`:'');
// The code from an invite link, once: it is taken out of the address so that a reload or a bookmark doesn't look for an old game.
export function invited(){const u=new URL(location.href),c=(u.searchParams.get(KEY)||'').toUpperCase();if(!u.searchParams.has(KEY))return'';u.searchParams.delete(KEY);try{history.replaceState(null,'',u)}catch{}return/^[A-Z]{4}$/.test(c)?c:''}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch{}
  const e=document.createElement('textarea');e.value=t;e.readOnly=true;e.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px;user-select:text;-webkit-user-select:text';document.body.append(e);e.select();e.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}e.remove();return ok}
export async function share(b,code){const url=link(code),text=code?`Come and play Mary Jam with me! The game code is ${code}.`:'Come and play Mary Jam, a basketball game!';
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'Mary Jam',text,url});return}catch(e){if(e.name==='AbortError')return}
  const ok=await copy(code?`${text} ${url}`:url);b.dataset.was??=b.textContent;b.textContent=ok?'Link copied':url;clearTimeout(b.wait);b.wait=setTimeout(()=>{b.textContent=b.dataset.was},ok?2500:20000)}
