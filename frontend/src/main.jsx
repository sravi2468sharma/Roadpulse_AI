import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { geoJSON as createGeoJSON } from 'leaflet';
import { CircleMarker, GeoJSON as LeafletGeoJSON, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './styles.css';
import './risk-map.css';
import { getActionPlan, getDashboardSummary, getHealth, getInterventions, getLocation, getLocations, getModelMetrics, getNationalCauses, getNationalVulnerability, getPrediction, simulateInterventions, uploadData } from './services/api.ts';
import { filterStateRegions, getStateFeatureStyle, joinStateRegionsToBoundaries, NO_DATA_COLOR, RISK_COLORS } from './services/state-map-data.js';

const pages = [['overview', 'Overview'], ['map', 'Risk Map'], ['intelligence', 'Road Intelligence'], ['prediction', 'Prediction'], ['interventions', 'Interventions'], ['simulator', 'What-if Simulator'], ['action', 'Priority Action Plan'], ['upload', 'Data Upload'], ['model', 'Model Insights']];
const riskColor = RISK_COLORS;
const fmt = (value, digits = 1) => typeof value === 'number' ? value.toFixed(digits) : value ?? '—';
const formatCount = (value) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-IN');

function Bars({ items = [], color = '#c9f277' }) {
  const max = Math.max(...items.map((item) => item.value || item.accidents || 0), 1);
  return <div className="chart-bars">{items.map((item) => <div className="chart-bar" key={item.name || item.cause || item.hour || item.year}><span>{item.name || item.cause || item.hour || item.year}</span><i><em style={{ width: `${Math.max(3, ((item.value || item.accidents || 0) / max) * 100)}%`, background: color }} /></i><b>{item.value ?? item.accidents}</b></div>)}</div>;
}
function RiskBadge({ level, score }) { return <span className="risk-badge" style={{ color: riskColor[level] || '#c9f277' }}>{level}<strong>{score}</strong></span>; }
function MapCenter({ locations }) {
  const map = useMap();
  useEffect(() => {
    const points = (locations || [])
      .filter((item) => item.latitude != null && item.longitude != null && item.latitude !== '' && item.longitude !== '')
      .map((item) => [Number(item.latitude), Number(item.longitude)])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180);
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 13);
    else map.fitBounds(points, { padding: [28, 28], maxZoom: 13 });
  }, [locations, map]);
  return null;
}
function FitBoundaryBounds({ boundaryData }) {
  const map = useMap();
  useEffect(() => {
    const bounds = createGeoJSON(boundaryData).getBounds();
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24] });
  }, [boundaryData, map]);
  return null;
}

