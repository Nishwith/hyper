const body = 'M65 324l8-30 54-38 58-20 138-22 107-58c26-15 52-22 83-24l111 2c54 2 98 16 145 41l95 43 48 8 16-5-6 19 19 23 15 40 2 36-19 24-64 15h-21a78 78 0 0 0-155-5H324a78 78 0 0 0-155-2l-41 1-58-17-8-21z'
const rimSpoke = 'M-4-9l-9-27 2-15 12-3 5 12-2 32z'

function Wheel({ x }: { x: number }) {
  return (
    <g className="blueprint-wheel" transform={`translate(${x} 348)`}>
      <circle r="69" fill="#080d23" stroke="#534f98" strokeWidth="1.4" />
      <circle r="62" fill="none" stroke="url(#coupe-metal)" strokeWidth="1.2" />
      <circle r="54" fill="#0b102a" stroke="url(#coupe-metal)" />
      <path d="M-61-20a64 64 0 0 1 78-41m44 82a64 64 0 0 1-79 40" fill="none" stroke="#8db5f7" strokeOpacity=".65" />
      <g className="blueprint-rotor">
        <circle r="40" fill="none" stroke="#565185" strokeWidth="1" strokeDasharray="2 5" />
        {Array.from({ length: 7 }, (_, index) => (
          <path key={index} d={rimSpoke} transform={`rotate(${index * 360 / 7})`}
            fill="url(#coupe-metal)" fillOpacity=".3" stroke="url(#coupe-metal)" strokeOpacity=".74" strokeWidth=".8" />
        ))}
        <circle r="12" fill="#141c40" stroke="#9499d8" />
        <circle r="5" fill="#0a0e25" stroke="#676399" />
      </g>
    </g>
  )
}

