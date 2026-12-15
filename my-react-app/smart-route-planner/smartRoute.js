(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.SmartRoute=factory();
})(typeof self!=='undefined'?self:this, function(){
  'use strict';
  function rand(min,max){return Math.random()*(max-min)+min}

  function simulateRoutes(source,destination,n){
    const baseDistance = rand(5,40);
    const routes=[];
    for(let i=0;i<n;i++){
      const distance = Math.max(1, baseDistance * rand(0.7,1.4) * (1 + (i-1)*0.05));
      const baseTime = distance / rand(40,70) * 60;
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
    routes.forEach(r=>{
      const floodPenalty = r.flooded? 2.0 : 1.0;
      r.estimatedTime = r.baseTime * (1 + r.traffic*1.2 + r.weather*0.8 + r.construction*0.5 + r.accidents*1.0) * floodPenalty;
      r.fuelCost = r.distance * (1 + r.traffic*0.5 + (1-r.roadQuality)*0.6 + r.weather*0.3) / 12;
      const rawSafety = 100 - (r.traffic*15 + r.weather*25 + r.construction*8 + r.accidents*40 + (r.flooded?45:0) + (1-r.roadQuality)*12);
      r.safetyScore = Math.max(0, rawSafety);
      r.roadScore = r.roadQuality*100;
    });

    const maxTime = Math.max(...routes.map(r=>r.estimatedTime));
    const minTime = Math.min(...routes.map(r=>r.estimatedTime));
    const maxFuel = Math.max(...routes.map(r=>r.fuelCost));
    const minFuel = Math.min(...routes.map(r=>r.fuelCost));
    const maxSafety = Math.max(...routes.map(r=>r.safetyScore));
    routes.forEach(r=>{
      const timeScore = 100 - ((r.estimatedTime - minTime)/(maxTime - minTime + 1e-6))*100;
      const fuelScore = 100 - ((r.fuelCost - minFuel)/(maxFuel - minFuel + 1e-6))*100;
      const safetyScore = (r.safetyScore / (maxSafety || 1))*100;
      r.overallScore = (timeScore*0.4 + safetyScore*0.35 + fuelScore*0.2 + r.roadScore*0.05);
    });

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
    return routes;
  }

  return { rand, simulateRoutes, computeScores };
});
