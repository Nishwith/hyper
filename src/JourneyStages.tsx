import type { ReactNode, Ref } from 'react'

export const stages = [
  { name: 'Script', copy: 'Every great story begins with an idea.', duration: 2500, frame: [177, 49, 330, 305, 7], media: [523, 107, 112, 69, 3] },
  { name: 'Shoot', copy: 'Bringing ideas into focus.', duration: 2500, frame: [164, 127, 384, 201, 13], media: [480, 66, 117, 65, 4] },
  { name: 'Edit', copy: 'Crafting every frame with purpose.', duration: 2500, frame: [119, 50, 522, 304, 8], media: [142, 88, 296, 140, 4] },
  { name: 'Post', copy: 'Delivering stories to the right audience.', duration: 2500, frame: [280, 32, 200, 343, 21], media: [299, 66, 162, 204, 9] },
  { name: 'Reach', copy: 'Turning attention into impact.', duration: 3000, frame: [124, 60, 512, 286, 8], media: [153, 107, 454, 204, 0] },
] as const

function Ink({ x, y, children, className = '' }: { x: number; y: number; children: ReactNode; className?: string }) {
  return <text x={x} y={y} className={'journey-ink ' + className}>{children}</text>
}

// The same shot is seen as a storyboard, in the viewfinder and in the edit and post.
export function Shot({ box, sketch = false, elementRef }: {
  box: readonly [number, number, number, number]; sketch?: boolean; elementRef?: Ref<SVGSVGElement>
}) {
  const [x, y, width, height] = box
  return <svg ref={elementRef} className={elementRef ? 'journey-shot' : undefined}
    x={x} y={y} width={width} height={height} viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice">
    <path d="M0 0h300v180H0z" fill={sketch ? '#111932' : 'url(#journey-shot)'} />
    <circle cx="176" cy="71" r="45" fill={sketch ? 'none' : 'url(#journey-sun)'} stroke="#b3b0fb" strokeOpacity=".62" />
    <g className={sketch ? undefined : 'journey-grade'}>
      <path d="m0 123 51-23 42 13 32-8 33 10 44-20 44 12 54-22v95H0Z" fill="#212753" stroke="#7277bc" />
      <path d="m0 140 57-16 54 13 57-12 46 9 86-17v63H0Z" fill="#131936" stroke="#6678af" />
      <path d="m62 156 45-8m16 15 19-5m56-2 47-6m-70 20 36-4m-171 0 16-6" stroke="#939de2" opacity=".57" />
      <path d="m168 128 12-1 7 22 12 16-5 2-14-15-5-12-4 14-12 12-5-1 12-16z" fill="#0a1025" stroke="#818ed3" strokeWidth="1.3" />
      <path d="m171 130 1-17 9 1 3 14-5 6-9 2z" fill="#080d24" stroke="#aeb9f0" />
      <circle cx="177" cy="109" r="4.6" fill="#080d24" stroke="#b6beec" />
    </g>
    <path d="M9 29V9h22m238 0h22v20M9 151v20h22m238 0h22v-20" fill="none" stroke="#c4c6fc" opacity=".65" />
  </svg>
}

export function Script() {
  return <g>
    <path d="M199 119h285M199 324h285M212 119v184" className="journey-rule" />
    <Ink x={202} y={77}>CREATIVE TREATMENT</Ink>
    <text x="201" y="106" className="journey-title">Last light.</text>
    <Ink x={397} y={103} className="journey-dim">DRAFT / 01</Ink>
    <Ink x={227} y={149}>EXT. COASTLINE — DUSK</Ink>
    <g className="journey-typing">
      <text x="227" y="172" className="journey-script-text">Hold on the horizon.</text>
      <text x="227" y="190" className="journey-script-text">A figure crosses the last of the light.</text>
      <path className="journey-cursor" d="M419 180v14" stroke="#c5bdff" />
    </g>
    <path d="M228 211h198m-198 9h146m-146 9h177m-177 16h121m-121 9h151m-151 17h205" className="journey-rule" />
    <path d="m416 232 28 15 20-2m-48-13 3 8m-3-8 8 1" fill="none" stroke="#a992ff" />
    <text x="354" y="287" className="journey-note">let the shot breathe</text>
    <Ink x={202} y={342} className="journey-dim">HXM / SCENE 01</Ink>
    <path d="M541 93h73m-88 181h105" className="journey-rule" />
    <Ink x={524} y={94}>STORYBOARD</Ink>
    <Shot box={[525, 196, 108, 59]} sketch />
    <path d="M525 196h108v59H525z" fill="none" stroke="#676aa3" />
    <Ink x={525} y={187} className="journey-dim">01 / ESTABLISH</Ink>
    <Ink x={525} y={268} className="journey-dim">02 / FOLLOW</Ink>
    <path d="M661 121v139m-6-139h12m-12 139h12" className="journey-rule journey-guide" />
  </g>
}