export function HeroArtwork() {
  return (
    <div className="hero-art" aria-hidden="true" data-motion-loop>
      <svg className="hero-blueprint" viewBox="0 0 1000 475" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="coupe-metal" x2="1" y2=".28">
            <stop stopColor="#58a3ff" /><stop offset=".45" stopColor="#8bb6ff" />
            <stop offset=".73" stopColor="#8d74ec" /><stop offset="1" stopColor="#bf8cff" />
          </linearGradient>
          <linearGradient id="coupe-paint" x1=".2" x2=".73" y1=".18" y2="1">
            <stop stopColor="#0b153c" /><stop offset=".47" stopColor="#17264f" />
            <stop offset=".76" stopColor="#101532" /><stop offset="1" stopColor="#080b1f" />
          </linearGradient>
          <linearGradient id="coupe-glass" x2=".2" y2="1">
            <stop stopColor="#152053" /><stop offset=".57" stopColor="#090e27" /><stop offset="1" stopColor="#0c1533" />
          </linearGradient>
          <linearGradient id="coupe-spill">
            <stop stopColor="#486cff" stopOpacity="0" /><stop offset=".26" stopColor="#486cff" stopOpacity=".55" />
            <stop offset=".6" stopColor="#93baff" stopOpacity=".9" /><stop offset="1" stopColor="#8b5cff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="coupe-sweep">
            <stop stopColor="#92c8ff" stopOpacity="0" /><stop offset=".49" stopColor="#b6d3ff" stopOpacity=".9" />
            <stop offset=".64" stopColor="#9367ff" stopOpacity=".28" /><stop offset="1" stopColor="#9367ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="coupe-floor">
            <stop stopColor="#433dbd" stopOpacity=".54" /><stop offset=".45" stopColor="#3456c3" stopOpacity=".2" /><stop offset="1" stopColor="#3456c3" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coupe-grid-fade">
            <stop stopColor="white" /><stop offset=".66" stopColor="white" stopOpacity=".7" /><stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <pattern id="coupe-grid" width="33" height="33" patternUnits="userSpaceOnUse">
            <path d="M33 0H0v33" fill="none" stroke="#728df4" strokeOpacity=".21" />
          </pattern>
          <mask id="coupe-grid-mask"><rect width="1000" height="475" fill="url(#coupe-grid-fade)" /></mask>
          <clipPath id="coupe-panel"><path d={body} /></clipPath>
        </defs>

        <g className="blueprint-grid" fill="none" mask="url(#coupe-grid-mask)">
          <rect width="1000" height="462" fill="url(#coupe-grid)" />
          <path d="M31 232h930M30 419h932M246 85v352M798 85v352M527 20v449" stroke="#9daaff" strokeOpacity=".24" strokeDasharray="3 8" />
          <path d="M74 87h30m-30 0v30m832-30h30m0 0v30M74 390v30h30m832-30v30h-30" stroke="#9185ed" strokeOpacity=".52" />
          <path d="M248 429h548m-548-5v10m548-10v10M229 434l19-5-19-5m586 0-19 5 19 5" stroke="#8589e1" strokeOpacity=".52" />
          <circle cx="590" cy="251" r="161" stroke="#7775d0" strokeOpacity=".19" />
          <circle cx="590" cy="251" r="187" stroke="#7775d0" strokeOpacity=".16" />
        </g>

        <g className="blueprint-x" fill="none" stroke="url(#coupe-metal)" strokeLinecap="round">
          <path d="m451 48 150 151m35 36 150 151m13-306L641 206m-41 32L441 365" pathLength="1" strokeWidth="1.7" />
          <path d="m489 41 119 157m29 38 119 158m40-274-151 94m-45 28-160 99" pathLength="1" strokeOpacity=".55" />
          <path d="m424 77 173 129m40 31 174 129m-53-307L639 196m-37 43L478 385" pathLength="1" strokeOpacity=".48" />
          <circle cx="618" cy="219" r="3" fill="#a6a0ef" stroke="none" />
        </g>

        <ellipse className="blueprint-light" cx="510" cy="402" rx="491" ry="55" fill="url(#coupe-floor)" />
        <g className="blueprint-trails" fill="none" stroke="url(#coupe-spill)" strokeLinecap="round">
          <path d="M315 210h651M460 227h517M600 243h386M197 398h775M357 417h583" strokeOpacity=".37" />
          <path d="M423 412h560M531 393h457M676 256h315" strokeWidth="1.6" />
        </g>
        <g className="blueprint-air" fill="none" stroke="url(#coupe-spill)" strokeLinecap="round">
          <path d="M37 407c91 4 158 6 231 2s109-6 212-3 199 4 271-1 142-1 225 0m-903 17c100-8 126-5 251-2 126 3 207-1 350-4s187 2 276 0" opacity=".38" strokeWidth="3" />
          <path d="M0 436c97-9 157-3 265-2s195-6 313-7 209 5 395 1m-394-14c134-9 240-10 410-4m-281-136c72-12 143-15 258-21" opacity=".68" />
        </g>

        <g className="blueprint-vehicle" strokeLinecap="round" strokeLinejoin="round">
          <path className="blueprint-silhouette" d={body} fill="url(#coupe-paint)" stroke="url(#coupe-metal)" strokeWidth="1.5" />
          <g clipPath="url(#coupe-panel)">
            <path d="m66 328 103-37 90-22-104 59-27 44-57-17zM285 266l79-26 237-18-130 48-113 19-58 17zM334 369l95-59 286-36-38 54-234 37zM675 362l54-79 110-30 80-8 43 60-97-21-84 2-71 87z" fill="#4672dc" fillOpacity=".17" />
            <path d="m334 369 169-20 135-37 47 6-53 33-204 21zM689 288l74-54 118 11-85 25-40 6-57 71-38-8z" fill="#7468e9" fillOpacity=".15" />
            <path d="M82 290l99-45 150-25 104-60 79-18 111 3 65 11 78 28 90 38 66 9m-809 60 135-23 116-31 254-12 147-5 104 14 64 19m-853 63 94-47 93-6 108 40 288-36 116-25 126-11m-849 100 72-5 53-20m142 33 139-26 187-31 69-36 139 3 78 24m-496-51 204-37 162-24m-136 131 230 7 109-51m-491 5 112 44 80-39m-437-12 72-48 66 28m18-59 151 77 139-28m186-64 43 43 8 46M89 305l38 63 35-28 117-73m76-24-24 56 10 64 55-31 100-68m23 82 105-64 74-58m-318 148 187-58 116 13m126-88 83 19 44 45m-63-10 40 30 48-52" fill="none" stroke="url(#coupe-metal)" strokeWidth="1" strokeOpacity=".54" />
            <rect className="blueprint-sweep" x="-65" y="126" width="237" height="264" fill="url(#coupe-sweep)" opacity="0" />
          </g>

          <path d="M345 218l97-55c24-13 53-18 80-18l98 1c49 3 93 18 132 38l66 35-128-3-142 7-152 10z" fill="url(#coupe-glass)" stroke="url(#coupe-metal)" strokeOpacity=".88" />
          <path d="M407 216l60-45c20-11 46-17 77-17l80 2c37 1 68 9 100 25l45 27-85 2-38 6-199 11zm271-49 6 40m-151-48-55 65" fill="none" stroke="#8a8fdb" strokeOpacity=".51" />
          <path d="m373 219 26-16 31-6c9 0 15 6 12 12l-9 8-33 6zm48 28 108-12 101-4 8 16-18 49-34 47-215 21-18-12-2-34 12-62zm189-19 31-3m-216 29 168-13 83-9m-280 112 276-35" fill="none" stroke="url(#coupe-metal)" strokeOpacity=".65" />
          <path d="m64 335 45-15 42-9-29 27-44 8zm28-42 49-23 26-3-20 14-31 15-20 5zm737-60 58 1 52 12-4 8-43-3-41-11zm60 104 59-18-3 16-36 16-22 3z" fill="#0a102a" stroke="#907bcf" strokeOpacity=".65" />
          <path d="M86 294l28-4 35-15m696-37 45 6 41 5M372 262l268-23m-301 127 157-10 169-13"
            fill="none" stroke="url(#coupe-metal)" strokeWidth="4" strokeOpacity=".25" />
          <path className="blueprint-edge" d="M86 294l28-4 35-15m696-37 45 6 41 5M372 262l268-23m-301 127 157-10 169-13"
            fill="none" stroke="#aac9ff" strokeWidth="1.55" />
          <g fill="none" strokeWidth="2.15">
            <path d="m91 292 22-4 25-12" stroke="#b6dcff" />
            <path d="m898 244 27 5 9-1" stroke="#d1a1ff" />
          </g>
          <path className="blueprint-draw" d={body} pathLength="1" fill="none" stroke="url(#coupe-metal)" strokeWidth="2.3" />
          <Wheel x={246} /><Wheel x={798} />
        </g>
      </svg>
    </div>
  )
}
