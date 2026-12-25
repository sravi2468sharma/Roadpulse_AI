import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  filterStateRegions,
  getStateFeatureStyle,
  joinStateRegionsToBoundaries,
  normalizeStateName,
  NO_DATA_COLOR,
  RISK_COLORS,
} from '../src/services/state-map-data.js';

const region = (state, risk_level, id = state) => ({
  id,
  state,
  road_name: state,
  risk_level,
  risk_score: 42.5,
  accidents: 123,
});

const feature = (shapeName, geometryType = 'Polygon') => ({
  type: 'Feature',
  properties: { shapeName },
  geometry: { type: geometryType, coordinates: [] },
});

test('bundled boundary data contains State/UT GeoJSON polygons', () => {
  const boundaries = JSON.parse(readFileSync(new URL('../public/data/india-states.geojson', import.meta.url), 'utf8'));

  assert.equal(boundaries.type, 'FeatureCollection');
  assert.equal(boundaries.features.length, 36);
  assert.ok(boundaries.features.every((item) => ['Polygon', 'MultiPolygon'].includes(item.geometry?.type)));
  assert.ok(boundaries.features.every((item) => item.geometry?.coordinates?.length > 0));
});

test('normalizes known State/UT spelling aliases without merging split territories', () => {
  assert.equal(normalizeStateName('Andaman & Nicobar Islands'), 'andaman and nicobar');
  assert.equal(normalizeStateName('NCT of Delhi'), 'delhi');
  assert.equal(normalizeStateName('Orissa'), 'odisha');
  assert.equal(normalizeStateName('Pondicherry'), 'puducherry');
  assert.notEqual(
    normalizeStateName('Dadra and Nagar Haveli'),
    normalizeStateName('Dadra and Nagar Haveli and Daman and Diu'),
  );
});

test('joins matching official records and leaves missing or ambiguous boundary data unmatched', () => {
  const boundaries = {
    type: 'FeatureCollection',
    features: [
      feature('Odisha', 'MultiPolygon'),
      feature('Ladakh'),
      feature('Dadra and Nagar Haveli and Daman and Diu'),
    ],
  };
  const regions = [
    region('Orissa', 'High'),
    region('Dadra and Nagar Haveli', 'Low'),
    region('Daman and Diu', 'Low'),
  ];

  const joined = joinStateRegionsToBoundaries(boundaries, regions);
  const [odisha, ladakh, mergedTerritory] = joined.featureCollection.features;

  assert.equal(odisha.properties.roadpulse.region, regions[0]);
  assert.equal(odisha.geometry.type, 'MultiPolygon');
  assert.equal(ladakh.properties.roadpulse.region, null);
  assert.equal(mergedTerritory.properties.roadpulse.region, null);
  assert.deepEqual(joined.unmatchedRegions, regions.slice(1));
  assert.deepEqual(joined.unmatchedBoundaries, ['Ladakh', 'Dadra and Nagar Haveli and Daman and Diu']);
});

test('marks duplicate normalized records ambiguous instead of choosing one arbitrarily', () => {
  const joined = joinStateRegionsToBoundaries(
    { type: 'FeatureCollection', features: [feature('Jammu & Kashmir')] },
    [region('Jammu and Kashmir', 'Low', 'one'), region('Jammu & Kashmir', 'High', 'two')],
  );

  assert.equal(joined.featureCollection.features[0].properties.roadpulse.matchStatus, 'ambiguous');
  assert.equal(joined.featureCollection.features[0].properties.roadpulse.region, null);
  assert.equal(joined.unmatchedRegions.length, 2);
});

test('applies search, State/UT, and risk filters consistently to the region list', () => {
  const regions = [
    region('Tamil Nadu', 'Critical'),
    region('Odisha', 'Low'),
    region('Delhi', 'Low'),
  ];

  assert.deepEqual(
    filterStateRegions(regions, { query: 'odish', risk: 'Low' }),
    [regions[1]],
  );
  assert.deepEqual(
    filterStateRegions(regions, { state: 'Delhi', risk: 'Critical' }),
    [],
  );
});

test('styles matched, filtered-out, and missing-data polygons distinctly', () => {
  const matched = {
    properties: { roadpulse: { region: region('Tamil Nadu', 'Critical') } },
  };
  const missing = { properties: { roadpulse: { region: null } } };
  const filteredOutStyle = getStateFeatureStyle(matched, new Set());

  assert.equal(getStateFeatureStyle(matched).fillColor, RISK_COLORS.Critical);
  assert.equal(filteredOutStyle.fillColor, '#293530');
  assert.equal(getStateFeatureStyle(missing).fillColor, NO_DATA_COLOR);
});
