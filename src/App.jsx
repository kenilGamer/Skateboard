import { Fragment, useState, useCallback, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Model } from './models/model';
import './index.css';

/* ────────────────────────────────────────────────
   Data
──────────────────────────────────────────────── */
const colorPresets = [
  { hex: '#FF3B5C', label: 'Crimson'  },
  { hex: '#FF7722', label: 'Blaze'    },
  { hex: '#F5C518', label: 'Solar'    },
  { hex: '#00E5A0', label: 'Mint'     },
  { hex: '#00BFFF', label: 'Azure'    },
  { hex: '#7B5CFF', label: 'Violet'   },
  { hex: '#FF60C8', label: 'Blush'    },
  { hex: '#FFFFFF', label: 'Frost'    },
  { hex: '#FF0066', label: 'Neon'     },
  { hex: '#00FF85', label: 'Lime'     },
  { hex: '#5CAAFF', label: 'Sky'      },
  { hex: '#FF5500', label: 'Ember'    },
];

const scalePresets = [
  { value: 0.5, label: '0.5×' },
  { value: 0.6, label: '0.6×' },
  { value: 0.8, label: '0.8×'   },
  { value: 1.0, label: '1.0×' },
];

const finishPresets = [
  { id: 'matte',  label: 'Matte',  roughness: 0.92, metalness: 0.0  },
  { id: 'gloss',  label: 'Gloss',  roughness: 0.08, metalness: 0.12 },
  { id: 'metal',  label: 'Metal',  roughness: 0.28, metalness: 0.85 },
  { id: 'chrome', label: 'Chrome', roughness: 0.0,  metalness: 1.0  },
];

const tools = [
  { id: 'move',    label: 'Move'    },
  { id: 'resize',  label: 'Resize'  },
  { id: 'paint',   label: 'Paint'   },
  { id: 'texture', label: 'Texture' },
];

/* ────────────────────────────────────────────────
   SVG Icons
──────────────────────────────────────────────── */
const MoveIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3"/>
    <path d="M3 12h18M12 3v18"/>
  </svg>
);
const ResizeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
    <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
);
const PaintIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5V7H2z"/>
    <path d="M6 7V5a6 6 0 0 1 12 0v2"/>
  </svg>
);
const TextureIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>
  </svg>
);
const toolIcons = { move: <MoveIcon/>, resize: <ResizeIcon/>, paint: <PaintIcon/>, texture: <TextureIcon/> };

const UndoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7v6h6"/><path d="M3 13A9 9 0 1 0 6 5.1L3 7"/>
  </svg>
);
const RedoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 7v6h-6"/><path d="M21 13A9 9 0 1 1 18 5.1L21 7"/>
  </svg>
);
const SaveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
  </svg>
);
const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);
const MenuIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>
  </svg>
);

/* ────────────────────────────────────────────────
   Tool Context Panels
──────────────────────────────────────────────── */

/** MOVE – rotation speed */
function MovePanel({ autoSpeed, setAutoSpeed }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 280 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>
          Auto-Rotate Speed
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-y)' }}>{autoSpeed.toFixed(1)}×</span>
      </div>
      <input
        type="range" min="0" max="3" step="0.1"
        value={autoSpeed}
        onChange={e => setAutoSpeed(parseFloat(e.target.value))}
        className="tool-slider"
      />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 10, color: 'var(--text-3)' }}>Still</span>
        <span style={{ fontSize: 10, color: 'var(--text-3)' }}>Fast</span>
      </div>
    </div>
  );
}

