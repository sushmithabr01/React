const { simulateRoutes, computeScores } = require('../smartRoute');

describe('smartRoute module', ()=>{
  test('simulateRoutes returns correct count and shape', ()=>{
    const routes = simulateRoutes('A','B',4);
    expect(routes).toHaveLength(4);
    routes.forEach(r=>{
      expect(r).toHaveProperty('id');
      expect(r).toHaveProperty('distance');
      expect(typeof r.distance).toBe('number');
    });
  });

  test('computeScores enriches routes with expected metrics', ()=>{
    const routes = simulateRoutes('A','B',3);
    computeScores(routes);
    routes.forEach(r=>{
      expect(typeof r.estimatedTime).toBe('number');
      expect(typeof r.fuelCost).toBe('number');
      expect(typeof r.safetyScore).toBe('number');
      expect(typeof r.overallScore).toBe('number');
      expect(Array.isArray(r.labels)).toBe(true);
    });
  });
});
