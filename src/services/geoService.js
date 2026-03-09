const dataLoader = require('../loaders/dataLoader');

let states = [];
let cities = [];

function init() {
  if (states.length === 0) {
    const loaded = dataLoader.loadData();
    states = loaded.states;
    cities = loaded.cities;
  }
}

const geoService = {
  getStates: () => {
    init();
    return states;
  },

  getCitiesByState: (stateId) => {
    init();
    if (!stateId) return [];
    return cities.filter(city => city.stateId === stateId);
  },

  getMetrics: ({ stateId, cityId, year }) => {
    init();
    try {
      if (year !== 2024) throw new Error('Only 2024 supported');
      let filtered = cities;
      if (stateId) filtered = filtered.filter(c => c.stateId === stateId);
      if (cityId) filtered = filtered.filter(c => c.id === cityId);
      return filtered.map(city => ({
        id: city.id,
        lat: city.lat,
        lng: city.lng,
        value: city.pop2024 || 0,
      }));
    } catch (err) {
      return [];
    }
  },
};

module.exports = geoService;