/** RESIZE – smooth slider + presets */
function ResizePanel({ scale, setScale, push, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 320 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>
          Deck Size
        </span>
        <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent-y)', letterSpacing: '-0.01em' }}>{scale.toFixed(2)}×</span>
      </div>
      <input
        type="range" min="0.4" max="1.5" step="0.01"
        value={scale}
        onChange={e => { const v = parseFloat(e.target.value); setScale(v); push(color, v); }}
        className="tool-slider"
      />
      <div style={{ display: 'flex', gap: 6 }}>
        {scalePresets.map(p => (
          <button key={p.value} className={`scale-btn ${scale === p.value ? 'active' : ''}`}
            onClick={() => { setScale(p.value); push(color, p.value); }}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** PAINT – horizontal quick-pick color strip */
function PaintPanel({ color, applyColor }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>
        Quick Pick
      </span>
      <div style={{ display: 'flex', gap: 7 }}>
        {colorPresets.map(p => (
          <div
            key={p.hex}
            title={p.label}
            onClick={() => applyColor(p.hex)}
            style={{
              width: 32, height: 32, borderRadius: 10,
              background: p.hex,
              border: `2px solid ${color === p.hex ? 'white' : 'rgba(255,255,255,0.1)'}`,
              cursor: 'pointer',
              transform: color === p.hex ? 'scale(1.18) translateY(-2px)' : 'scale(1)',
              boxShadow: color === p.hex ? `0 4px 18px ${p.hex}88` : 'none',
              transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
              flexShrink: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** TEXTURE – finish picker */
function TexturePanel({ finish, setFinish }) {
  const finishIcons = { matte: '○', gloss: '◉', metal: '⬡', chrome: '✦' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>
        Surface Finish
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        {finishPresets.map(f => (
          <button
            key={f.id}
            onClick={() => setFinish(f.id)}
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              border: `1px solid ${finish === f.id ? 'rgba(245,197,24,0.5)' : 'rgba(255,255,255,0.07)'}`,
              background: finish === f.id
                ? 'linear-gradient(135deg, rgba(245,197,24,0.18), rgba(255,119,34,0.12))'
                : 'rgba(255,255,255,0.04)',
              color: finish === f.id ? 'var(--accent-y)' : 'var(--text-2)',
              font: '600 12px/1 Inter, sans-serif',
              cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              transition: 'all 0.2s ease',
              boxShadow: finish === f.id ? '0 4px 20px rgba(245,197,24,0.18)' : 'none',
              transform: finish === f.id ? 'translateY(-2px)' : 'none',
            }}
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>{finishIcons[f.id]}</span>
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   App
──────────────────────────────────────────────── */
export default function App() {
  const [color,      setColor]      = useState('#ff6800');
  const [scale,      setScale]      = useState(0.5);
  const [hexInput,   setHexInput]   = useState('#ff6800');
  const [activeTool, setActiveTool] = useState('move');
  const [finish,     setFinish]     = useState('matte');
  const [autoSpeed,  setAutoSpeed]  = useState(0.55);
  const [saved,      setSaved]      = useState(false);
  const [shared,     setShared]     = useState(false);
  const [indicator,  setIndicator]  = useState({ left: 8, width: 90 });

  // ── History ──────────────────────────────────
  const historyRef = useRef([{ color: '#ff6800', scale: 1.0 }]);
  const cursorRef  = useRef(0);

  const push = useCallback((c, s) => {
    const h = historyRef.current.slice(0, cursorRef.current + 1);
    h.push({ color: c, scale: s });
    historyRef.current = h;
    cursorRef.current  = h.length - 1;
  }, []);

  const applyColor = useCallback((hex) => {
    setColor(hex); setHexInput(hex); push(hex, scale);
  }, [scale, push]);

  const handleHex = (e) => {
    const v = e.target.value;
    setHexInput(v);
    if (/^#[0-9A-Fa-f]{6}$/.test(v)) { setColor(v); push(v, scale); }
  };

  const undo = () => {
    if (cursorRef.current > 0) {
      cursorRef.current--;
      const { color: c, scale: s } = historyRef.current[cursorRef.current];
      setColor(c); setHexInput(c); setScale(s);
    }
  };
  const redo = () => {
    if (cursorRef.current < historyRef.current.length - 1) {
      cursorRef.current++;
      const { color: c, scale: s } = historyRef.current[cursorRef.current];
      setColor(c); setHexInput(c); setScale(s);
    }
  };

  const handleSave  = () => { setSaved(true);  setTimeout(() => setSaved(false),  2000); };
  const handleShare = () => { setShared(true); setTimeout(() => setShared(false), 2000); };

  // ── Toolbar sliding indicator ─────────────────
  const pillRef     = useRef(null);
  const toolBtnRefs = useRef({});

  const updateIndicator = useCallback((id) => {
    const btn  = toolBtnRefs.current[id];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    const pR = pill.getBoundingClientRect();
    const bR = btn.getBoundingClientRect();
    setIndicator({ left: bR.left - pR.left, width: bR.width });
  }, []);

  useEffect(() => { updateIndicator(activeTool); }, [activeTool, updateIndicator]);
  useEffect(() => {
    const t = setTimeout(() => updateIndicator(activeTool), 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Derived ───────────────────────────────────
  const colorName   = colorPresets.find(p => p.hex.toLowerCase() === color.toLowerCase())?.label ?? 'Custom';
  const finishData  = finishPresets.find(f => f.id === finish);
  const canUndo     = cursorRef.current > 0;
  const canRedo     = cursorRef.current < historyRef.current.length - 1;

  return (
    <div style={{ position:'relative', width:'100vw', height:'100vh', overflow:'hidden', background:'var(--bg-base)', select: 'none'}}>

      {/* ── Glow orbs ── */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* ════════════════════════════════════════
          3D CANVAS
      ═══════════════════════════════════════════ */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [18, 12, 105], fov: 46 }}
        style={{ position:'absolute', inset:0, zIndex:1 }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[25, 35, 18]} intensity={2.4} castShadow
          shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
        <directionalLight position={[-20, 10, -12]} intensity={1.0} color="#a0b8ff" />
        <pointLight position={[0, -25, 25]} intensity={1.4} color="#ff7722" />
        <spotLight position={[0, 70, 0]} intensity={1.6} angle={0.28} penumbra={0.9} castShadow />
        <spotLight position={[-30, 20, 30]} intensity={0.8} angle={0.4} color="#f5c518" />

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 1.65}
          autoRotate
          autoRotateSpeed={autoSpeed}
        />

        <Model
          color={color}
          scale={scale}
          roughness={finishData?.roughness}
          metalness={finishData?.metalness}
        />

        <Environment preset="studio" />

        <EffectComposer>
          <Bloom luminanceThreshold={0.85} luminanceSmoothing={0.85} intensity={0.05} />
        </EffectComposer>
      </Canvas>

      {/* ════════════════════════════════════════
          TOP BAR
      ═══════════════════════════════════════════ */}
      <div style={{ position:'absolute', top:22, left:24, zIndex:10 }}>
        <button className="btn-nav btn-menu"><MenuIcon /> Menu</button>
      </div>
      <div style={{ position:'absolute', top:26, left:'50%', transform:'translateX(-50%)', zIndex:10 }}>
        <span style={{ fontSize:10, fontWeight:800, letterSpacing:'0.26em', textTransform:'uppercase', color:'rgba(255,255,255,0.18)' }}>
          Skate Builder
        </span>
      </div>
      <div style={{ position:'absolute', top:22, right:24, zIndex:10 }}>
        <button className="btn-nav btn-buy">Buy Now</button>
      </div>

      {/* ════════════════════════════════════════
          LEFT PANEL
      ═══════════════════════════════════════════ */}
      <aside style={{ position:'absolute', left:24, top:'50%', transform:'translateY(-50%)', zIndex:10, width:224, display:'flex', flexDirection:'column', gap:10 }}>

        {/* Config badge */}
        <div className="config-badge" style={{ marginBottom:2 }}>
          <div className="config-dot" style={{ background: color, boxShadow:`0 0 8px ${color}88` }} />
          <span>{colorName}</span>
          <span style={{ color:'rgba(255,255,255,0.18)', margin:'0 2px' }}>·</span>
          <span>{scale.toFixed(2)}× · {finishData?.label}</span>
        </div>

        {/* Color */}
        <div className="glass-panel" style={{ padding:'20px' }}>
          <div className="panel-label">Deck Color</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8, marginBottom:14 }}>
            {colorPresets.map((p) => (
              <div key={p.hex}
                className={`color-swatch ${color === p.hex ? 'selected' : ''}`}
                style={{ background: p.hex }}
                onClick={() => applyColor(p.hex)}
                title={p.label}
              />
            ))}
          </div>
          <div className="hex-wrap">
            <div className="hex-preview" style={{ background: color }} />
            <input className="hex-input" value={hexInput} onChange={handleHex} maxLength={7} spellCheck={false} placeholder="#HEX" />
          </div>
          <div className="color-name">{colorName}</div>
        </div>

        {/* Scale */}
        <div className="glass-panel" style={{ padding:'20px' }}>
          <div className="panel-label">Deck Scale</div>
          <div style={{ display:'flex', gap:6 }}>
            {scalePresets.map((p) => (
              <button key={p.value} className={`scale-btn ${scale === p.value ? 'active' : ''}`}
                onClick={() => { setScale(p.value); push(color, p.value); }}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Material */}
        <div className="glass-panel" style={{ padding:'14px 20px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div>
              <div className="panel-label" style={{ marginBottom:4 }}>Material</div>
              <div style={{ fontSize:14, fontWeight:700, color:'var(--text-1)', letterSpacing:'-0.01em' }}>Maple Ply</div>
              <div style={{ fontSize:11, color:'var(--text-2)', marginTop:3 }}>7-ply pressed hardwood</div>
            </div>
            <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#c8a96e,#8b6014)', border:'1px solid rgba(255,255,255,0.14)', boxShadow:'0 4px 16px rgba(0,0,0,0.5)' }} />
          </div>
        </div>
      </aside>

      {/* ════════════════════════════════════════
          RIGHT ACTIONS
      ═══════════════════════════════════════════ */}
      <aside style={{ position:'absolute', right:24, top:'50%', transform:'translateY(-50%)', zIndex:10 }}>
        <div className="right-panel">
          <button className="icon-btn" data-tip="Undo" onClick={undo} disabled={!canUndo}><UndoIcon/></button>
          <button className="icon-btn" data-tip="Redo" onClick={redo} disabled={!canRedo}><RedoIcon/></button>
          <div style={{ height:1, background:'rgba(255,255,255,0.06)', margin:'4px 0' }} />
          <button className={`icon-btn ${saved  ? 'active':''}`} data-tip={saved  ? 'Saved ✓' : 'Save'}   onClick={handleSave}><SaveIcon/></button>
          <button className={`icon-btn ${shared ? 'active':''}`} data-tip={shared ? 'Copied ✓': 'Share'}  onClick={handleShare}><ShareIcon/></button>
        </div>
      </aside>

      {/* ════════════════════════════════════════
          TOOL CONTEXT PANEL (above toolbar)
      ═══════════════════════════════════════════ */}
      {activeTool !== 'move' && (
        <div style={{
          position:'absolute', bottom:110, left:'50%', transform:'translateX(-50%)',
          zIndex:10, maxWidth:'90vw',
        }}>
          <div className="glass-panel" style={{ padding:'18px 24px' }}>
            {activeTool === 'move'    && null}
            {activeTool === 'resize'  && <ResizePanel scale={scale} setScale={setScale} push={push} color={color} />}
            {activeTool === 'paint'   && <PaintPanel  color={color} applyColor={applyColor} />}
            {activeTool === 'texture' && <TexturePanel finish={finish} setFinish={setFinish} />}
          </div>
        </div>
      )}

      {/* Move panel floats separately (no background) */}
      {activeTool === 'move' && (
        <div style={{
          position:'absolute', bottom:110, left:'50%', transform:'translateX(-50%)',
          zIndex:10,
        }}>
          <div className="glass-panel" style={{ padding:'18px 24px' }}>
            <MovePanel autoSpeed={autoSpeed} setAutoSpeed={setAutoSpeed} />
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          BOTTOM TOOLBAR
      ═══════════════════════════════════════════ */}
      <nav style={{ position:'absolute', bottom:28, left:'50%', transform:'translateX(-50%)', zIndex:10 }}>
        <div className="toolbar-pill" ref={pillRef}>
          <div className="toolbar-indicator" style={{ left: indicator.left, width: indicator.width }} />
          {tools.map((tool) => (
            <Fragment key={tool.id}>
              <button
                ref={el => { toolBtnRefs.current[tool.id] = el; }}
                className={`tool-btn ${activeTool === tool.id ? 'active-tool' : ''}`}
                onClick={() => setActiveTool(tool.id)}
              >
                {toolIcons[tool.id]}
                {tool.label}
              </button>
            </Fragment>
          ))}
        </div>
      </nav>

      {/* ── Status ── */}
      <div style={{ position:'absolute', bottom:22, left:24, zIndex:10, display:'flex', alignItems:'center', gap:8 }}>
        <div className="status-dot" />
        <span style={{ fontSize:11, color:'var(--text-3)', letterSpacing:'0.08em', fontWeight:500 }}>
          Interactive 3D · Drag to rotate
        </span>
      </div>
      <div style={{ position:'absolute', bottom:22, right:24, zIndex:10 }}>
        <span style={{ fontSize:11, color:'var(--text-3)', letterSpacing:'0.06em' }}>v1.0.0</span>
      </div>
    </div>
  );
}