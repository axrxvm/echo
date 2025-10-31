// Small helpers: beat detection, color utilities, smoothing
export function lerp(a,b,t){return a + (b-a)*t}

export function smoothArray(prev, curr, alpha=0.6){
  if(!prev) return curr.slice();
  const out = new Uint8Array(curr.length);
  for(let i=0;i<curr.length;i++) out[i] = Math.round(prev[i]*alpha + curr[i]*(1-alpha));
  return out;
}

export function extractAverage(arr){
  let sum = 0; for(let i=0;i<arr.length;i++) sum += arr[i];
  return sum / arr.length;
}
