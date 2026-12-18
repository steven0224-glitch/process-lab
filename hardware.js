"use strict";
// Shared cutaway drawing parts. Coordinates are drawing units, not fabrication dimensions.
const metalwork=(()=>{
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
  const steel="url(#m-steel)",rim="url(#m-rim)",dark="#203a51",trim="#526e82";
  const stops=colors=>colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join("");
  const steelStops=stops(["#647e94","#dae7ef","#ffffff","#ccdbe5","#b5c8d5","#eef5f9","#98afc1","#506a80"]);
  const library=`<svg aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden"><defs>
    <linearGradient id="m-steel">${steelStops}</linearGradient>
    <linearGradient id="m-rim" x2="0" y2="1">${steelStops}</linearGradient>
    <linearGradient id="m-panel" x2=".2" y2="1">${stops(["#ffffff","#f2f6f9","#d5e0e9","#9fb3c3"])}</linearGradient>
    <linearGradient id="m-casing">${stops(["#122f48","#375d75","#6b889b","#20475e","#112c44"])}</linearGradient>
    <linearGradient id="m-liquid" x2=".14" y2="1">${stops(["#65d4f8","#229eea","#1279d2","#1052a8"])}</linearGradient>
    <linearGradient id="m-amber">${stops(["#893515","#e5682e","#ffc680","#fa833e","#a43a12"])}</linearGradient>
    <linearGradient id="m-clear">${stops(["#2543635c","#ffffff35","#ffffff05","#21548a09","#0c335559"])}</linearGradient>
    <radialGradient id="m-shadow"><stop stop-color="#18334d" stop-opacity=".32"/><stop offset="1" stop-color="#18334d" stop-opacity="0"/></radialGradient>
    <radialGradient id="m-bead" cx=".34" cy=".24" r=".78">${stops(["#a8e5ff","#318cda","#1254b3","#163f88"])}</radialGradient>
    <pattern id="m-weave" width="11" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L11 8M11 0L0 8" stroke="#395e78" stroke-width="1" opacity=".65"/></pattern>
    <pattern id="m-hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke="#385576" opacity=".5" stroke-width="1.1"/></pattern>
    <g id="m-bolt"><circle r="4.7" fill="#324b61"/><path d="M-3.8 0 -1.9-3.3H1.9L3.8 0 1.9 3.3H-1.9Z" fill="${rim}"/><circle r="1.4" fill="#435e73"/></g>
    <g id="m-flange" stroke-linejoin="round">
      <rect x="-7" y="-13" width="14" height="26" rx="2" fill="${rim}" stroke="${dark}" stroke-width="1.2"/>
      <path d="M-9-10H9M-9 10H9M0-13V13" stroke="${dark}" stroke-width="2"/>
      <path d="M-5-12H-2V12H-5Z" fill="#fff" opacity=".33"/>
      <path d="M-8-10H8M-8 10H8" stroke="#a2b7c7" stroke-width=".8"/>
      <path d="M-8-12v4m16 0v-4M-8 8v4m16 0V8" stroke="${dark}" stroke-width="3"/>
    </g>
    <g id="m-foot" stroke="${dark}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M-6 0H6L9 20H-9Z" fill="${steel}"/><path d="M-15 19h30v5h-30Z" fill="${rim}"/>
      <path d="M-11 16v3M11 16v3" stroke-width="3"/>
    </g>
    <g id="m-drive" stroke="${dark}" stroke-width="1.4" stroke-linejoin="round">
      <rect x="-22" y="-27" width="44" height="26" rx="4" fill="url(#m-casing)"/>
      <rect x="-18" y="-34" width="36" height="8" rx="3" fill="${steel}"/>
      ${repeat(8,i=>`<path d="M${-17.5+i*5}-25v21" stroke="#87acbf" stroke-width="1.8"/>`)}
      <rect x="-9" y="0" width="18" height="11" fill="${steel}"/><rect x="-15" y="-5" width="30" height="7" fill="${rim}" rx="2"/>
      <path d="M-25 12V7h50v5Z" fill="${rim}"/><rect x="20" y="-21" width="9" height="13" rx="2" fill="${steel}"/>
      <path d="M29-15q13 0 13 13V6" fill="none" stroke-width="3"/>
    </g>
    <g id="m-gauge">
      <rect x="-4" y="13" width="8" height="11" fill="${steel}" stroke="${dark}"/>
      <circle r="17" fill="${rim}" stroke="${dark}" stroke-width="1.5"/><circle r="13.6" fill="#f9fdff" stroke="${trim}"/>
      ${repeat(13,i=>`<path transform="rotate(${-120+20*i})" d="M0-12v${i%3?2:4}" stroke="${i>=10?"#bc4a1d":dark}" stroke-width="1.2"/>`)}
    </g>
  </defs></svg>`;
  document.body.insertAdjacentHTML("beforeend",library);
  const part=(id,x,y,scale=1,angle=0)=>`<use href="#m-${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
  const bolt=(x,y,s=1)=>part("bolt",x,y,s);
  const flange=(x,y,s=1,turn=0)=>part("flange",x,y,s,turn);
  const shadow=(x,y,w,h=8)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#m-shadow)"/>`;
  const gauge=(x,y,f,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${part("gauge",0,0)}
    <path d="M-1.8 2L0-11L1.8 2Z" fill="#ca4d20" transform="rotate(${f*240-120})"/><circle r="2.6" fill="${dark}"/></g>`;
  const pipe=(d,w=14)=>`<g fill="none" stroke-linejoin="round">
    <path d="${d}" stroke="#143853" opacity=".15" transform="translate(0 3)" stroke-width="${w+2}"/>
    <path d="${d}" stroke="${dark}" stroke-width="${w}"/>
    <path d="${d}" stroke="#7791a7" stroke-width="${w-2.5}"/>
    <path d="${d}" stroke="#cedeea" stroke-width="${w*.59}" transform="translate(-.8 -1.3)"/>
    <path d="${d}" stroke="#fff" stroke-width="${w*.12}" opacity=".94" transform="translate(-1.6 -3)"/></g>`;
  return {part,bolt,flange,shadow,gauge,pipe,repeat,steel,rim,dark,trim};
})();