function Overview({ summary, locations, select, open, nationalCauses, nationalVulnerability }) {
  const top = summary?.highest_risk_location;
  const topIntervention = top?.risk_level === 'Critical' ? 'Resurface and improve lane markings' : 'Targeted road safety audit';
  return <div className="page-stack"><section className="hero"><div><p className="eyebrow">AUTHORITY OVERVIEW / {summary?.data_label}</p><h2>Make the next road safety action count.</h2><p>Historical accident patterns become explainable priorities for Indian road corridors.</p></div><div className="hero-stat"><strong>{summary?.average_risk_score ?? '—'}</strong><span>average risk / 100</span></div></section><section className="kpis">{[['ACCIDENTS', summary?.total_accidents], ['FATALITIES', summary?.total_fatalities], ['INJURIES', summary?.total_injuries], ['CRITICAL ROADS', summary?.critical_risk_roads], ['HIGH RISK ROADS', summary?.high_risk_roads], ['PEAK HOUR', summary?.peak_risk_hour != null ? `${String(summary.peak_risk_hour).padStart(2, '0')}:00` : '—']].map(([label, value]) => <div className="kpi" key={label}><span>{label}</span><strong>{value ?? '—'}</strong></div>)}</section><div className="overview-grid"><section className="panel"><div className="panel-head"><div><p className="eyebrow">RISK DISTRIBUTION</p><h3>Corridor exposure</h3></div><span className="count">{locations.length} locations</span></div><div className="distribution">{Object.entries(summary?.risk_distribution || {}).map(([level, value]) => <div key={level}><i style={{ background: riskColor[level] }} /><b>{value}</b><span>{level}</span></div>)}</div><p className="eyebrow section-label">ACCIDENT TREND</p><Bars items={(summary?.trend || []).map((item) => ({ name: item.year, value: item.accidents }))} /></section><section className="panel decision"><p className="eyebrow">DECISION SUMMARY</p><h3>Recommended authority action</h3><div className="decision-score"><strong>{top?.risk_score ?? '—'}</strong><span>{top?.risk_level || '—'} risk<br />highest-risk corridor</span></div><dl><div><dt>Corridor</dt><dd>{top?.road_name || '—'}</dd></div><div><dt>Primary driver</dt><dd>{top ? 'Road conditions and severity' : '—'}</dd></div><div><dt>Vulnerable group</dt><dd>{summary?.most_vulnerable_user || '—'}</dd></div><div><dt>Recommended first action</dt><dd>{topIntervention}</dd></div></dl><button className="action" onClick={() => top && open(top.id)}>Analyze corridor →</button></section></div><div className="overview-grid"><section className="panel"><div className="panel-head"><div><p className="eyebrow">TOP RISK ROADS</p><h3>Where attention is needed</h3></div></div>{locations.slice(0, 5).map((item) => <button className="rank-row" key={item.id} onClick={() => open(item.id)}><span><b>{item.road_name}</b><small>{item.state} / {item.district}</small></span><RiskBadge level={item.risk_level} score={item.risk_score} /></button>)}</section><section className="panel"><p className="eyebrow">CAUSE SIGNALS</p><h3>What is driving incidents?</h3><Bars items={summary?.top_causes || []} color="#ff9c5c" /><p className="eyebrow section-label">VULNERABLE USERS</p><Bars items={summary?.vulnerable_users || []} color="#c9f277" /></section></div></div>;
    return <div className="page-stack"><section className="national-context"><div><p className="eyebrow">NCRB ADSI 2023 / NATIONAL SUPPORTING CONTEXT</p><h3>National Cause & Vulnerability Context</h3><p>These figures are national-level supporting context and are not specific to the selected State/UT.</p></div><div className="national-cards"><div><span>LEADING CAUSE IN INDIA</span><b>{nationalCauses?.top_cause || 'Unavailable'}</b><small>{nationalCauses?.distribution?.[0]?.share_cases ?? '—'}% of cases</small></div><div><span>MOST VULNERABLE MODE IN INDIA</span><b>{nationalVulnerability?.most_vulnerable_mode || 'Unavailable'}</b><small>{nationalVulnerability?.distribution?.[0]?.death_share ?? '—'}% of deaths</small></div></div><div className="national-bars"><Bars items={(nationalCauses?.distribution || []).slice(0, 6).map((item) => ({ name: item.cause, value: item.share_cases }))} color="#ff9c5c" /><Bars items={(nationalVulnerability?.distribution || []).slice(0, 6).map((item) => ({ name: item.mode, value: item.death_share }))} color="#c9f277" /></div></section></div>;
}

