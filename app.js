function fmt(x){return (Math.round(x*100)/100).toFixed(2);} 
function computePEGY(){
  const pe = parseFloat(document.getElementById('pe').value||0);
  const g  = parseFloat(document.getElementById('g').value||0);
  const dy = parseFloat(document.getElementById('dy').value||0);
  const denom = g + dy;
  const val = (denom>0 && pe>0)? pe/denom : NaN;
  document.getElementById('out').textContent = isFinite(val)? fmt(val) : 'n/a';
}

function robustGrowthFromEPS(eps){
  const arr = eps.filter(v => typeof v==='number' && !isNaN(v));
  if (arr.length < 3) return {ok:false, msg:'Enter at least 3 annual EPS values.'};
  const n = arr.length;
  const allPos = arr.every(v => v>0);
  if (allPos && arr[0]>0){
    const cagr = Math.pow(arr[n-1]/arr[0], 1/(n-1)) - 1;
    return {ok:true, g:cagr*100, method:'CAGR over '+(n-1)+' years'};
  }
  const yoy=[];
  for (let i=1;i<n;i++){
    const prev=arr[i-1], cur=arr[i];
    if (prev===0) continue;
    let r=(cur-prev)/Math.abs(prev);
    r = Math.max(-1, Math.min(2, r));
    if (isFinite(r)) yoy.push(r);
  }
  if (yoy.length>=2){
    yoy.sort((a,b)=>a-b);
    const mid=Math.floor(yoy.length/2);
    const med=(yoy.length%2? yoy[mid] : (yoy[mid-1]+yoy[mid])/2);
    return {ok:true, g:med*100, method:'Median YoY % change (robust) over '+yoy.length+' intervals'};
  }
  const slope=(arr[n-1]-arr[0])/(n-1);
  const meanAbs=arr.reduce((s,v)=>s+Math.abs(v),0)/n || 1;
  const approx=slope/meanAbs;
  const g=Math.max(-1, Math.min(2, approx))*100;
  return {ok:true, g:g, method:'Linear trend fallback'};
}

function computeGrowthFromInputs(){
  const vals=['e1','e2','e3','e4','e5'].map(id=>{
    const t=document.getElementById(id).value;
    return (t===''? null : parseFloat(t));
  }).filter(v=> v!==null);
  const res=robustGrowthFromEPS(vals);
  const status=document.getElementById('gstatus');
  if (!res.ok){ status.textContent=res.msg; return; }
  const gPct=Math.max(-100, Math.min(200, res.g));
  document.getElementById('g').value=fmt(gPct);
    status.textContent='Auto‑filled growth = '+fmt(gPct)+'% ('+res.method+'). You can adjust it.';
  computePEGY();
}

['pe','g','dy'].forEach(id=>document.getElementById(id).addEventListener('input', computePEGY));

document.getElementById('reset').addEventListener('click', ()=>{
  document.getElementById('pe').value=20;
  document.getElementById('g').value=15;
  document.getElementById('dy').value=0;
  computePEGY();
});

document.getElementById('copy').addEventListener('click', async ()=>{
  const txt=document.getElementById('out').textContent;
  if(!txt || txt==='—' || txt==='n/a') return;
  try{
    await navigator.clipboard.writeText(txt);
  }catch(e){
    console.error('Failed to copy to clipboard:', e);
    alert('Copy failed. Please copy the value manually.');
  }
});

document.getElementById('calcg').addEventListener('click', computeGrowthFromInputs);

document.getElementById('clearEPS').addEventListener('click', ()=>{
  ['e1','e2','e3','e4','e5'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('gstatus').textContent='';
});

// Initial compute on load
computePEGY();
