// Three roads of December 2026 (Kimihurura, Rwandex, Kacyiru): how to know them, and what stands where on them (4 metres for each step).
const stop=(r,n)=>!!r.real&&(r.real.bus||[]).some(b=>b[2]===n);
export const isKimihurura=r=>r.n===1414&&stop(r,'KABC'),isRwandex=r=>r.n===980&&stop(r,'Magerwa'),isKacyiru=r=>r.n===673&&stop(r,'KABC'),isGisenyi=r=>r.n===720&&!!r.real&&!!r.real.shore,isKivu=r=>r.n===2300&&!!r.real&&!!r.real.shore,onGikondo=r=>r.n===900&&stop(r,'Murugunga');
// tall trees close to the road on both sides: KK 1 Avenue, the street of the restaurants, KG 4 Avenue; KK 31 Avenue; KG 7 Avenue (right side); KK 4 Avenue on the Gikondo side of the Murugunga road
export const leafy=(r,i,s)=>isKimihurura(r)?i>=70&&i<=236||i>=262&&i<=500||i>=1240&&i<=1395:isRwandex(r)?i>=850&&i<=930:isKacyiru(r)?s>0&&(i>=8&&i<=186||i>=216&&i<=276)||i>=380&&i<=640:onGikondo(r)?i>=532&&i<=606||i>=650&&i<=704:false;
// the green strip with royal palms between the two halves of a wide road: -1 = on our left
export const palms=(r,i)=>isKimihurura(r)?i>=752&&i<=930?-1:0:isKacyiru(r)?i>=6&&i<=194||i>=222&&i<=286?-1:0:0;
// where the walls, hedges and houses of kimihurura.js, rwandex.js and kacyiru.js stand, so that nothing else is put there
export const built=(r,i,s)=>{i=r.w(i);if(isKimihurura(r))return s<0?i>=262&&i<=296||i>=506&&i<=655:i>=300&&i<=396||i>=506&&i<=726;
  if(isRwandex(r))return s<0?i>=944&&i<=974:i>=2&&i<=26||i>=112&&i<=160||i>=966||i<=1;if(isKacyiru(r))return s>0&&(i>=8&&i<=186||i>=216&&i<=276);if(isGisenyi(r))return i>=588&&i<=692||s>0&&i>=206&&i<=268||s<0&&i>=264&&i<=286;if(isKivu(r))return i>=130&&i<=1095||i>=1980&&i<=2030;if(onGikondo(r))return i>=606&&i<=648&&s>0;return false};
