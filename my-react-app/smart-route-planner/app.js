function rand(min, max){return Math.random()*(max-min)+min}

document.getElementById('routeForm').addEventListener('submit', e=>{
  e.preventDefault();
  const src=document.getElementById('source').value.trim();
  const dst=document.getElementById('destination').value.trim();
  const n=+document.getElementById('alternatives').value || 3;
  if(!src||!dst) return alert('Enter source and destination');
  const routes=simulateRoutes(src,dst,n);
  computeScores(routes);
  render(routes);
});

document.getElementById('sortBy').addEventListener('change', ()=>{
  const results=window.currentRoutes||[]; if(!results.length) return;
  sortAndRender(results, document.getElementById('sortBy').value);
});

// Delegate click events for card actions
document.getElementById('results').addEventListener('click', e=>{
  const id = e.target.dataset.id;
  const action = e.target.dataset.action;
  if(!id) return;
  if(action==='toggle') toggleDetails(+id);
  else if(action==='share') shareRoute(+id);
  else if(action==='export') exportRoute(+id);
});

// Export all / copy handlers
document.getElementById('exportJSON').addEventListener('click', ()=>{ exportAll('json'); });
document.getElementById('exportCSV').addEventListener('click', ()=>{ exportAll('csv'); });
document.getElementById('copyAll').addEventListener('click', ()=>{ copyAll(); });
// Preset & favorites handlers
document.getElementById('savePreset').addEventListener('click', savePreset);
document.getElementById('exportPresetAll').addEventListener('click', ()=>{ exportPreset('all'); });
document.getElementById('exportPresetFavorites').addEventListener('click', ()=>{ exportPreset('favorites'); });

// allow starring from card area
document.getElementById('results').addEventListener('click', e=>{
  if(e.target.dataset.toggleFav){
    const id = +e.target.dataset.toggleFav;
    toggleFavorite(id);
  }
});

// render favorites area
function renderFavorites(){
  const favCont = document.getElementById('favorites');
  const favs = (window.favorites || []).map(id=> (window.currentRoutes||[]).find(r=>r.id===id)).filter(Boolean);
  favCont.innerHTML = '';
  favs.forEach(r=>{
    const el = document.createElement('div'); el.className='card favorite-card';
    el.innerHTML = `<h3>${r.name} — ${r.distance.toFixed(1)} km</h3>`+
      `<div class="metrics">`+
      `<div class="metric">Time: ${r.estimatedTime.toFixed(0)} min</div>`+
      `<div class="metric">Fuel ≈ ${r.fuelCost.toFixed(2)} L</div>`+
      `</div>`+
      `<div class="actions">`+
      `<button class="btn small" data-action="export" data-id="${r.id}">Export</button>`+
      `</div>`;
    favCont.appendChild(el);
  });
}

function simulateRoutes(source,destination,n){
  const baseDistance = rand(5,40); // km scale baseline
  const routes=[];
  for(let i=0;i<n;i++){
    const distance = Math.max(1, baseDistance * rand(0.7,1.4) * (1 + (i-1)*0.05));
    const baseTime = distance / rand(40,70) * 60; // minutes
    const traffic = Math.min(1, Math.abs(rand(0,1)));
    const weather = Math.min(1, rand(0,1));
    const construction = Math.min(1, rand(0,1)*0.6);
    const accidents = Math.random()<0.25? rand(0.2,1):0;
    const flooded = Math.random()<0.12;
    const roadQuality = Math.max(0.2, rand(0.4,1));
    routes.push({id:i+1,name:`Route ${i+1}`,source,destination,distance,baseTime,traffic,weather,construction,accidents,flooded,roadQuality});
  }
  return routes;
}