const ridges = Array.from({ length: 32 }, (_, i) => i * 11.25)

export function Shoot() {
  return <g>
    <path d="M184 127v-17h115l25 17m-136 201 16 13h298l22-13m24-149 52 12v67l-52 16M356 127V98h57l20 29m-90-30V77h93v12h-65" className="journey-machine" />
    <path d="M178 144h85v164h-85z M186 159h62v55h-62z M203 239h36m-36 12h36m-36 12h36m-36 12h36m-36 12h36" className="journey-rule" />
    <rect x="196" y="176" width="43" height="22" rx="2" fill="#111733" stroke="#8c8bca" />
    <circle cx="205" cy="187" r="2.8" fill="#c1adff" className="journey-record" />
    <Ink x={212} y={190}>REC</Ink>
    <path d="M477 145h55v165h-55zM493 268h22m-22 9h22m-22 9h22" className="journey-rule" />
    <circle cx="506" cy="171" r="7" className="journey-machine" />
    <circle cx="506" cy="193" r="4" fill="#a7acff" />
    <g transform="translate(366 226)">
      <circle r="96" fill="#101530" stroke="#adaeff" />
      <circle r="87" fill="#0c112a" stroke="#5f69b6" />
      <g className="journey-focus">
        {ridges.map((angle, i) => <path key={angle} d={i % 4 ? 'M0-92v6' : 'M0-94v11'} transform={`rotate(${angle})`} stroke={i % 4 ? '#6874b7' : '#bcbfff'} />)}
      </g>
      <circle r="71" fill="url(#journey-lens)" stroke="url(#journey-metal)" strokeWidth="2" />
      <circle r="61" fill="none" stroke="#7374ba" strokeDasharray="2 5" />
      <circle r="55" fill="#151b3e" stroke="#535d9f" />
      <g className="journey-aperture">
        {[0, 60, 120, 180, 240, 300].map(angle => <path key={angle} d="M0-51C23-54 40-34 47-20L15 12-20-8Z" transform={`rotate(${angle})`} fill="#252c60" stroke="#6d70b6" />)}
        <path d="m0-21 18 10v22L0 21l-18-10v-22Z" fill="#090f28" stroke="#b7a6ff" />
      </g>
      <path d="M-34-45q23-29 56-16m19 104q-17 22-44 25" fill="none" stroke="#9aafff" strokeOpacity=".8" strokeWidth="2.5" />
    </g>
    <path d="M538 77v42m-33-21h67" stroke="#b6beec" opacity=".55" strokeDasharray="3 4" />
    <path d="M137 166v-41h25m424 0h37v41m0 108v43h-25m-429 0h-32v-43" className="journey-accent" />
    <path d="M136 226h30m434 0h24" className="journey-rule" />
    <Ink x={165} y={93}>CAM A / HXM</Ink>
    <Ink x={550} y={308} className="journey-dim">FOCUS</Ink>
  </g>
}

const audio = Array.from({ length: 63 }, (_, i) => {
  const center = 7 + 8 * Math.abs(Math.sin(i * 1.73) * Math.cos(i * .24))
  return `M${169 + i * 6},${323 - center / 2}v${center}`
}).join('')

export function Edit() {
  return <g>
    <path d="M119 76h522M119 243h522" className="journey-rule" />
    <circle cx="136" cy="63" r="2.5" fill="#8b90d8" />
    <circle cx="146" cy="63" r="2.5" fill="#676ca4" />
    <circle cx="156" cy="63" r="2.5" fill="#52598d" />
    <Ink x={174} y={67}>LAST LIGHT / ASSEMBLY</Ink>
    <Ink x={549} y={67} className="journey-dim">SEQUENCE 01</Ink>
    <path d="M459 88h155v140H459z M472 199h128" className="journey-rule" />
    <Ink x={470} y={105}>COLOUR</Ink>
    <path d="M474 179c12-19 23-2 36-15s20-24 36-19 18-20 53-24m-125 65c28-4 29-18 48-13s20-21 39-20 28-16 38-18" fill="none" stroke="url(#journey-metal)" />
    <path d="M472 129h128m-128 16h128m-128 16h128m-128 16h128" className="journey-rule" opacity=".65" />
    <path d="M475 208h29m4 0h27m4 0h23m4 0h32" stroke="url(#journey-metal)" strokeWidth="3" />
    <path d="M155 252h460M155 274h460m-460 25h460m-460 12h460m-460 24h460" className="journey-rule" />
    <Ink x={131} y={289}>V1</Ink><Ink x={131} y={306}>V2</Ink><Ink x={131} y={326}>A1</Ink>
    <g fill="#292c68" stroke="#8186cc">
      <rect x="161" y="277" width="116" height="12" rx="2" /><rect x="282" y="277" width="99" height="12" rx="2" />
      <rect className="journey-clip" x="386" y="277" width="126" height="12" rx="2" />
      <rect className="journey-clip" x="517" y="277" width="87" height="12" rx="2" />
      <rect x="219" y="295" width="111" height="10" rx="2" fill="#382960" /><rect x="337" y="295" width="173" height="10" rx="2" fill="#382960" />
    </g>
    <path d={audio} stroke="#9ea8f6" className="journey-audio" />
    <path d="M161 255h451" stroke="#858bc4" strokeDasharray="1 8" />
    <path className="journey-playhead" d="M166 254h12l-6 6zM172 259v78" fill="#c1b7ff" stroke="#c1b7ff" />
  </g>
}

