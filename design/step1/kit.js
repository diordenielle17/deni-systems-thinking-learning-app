// Shapes shared by both art directions. Each direction brings its own painter P(d, tone).
const KIT={
 star(cx,cy,R,r,n=5,rot=-90){let s='';for(let i=0;i<n*2;i++){const a=(rot+i*180/n)*Math.PI/180,q=i%2?r:R;s+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1)}return s+'Z'},
 mirror(s){return `<g transform="scale(-1 1)">${s}</g>`},
 carabao(P,c){
  const horn='M-34 -66 C-84 -88 -136 -72 -160 -132 C-186 -62 -128 -10 -50 -26Z',ear='M-58 -16 C-92 -34 -128 -18 -140 10 C-112 24 -80 18 -56 4Z',
   body='M-138 190 C-160 50 -96 -26 0 -26 C96 -26 160 50 138 190Z',
   head='M-68 -44 C-62 -88 62 -88 68 -44 C80 -6 62 36 54 62 C44 108 -44 108 -54 62 C-62 36 -80 -6 -68 -44Z';
  const face=`<ellipse cx="-20" cy="60" rx="6" ry="8" fill="${c.ink}"/><ellipse cx="20" cy="60" rx="6" ry="8" fill="${c.ink}"/>
   <circle cx="-48" cy="30" r="13" fill="${c.cheek}" opacity=".75"/><circle cx="48" cy="30" r="13" fill="${c.cheek}" opacity=".75"/>
   <g class="happy" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"><path d="M-46 2q14 -20 28 0M18 2q14 -20 28 0"/><path d="M-26 78q26 24 52 0"/></g>
   <g class="sad" stroke-linecap="round"><ellipse cx="-32" cy="2" rx="10" ry="13" fill="${c.ink}"/><ellipse cx="32" cy="2" rx="10" ry="13" fill="${c.ink}"/><circle cx="-28" cy="-3" r="4" fill="#fff"/><circle cx="36" cy="-3" r="4" fill="#fff"/>
    <path d="M-50 -20l26 -10M50 -20l-26 -10M-20 90q20 -20 40 0" fill="none" stroke="${c.ink}" stroke-width="7"/></g>`;
  const sh=c.shade?`<g class="shade sad" fill="${c.shade}"><path d="${body}"/><path d="${horn}"/><path d="${horn}" transform="scale(-1 1)"/><path d="${ear}"/><path d="${ear}" transform="scale(-1 1)"/><path d="${head}"/></g>`:'';
  return P(body,'hideDark')+P(horn,'horn')+this.mirror(P(horn,'horn'))+P(ear,'hideDark')+this.mirror(P(ear,'hideDark'))+P(head,'hide')
   +P('M-14 -84 C-30 -110 -6 -112 0 -98 C8 -114 30 -108 14 -84 C22 -66 -22 -66 -14 -84Z','hideDark')+sh
   +`<ellipse cx="0" cy="66" rx="50" ry="34" fill="${c.muzzle}"/>`+face},
 flower(P,c){
  const pet='M0 0 C-58 -30 -60 -96 -18 -108 C-8 -100 8 -100 18 -108 C60 -96 58 -30 0 0Z';let s='';
  for(let i=0;i<5;i++)s+=`<g transform="rotate(${i*72})">${P(pet,'petal')}<path d="M0 -34 C-4 -56 -4 -70 0 -86" stroke="${c.vein}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  if(c.shade)s+=`<g class="shade sad" fill="${c.shade}">${[0,1,2,3,4].map(i=>`<path d="${pet}" transform="rotate(${i*72})"/>`).join('')}</g>`;
  s+=P('M-36 0A36 36 0 1 1 36 0A36 36 0 1 1 -36 0Z','heart');
  return s+`<g fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"><g class="happy"><path d="M-20 -4q7 -11 14 0M6 -4q7 -11 14 0M-12 10q12 13 24 0"/></g><g class="sad"><path d="M-14 -5v3M14 -5v3M-10 18q10 -11 20 0"/></g></g>`},
 duck(P,c){return P('M-42 -10 C-56 -22 -54 -30 -44 -30 C-30 -16 -14 -22 2 -20 C4 -26 2 -32 4 -40 C10 -62 46 -58 44 -32 C43 -18 34 -14 36 -4 C34 18 -28 22 -42 -10Z','duck')
   +`<path d="M43 -40q22 2 24 10q-12 7 -25 3Z" fill="${c.beak}"/><circle cx="27" cy="-40" r="5" fill="${c.ink}"/><path d="M-24 -10q18 -10 30 0q-10 16 -30 0Z" fill="${c.wing}"/>`},
 kislap(c){return `<circle class="aura" r="74" cy="26" fill="url(#kGlow)"/><g transform="scale(1.25)">
   <g class="wing" style="transform-origin:-6px -2px"><path d="M-6 -2 C-30 -44 -66 -36 -58 -12 C-52 6 -24 6 -6 -2Z" fill="${c.wing}" opacity=".9"/></g>
   <g transform="scale(-1 1)"><g class="wing" style="transform-origin:-6px -2px"><path d="M-6 -2 C-30 -44 -66 -36 -58 -12 C-52 6 -24 6 -6 -2Z" fill="${c.wing}" opacity=".9"/></g></g>
   <path d="M-16 8 C-26 34 -12 56 0 58 C12 56 26 34 16 8Z" fill="#FFE169"/><path d="M-19 24q19 9 38 0M-17 38q17 8 34 0" stroke="#F2A516" stroke-width="4" fill="none"/>
   <path d="M-15 12 C-18 -6 18 -6 15 12 C8 18 -8 18 -15 12Z" fill="${c.body}"/>
   <path d="M-10 -42q-8 -18 -20 -16M10 -42q8 -18 20 -16" stroke="${c.body}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-31" cy="-58" r="5" fill="#FFE169"/><circle cx="31" cy="-58" r="5" fill="#FFE169"/>
   <circle cy="-24" r="25" fill="${c.body}"/><ellipse cx="-9" cy="-25" rx="8" ry="10" fill="#fff"/><ellipse cx="9" cy="-25" rx="8" ry="10" fill="#fff"/><circle cx="-7" cy="-23" r="4.6" fill="#241326"/><circle cx="7" cy="-23" r="4.6" fill="#241326"/>
   <path d="M-6 -10q6 6 12 0" stroke="#FFE9C7" stroke-width="3" fill="none" stroke-linecap="round"/></g>`},
 // The avatar: a fixed costume with a round opening. In the app her selfie or a drawn face goes in the circle.
 kid(P,c){return P('M-34 6 L-30 62 L-8 62 L-6 14Z','boot')+P('M34 6 L30 62 L8 62 L6 14Z','boot')
   +P('M-46 22 C-44 -30 -30 -58 0 -58 C30 -58 44 -30 46 22 C20 32 -20 32 -46 22Z','coat')
   +P('M-52 -98 C-52 -160 52 -160 52 -98 C52 -40 -52 -40 -52 -98Z','coat')
   +`<circle cy="-98" r="38" fill="${c.skin}" stroke="${c.rim}" stroke-width="5"/><path d="M-36 -108 C-30 -140 30 -140 36 -108 C20 -120 8 -112 -2 -122 C-10 -110 -26 -114 -36 -108Z" fill="${c.hair}"/>
   <circle cx="-13" cy="-97" r="4.5" fill="${c.ink}"/><circle cx="13" cy="-97" r="4.5" fill="${c.ink}"/><path d="M-10 -82q10 10 20 0" stroke="${c.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
   <circle cy="-22" r="5" fill="${c.rim}"/><circle cy="0" r="5" fill="${c.rim}"/>`},
 cloud:'M-128 40 C-176 38 -176 -22 -128 -26 C-126 -70 -66 -82 -42 -52 C-20 -96 54 -92 62 -44 C104 -62 144 -30 130 0 C162 14 150 42 118 40Z',
 face(c){return `<g fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"><g class="happy"><path d="M-36 -8q9 -13 18 0M18 -8q9 -13 18 0M-16 10q16 16 32 0"/></g><g class="sad"><path d="M-34 -6q9 9 18 0M16 -6q9 9 18 0M-8 14q8 -6 16 0"/></g></g>`},
 frond(x,y,a,l,P,t){return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${l})">${P('M0 0 C40 -46 130 -58 210 0 C196 2 188 4 180 -4 C176 8 168 12 158 -2 C152 14 142 16 132 0 C124 18 114 20 104 2 C96 20 84 20 76 4 C66 20 54 18 48 6 C36 16 20 12 0 0Z',t)}</g>`}
};
const DROPS=[[-70,0],[-38,.55],[-8,.2],[24,.8],[50,.38],[-54,.72],[8,.62]];
// PICTURE WORDS. One idea = one shape, always the same, readable without colour. Each is drawn in a 100 x 100 box.
const WORD=(()=>{
 const drop=(x,y,k,c)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -14C9 -2 12 4 12 9A12 12 0 1 1 -12 9C-12 4 -9 -2 0 -14Z" fill="${c.water}" stroke="${c.ink}" stroke-width="${3/k}"/>`,
  cup=(c,l=20)=>`<path d="M26 48V88Q26 94 32 94H68Q74 94 74 88V48" fill="${c.paper}"/><path d="M29 ${92-l}H71V88Q71 91 68 91H32Q29 91 29 88Z" fill="${c.water}"/><path d="M26 48V88Q26 94 32 94H68Q74 94 74 88V48" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/>`,
  arrow=(d,h,c)=>`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="${h}" fill="${c.ink}" stroke="${c.ink}" stroke-width="4" stroke-linejoin="round"/>`,
  many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),ball=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="10" fill="${c.pop}" stroke="${c.ink}" stroke-width="4"/>`,
  none=c=>`<path d="M32 12L68 36M68 12L32 36" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/>`;
 return{
  in:(c,n=1)=>cup(c)+(n?many(n,i=>drop(n>1?34+i*32:50,18,1.05,c))+`<path d="M50 34v20" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/><path d="M39 52h22l-11 14z" fill="${c.ink}"/>`:none(c)),
  out:(c,n=1)=>`<g transform="translate(-14 -30)">${cup(c,26)}</g>`+(n?many(n,i=>drop(n>1?68+i*22:82,n>1?82:80,n>1?.8:1,c))+arrow('M58 44Q78 42 80 56','M71 53h19l-9 12z',c):`<path d="M64 60L92 88M92 60L64 88" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/>`),
  up:c=>`<path d="M4 92C40 90 52 60 66 34Q78 14 96 14V92Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/>${ball(52,46,c)}`+arrow('M18 58V26','M7 28h22L18 11z',c),
  down:c=>`<path d="M10 92V14H26C38 40 54 82 96 84V92Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/>${ball(52,50,c)}`+arrow('M82 14V48','M71 46h22L82 63z',c),
  same:c=>`<path d="M20 58V92M80 58V92" stroke="${c.ink}" stroke-width="8" stroke-linecap="round"/><rect x="6" y="44" width="88" height="16" rx="5" fill="${c.hill}" stroke="${c.ink}" stroke-width="6"/>${ball(50,31,c)}`,
  spill:c=>`<ellipse cx="50" cy="90" rx="47" ry="8" fill="${c.water}" stroke="${c.ink}" stroke-width="4"/><path d="M27 38V82Q27 88 33 88H67Q73 88 73 82V38Z" fill="${c.water}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M14 36Q14 14 50 14Q86 14 86 36V54Q86 62 80 62Q74 62 74 54V44Q74 38 68 38H62Q58 38 58 44Q58 52 52 52Q46 52 46 44Q46 38 40 38H32Q26 38 26 44V60Q26 68 20 68Q14 68 14 60Z" fill="${c.water}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>`+drop(83,72,.6,c),
  need:c=>`<g fill="${c.hill}" stroke="${c.ink}" stroke-width="6"><path d="M6 30H48V44A9 9 0 1 0 48 62V76H6Z"/></g><path d="M48 30H94V76H48V62A9 9 0 1 0 48 44Z" fill="${c.pop}" stroke="${c.ink}" stroke-width="6"/>`,
  then:c=>[[14,0],[36,14],[60,30]].map(([x,r],i)=>`<rect x="${x}" y="28" width="15" height="56" rx="4" fill="${[c.pop,c.hill,c.water][i]}" stroke="${c.ink}" stroke-width="5" transform="rotate(${r} ${x+15} 84)"/>`).join('')+arrow('M12 14Q50 0 78 16','M70 20l16 8l-2 -18z',c),
  round:c=>`<path d="M50 14A36 36 0 1 1 20 30" fill="none" stroke="${c.ink}" stroke-width="16" stroke-linecap="round"/><path d="M50 14A36 36 0 1 1 20 30" fill="none" stroke="${c.pop}" stroke-width="7" stroke-linecap="round"/><path d="M8 36L36 38L28 12Z" fill="${c.ink}"/>`,
  wait:c=>`<path d="M14 62A38 38 0 0 1 86 62" fill="none" stroke="${c.ink}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 12"/><path d="${KIT.star(22,66,19,12,8)}" fill="${c.pop}" stroke="${c.ink}" stroke-width="4" stroke-linejoin="round"/><path d="M82 48A19 19 0 1 0 94 76A16 16 0 0 1 82 48Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>`,
  miss:c=>`<path d="M6 30H48V44A9 9 0 1 0 48 62V76H6Z" fill="${c.hill}" stroke="${c.ink}" stroke-width="6"/><path d="M48 30H94V76H48V62A9 9 0 1 0 48 44Z" fill="none" stroke="${c.ink}" stroke-width="5" stroke-dasharray="7 8"/>`,
  guess:c=>`<path d="M22 60C2 58 4 32 22 32C26 8 60 6 66 24C90 18 98 48 80 58C70 70 34 70 22 60Z" fill="${c.paper}" stroke="${c.ink}" stroke-width="6"/><circle cx="26" cy="80" r="7" fill="${c.paper}" stroke="${c.ink}" stroke-width="5"/><circle cx="12" cy="93" r="4" fill="${c.ink}"/><path d="M40 33Q42 22 52 23Q63 26 58 36Q50 40 50 47" fill="none" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="58" r="4.5" fill="${c.ink}"/>`,
  sentence(c,i,w,k){const g=(x,s)=>`<g transform="translate(${x} 0)">${s}</g>`;return g(0,this.in(c,i))+g(135,this.out(c,w))+`<path d="M258 50h22" stroke="${c.ink}" stroke-width="7" stroke-linecap="round"/><path d="M276 36l22 14l-22 14z" fill="${c.ink}"/>`+g(318,this[k](c))}
 }})();