function computeScores(routes){
  // compute derived metrics
  routes.forEach(r=>{
    // estimated travel time (minutes)
    const floodPenalty = r.flooded? 2.0 : 1.0;
    r.estimatedTime = r.baseTime * (1 + r.traffic*1.2 + r.weather*0.8 + r.construction*0.5 + r.accidents*1.0) * floodPenalty;
    // fuel cost proxy (liters)
    r.fuelCost = r.distance * (1 + r.traffic*0.5 + (1-r.roadQuality)*0.6 + r.weather*0.3) / 12; // assume 12 km/l
    // safety (higher is better)
    const rawSafety = 100 - (r.traffic*15 + r.weather*25 + r.construction*8 + r.accidents*40 + (r.flooded?45:0) + (1-r.roadQuality)*12);
    r.safetyScore = Math.max(0, rawSafety);
    // road quality normalized
    r.roadScore = r.roadQuality*100;
  });

  // normalize and compute overall recommendation score
  const maxTime = Math.max(...routes.map(r=>r.estimatedTime));
  const minTime = Math.min(...routes.map(r=>r.estimatedTime));
  const maxFuel = Math.max(...routes.map(r=>r.fuelCost));
  const minFuel = Math.min(...routes.map(r=>r.fuelCost));
  const maxSafety = Math.max(...routes.map(r=>r.safetyScore));
  routes.forEach(r=>{
    const timeScore = 100 - ((r.estimatedTime - minTime)/(maxTime - minTime + 1e-6))*100; // higher better
    const fuelScore = 100 - ((r.fuelCost - minFuel)/(maxFuel - minFuel + 1e-6))*100;
    const safetyScore = (r.safetyScore / (maxSafety || 1))*100;
    // weights
    r.overallScore = (timeScore*0.4 + safetyScore*0.35 + fuelScore*0.2 + r.roadScore*0.05);
  });

  // identify special routes
  let best = routes[0], fastest = routes[0], safest = routes[0], fuel = routes[0];
  routes.forEach(r=>{
    if(r.overallScore > best.overallScore) best = r;
    if(r.estimatedTime < fastest.estimatedTime) fastest = r;
    if(r.safetyScore > safest.safetyScore) safest = r;
    if(r.fuelCost < fuel.fuelCost) fuel = r;
  });
  routes.forEach(r=>{
    r.labels = [];
    if(r===best) r.labels.push('Best');
    if(r===fastest) r.labels.push('Fastest');
    if(r===safest) r.labels.push('Safest');
    if(r===fuel) r.labels.push('Fuel-Efficient');
  });

  // save globally
  window.currentRoutes = routes;
}

function render(routes){
  sortAndRender(routes, document.getElementById('sortBy').value || 'overall');
}

function sortAndRender(routes, mode){
  const container = document.getElementById('results');
  let list = [...routes];
  if(mode==='time') list.sort((a,b)=>a.estimatedTime-b.estimatedTime);
  else if(mode==='safety') list.sort((a,b)=>b.safetyScore-a.safetyScore);
  else if(mode==='fuel') list.sort((a,b)=>a.fuelCost-b.fuelCost);
  else list.sort((a,b)=>b.overallScore-a.overallScore);

  container.innerHTML = '';
  list.forEach(r=>{
    const el = document.createElement('div'); el.className='card'; el.setAttribute('data-id', r.id); el.setAttribute('data-collapsed', 'false');
    const badges = r.labels.map(l=>`<span class="badge ${l==='Best'?'best':l==='Fastest'?'fast':l==='Safest'?'safe':'fuel'}">${l}</span>`).join(' ');
    el.innerHTML = `<div class="badges">${badges}</div><h3>${r.name} — ${r.distance.toFixed(1)} km <span class="star ${isFavorite(r.id)?'fav':''}" data-toggle-fav="${r.id}">&#9733;</span></h3>`+
      `<div class="metrics">`+
      `<div class="metric">Time: ${r.estimatedTime.toFixed(0)} min</div>`+
      `<div class="metric">Fuel ≈ ${r.fuelCost.toFixed(2)} L</div>`+
      `<div class="metric">Safety: ${r.safetyScore.toFixed(0)}</div>`+
      `<div class="metric">Road Quality: ${(r.roadQuality*100).toFixed(0)}</div>`+
      `${r.flooded?'<div class="metric" style="color:#b45309">Flooded</div>':''}`+
      `</div>`+
      `<div class="actions">`+
      `<button class="btn small details-btn" data-action="toggle" data-id="${r.id}">Toggle Details</button>`+
      `<button class="btn small" data-action="share" data-id="${r.id}">Share</button>`+
      `<button class="btn small" data-action="export" data-id="${r.id}">Export</button>`+
      `</div>`;
    container.appendChild(el);
  });
  renderFavorites();
}