export function Post() {
  return <g>
    <path d="M301 44h157m-100 9h45m-71 310h96" className="journey-rule" />
    <path d="M301 232h158v35H301z" fill="url(#journey-caption)" />
    <text x="314" y="253" className="journey-script-text">The light always leaves last.</text>
    <path d="M306 280h80m-80 9h107m-107 8h63" stroke="#8187c5" strokeWidth="2" />
    <path d="M305 318h149" className="journey-rule" strokeWidth="3" />
    <path d="M305 318h149" stroke="url(#journey-metal)" strokeWidth="3" pathLength="1" className="journey-publish" />
    <g className="journey-confirm">
      <path d="m317 335 4 4 8-8" fill="none" stroke="#cabdff" strokeWidth="2" />
      <Ink x={337} y={339}>PUBLISHED</Ink>
    </g>
    <g className="journey-distribution" fill="none" stroke="url(#journey-metal)">
      <path d="M480 173h43l36-28h41m-120 58h86l34 29h48M280 155h-47l-40 24h-56m143 55h-53l-28 34h-45" pathLength="1" />
      <circle cx="601" cy="145" r="5" /><circle cx="650" cy="232" r="4" /><circle cx="135" cy="179" r="5" /><circle cx="152" cy="268" r="4" />
      <path d="M585 113h24v15h-12l-4 4v-4h-8zm18 161h25m-12-12v25M164 126h18m-9-9v18m31 174h19m-9-9v18" />
    </g>
  </g>
}

const nodes = [[175,205], [215,165], [234,245], [270,122], [302,192], [331,149], [361,259], [406,183], [451,136], [478,238], [533,113], [543,181], [593,143], [584,253]]

export function Reach() {
  return <g>
    <path d="M154 311V107m0 204h453m-453-50h453m-453-51h453m-453-51h453" className="journey-rule" />
    <Ink x={154} y={88}>AUDIENCE SIGNAL</Ink>
    <g fill="none" stroke="#727ecc" className="journey-network">
      <path d="m175 205 40-40 55-43 61 27-29 43-68 53-59-40m40-40 87 27 59 67 45-76-75-34m30 110 117-21-72-55 45-47 82-23 60 30-50 38-65 57 106 15-41-72-92-45" opacity=".77" />
      {nodes.map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 3.2 : 5.5} fill={i % 3 ? '#202652' : '#a4aaff'} />)}
      <g className="journey-rings">
        <circle cx="406" cy="183" r="21" opacity=".8" /><circle cx="406" cy="183" r="34" opacity=".35" />
        <circle cx="543" cy="181" r="16" opacity=".7" /><circle cx="270" cy="122" r="13" opacity=".6" />
      </g>
    </g>
    <path d="M154 289 202 278 245 282 293 249 332 255 385 218 426 225 473 192 507 196 551 154 606 126V311H154Z" fill="url(#journey-chart)" />
    <path d="m154 289 48-11 43 4 48-33 39 6 53-37 41 7 47-33 34 4 44-42 55-28" fill="none" stroke="url(#journey-metal)" strokeWidth="2.4" pathLength="1" className="journey-chart" />
    <circle cx="605" cy="126" r="4" fill="#cbbeff" className="journey-guide" />
    <path d="M287 156h4m-2-2v4m151 84h5m-2.5-2.5v5m99-102h4m-2-2v4m-340 79h4m-2-2v4" className="journey-accent journey-guide journey-decoration" />
    <path d="M172 322h18m30 0h18m30 0h18m30 0h18m30 0h18m30 0h18m30 0h18m30 0h18m30 0h18" className="journey-rule" />
  </g>
}
