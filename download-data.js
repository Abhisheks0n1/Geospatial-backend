const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

const statesData = [
  { id: '06', name: 'California', statefp: '06' },
  { id: '12', name: 'Florida', statefp: '12' },
  { id: '36', name: 'New York', statefp: '36' },
  { id: '48', name: 'Texas', statefp: '48' },
];

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

(async () => {

  const popUrl = 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv';
  const popRes = await fetch(popUrl);
  if (!popRes.ok) throw new Error(`Pop failed: ${popRes.status}`);
  const popText = await popRes.text();

  const gazZipUrl = 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip';
  const gazZipRes = await fetch(gazZipUrl);
  if (!gazZipRes.ok) throw new Error(`ZIP failed: ${gazZipRes.status}`);
  const zipBuffer = await gazZipRes.arrayBuffer();

  const zip = new AdmZip(Buffer.from(zipBuffer));
  const txtEntry = zip.getEntries().find(e => e.entryName.includes('place_national.txt'));
  if (!txtEntry) throw new Error('No place TXT in ZIP');
  const gazText = zip.readAsText(txtEntry.entryName);

  const popMap = new Map();
  popText.split('\n').slice(1).forEach(line => {
    if (!line.trim()) return;
    const cols = line.split(',');
    if (cols.length < 15) return;
    const sumlev = cols[0]?.trim();
    const statefp = cols[1]?.trim().padStart(2, '0');
    const placefp = cols[2]?.trim().padStart(5, '0');
    const funcstat = cols[7]?.trim();
    const name = cols[8]?.trim().replace(/ city$| town$| CDP$/i, '').trim();
    const pop2024 = parseInt(cols[cols.length - 1]?.trim(), 10) || 0;

    if (sumlev === '162' && funcstat === 'A' && pop2024 > 1000) {
      const key = statefp + placefp;
      popMap.set(key, { name, pop2024, statefp });
    }
  });

  const gazMap = new Map();
  gazText.split('\n').slice(1).forEach(line => {
    if (!line.trim()) return;
    const cols = line.split('|').map(c => c.trim());
    if (cols.length < 10) return;
    const geoid = cols[1];
    const funcstat = cols[5];
    const name = cols[3].replace(/ CDP$| city$| town$/i, '').trim();
    const lat = parseFloat(cols[8]);
    const lng = parseFloat(cols[9]);

    if (funcstat === 'A' && geoid?.length === 7 && !isNaN(lat) && !isNaN(lng)) {
      gazMap.set(geoid, { name, lat, lng });
    }
  });

  const allCities = [];
  statesData.forEach(state => {
    let count = 0;
    popMap.forEach((pop, key) => {
      if (pop.statefp === state.statefp && gazMap.has(key)) {
        const gaz = gazMap.get(key);
        allCities.push({
          id: key.slice(2),
          stateId: state.id,
          name: pop.name || gaz.name,
          lat: gaz.lat,
          lng: gaz.lng,
          pop2024: pop.pop2024,
        });
        count++;
      }
    });
  });
  fs.writeFileSync(path.join(dataDir, 'cities.json'), JSON.stringify(allCities, null, 2));
})();