function isFavorite(id){
  return (window.favorites || []).includes(id);
}

function toggleFavorite(id){
  window.favorites = window.favorites || [];
  const idx = window.favorites.indexOf(id);
  if(idx>=0) window.favorites.splice(idx,1);
  else window.favorites.push(id);
  // update UI
  const star = document.querySelector(`.star[data-toggle-fav="${id}"]`);
  if(star) star.classList.toggle('fav');
  renderFavorites();
}

function savePreset(){
  const preset = document.getElementById('presetSelect').value;
  localStorage.setItem('srp_preset', preset);
  alert('Preset saved: '+preset);
}

function exportPreset(scope){
  const preset = localStorage.getItem('srp_preset') || document.getElementById('presetSelect').value;
  const routes = window.currentRoutes || [];
  const target = scope==='favorites' ? routes.filter(r=> (window.favorites||[]).includes(r.id)) : routes;
  if(!target.length) return alert('No routes in selection');
  if(preset==='json'){
    const blob = new Blob([JSON.stringify(target,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download = `routes-preset.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  } else if(preset==='csv'){
    const header = ['id','name','distance_km','time_min','fuel_L'];
    const rows = target.map(r=>[r.id,r.name,r.distance.toFixed(2),r.estimatedTime.toFixed(0),r.fuelCost.toFixed(2)].join(','));
    const csv = header.join(',')+'\n'+rows.join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`routes-preset.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
}

function toggleDetails(id){
  const el = document.querySelector(`.card[data-id="${id}"]`);
  if(!el) return;
  const collapsed = el.getAttribute('data-collapsed') === 'true';
  el.setAttribute('data-collapsed', collapsed ? 'false' : 'true');
}

function shareRoute(id){
  const route = (window.currentRoutes||[]).find(r=>r.id===id); if(!route) return;
  const text = `Route ${route.id}: ${route.distance.toFixed(1)} km, ${route.estimatedTime.toFixed(0)} min, Safety ${route.safetyScore.toFixed(0)}`;
  if(navigator.share){
    navigator.share({title:`Route ${route.id}`,text}).catch(()=>{});
  } else {
    navigator.clipboard.writeText(text).then(()=>alert('Route copied to clipboard'));
  }
}

function exportRoute(id){
  const route = (window.currentRoutes||[]).find(r=>r.id===id); if(!route) return;
  const data = JSON.stringify(route,null,2);
  const blob = new Blob([data],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `route-${id}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function exportAll(format){
  const routes = window.currentRoutes || [];
  if(!routes.length) return alert('No routes to export');
  if(format==='json'){
    const blob = new Blob([JSON.stringify(routes,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `routes.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  } else if(format==='csv'){
    const header = ['id','name','distance_km','time_min','fuel_L','safety','roadQuality','flooded'];
    const rows = routes.map(r=>[r.id,r.name,r.distance.toFixed(2),r.estimatedTime.toFixed(0),r.fuelCost.toFixed(2),r.safetyScore.toFixed(0),(r.roadQuality).toFixed(2),r.flooded?1:0].join(','));
    const csv = header.join(',')+'\n'+rows.join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `routes.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
}

function copyAll(){
  const routes = window.currentRoutes || [];
  if(!routes.length) return alert('No routes to copy');
  navigator.clipboard.writeText(JSON.stringify(routes,null,2)).then(()=>alert('All routes copied to clipboard'));
}
