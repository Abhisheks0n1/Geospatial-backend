const geoService = require('../services/geoService');

const resolvers = {
  Query: {
    states: () => geoService.getStates(),
    cities: (_, { stateId }) => geoService.getCitiesByState(stateId),
    metrics: (_, { stateId, cityId, year }) => geoService.getMetrics({ stateId, cityId, year }),
  },
};

module.exports = resolvers;