function RiskMap({ locations, select, open, isOfficial, search }) {
  const [filters, setFilters] = useState({ state: '', risk: '' });
  const [boundaryState, setBoundaryState] = useState({ data: null, error: '' });
  const [selectedRegionId, setSelectedRegionId] = useState(null);
  const states = [...new Set(locations.map((item) => item.state))].sort();
  const filtered = filterStateRegions(locations, { query: search, state: filters.state, risk: filters.risk });
  const mappable = filtered.filter((item) => {
    if (item.latitude == null || item.longitude == null || item.latitude === '' || item.longitude === '') return false;
    const lat = Number(item.latitude), lng = Number(item.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  });
  const joinedBoundaries = useMemo(
    () => boundaryState.data ? joinStateRegionsToBoundaries(boundaryState.data, locations) : null,
    [boundaryState.data, locations],
  );
  const visibleRegionIds = new Set(filtered.map((item) => item.id));
  const mapKey = [...visibleRegionIds].sort().join('|');
  const selectedRegion = filtered.find((item) => item.id === selectedRegionId);
  const hasCoordinates = mappable.length > 0;
  const hasBoundaries = Boolean(isOfficial && joinedBoundaries?.featureCollection.features.length);
  const legend = [
    ['Low', RISK_COLORS.Low],
    ['Moderate', RISK_COLORS.Medium],
    ['High', RISK_COLORS.High],
    ['Critical', RISK_COLORS.Critical],
    ['No data', NO_DATA_COLOR],
  ];

  useEffect(() => {
    if (!isOfficial) return undefined;
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/india-states.geojson`)
      .then((response) => {
        if (!response.ok) throw new Error(`Boundary request failed with HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (data?.type !== 'FeatureCollection' || !Array.isArray(data.features) || !data.features.length) {
          throw new Error('The India boundary file is not a non-empty GeoJSON FeatureCollection');
        }
        if (active) setBoundaryState({ data, error: '' });
      })
      .catch((error) => {
        if (active) setBoundaryState({ data: null, error: error.message || 'Unable to load India boundaries' });
      });
    return () => {
      active = false;
    };
  }, [isOfficial]);

  const bindBoundaryInteractions = (feature, layer) => {
    const { region, matchStatus } = feature.properties.roadpulse;
    const name = feature.properties.shapeName || region?.state || 'Unknown State/UT';
    const tooltip = document.createElement('div');
    tooltip.className = 'state-map-tooltip';
    const title = document.createElement('strong');
    title.textContent = name;
    tooltip.append(title);

    if (region) {
      const statistics = document.createElement('span');
      statistics.textContent = `${formatCount(region.accidents)} accidents · ${region.year ?? '—'}`;
      const risk = document.createElement('span');
      risk.textContent = `Risk ${fmt(region.risk_score)} / 100 · ${region.risk_level}`;
      tooltip.append(statistics, risk);
      if (!visibleRegionIds.has(region.id)) {
        const filteredLabel = document.createElement('span');
        filteredLabel.textContent = 'Outside current filters';
        tooltip.append(filteredLabel);
      }
    } else {
      const unavailable = document.createElement('span');
      unavailable.textContent = matchStatus === 'ambiguous'
        ? 'Multiple official records match; statistics are not assigned'
        : 'No matching official State/UT statistics';
      tooltip.append(unavailable);
    }

    layer.bindTooltip(tooltip, { sticky: true, direction: 'top' });
    layer.on({
      mouseover: () => layer.setStyle({ weight: 2, color: '#eff4ef', fillOpacity: region ? 0.95 : 0.55 }),
      mouseout: () => layer.setStyle(getStateFeatureStyle(feature, visibleRegionIds)),
      click: () => {
        if (region && visibleRegionIds.has(region.id)) {
          setSelectedRegionId(region.id);
          select(region.id);
        }
      },
    });
  };

  return <div className="page-stack">
    <div className="page-title">
      <div>
        <p className="eyebrow">{isOfficial ? 'OFFICIAL STATE / UT DATA' : hasCoordinates ? 'GEOSPATIAL RISK VIEW' : 'STATE / UT RISK VIEW'}</p>
        <h2>{isOfficial ? 'India State/UT Risk Map' : hasCoordinates ? 'Risk Map' : 'Region Risk Ranking'}</h2>
        <p>{isOfficial ? 'Aggregated State/UT accident risk; boundary shading does not represent accident locations.' : hasCoordinates ? 'Geographic locations from the RoadPulse API.' : 'No valid geographic coordinates; showing the ranked regions below.'}</p>
      </div>
      <div className="filter-row">
        <select aria-label="Filter by State or Union Territory" value={filters.state} onChange={(event) => setFilters({ ...filters, state: event.target.value })}>
          <option value="">All states / UTs</option>
          {states.map((state) => <option key={state} value={state}>{state}</option>)}
        </select>
        <select aria-label="Filter by risk level" value={filters.risk} onChange={(event) => setFilters({ ...filters, risk: event.target.value })}>
          <option value="">All risk levels</option>
          {['Critical', 'High', 'Medium', 'Low'].map((level) => <option key={level} value={level}>{level === 'Medium' ? 'Moderate' : level}</option>)}
        </select>
      </div>
    </div>

    <section className="panel map-frame">
      {hasBoundaries ? <MapContainer center={[22.5, 82]} zoom={4} minZoom={3} maxZoom={9} scrollWheelZoom className="leaflet-map">
        <FitBoundaryBounds boundaryData={boundaryState.data} />
        <LeafletGeoJSON
          key={mapKey}
          data={joinedBoundaries.featureCollection}
          style={(feature) => getStateFeatureStyle(feature, visibleRegionIds)}
          onEachFeature={bindBoundaryInteractions}
          attribution='&copy; DataMeet India via geoBoundaries (CC BY 2.5 IN)'
        />
      </MapContainer> : !isOfficial && hasCoordinates ? <MapContainer center={[20.5937, 78.9629]} zoom={5} scrollWheelZoom className="leaflet-map">
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapCenter locations={mappable} />
        {mappable.map((item) => <CircleMarker key={item.id} center={[Number(item.latitude), Number(item.longitude)]} radius={Math.max(8, Math.min(16, item.risk_score / 6))} pathOptions={{ color: riskColor[item.risk_level], fillColor: riskColor[item.risk_level], fillOpacity: .82 }} eventHandlers={{ click: () => select(item.id) }}><Popup><b>{item.road_name}</b><br />{item.district}, {item.state}<br /><strong>{item.risk_score} / 100 · {item.risk_level}</strong><br />{item.accidents} accidents · {item.fatalities} fatalities<br /><button className="popup-action" onClick={() => open(item.id)}>Analyze road</button></Popup></CircleMarker>)}
      </MapContainer> : <div className="map-fallback" role="status">
        {isOfficial ? boundaryState.error
          ? `India boundary data could not be loaded (${boundaryState.error}); showing the Region Risk Ranking below.`
          : 'Loading India State/UT boundaries; the Region Risk Ranking remains available below.'
          : 'No valid geographic coordinates are available; showing the Region Risk Ranking below.'}
      </div>}
      {(hasBoundaries || (!isOfficial && hasCoordinates)) && <div className={`map-legend${isOfficial ? ' choropleth-legend' : ''}`} aria-label="Risk map legend">
        {legend.slice(0, isOfficial ? legend.length : 4).map(([level, color]) => <span key={level}><i style={{ background: color }} />{level}</span>)}
      </div>}
    </section>

    {isOfficial && joinedBoundaries && (joinedBoundaries.unmatchedRegions.length > 0 || joinedBoundaries.unmatchedBoundaries.length > 0) && <p className="map-data-note">
      Unmatched official regions: {joinedBoundaries.unmatchedRegions.map((item) => item.state).join(', ') || 'none'}.
      {' '}Boundaries without statistics: {joinedBoundaries.unmatchedBoundaries.join(', ') || 'none'}.
    </p>}

    {selectedRegion && <section className="panel state-map-details" aria-live="polite">
      <div className="panel-head">
        <div><p className="eyebrow">SELECTED STATE / UT · {selectedRegion.year ?? 'YEAR UNAVAILABLE'}</p><h3>{selectedRegion.state}</h3></div>
        <RiskBadge level={selectedRegion.risk_level} score={selectedRegion.risk_score} />
      </div>
      <div className="state-map-statistics">
        <div><span>Accidents</span><b>{formatCount(selectedRegion.accidents)}</b></div>
        <div><span>Fatalities</span><b>{formatCount(selectedRegion.fatalities)}</b></div>
        <div><span>Injuries</span><b>{formatCount(selectedRegion.injuries)}</b></div>
        <div><span>Risk score / 100</span><b>{fmt(selectedRegion.risk_score)}</b></div>
        <div><span>Risk category</span><b>{selectedRegion.risk_level}</b></div>
      </div>
      <button className="action" onClick={() => open(selectedRegion.id)}>Open State/UT analysis →</button>
    </section>}

    <section className="panel compact-table">
      <div className="panel-head"><h3>Region Risk Ranking</h3><span className="count">{filtered.length} results</span></div>
      {filtered.length ? filtered.map((item) => <button className="rank-row" key={item.id} onClick={() => open(item.id)}>
        <span><b>{item.road_name}</b><small>{item.state} / {item.district || 'State/UT'} · {item.year ?? '—'} · {item.accidents ?? '—'} accidents</small></span>
        <RiskBadge level={item.risk_level} score={item.risk_score} />
      </button>) : <p className="empty-inline">No State/UT records match the current search and filters.</p>}
    </section>
  </div>;
}

