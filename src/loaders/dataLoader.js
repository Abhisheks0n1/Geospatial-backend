const fs = require('fs');
const path = require('path');

const STATES_PATH = path.join(__dirname, '../../data/states.json');
const CITIES_PATH = path.join(__dirname, '../../data/cities.json');

function loadData() {
  try {
    const states = JSON.parse(fs.readFileSync(STATES_PATH, 'utf8'));
    const cities = JSON.parse(fs.readFileSync(CITIES_PATH, 'utf8'));
    return { states, cities };
  } catch (err) {
    return { states: [], cities: [] };
  }
}

module.exports = { loadData };