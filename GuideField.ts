.ziggy-entity { position: absolute; inset: 3% 10%; z-index: 4; display: grid; place-items: center; cursor: grab; touch-action: none; filter: drop-shadow(0 0 24px rgba(188, 75, 255, .42)); animation: entity-hover 8s ease-in-out infinite; }
.ziggy-entity.is-pressed { cursor: grabbing; animation: entity-bend 1.2s ease-in-out infinite; }
.ziggy-entity > * { position: absolute; pointer-events: none; }
.entity-aura { border-radius: 50%; mix-blend-mode: screen; }
.aura-a { width: 64%; height: 70%; background: radial-gradient(ellipse, rgba(166, 53, 255, .2), transparent 69%); filter: blur(20px); animation: aura-pulse 4s ease-in-out infinite; }
.aura-b { width: 92%; height: 86%; background: radial-gradient(ellipse, rgba(52, 131, 255, .08), transparent 66%); filter: blur(35px); animation: aura-pulse 7s ease-in-out infinite reverse; }
.entity-particle-field { inset: 8% 6%; overflow: visible; }
.entity-particle-field i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #e4a4ff; box-shadow: 0 0 10px #ae35ff; animation: particle-orbit 5s ease-in-out infinite; }
.entity-particle-field i:nth-child(1) { left: 12%; top: 24%; animation-delay: -.2s; }.entity-particle-field i:nth-child(2) { left: 82%; top: 16%; animation-delay: -1s; }.entity-particle-field i:nth-child(3) { left: 22%; top: 74%; animation-delay: -2s; }.entity-particle-field i:nth-child(4) { left: 78%; top: 68%; animation-delay: -3s; }.entity-particle-field i:nth-child(5) { left: 50%; top: 10%; animation-delay: -4s; }.entity-particle-field i:nth-child(6) { left: 5%; top: 52%; animation-delay: -1.5s; }.entity-particle-field i:nth-child(7) { left: 94%; top: 45%; animation-delay: -2.5s; }.entity-particle-field i:nth-child(8) { left: 48%; top: 91%; animation-delay: -3.5s; }
.entity-z-form { position: absolute; width: 64%; height: 72%; transform-style: preserve-3d; transition: transform .18s ease-out; }
.z-spine { position: absolute; height: 12%; border-radius: 99px; background: linear-gradient(90deg, rgba(104, 26, 216, .4), #e9a9ff 45%, rgba(93, 24, 206, .5)); box-shadow: 0 0 9px #d77aff, 0 0 25px rgba(151, 42, 255, .8), inset 0 0 8px #f6dcff; }
.z-top, .z-bottom { width: 86%; left: 7%; transform: skewX(-22deg) rotate(-3deg); }
.z-top { top: 14%; }.z-bottom { bottom: 14%; transform: skewX(22deg) rotate(3deg); }
.z-diagonal { width: 100%; height: 10%; left: 0; top: 45%; transform: rotate(-39deg) skewX(-8deg); background: linear-gradient(90deg, #8032e8, #f3b8ff 48%, #7d2ce2); }
.z-spine::after { content: ''; position: absolute; inset: -9px 2%; border-radius: inherit; border: 1px solid rgba(224, 151, 255, .34); filter: blur(2px); }
.z-eye { position: absolute; z-index: 3; top: 32%; width: 21%; height: 10%; background: #c271ff; border-radius: 80% 8%; box-shadow: 0 0 8px #f1c7ff, 0 0 25px #9b2aff, 0 0 45px #7120e5; overflow: hidden; }
.eye-left { left: 22%; transform: rotate(17deg); }.eye-right { right: 22%; transform: rotate(-17deg); }
.z-eye span { display: block; width: 16%; height: 100%; margin: auto; background: #fff1ff; transition: transform .1s; }.z-eye span.blink { transform: scaleY(.04); }
.z-filament { width: 70%; height: 35%; border: 1px solid rgba(214, 126, 255, .48); border-left-color: transparent; border-bottom-color: transparent; border-radius: 50%; filter: drop-shadow(0 0 6px #9432f0); animation: filament-flow 6s ease-in-out infinite; }
.filament-a { transform: translate(-18%, -27%) rotate(-24deg); }.filament-b { transform: translate(22%, 24%) rotate(146deg); animation-delay: -2s; }.filament-c { width: 100%; transform: translate(0, 0) rotate(69deg); animation-delay: -4s; }
.z-core-ring { position: absolute; z-index: 2; left: 50%; top: 46%; width: 16%; aspect-ratio: 1; border: 1px solid #ecaaff; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 12px #b134ff, inset 0 0 9px #b134ff; animation: core-breathe 2.7s ease-in-out infinite; }
.entity-orbit { width: 94%; height: 30%; border: 1px solid rgba(209, 127, 255, .5); border-radius: 50%; box-shadow: 0 0 15px rgba(171, 57, 255, .45); }.orbit-a { transform: rotate(-13deg); animation: orbit-turn 12s linear infinite; }.orbit-b { width: 35%; height: 98%; transform: rotate(32deg); animation: orbit-turn 16s linear infinite reverse; opacity: .65; }
.entity-status { bottom: 2%; color: rgba(229, 194, 255, .68); font: 9px ui-monospace, monospace; letter-spacing: .26em; }.entity-status span { color: #e29dff; margin-left: 9px; }
@keyframes entity-hover { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-8px) rotate(1deg); } }
@keyframes entity-bend { 0%,100% { transform: skewX(0) scaleX(1); } 50% { transform: skewX(-5deg) scaleX(1.04); } }
@keyframes aura-pulse { 0%,100% { opacity: .5; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.08); } }
@keyframes filament-flow { 0%,100% { transform: rotate(-24deg) scale(.94); opacity: .4; } 50% { transform: rotate(-17deg) scale(1.08); opacity: .9; } }
@keyframes core-breathe { 50% { transform: translate(-50%, -50%) scale(1.35); background: rgba(218, 116, 255, .38); } }
@keyframes orbit-turn { to { rotate: 360deg; } }
@keyframes particle-orbit { 50% { translate: 8px -12px; scale: 1.8; opacity: .5; } }
@media (max-width: 760px) { .ziggy-entity { inset: 2% 2% 3%; }.entity-z-form { width: 72%; height: 66%; }.entity-status { font-size: 7px; } }