function NationalContext() {
  const [causes, setCauses] = useState(null);
  const [vulnerability, setVulnerability] = useState(null);
  useEffect(() => { Promise.all([getNationalCauses(), getNationalVulnerability()]).then(([nextCauses, nextVulnerability]) => { setCauses(nextCauses); setVulnerability(nextVulnerability); }); }, []);
  return <section className="national-context"><div><p className="eyebrow">NCRB ADSI 2023 / NATIONAL SUPPORTING CONTEXT</p><h3>National Cause & Vulnerability Context</h3><p>These figures are national-level supporting context and are not specific to the selected State/UT.</p></div><div className="national-cards"><div><span>LEADING CAUSE IN INDIA</span><b>{causes?.top_cause || 'Unavailable'}</b><small>{causes?.distribution?.[0]?.share_cases ?? '—'}% of cases</small></div><div><span>MOST VULNERABLE MODE IN INDIA</span><b>{vulnerability?.most_vulnerable_mode || 'Unavailable'}</b><small>{vulnerability?.distribution?.[0]?.death_share ?? '—'}% of deaths</small></div></div><div className="national-bars"><Bars items={(causes?.distribution || []).slice(0, 6).map((item) => ({ name: item.cause, value: item.share_cases }))} color="#ff9c5c" /><Bars items={(vulnerability?.distribution || []).slice(0, 6).map((item) => ({ name: item.mode, value: item.death_share }))} color="#c9f277" /></div></section>;
}

