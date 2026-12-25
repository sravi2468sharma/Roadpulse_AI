export const RISK_COLORS = {
  Low: '#9be564',
  Medium: '#f2c94c',
  High: '#ff9c5c',
  Critical: '#ef6a6a',
};

export const NO_DATA_COLOR = '#5b6860';

const STATE_NAME_ALIASES = {
  'andaman and nicobar islands': 'andaman and nicobar',
  'j and k': 'jammu and kashmir',
  'jammu kashmir': 'jammu and kashmir',
  'jammu and kashmir state': 'jammu and kashmir',
  'national capital territory of delhi': 'delhi',
  'nct of delhi': 'delhi',
  orissa: 'odisha',
  pondicherry: 'puducherry',
  uttaranchal: 'uttarakhand',
};

export function normalizeStateName(value) {
  const normalized = String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  return STATE_NAME_ALIASES[normalized] || normalized;
}

export function filterStateRegions(regions, { query = '', state = '', risk = '' } = {}) {
  const search = query.trim().toLowerCase();
  return regions.filter((region) => {
    const matchesState = !state || region.state === state;
    const matchesRisk = !risk || region.risk_level === risk;
    const searchableText = [region.state, region.road_name, region.district]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return matchesState && matchesRisk && (!search || searchableText.includes(search));
  });
}

export function joinStateRegionsToBoundaries(boundaryData, regions) {
  const regionsByName = new Map();
  for (const region of regions) {
    const name = normalizeStateName(region.state ?? region.id);
    if (!name) continue;
    const matches = regionsByName.get(name) || [];
    matches.push(region);
    regionsByName.set(name, matches);
  }

  const matchedRegions = new Set();
  const features = (Array.isArray(boundaryData?.features) ? boundaryData.features : [])
    .map((feature) => {
      const boundaryName = feature.properties?.shapeName || '';
      const candidates = regionsByName.get(normalizeStateName(boundaryName)) || [];
      const region = candidates.length === 1 ? candidates[0] : null;
      if (region) matchedRegions.add(region);
      return {
        ...feature,
        properties: {
          ...feature.properties,
          roadpulse: {
            region,
            matchStatus: candidates.length > 1 ? 'ambiguous' : region ? 'matched' : 'unmatched',
          },
        },
      };
    });

  return {
    featureCollection: {
      type: 'FeatureCollection',
      features,
    },
    unmatchedRegions: regions.filter((region) => !matchedRegions.has(region)),
    unmatchedBoundaries: features
      .filter((feature) => !feature.properties.roadpulse.region)
      .map((feature) => feature.properties.shapeName || 'Unnamed boundary'),
  };
}

export function getStateFeatureStyle(feature, visibleRegionIds) {
  const region = feature.properties?.roadpulse?.region;
  const isVisible = region && (!visibleRegionIds || visibleRegionIds.has(region.id));
  return {
    color: isVisible ? '#d7e5dc' : '#718078',
    weight: isVisible ? 1.1 : 0.8,
    opacity: 0.9,
    fillColor: region ? (isVisible ? RISK_COLORS[region.risk_level] || NO_DATA_COLOR : '#293530') : NO_DATA_COLOR,
    fillOpacity: isVisible ? 0.82 : region ? 0.2 : 0.48,
  };
}
