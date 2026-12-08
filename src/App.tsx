import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Box,
  Bus,
  Car,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Footprints,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Pause,
  Play,
  Sparkles,
  Square,
  TrainFront,
  X,
} from 'lucide-react';
import { CameraMode, GodsEye3DMap } from './components/GodsEye3DMap';
import {
  COMBO_PLANS,
  IMPORTANT_CORRECTIONS,
  MODE_META,
  NODES,
  NearbyGem,
  SOURCES,
  TRAVEL_CHECKLIST,
  TransportMode,
} from './data/dubaiTransit';
import { useLiveGps } from './hooks/useLiveGps';
import { formatDistance } from './utils/geo';
import {
  evaluateLiveProgress,
  getLegMidProgress,
  sampleRouteAtProgress,
} from './utils/navigation';

function ModeIcon({ mode, size = 14 }: { mode: TransportMode; size?: number }) {
  if (mode === 'walk') return <Footprints size={size} />;
  if (mode === 'bus') return <Bus size={size} />;
  if (mode === 'taxi') return <Car size={size} />;
  return <TrainFront size={size} />;
}

const CHECKLIST_STORAGE_KEY = 'dubai-3d-guide-checklist-v2';

export default function App() {
  const [selectedComboId, setSelectedComboId] = useState<string>(COMBO_PLANS[0].id);
  const [direction, setDirection] = useState<'go' | 'return'>('go');
  const [activeLegIndex, setActiveLegIndex] = useState<number>(0);
  const [selectedGem, setSelectedGem] = useState<NearbyGem | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('leg');
  const [cameraNonce, setCameraNonce] = useState<number>(0);
  const [pitch3D, setPitch3D] = useState<boolean>(true);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'steps' | 'gems' | 'notes' | 'check'>('steps');
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);

  const [simEnabled, setSimEnabled] = useState<boolean>(false);
  const [simPlaying, setSimPlaying] = useState<boolean>(false);
  const [simProgress, setSimProgress] = useState<number>(0);

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage errors
    }
  }, [checkedIds]);

  const gps = useLiveGps();

  const combo = useMemo(
    () => COMBO_PLANS.find((c) => c.id === selectedComboId) ?? COMBO_PLANS[0],
    [selectedComboId]
  );

  const legs = direction === 'go' ? combo.goLegs : combo.returnLegs;
  const safeLegIdx = Math.min(activeLegIndex, Math.max(0, legs.length - 1));
  const activeLeg = legs[safeLegIdx];
  const nextLeg = legs[safeLegIdx + 1] ?? null;

  useEffect(() => {
    setActiveLegIndex(0);
    setSelectedGem(null);
    setSimProgress(0);
    setSimPlaying(false);
    setCameraNonce((n) => n + 1);
  }, [selectedComboId, direction]);

  useEffect(() => {
    if (!simEnabled || !simPlaying) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSimProgress((prev) => {
        const next = prev + dt * 0.04;
        if (next >= 1) {
          setSimPlaying(false);
          return 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [simEnabled, simPlaying]);

  const simSample = useMemo(
    () => (simEnabled ? sampleRouteAtProgress(legs, simProgress) : null),
    [simEnabled, legs, simProgress]
  );

  const effectiveCoords = simEnabled ? simSample?.coords ?? null : gps.coords;
  const effectiveHeading = simEnabled ? simSample?.headingDeg ?? null : gps.headingDeg;
  const effectiveAccuracy = simEnabled ? 12 : gps.accuracyM;

  const liveProgress = useMemo(() => {
    if (!effectiveCoords) return null;
    return evaluateLiveProgress(effectiveCoords, legs, safeLegIdx);
  }, [effectiveCoords, legs, safeLegIdx]);

  const isWithinDubai = simEnabled ? true : (liveProgress?.isWithinDubaiKm ?? false);

  useEffect(() => {
    if (simEnabled && simSample) {
      if (simSample.legIndex !== activeLegIndex) {
        setActiveLegIndex(simSample.legIndex);
      }
      return;
    }
    if (
      gps.status === 'active' &&
      liveProgress?.isWithinDubaiKm &&
      liveProgress.distanceToActiveLegKm < 0.7 &&
      liveProgress.closestLegIndex !== activeLegIndex
    ) {
      setActiveLegIndex(liveProgress.closestLegIndex);
    }
  }, [simEnabled, simSample, gps.status, liveProgress, activeLegIndex]);

  const totalEstMinutes = useMemo(
    () => legs.reduce((acc, l) => acc + l.estMinutes, 0),
    [legs]
  );

  const modeMeta = MODE_META[activeLeg.mode];
  const targetStop = NODES[activeLeg.toId];
  const fromStop = NODES[activeLeg.fromId];

  const handleToggleGps = async () => {
    if (gps.status === 'active' || gps.status === 'requesting') {
      gps.stopGps();
      return;
    }
    setSimEnabled(false);
    setSimPlaying(false);
    setSelectedGem(null);
    await gps.startGps();
    setCameraMode('follow');
    setCameraNonce((n) => n + 1);
  };

  const handleToggleSim = () => {
    setSelectedGem(null);
    if (simEnabled) {
      setSimEnabled(false);
      setSimPlaying(false);
      setCameraMode('leg');
    } else {
      gps.stopGps();
      setSimEnabled(true);
      setSimProgress(getLegMidProgress(legs, safeLegIdx));
      setSimPlaying(true);
      setCameraMode('follow');
    }
    setCameraNonce((n) => n + 1);
  };

  const handleSelectLeg = (idx: number) => {
    setSelectedGem(null);
    const clamped = Math.max(0, Math.min(legs.length - 1, idx));
    setActiveLegIndex(clamped);
    if (simEnabled) {
      setSimProgress(getLegMidProgress(legs, clamped));
    }
    if (cameraMode === 'overview') {
      setCameraMode('leg');
    }
    setCameraNonce((n) => n + 1);
  };

  const handleSelectGem = (gem: NearbyGem) => {
    setSelectedGem(gem);
    setCameraNonce((n) => n + 1);
  };

  const toggleChecklist = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedChecklistCount = TRAVEL_CHECKLIST.filter((c) => checkedIds[c.id]).length;

  // Shared Tabs Content (used inside desktop left sidebar & mobile drawer)
  const renderTabsContent = () => (
    <>
      <div className="tabs-row-4">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'steps' ? 'active' : ''}`}
          onClick={() => setActiveTab('steps')}
        >
          Steps ({legs.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'gems' ? 'active' : ''}`}
          onClick={() => setActiveTab('gems')}
        >
          Gems ({combo.nearbyGems.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'check' ? 'active' : ''}`}
          onClick={() => setActiveTab('check')}
        >
          Check ({completedChecklistCount}/{TRAVEL_CHECKLIST.length})
        </button>
      </div>

      <div className="tabs-scroll">
        {activeTab === 'steps' && (
          <div className="timeline-list">
            {legs.map((leg, idx) => {
              const meta = MODE_META[leg.mode];
              return (
                <button
                  key={leg.id}
                  type="button"
                  className={`timeline-item ${idx === safeLegIdx && !selectedGem ? 'active' : ''}`}
                  onClick={() => handleSelectLeg(idx)}
                >
                  <span className="timeline-dot" style={{ background: meta.color }} />
                  <div className="timeline-content">
                    <div className="timeline-top">
                      <span style={{ color: meta.color }}>
                        {idx + 1}. {leg.lineLabel} • {leg.directionLabel}
                      </span>
                      <span className="timeline-meta">
                        {leg.stopBadge ? `${leg.stopBadge} • ` : ''}~{leg.estMinutes}m
                      </span>
                    </div>
                    <div className="timeline-desc">
                      <strong>{NODES[leg.fromId].shortName}</strong> →{' '}
                      <strong>{NODES[leg.toId].shortName}</strong>: {leg.instruction}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'gems' && (
          <div className="timeline-list">
            <div className="muted-hint">
              Less-crowded attractions near this route with exact public transport. Tap one to
              focus it on the 3D map:
            </div>
            {combo.nearbyGems.map((gem) => {
              const isFocused = selectedGem?.id === gem.id;
              return (
                <button
                  key={gem.id}
                  type="button"
                  className={`timeline-item ${isFocused ? 'active' : ''}`}
                  onClick={() => {
                    handleSelectGem(gem);
                    setMobileDrawerOpen(false);
                  }}
                >
                  <span className="timeline-dot" style={{ background: '#2dd4bf' }} />
                  <div className="timeline-content">
                    <div className="timeline-top">
                      <span style={{ color: '#5eead4' }}>✦ {gem.name}</span>
                      <span className="timeline-meta">{gem.walkOrRideTime}</span>
                    </div>
                    <div className="gem-crowd">
                      {gem.crowdLevel} • Near {NODES[gem.fromNodeId].shortName}
                    </div>
                    <div className="timeline-desc">{gem.whyGo}</div>
                    <div className="timeline-desc" style={{ color: '#f1f5f9', marginTop: 4 }}>
                      <strong>Public Transit:</strong> {gem.publicTransportRoute}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="timeline-list">
            <div className="info-card">
              <div className="info-title">
                Day {combo.number}: {combo.name}
              </div>
              <div className="info-line">
                <strong>2-Stop Plan:</strong> {combo.stopsSummary.join(' → ')}
              </div>
              <div className="info-line">
                <strong>Budget:</strong> {combo.budgetNote}
              </div>
              <div className="info-line">
                <strong>Before leaving:</strong> {combo.beforeLeaving}
              </div>
              {combo.altNote && (
                <div className="info-line">
                  <strong>Alternative:</strong> {combo.altNote}
                </div>
              )}
              {combo.correctionNote && (
                <div className="info-line" style={{ color: '#fde68a' }}>
                  {combo.correctionNote}
                </div>
              )}
              {combo.bookingLinks && (
                <div className="links-wrap">
                  {combo.bookingLinks.map((b) => (
                    <a
                      key={b.url}
                      href={b.url}
                      target="_blank"
                      rel="noreferrer"
                      className="link-btn"
                    >
                      <ExternalLink size={12} />
                      <span>{b.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="info-card">
              <div className="info-title" style={{ color: '#fbbf24' }}>
                Important Corrections (Checked 7 Dec 2026)
              </div>
              {IMPORTANT_CORRECTIONS.map((c) => (
                <div key={c.topic} className="info-line">
                  <strong>{c.topic}:</strong> {c.useInstead}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'check' && (
          <div className="timeline-list">
            {TRAVEL_CHECKLIST.map((item) => {
              const checked = Boolean(checkedIds[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="check-row"
                  onClick={() => toggleChecklist(item.id)}
                >
                  {checked ? (
                    <CheckSquare size={18} color="#10b981" style={{ flexShrink: 0 }} />
                  ) : (
                    <Square size={18} color="#64748b" style={{ flexShrink: 0 }} />
                  )}
                  <div>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        textDecoration: checked ? 'line-through' : 'none',
                        color: checked ? '#94a3b8' : '#f8fafc',
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
                      {item.detail}
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="info-card">
              <div className="info-title" style={{ color: '#cbd5e1' }}>
                Official RTA & Booking Links
              </div>
              <div className="links-wrap">
                {SOURCES.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="link-btn"
                  >
                    <ExternalLink size={11} />
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="app-shell">
      {/* Full-Bleed God's-Eye 3D Dubai Map */}
      <GodsEye3DMap
        combo={combo}
        direction={direction}
        legs={legs}
        activeLegIndex={safeLegIdx}
        selectedGem={selectedGem}
        cameraMode={cameraMode}
        cameraNonce={cameraNonce}
        pitch3D={pitch3D}
        userCoords={effectiveCoords}
        userHeadingDeg={effectiveHeading}
        userAccuracyM={effectiveAccuracy}
        isWithinDubai={isWithinDubai}
        onSelectLeg={handleSelectLeg}
        onSelectGem={handleSelectGem}
      />

      {/* TOP-RIGHT COMPACT MAP CONTROLS (Desktop: top-right; Mobile: right-edge vertical rail) */}
      <div className="map-controls-bar">
        <button
          type="button"
          onClick={handleToggleGps}
          className={`gps-pill ${
            simEnabled
              ? 'simulating'
              : gps.status === 'active'
              ? 'active'
              : gps.status === 'denied' || gps.status === 'insecure' || gps.status === 'unavailable'
              ? 'error'
              : ''
          }`}
          title="Toggle Live GPS"
        >
          <LocateFixed size={14} />
          <span className="hide-xs-label">
            {simEnabled
              ? 'Simulating'
              : gps.status === 'active'
              ? `GPS${gps.accuracyM ? ` ±${Math.round(gps.accuracyM)}m` : ''}`
              : gps.status === 'requesting'
              ? 'Locating…'
              : 'Live GPS'}
          </span>
        </button>

        <button
          type="button"
          className={`cam-btn ${cameraMode === 'follow' && !selectedGem ? 'selected' : ''}`}
          onClick={() => {
            setSelectedGem(null);
            setCameraMode('follow');
            setCameraNonce((n) => n + 1);
          }}
          title="Follow GPS"
        >
          <Navigation size={13} />
          <span className="hide-xs-label">Follow</span>
        </button>

        <button
          type="button"
          className={`cam-btn ${cameraMode === 'leg' && !selectedGem ? 'selected' : ''}`}
          onClick={() => {
            setSelectedGem(null);
            setCameraMode('leg');
            setCameraNonce((n) => n + 1);
          }}
          title="Focus Active Step"
        >
          <Compass size={13} />
          <span className="hide-xs-label">Step</span>
        </button>

        <button
          type="button"
          className={`cam-btn ${cameraMode === 'overview' && !selectedGem ? 'selected' : ''}`}
          onClick={() => {
            setSelectedGem(null);
            setCameraMode('overview');
            setCameraNonce((n) => n + 1);
          }}
          title="Full A-to-B Route"
        >
          <MapPin size={13} />
          <span className="hide-xs-label">Full</span>
        </button>

        <button
          type="button"
          className={`cam-btn ${pitch3D ? 'selected' : ''}`}
          onClick={() => setPitch3D((p) => !p)}
          title="Toggle 3D Buildings Tilt"
        >
          <Box size={13} />
          <span className="hide-xs-label">3D</span>
        </button>
      </div>

      {/* MOBILE SLIM TOP HEADER (< 768px) */}
      <header className="mobile-top-bar">
        <button
          type="button"
          className="dest-trigger"
          onClick={() => setPickerOpen(true)}
          aria-label="Choose multi-stop day combo"
        >
          <div className="dest-trigger-meta">
            <span className="dest-trigger-kicker">
              {direction === 'go' ? '2-Stop Combo' : 'Return Home'} • ~{totalEstMinutes}m
            </span>
            <span className="dest-trigger-title">
              Day {combo.number}: {combo.shortComboTitle}
            </span>
          </div>
          <ChevronDown size={17} color="#94a3b8" />
        </button>

        <button
          type="button"
          className={`dir-toggle ${direction === 'return' ? 'is-return' : ''}`}
          onClick={() => setDirection((d) => (d === 'go' ? 'return' : 'go'))}
        >
          <ArrowLeftRight size={14} />
          <span>{direction === 'go' ? 'Go' : 'Return'}</span>
        </button>
      </header>

      {/* GPS Warning Toast (if error or outside Dubai) */}
      {(gps.errorMessage && !simEnabled) ||
      (!simEnabled && gps.status === 'active' && liveProgress && !liveProgress.isWithinDubaiKm) ? (
        <div className="gps-toast">
          <span>
            {gps.errorMessage
              ? gps.errorMessage
              : `GPS is ${Math.round(liveProgress?.distanceFromDubaiCenterKm ?? 0)} km from Dubai.`}
          </span>
          <button type="button" className="cam-btn selected" onClick={handleToggleSim}>
            Simulate
          </button>
        </div>
      ) : null}

      {/* MAIN NAVIGATION PANEL: Left Sidebar on Laptop (>=768px) | Slim Bottom Card on Phone (<768px) */}
      <aside className="nav-panel">
        {/* Desktop-only Header inside Sidebar */}
        <div className="desktop-sidebar-header">
          <button
            type="button"
            className="dest-trigger"
            onClick={() => setPickerOpen(true)}
            aria-label="Choose multi-stop day combo"
          >
            <div className="dest-trigger-meta">
              <span className="dest-trigger-kicker">
                {direction === 'go' ? '2-Stop Combo' : 'Return Home'} • ~{totalEstMinutes} min
              </span>
              <span className="dest-trigger-title">
                Day {combo.number}: {combo.shortComboTitle}
              </span>
            </div>
            <ChevronDown size={17} color="#94a3b8" />
          </button>

          <button
            type="button"
            className={`dir-toggle ${direction === 'return' ? 'is-return' : ''}`}
            onClick={() => setDirection((d) => (d === 'go' ? 'return' : 'go'))}
          >
            <ArrowLeftRight size={14} />
            <span>{direction === 'go' ? 'Go' : 'Return'}</span>
          </button>
        </div>

        {/* Active Card (Gem Detour OR Current A->B Leg) */}
        {selectedGem ? (
          <div className="active-leg-box">
            <div className="leg-header-row">
              <span className="mode-badge gem-badge">
                <Sparkles size={13} />
                <span>Quiet Gem • {selectedGem.crowdLevel}</span>
              </span>
              <button
                type="button"
                className="cam-btn selected"
                onClick={() => {
                  setSelectedGem(null);
                  setCameraNonce((n) => n + 1);
                }}
              >
                Back to Route
              </button>
            </div>

            <div className="heading-row">
              <div className="heading-main">
                <div className="heading-kicker">
                  From {NODES[selectedGem.fromNodeId].shortName} → Detour
                </div>
                <div className="heading-target">{selectedGem.name}</div>
                <div className="heading-sub">{selectedGem.whyGo}</div>
              </div>
              <div className="distance-chip">
                <div className="distance-val" style={{ color: '#5eead4', fontSize: 12.5 }}>
                  {selectedGem.walkOrRideTime}
                </div>
              </div>
            </div>

            <div className="gem-route-box">
              <strong>Public Transit:</strong> {selectedGem.publicTransportRoute}
            </div>
          </div>
        ) : (
          <div className="active-leg-box">
            <div className="leg-header-row">
              <span
                className="mode-badge"
                style={{
                  color: modeMeta.color,
                  background: modeMeta.bg,
                  border: `1px solid ${modeMeta.border}`,
                }}
              >
                <ModeIcon mode={activeLeg.mode} size={13} />
                <span>{activeLeg.lineLabel}</span>
                <span style={{ opacity: 0.78, fontWeight: 600 }}>• {activeLeg.directionLabel}</span>
              </span>

              <span className="step-counter">
                {safeLegIdx + 1}/{legs.length} • {activeLeg.estMinutes}m
              </span>
            </div>

            <div className="heading-row">
              <div className="heading-main">
                <div className="heading-kicker">
                  {activeLeg.stopBadge ? `${activeLeg.stopBadge} • ` : ''}
                  From {fromStop.shortName} → Heading To
                </div>
                <div className="heading-target">{targetStop.name}</div>
                {nextLeg && (
                  <div className="heading-sub">
                    Next: {nextLeg.lineLabel} ({nextLeg.directionLabel})
                  </div>
                )}
              </div>

              {liveProgress && isWithinDubai && (
                <div className="distance-chip">
                  <div className="distance-val">
                    {formatDistance(liveProgress.distanceToNextStopKm)}
                  </div>
                  <div className="distance-lbl">away</div>
                </div>
              )}
            </div>

            <div className="leg-instruction">{activeLeg.instruction}</div>

            {activeLeg.alert && (
              <div className="leg-alert">
                <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{activeLeg.alert}</span>
              </div>
            )}

            {simEnabled && (
              <div className="sim-bar">
                <button
                  type="button"
                  className="cam-btn selected"
                  onClick={() => setSimPlaying((p) => !p)}
                  aria-label={simPlaying ? 'Pause simulation' : 'Play simulation'}
                >
                  {simPlaying ? <Pause size={12} /> : <Play size={12} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={simProgress}
                  onChange={(e) => {
                    setSimPlaying(false);
                    setSimProgress(parseFloat(e.target.value));
                  }}
                  className="sim-slider"
                  aria-label="Route simulation progress"
                />
                <span className="sim-pct">{Math.round(simProgress * 100)}%</span>
              </div>
            )}

            <div className="controls-bar">
              <button
                type="button"
                className="nav-btn"
                disabled={safeLegIdx === 0}
                onClick={() => handleSelectLeg(safeLegIdx - 1)}
              >
                <ChevronLeft size={15} />
                <span>Prev</span>
              </button>

              <button
                type="button"
                className="nav-btn primary flex-1"
                disabled={safeLegIdx >= legs.length - 1}
                onClick={() => handleSelectLeg(safeLegIdx + 1)}
              >
                <span>{safeLegIdx >= legs.length - 1 ? 'Arrived!' : 'Next Leg'}</span>
                {safeLegIdx < legs.length - 1 && <ChevronRight size={15} />}
              </button>

              <button
                type="button"
                className={`nav-btn ${simEnabled ? 'primary' : ''}`}
                onClick={handleToggleSim}
              >
                {simEnabled ? <Pause size={13} /> : <Play size={13} />}
                <span>{simEnabled ? 'Stop' : 'Sim'}</span>
              </button>

              <button
                type="button"
                className="nav-btn mobile-only-btn"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open steps and nearby gems"
              >
                <Layers size={14} />
                <span>All</span>
              </button>
            </div>
          </div>
        )}

        {/* Desktop Sidebar Always Shows Clean Scrollable Tabs */}
        <div className="desktop-tabs-wrap">{renderTabsContent()}</div>
      </aside>

      {/* Mobile Overlay Drawer (only opens when tapped, never crowds the map by default) */}
      {mobileDrawerOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setMobileDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Route steps, nearby gems, and checklist"
        >
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                Day {combo.number}: {combo.shortComboTitle}
              </div>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close details"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mobile-drawer-body">{renderTabsContent()}</div>
          </div>
        </div>
      )}

      {/* Multi-Stop Day Combo Picker Modal */}
      {pickerOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setPickerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Select multi-stop day combo"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">Multi-Stop Day Combos (2+ Places)</div>
                <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
                  Every trip pairs 2 main stops + nearby quiet gems via RTA transit
                </div>
              </div>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setPickerOpen(false)}
                aria-label="Close day combos"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-list">
              {COMBO_PLANS.map((plan) => {
                const isSelected = plan.id === combo.id;
                const estMin = plan.goLegs.reduce((a, l) => a + l.estMinutes, 0);
                return (
                  <button
                    key={plan.id}
                    type="button"
                    className={`dest-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedComboId(plan.id);
                      setPickerOpen(false);
                    }}
                  >
                    <div className="dest-card-top">
                      <span style={{ fontWeight: 800, fontSize: 14 }}>
                        Day {plan.number}: {plan.shortComboTitle}
                      </span>
                      <span className={`tier-tag ${plan.tier}`}>{plan.tierLabel}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#7dd3fc', fontWeight: 600 }}>
                      ① {plan.stopsSummary[0]} → ② {plan.stopsSummary[1]}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                      {plan.area} • {plan.goLegs.length} legs (~{estMin} min) • +{plan.nearbyGems.length} quiet gem{plan.nearbyGems.length > 1 ? 's' : ''}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#cbd5e1' }}>{plan.budgetNote}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