function Intelligence({ detail, prediction, openSimulator }) {
  if (!detail) return <Empty text="Select a corridor from Risk Map." />;
  const official = detail.state && !detail.road_segment;
  return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">{official ? 'STATE ROAD SAFETY INTELLIGENCE' : 'ROAD INTELLIGENCE'}</p><h2>{official ? detail.state : detail.road_name}</h2><p>{official ? `State/UT · ${detail.year}` : `${detail.state} / ${detail.district} · ${detail.road_segment}`}</p></div><RiskBadge level={detail.risk.risk_level} score={detail.risk.risk_score} /></div><div className="facts facts-large"><div><span>CURRENT RISK</span><b>{detail.risk.risk_score} / 100</b></div><div><span>PREDICTED RISK</span><b>{prediction?.predicted_risk ?? '—'}</b></div><div><span>TREND</span><b>{prediction?.trend || '—'}</b></div><div><span>{official ? 'HIGHEST RISK YEAR' : 'PEAK HOUR'}</span><b>{official ? detail.year : `${String(detail.peak_hour).padStart(2, '0')}:00`}</b></div></div><div className="overview-grid"><section className="panel"><p className="eyebrow">WHY IS THIS LOCATION RISKY?</p><h3>Contribution signals</h3><p className="explanation">{detail.explanation}</p>{detail.risk.contribution_breakdown.map((factor) => <div className="bar-row" key={factor.name}><div><span>{factor.name}</span><b>{factor.score}</b></div><i><em style={{ width: `${Math.min(100, factor.score / factor.max_score * 100)}%` }} /></i></div>)}</section><section className="panel"><p className="eyebrow">{official ? 'CAUSE ANALYSIS' : 'CAUSE ANALYSIS'}</p><h3>{official && !detail.causes.length ? 'Not available in source' : 'Incident drivers'}</h3>{detail.causes.length ? <Bars items={detail.causes.map((item) => ({ name: item.cause, value: item.accidents }))} color="#ff9c5c" /> : <p className="explanation">The loaded official State/UT files do not include cause categories.</p>}<p className="eyebrow section-label">VULNERABLE USERS</p>{detail.vulnerability.length ? <Bars items={detail.vulnerability.map((item) => ({ name: item.user, value: item.accidents }))} /> : <p className="explanation">The loaded official State/UT files do not include road-user categories.</p>}</section></div><div className="overview-grid"><section className="panel"><p className="eyebrow">{official ? 'ANNUAL TREND' : 'WHEN IS RISK HIGHEST?'}</p><h3>{official ? 'Yearly accident trend' : 'Hourly pattern'}</h3>{official ? <Bars items={detail.trend.map((item) => ({ name: item.year, value: item.accidents }))} color="#f2c94c" /> : <Bars items={detail.temporal.map((item) => ({ name: `${item.hour}:00`, value: item.accidents }))} color="#f2c94c" />}</section><section className="panel"><p className="eyebrow">PLANNING ACTION</p><h3>Recommended Authority Action</h3><p className="explanation">Use official accident burden to prioritize this {official ? 'State/UT' : 'road'}; scenario assumptions are separated from observed data.</p><button className="action" onClick={openSimulator}>Open what-if simulator →</button></section></div></div>;
}

function Prediction({ detail, prediction }) { if (!detail || !prediction) return <Empty text="Select a corridor to view prediction." />; const isOfficial = !detail.road_segment; return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">{isOfficial ? 'HISTORICAL FORECAST' : 'PROTOTYPE SEVERITY PROXY'}</p><h2>Future Risk Prediction</h2><p>{detail.road_name}</p></div><span className="model-badge">{isOfficial ? 'Historical Trend Forecast' : prediction.model_type || 'Rule-based fallback'}</span></div><div className="prediction-hero"><div><span>Current risk</span><strong>{prediction.current_risk}</strong></div><div className="arrow">→</div><div><span>Predicted risk</span><strong>{prediction.predicted_risk}</strong></div><RiskBadge level={prediction.predicted_level} score={prediction.predicted_risk} /></div><div className="overview-grid"><section className="panel"><p className="eyebrow">OUTLOOK / CALCULATION METHOD</p><h3>{prediction.trend} trend</h3><p className="explanation">{prediction.calculation_method || prediction.limitation}</p><p className="explanation"><b>Inputs:</b> {(prediction.inputs_considered || []).join(', ') || 'Not reported by the active response.'}</p><div className="trend-line">{(detail.trend || []).map((item) => <div key={item.year}><i style={{ height: `${Math.max(14, Math.min(100, item.accidents / 3))}%` }} /><span>{item.year}</span></div>)}</div></section><section className="panel"><p className="eyebrow">IMPORTANT FEATURES / CONTRIBUTIONS</p><h3>{isOfficial ? 'Observed risk factors' : 'Model signals'}</h3>{isOfficial ? (detail.risk?.contribution_breakdown || []).map((item) => <Bars key={item.name} items={[{ name: item.name, value: item.score }]} />) : <Bars items={(prediction.important_features || []).map((item) => ({ name: item.feature.replace('cat__', '').replace('remainder__', ''), value: item.importance * 100 }))} color="#c9f277" />}<p className="disclaimer">{prediction.explainability_notice || 'Feature importance does not imply causality.'}</p></section></div><section className="panel metrics-panel"><p className="eyebrow">LIMITATIONS</p><p className="explanation">{prediction.limitation}</p></section></div>; }

function Interventions({ interventions, simulate }) { return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">INTERVENTION INTELLIGENCE</p><h2>Recommended interventions</h2><p>Ranked by supported factor matches, illustrative assumptions, urgency, and feasibility.</p></div></div><div className="intervention-grid full">{interventions.map((item, index) => <article className="intervention-card" key={item.id}><div className="card-top"><span className="rank">#{index + 1}</span><span className="model-badge">{item.confidence}</span></div><h3>{item.name}</h3><p>{item.reason}</p><div className="match-list">{(item.matched_factors || []).map((factor) => <span key={factor}>{factor}</span>)}{!item.matched_factors?.length && <span>General safety audit</span>}</div><div className="card-stats"><div><b>{Math.round(item.effectiveness * 100)}%</b><small>illustrative catalog assumption</small></div><div><b>{item.cost}</b><small>cost</small></div><div><b>{item.timeframe}</b><small>timeframe</small></div></div><button className="action" onClick={() => simulate([item.id])}>Simulate this →</button></article>)}</div></div>; }

function Simulator({ locations, selected, detail, interventions, simulation, run }) { const [chosen, setChosen] = useState([]); const toggle = (id) => setChosen((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]); return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">SCENARIO PLANNING</p><h2>What-if Simulator</h2><p>Compare intervention options using bounded illustrative risk-score scenarios.</p></div><select value={selected || ''} onChange={(event) => window.dispatchEvent(new CustomEvent('roadpulse-select', { detail: event.target.value }))}>{locations.map((item) => <option key={item.id} value={item.id}>{item.road_name}</option>)}</select></div>{detail && <div className="simulator-layout"><section className="panel scenario-controls"><p className="eyebrow">SELECT INTERVENTIONS</p><h3>Current risk <strong className="lime">{detail.risk.risk_score}</strong></h3>{interventions.map((item) => <label className="check-row" key={item.id}><input type="checkbox" checked={chosen.includes(item.id)} onChange={() => toggle(item.id)} /><span><b>{item.name}</b><small>{item.matched_factors?.join(' · ') || 'General safety audit'} · {item.cost}</small></span></label>)}<button className="action wide" disabled={!chosen.length} onClick={() => run(chosen)}>Run scenario →</button></section><section className="panel scenario-result"><p className="eyebrow">SCENARIO-BASED ESTIMATED IMPACT</p>{simulation ? <><div className="scenario-number"><strong>{simulation.original_risk_score ?? simulation.current_risk}</strong><span>→</span><strong>{simulation.improved_risk_score ?? simulation.scenario_risk}</strong></div><h3>Risk-score difference: {simulation.risk_score_difference ?? simulation.estimated_reduction} points</h3><p>{simulation.relative_risk_score_change ?? simulation.estimated_reduction_percent}% relative risk-score change · {simulation.label}</p><small>{simulation.calculation_basis}</small><small>{simulation.assumptions}</small><small>{simulation.limitations}</small><small>{simulation.disclaimer}</small></> : <div className="empty-inline">Choose one or more interventions and run the scenario.</div>}</section></div>}</div>; }

function ActionPlan({ plan }) { const download = () => { const headers = Object.keys(plan[0] || {}); const csv = [headers.join(','), ...plan.map((row) => headers.map((key) => JSON.stringify(row[key] ?? '')).join(','))].join('\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'roadpulse-action-plan.csv'; link.click(); }; return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">AUTHORITY PRIORITIZATION</p><h2>Priority Action Plan</h2><p>Ranked corridors for operational follow-through.</p></div><div><button className="action secondary" onClick={() => window.print()}>Print</button><button className="action" onClick={download}>Download CSV</button></div></div><section className="panel table-panel"><table><thead><tr><th>Priority</th><th>Road</th><th>District</th><th>Risk</th><th>Cause</th><th>Intervention</th><th>Cost</th><th>Urgency</th></tr></thead><tbody>{plan.map((item) => <tr key={item.priority}><td>#{item.priority}</td><td><b>{item.road_name || item.road}</b><small>{item.state}</small></td><td>{item.district}</td><td><RiskBadge level={item.risk_level} score={item.risk_score || item.current_risk} /></td><td>{item.main_cause || 'Road risk factors'}</td><td>{item.recommended_intervention}</td><td>{item.cost}</td><td><span className="urgency">{item.urgency}</span></td></tr>)}</tbody></table></section></div>; }

function UploadPage({ refresh, summary }) { const [file, setFile] = useState(null); const [preview, setPreview] = useState([]); const [message, setMessage] = useState(''); const choose = (event) => { const next = event.target.files[0]; setFile(next); if (next) next.text().then((text) => setPreview(text.split('\n').slice(0, 6).map((line) => line.split(',')))); }; const upload = () => file && uploadData(file).then((result) => { setMessage(`${result.total_records} rows processed as USER DATA`); refresh(); }).catch(() => setMessage('Upload failed. Check the CSV columns.')); return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">DATA OPERATIONS</p><h2>Upload accident data</h2><p>Recognized aliases are normalized by the backend before analytics refresh.</p></div><span className="model-badge">{summary?.data_label}</span></div><section className="panel upload-panel"><input type="file" accept=".csv" onChange={choose} /><p className="eyebrow">PREVIEW / FIRST 5 ROWS</p>{preview.length ? <div className="preview-table">{preview.map((row, index) => <div key={index}>{row.map((cell, cellIndex) => <span key={cellIndex}>{cell}</span>)}</div>)}</div> : <div className="empty-inline">Choose a CSV to preview it before processing.</div>}<button className="action" disabled={!file} onClick={upload}>Process and refresh analytics →</button>{message && <p className="upload-message">{message}</p>}</section></div>; }

function Model({ prediction, summary }) { return <div className="page-stack"><div className="page-title"><div><p className="eyebrow">TRANSPARENCY LAYER</p><h2>Model Insights</h2><p>Prototype metrics and feature signals from the current dataset.</p></div><span className="model-badge">Prototype ML Model</span></div><div className="kpis model-kpis"><div className="kpi"><span>DATASET ROWS</span><strong>{prediction?.metrics?.records ?? '—'}</strong></div><div className="kpi"><span>MODEL TYPE</span><strong>RF</strong></div><div className="kpi"><span>DATASET</span><strong>{summary?.data_label || '—'}</strong></div></div><section className="panel"><p className="eyebrow">IMPORTANT FEATURES</p><h3>What the model used</h3>{prediction ? <Bars items={(prediction.important_features || []).map((item) => ({ name: item.feature, value: item.importance * 100 }))} /> : <div className="empty-inline">Select a corridor to load feature importance.</div>}<p className="disclaimer">Feature importance does not imply causality. The normalized risk score is not an accident probability.</p></section></div>; }
function Empty({ text }) { return <div className="empty-page"><h3>{text}</h3><p>Choose a road from Risk Map to continue.</p></div>; }

function App() {
  const [page, setPage] = useState('overview'); const [summary, setSummary] = useState(null); const [locations, setLocations] = useState([]); const [selected, setSelected] = useState(null); const [detail, setDetail] = useState(null); const [prediction, setPrediction] = useState(null); const [interventions, setInterventions] = useState([]); const [plan, setPlan] = useState([]); const [nationalCauses, setNationalCauses] = useState(null); const [nationalVulnerability, setNationalVulnerability] = useState(null); const [health, setHealth] = useState(null); const [simulation, setSimulation] = useState(null); const [error, setError] = useState(''); const [search, setSearch] = useState('');
  const load = () => Promise.all([getHealth(), getDashboardSummary(), getLocations(), getActionPlan(), getNationalCauses(), getNationalVulnerability()]).then(([nextHealth, nextSummary, nextLocations, nextPlan, nextCauses, nextVulnerability]) => { setHealth(nextHealth); setSummary(nextSummary); setLocations(nextLocations); setPlan(nextPlan); setNationalCauses(nextCauses); setNationalVulnerability(nextVulnerability); setSelected((current) => current || nextLocations[0]?.id); }).catch((error) => setError(error.message || 'RoadPulse backend unavailable'));
  useEffect(() => { load(); const listener = (event) => setSelected(event.detail); window.addEventListener('roadpulse-select', listener); return () => window.removeEventListener('roadpulse-select', listener); }, []);
  useEffect(() => { if (!selected) return; Promise.all([getLocation(selected), getInterventions(selected), getPrediction(selected)]).then(([nextDetail, nextInterventions, nextPrediction]) => { setDetail(nextDetail); setInterventions(nextInterventions); setPrediction(nextPrediction); }).catch((error) => setError(error.message || 'RoadPulse backend unavailable')); }, [selected]);
  const selectRoad = (id, target = 'intelligence') => { setSelected(id); setPage(target); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const filteredSearch = search ? locations.filter((item) => `${item.road_name} ${item.state} ${item.district}`.toLowerCase().includes(search.toLowerCase())).slice(0, 5) : [];
  const run = (ids) => simulateInterventions(selected, ids).then(setSimulation).catch(() => setError('Unable to calculate scenario'));
  if (error) return <main className="app-error"><div><h2>{error}</h2><button className="action" onClick={() => { setError(''); load(); }}>Retry connection</button></div></main>;
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><h1>RoadPulse <span>AI</span></h1><p>Predict. Explain. Prevent. Prioritize.</p></div><nav>{pages.map(([id, label]) => <button className={page === id ? 'nav-item active' : 'nav-item'} key={id} onClick={() => setPage(id)}><span className={`nav-icon icon-${id}`} />{label}</button>)}</nav><div className="sidebar-foot"><i />{health?.status === 'ok' ? 'Backend connected' : 'Connecting'}<small>{summary?.data_label || 'LOADING DATA'}</small></div></aside><main className="main-content"><header className="topbar"><div><p className="eyebrow">ROAD SAFETY INTELLIGENCE / LIVE WORKSPACE</p><h2>{pages.find(([id]) => id === page)?.[1]}</h2></div><div className="global-search"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search road, district, state..." />{filteredSearch.length > 0 && <div className="search-results">{filteredSearch.map((item) => <button key={item.id} onClick={() => { setSearch(''); selectRoad(item.id); }}>{item.road_name}<small>{item.state} / {item.district}</small></button>)}</div>}</div></header>{page === 'overview' && <Overview summary={summary} locations={locations} open={selectRoad} />}{page === 'map' && <RiskMap locations={locations} select={setSelected} open={selectRoad} isOfficial={summary?.data_mode === 'official'} search={search} />}{page === 'intelligence' && <Intelligence detail={detail} prediction={prediction} openSimulator={() => setPage('simulator')} />}{page === 'prediction' && <Prediction detail={detail} prediction={prediction} />}{page === 'interventions' && <Interventions interventions={interventions} simulate={(ids) => { run(ids); setPage('simulator'); }} />}{page === 'simulator' && <Simulator locations={locations} selected={selected} detail={detail} interventions={interventions} simulation={simulation} run={run} />}{page === 'action' && <ActionPlan plan={plan} />}{page === 'upload' && <UploadPage summary={summary} refresh={load} />}{page === 'model' && <Model prediction={prediction} summary={summary} />}<footer className="app-footer">RoadPulse AI · Prototype planning tool · Scenario estimates are not causal guarantees</footer></main></div>;
}

createRoot(document.getElementById('root')).render(<App />);
