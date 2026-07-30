.glass-reading-card small, .glass-detail-grid small { display: block; margin-top: 5px; color: rgba(215,234,255,.48); font: 9px "DM Mono", monospace; letter-spacing: .08em; text-transform: uppercase; }
.glass-metric-detail { margin-top: 14px; padding: 13px; border: 1px solid color-mix(in srgb, var(--subwindow-accent), transparent 45%); border-radius: 10px; background: rgba(5,10,24,.42); box-shadow: inset 0 1px rgba(255,255,255,.1), 0 12px 34px rgba(0,0,0,.18); animation: glass-detail-in .24s ease both; }
.glass-metric-detail header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.glass-metric-detail header span { color: color-mix(in srgb, var(--subwindow-accent), white 20%); font: 9px "DM Mono", monospace; letter-spacing: .12em; }
.glass-metric-detail h4 { margin: 5px 0 0; color: #fff; font-size: 17px; }
.glass-detail-levels { display: flex; gap: 5px; margin: 12px 0; overflow-x: auto; }
.glass-detail-levels button, .glass-deeper-button { border: 1px solid rgba(205,224,255,.18); border-radius: 6px; padding: 7px 9px; color: rgba(231,244,255,.72); background: rgba(255,255,255,.035); font: 9px "DM Mono", monospace; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
.glass-detail-levels button.is-active, .glass-detail-levels button:hover, .glass-deeper-button:hover { color: #fff; border-color: color-mix(in srgb, var(--subwindow-accent), white 15%); background: color-mix(in srgb, var(--subwindow-accent), transparent 78%); }
.glass-metric-detail p { min-height: 48px; margin: 0 0 13px; color: rgba(231,244,255,.78); font-size: 12px; line-height: 1.55; }
.glass-detail-gauge { display: grid; grid-template-columns: 1fr auto; gap: 5px 10px; margin-bottom: 12px; color: rgba(215,234,255,.58); font: 9px "DM Mono", monospace; letter-spacing: .08em; }
.glass-detail-gauge strong { color: #fff; }
.glass-detail-gauge i { grid-column: 1 / -1; display: block; height: 4px; border-radius: 5px; background: linear-gradient(90deg, color-mix(in srgb, var(--subwindow-accent), transparent 20%), #fff); box-shadow: 0 0 12px color-mix(in srgb, var(--subwindow-accent), transparent 25%); }
@keyframes glass-detail-in { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: translateY(0); } }
.glass-tab-rail {
  position: fixed;
  top: 50%;
  z-index: 12;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transform: translateY(-50%);
  transition: transform .4s cubic-bezier(.2,.8,.2,1);
}
.glass-tab-rail-left { left: 14px; }
.glass-tab-rail-right { right: 14px; }
.glass-settings-trigger { position: fixed; top: 18px; right: 18px; z-index: 14; padding: 9px 13px; color: #f4edff; background: rgba(21,16,39,.64); border: 1px solid rgba(213,196,255,.4); border-radius: 8px; font: 600 10px "DM Mono", monospace; letter-spacing: .1em; text-transform: uppercase; box-shadow: 0 0 20px rgba(213,196,255,.12); }
.glass-tab-rail button {
  width: 128px;
  max-width: 128px;
  min-width: 128px;
  min-height: 48px;
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  align-items: center;
  gap: 7px;
  padding: 7px 9px;
  color: rgba(234,248,255,.72);
  background: rgba(8,12,28,.42);
  border: 1px solid rgba(192,211,255,.22);
  border-radius: 10px;
  box-shadow: inset 0 1px rgba(255,255,255,.08), 0 8px 24px rgba(0,0,0,.24);
  backdrop-filter: blur(16px) saturate(125%);
  text-align: left;
  transition: width .25s ease, color .25s ease, border-color .25s ease, transform .25s ease;
}
.glass-tab-rail button:hover, .glass-tab-rail button.is-active { width: 128px; color: #fff; border-color: var(--tab-accent); transform: translateX(4px); box-shadow: 0 0 24px color-mix(in srgb, var(--tab-accent), transparent 78%), inset 0 1px rgba(255,255,255,.12); }
.glass-tab-rail-right button:hover, .glass-tab-rail-right button.is-active { transform: translateX(-4px); }
.glass-tab-rail b { color: var(--tab-accent); font: 600 10px "DM Mono", monospace; }
.glass-tab-rail span { min-width: 0; overflow: hidden; font: 600 9px/1.15 "DM Mono", monospace; letter-spacing: .01em; text-transform: uppercase; text-overflow: ellipsis; white-space: nowrap; }
.glass-info-window {
  position: fixed;
  inset: 7vh 11vw;
  z-index: 11;
  display: flex;
  flex-direction: column;
  color: #edf7ff;
  background: linear-gradient(135deg, rgba(11,17,38,.2), rgba(9,10,25,.2));
  border: 1px solid color-mix(in srgb, var(--window-accent), transparent 50%);
  border-radius: 14px;
  box-shadow: 0 26px 90px rgba(0,0,0,.48), 0 0 70px color-mix(in srgb, var(--window-accent), transparent 88%), inset 0 1px rgba(255,255,255,.13);
  backdrop-filter: blur(26px) saturate(135%);
  animation: glass-window-in .35s cubic-bezier(.2,.8,.2,1) both;
  overflow: hidden;
  transition: background .45s ease, opacity .45s ease;
}
.glass-info-window:not(.has-subwindow) { background: linear-gradient(135deg, rgba(11,17,38,.2), rgba(9,10,25,.2)); }
.glass-window-body { position: relative; }
.glass-info-window.has-subwindow .glass-window-body > *:not(.glass-subwindow) { opacity: .05; transition: opacity .45s ease; pointer-events: none; }
.glass-title-trigger { display: grid; gap: 5px; padding: 0; color: inherit; background: transparent; border: 0; text-align: left; cursor: pointer; }
.glass-title-trigger h2 { margin: 7px 0 0; }
.glass-title-trigger small { color: var(--window-accent); font: 500 8px "DM Mono", monospace; letter-spacing: .12em; opacity: .75; }
.glass-subtabs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-bottom: 18px; }
.glass-subtabs button { min-height: 34px; padding: 7px 5px; color: #aebed6; background: rgba(255,255,255,.035); border: 1px solid rgba(205,224,255,.13); border-radius: 6px; font: 500 8px "DM Mono", monospace; letter-spacing: .04em; text-transform: uppercase; cursor: pointer; }
.glass-subtabs button:hover, .glass-subtabs button.is-active { color: #fff; border-color: var(--window-accent); background: color-mix(in srgb, var(--window-accent), transparent 84%); box-shadow: 0 0 14px color-mix(in srgb, var(--window-accent), transparent 80%); }
.glass-subwindow { position: absolute; inset: 12px; z-index: 6; display: flex; flex-direction: column; color: #edf7ff; background: linear-gradient(135deg, color-mix(in srgb, var(--subwindow-accent), transparent 88%), rgba(7,12,28,.2)); border: 1px solid color-mix(in srgb, var(--subwindow-accent), transparent 42%); border-radius: 11px; backdrop-filter: blur(26px) saturate(145%); box-shadow: 0 24px 70px rgba(0,0,0,.38), inset 0 1px rgba(255,255,255,.14); animation: glass-subwindow-in .35s cubic-bezier(.2,.8,.2,1) both; overflow: hidden; }
.glass-subwindow-header { display: flex; align-items: flex-start; justify-content: space-between; padding: 16px 18px 12px; border-bottom: 1px solid rgba(205,224,255,.13); }
.glass-subwindow-header span { color: var(--subwindow-accent); font: 500 8px "DM Mono", monospace; letter-spacing: .14em; }
.glass-subwindow-header h3 { margin: 5px 0 0; color: #fff; font: 600 20px "DM Mono", monospace; letter-spacing: -.03em; }
.glass-subwindow-body { min-height: 0; padding: 14px 18px 18px; overflow: auto; }
.glass-info-window, .glass-window-body, .glass-subwindow-body, .telemetry-list, .settings-panel {
  scrollbar-width: thin;
  scrollbar-color: rgba(126, 251, 255, .72) transparent;
}

.glass-info-window::-webkit-scrollbar,
.glass-window-body::-webkit-scrollbar,
.glass-subwindow-body::-webkit-scrollbar,
.telemetry-list::-webkit-scrollbar,
.settings-panel::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}

.glass-info-window::-webkit-scrollbar-track,
.glass-window-body::-webkit-scrollbar-track,
.glass-subwindow-body::-webkit-scrollbar-track,
.telemetry-list::-webkit-scrollbar-track,
.settings-panel::-webkit-scrollbar-track {
  background: rgba(5, 10, 24, .18);
  border-left: 1px solid rgba(205, 224, 255, .08);
}

.glass-info-window::-webkit-scrollbar-thumb,
.glass-window-body::-webkit-scrollbar-thumb,
.glass-subwindow-body::-webkit-scrollbar-thumb,
.telemetry-list::-webkit-scrollbar-thumb,
.settings-panel::-webkit-scrollbar-thumb {
  min-height: 42px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--window-accent, #7efbff), transparent 18%), rgba(126, 251, 255, .38));
  border: 2px solid transparent;
  border-radius: 12px 4px 10px 5px;
  background-clip: padding-box;
  box-shadow: 0 0 12px color-mix(in srgb, var(--window-accent, #7efbff), transparent 35%);
}

.glass-info-window::-webkit-scrollbar-thumb:hover,
.glass-window-body::-webkit-scrollbar-thumb:hover,
.glass-subwindow-body::-webkit-scrollbar-thumb:hover,
.telemetry-list::-webkit-scrollbar-thumb:hover,
.settings-panel::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, var(--window-accent, #7efbff), rgba(126, 251, 255, .62));
  background-clip: padding-box;
}
.glass-subwindow-readings { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; }
.glass-reading-card { display: grid; gap: 5px; padding: 9px; color: #edf7ff; background: rgba(255,255,255,.045); border: 1px solid rgba(205,224,255,.12); border-radius: 6px; text-align: left; cursor: pointer; }
.glass-reading-card:hover, .glass-detail-grid button:hover { border-color: var(--subwindow-accent); background: rgba(255,255,255,.09); }
.glass-reading-card span, .glass-detail-grid span { color: #8fa5c4; font: 500 8px "DM Mono", monospace; letter-spacing: .08em; }
.glass-reading-card strong { font: 600 15px "DM Mono", monospace; }
.glass-reading-card i, .glass-opportunity-meter i { display: block; height: 3px; margin-top: 3px; background: var(--subwindow-accent); box-shadow: 0 0 12px var(--subwindow-accent); border-radius: 3px; }
.glass-live-chart { display: flex; align-items: end; gap: 7px; height: 112px; padding: 12px 10px 0; margin-bottom: 12px; background: repeating-linear-gradient(to top, rgba(205,224,255,.08) 0 1px, transparent 1px 25%); border: 1px solid rgba(205,224,255,.12); border-radius: 7px; }
.glass-live-chart i { flex: 1; min-height: 10px; background: linear-gradient(to top, var(--subwindow-accent), rgba(255,255,255,.7)); box-shadow: 0 0 16px color-mix(in srgb, var(--subwindow-accent), transparent 45%); border-radius: 4px 4px 1px 1px; animation: economy-rise .55s ease both; }
.glass-detail-readout { display: grid; gap: 6px; padding: 10px; margin-bottom: 10px; background: rgba(255,255,255,.035); border-left: 2px solid var(--subwindow-accent); }
.glass-detail-readout strong { color: var(--subwindow-accent); font: 600 9px "DM Mono", monospace; letter-spacing: .1em; }
.glass-detail-readout span { color: #9db0ca; font: 500 10px/1.45 "DM Mono", monospace; }
.glass-detail-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.glass-detail-grid button { display: grid; gap: 7px; padding: 9px; color: #edf7ff; background: rgba(255,255,255,.035); border: 1px solid rgba(205,224,255,.12); border-radius: 6px; text-align: left; cursor: pointer; }
.glass-detail-grid strong { font: 600 11px "DM Mono", monospace; }
.glass-opportunity-feed { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.glass-opportunity-card { display: grid; gap: 8px; padding: 10px; background: rgba(255,255,255,.045); border: 1px solid rgba(141,255,178,.18); border-radius: 7px; }
.glass-opportunity-copy { display: grid; gap: 5px; padding: 0; color: #edf7ff; background: transparent; border: 0; text-align: left; cursor: pointer; }
.glass-opportunity-copy:hover strong { color: var(--subwindow-accent); }
.glass-opportunity-copy span { color: var(--subwindow-accent); font: 500 8px "DM Mono", monospace; letter-spacing: .12em; text-transform: uppercase; }
.glass-opportunity-copy strong { font: 600 12px "DM Mono", monospace; }
.glass-opportunity-copy p { margin: 0; color: #9db0ca; font: 500 9px/1.45 "DM Mono", monospace; }
.glass-opportunity-actions { display: flex; gap: 6px; }
.glass-opportunity-actions button { flex: 1; padding: 7px; color: #dffcff; background: rgba(141,255,178,.07); border: 1px solid rgba(141,255,178,.25); border-radius: 5px; font: 600 9px "DM Mono", monospace; cursor: pointer; }
.glass-opportunity-actions button:last-child { color: #ffb7c0; background: rgba(255,143,157,.06); border-color: rgba(255,143,157,.24); }
.glass-opportunity-row { display: grid; grid-template-columns: 86px minmax(0, 1fr) 70px; gap: 8px; align-items: center; width: 100%; padding: 9px; color: #edf7ff; background: rgba(255,255,255,.035); border: 1px solid rgba(205,224,255,.1); border-radius: 6px; text-align: left; cursor: pointer; }
.glass-opportunity-row:hover { border-color: #8dffb2; background: rgba(141,255,178,.06); }
.glass-opportunity-row span, .glass-opportunity-row em { color: #8dffb2; font: 500 8px "DM Mono", monospace; text-transform: uppercase; }
.glass-opportunity-row small { overflow: hidden; color: #8fa5c4; text-overflow: ellipsis; white-space: nowrap; }
.glass-opportunity-row em { color: #ffd27e; text-align: right; }
.glass-opportunity-list { display: grid; gap: 6px; }
.glass-empty-state { padding: 18px; color: #9db0ca; background: rgba(255,255,255,.035); border: 1px dashed rgba(205,224,255,.16); font: 500 10px/1.5 "DM Mono", monospace; }
@keyframes glass-subwindow-in { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
.glass-info-window::before { content: ''; position: absolute; inset: 0 0 auto; height: 2px; background: var(--window-accent); box-shadow: 0 0 22px var(--window-accent); }
.glass-window-header { display: flex; justify-content: space-between; align-items: flex-start; padding: 26px 30px 18px; border-bottom: 1px solid rgba(200,218,255,.13); }
.glass-kicker { color: var(--window-accent); font: 500 10px "DM Mono", monospace; letter-spacing: .15em; }
.glass-window-header h2 { margin: 7px 0 0; font-size: clamp(22px, 3vw, 38px); letter-spacing: -.06em; }
.glass-close { width: 32px; height: 32px; padding: 0; border-radius: 50%; color: rgba(235,246,255,.72); background: rgba(255,255,255,.06); }
.glass-window-body { width: min(720px, 100%); padding: 28px 30px; overflow: auto; }
.glass-readout { display: flex; align-items: center; gap: 10px; padding: 12px 14px; margin-bottom: 22px; color: rgba(234,248,255,.66); background: rgba(255,255,255,.045); border: 1px solid rgba(205,224,255,.12); border-radius: 8px; font: 500 10px "DM Mono", monospace; letter-spacing: .09em; }
.glass-readout strong { margin-left: auto; color: #fff; font-weight: 500; }
.pulse-dot, .agent-signal { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: #c789ff; box-shadow: 0 0 12px currentColor; color: #c789ff; }
.pulse-cyan { color: #7efbff; background: #7efbff; }.pulse-green { color: #8dffb2; background: #8dffb2; }.pulse-gold { color: #ffd27e; background: #ffd27e; }.pulse-pink { color: #ff9fd8; background: #ff9fd8; }.pulse-blue { color: #7eb0ff; background: #7eb0ff; }
.glass-metric-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 22px; }
.glass-metric { min-height: 76px; padding: 14px; background: rgba(255,255,255,.045); border: 1px solid rgba(205,224,255,.11); border-radius: 8px; }
.glass-metric span, .glass-activity > span, .glass-slider-label > span { display: block; color: #8fa5c4; font: 500 9px "DM Mono", monospace; letter-spacing: .13em; text-transform: uppercase; }
.glass-metric strong { display: block; margin-top: 12px; color: #f7fbff; font-size: 22px; letter-spacing: -.05em; }
.glass-activity { padding: 14px; margin-bottom: 22px; background: rgba(255,255,255,.035); border-radius: 8px; }
.glass-activity i { display: block; height: 4px; margin-top: 14px; background: var(--window-accent); box-shadow: 0 0 15px var(--window-accent); border-radius: 4px; transition: width .6s ease; }
.glass-actions, .glass-control-grid { display: flex; flex-wrap: wrap; gap: 9px; }
.glass-actions button, .glass-control-grid button { padding: 10px 14px; border-radius: 7px; background: rgba(126,251,255,.07); border-color: rgba(126,251,255,.26); font-size: 11px; }
.glass-actions button:disabled, .glass-control-grid button:disabled { opacity: .45; cursor: progress; }
.glass-agent-list, .glass-list { display: grid; gap: 5px; margin-bottom: 22px; }
.glass-agent-card { display: grid; gap: 6px; padding: 8px; background: rgba(255,255,255,.025); border: 1px solid rgba(205,224,255,.08); border-radius: 8px; }
.glass-agent, .glass-list-row { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 12px; color: #eaf4ff; background: rgba(255,255,255,.035); border-bottom: 1px solid rgba(205,224,255,.08); font-size: 12px; }
.glass-agent-actions { display: flex; flex-wrap: wrap; gap: 5px; }
.glass-agent-actions button, .glass-agent-command button { padding: 6px 8px; border-radius: 5px; color: #dffcff; background: rgba(126,251,255,.06); border: 1px solid rgba(126,251,255,.2); font: 500 9px "DM Mono", monospace; }
.glass-agent-command { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 5px; }
.glass-agent-command input { min-width: 0; padding: 7px 8px; color: #edf7ff; background: rgba(255,255,255,.05); border: 1px solid rgba(205,224,255,.14); border-radius: 5px; font: 500 10px "DM Mono", monospace; }
.glass-agent small, .glass-list-row span { margin-left: auto; color: #7f93b1; font: 500 9px "DM Mono", monospace; letter-spacing: .09em; }
.glass-list-row .is-good { color: #8dffb2; }
.glass-slider-label { display: block; margin-bottom: 24px; }
.glass-slider-label output { float: right; color: var(--window-accent); font: 500 11px "DM Mono", monospace; }
.glass-slider-label input { width: 100%; margin-top: 18px; accent-color: var(--window-accent); }
.glass-local-conversation { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin: 0 0 18px; }
.glass-local-conversation input { min-width: 0; padding: 10px 12px; color: #edf7ff; background: rgba(255,255,255,.05); border: 1px solid rgba(205,224,255,.16); border-radius: 6px; font: 500 11px "DM Mono", monospace; }
.glass-local-conversation button { padding: 10px 14px; border-radius: 7px; background: rgba(245,247,255,.08); border-color: rgba(245,247,255,.3); font-size: 11px; }
.glass-control-grid { display: grid; grid-template-columns: repeat(2, 1fr); }
.glass-toast { position: absolute; right: 26px; bottom: 22px; padding: 9px 12px; color: #dffcff; background: rgba(7,21,32,.82); border: 1px solid rgba(126,251,255,.35); border-radius: 7px; font: 500 10px "DM Mono", monospace; animation: glass-toast-in .2s ease both; }
.glass-section-label { display: block; margin: 24px 0 10px; color: var(--window-accent); font: 500 9px "DM Mono", monospace; letter-spacing: .14em; }
.glass-capability-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.glass-capability-grid button, .glass-task-composer button, .glass-inline-actions button, .glass-list-row > button { padding: 8px 10px; border-radius: 6px; color: #dffcff; background: rgba(126,251,255,.06); border: 1px solid rgba(126,251,255,.2); font: 500 10px "DM Mono", monospace; }
.glass-task-composer { display: grid; grid-template-columns: 1fr 1.35fr auto; gap: 8px; margin: 16px 0 18px; }
.glass-task-composer input { min-width: 0; padding: 9px 10px; color: #edf7ff; background: rgba(255,255,255,.05); border: 1px solid rgba(205,224,255,.16); border-radius: 6px; font: 500 11px "DM Mono", monospace; }
.glass-inline-actions { display: flex; gap: 5px; margin-left: auto; }
.glass-inline-actions button { padding: 5px 7px; }
.glass-list-row > button { margin-left: auto; }
.glass-thought-row { align-items: flex-start; min-height: 0; padding: 11px 12px; }
.glass-thought-intro { max-width: 58ch; margin: -8px 0 18px; color: #9db0ca; font: 500 11px/1.55 "DM Mono", monospace; }
.glass-thought-copy { min-width: 0; display: grid; gap: 5px; }
.glass-thought-copy strong { color: var(--window-accent); font: 600 9px "DM Mono", monospace; letter-spacing: .12em; text-transform: uppercase; }
.glass-thought-copy span { color: #eaf4ff; line-height: 1.45; }
.glass-thought-actions { display: flex; flex-wrap: wrap; gap: 5px; margin-left: auto; }
.glass-thought-actions button { white-space: nowrap; }
.glass-thought-reply { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; padding: 0 12px 10px; background: rgba(255,255,255,.035); }
.glass-thought-reply input { min-width: 0; padding: 8px 9px; color: #edf7ff; background: rgba(255,255,255,.05); border: 1px solid rgba(205,224,255,.16); border-radius: 6px; font: 500 10px "DM Mono", monospace; }
.glass-voice-dock { position: fixed; left: 50%; bottom: 18px; z-index: 14; display: grid; grid-template-columns: minmax(150px, 1fr) auto auto auto; gap: 6px; width: min(560px, calc(100vw - 300px)); padding: 7px; transform: translateX(-50%); background: rgba(8,12,28,.7); border: 1px solid rgba(205,224,255,.18); border-radius: 10px; backdrop-filter: blur(16px); box-shadow: 0 12px 36px rgba(0,0,0,.3); }
.glass-voice-dock input { min-width: 0; padding: 8px 10px; color: #edf7ff; background: rgba(255,255,255,.06); border: 1px solid rgba(205,224,255,.13); border-radius: 6px; font: 500 10px "DM Mono", monospace; }
.glass-voice-dock button { padding: 8px 10px; border-radius: 6px; font: 600 9px "DM Mono", monospace; letter-spacing: .05em; text-transform: uppercase; }
.glass-voice-dock .is-listening { color: #8dffb2; border-color: #8dffb2; }
.glass-voice-dock select, .glass-slider-label select { width: 100%; padding: 8px 10px; color: #edf7ff; background: rgba(255,255,255,.06); border: 1px solid rgba(205,224,255,.14); border-radius: 6px; }
.provider-window { position: fixed; right: 24px; top: 82px; z-index: 17; width: min(360px, calc(100vw - 48px)); padding: 12px; color: #edf7ff; background: rgba(7,10,24,.92); border: 1px solid rgba(255,143,157,.5); border-radius: 12px; box-shadow: 0 22px 60px rgba(0,0,0,.48), 0 0 34px rgba(255,143,157,.16); backdrop-filter: blur(18px); animation: glass-window-in .3s ease both; }
.provider-window header, .provider-transport { display: flex; align-items: center; gap: 8px; }.provider-window header { justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid rgba(205,224,255,.12); }.provider-window header button { width: 26px; height: 26px; padding: 0; }.provider-screen { display: grid; gap: 8px; min-height: 150px; place-content: center; padding: 16px; text-align: center; }.provider-screen span { color: #9db0ca; font: 500 10px/1.45 "DM Mono", monospace; }.provider-mark { margin: 0 auto; color: #ff8f9d; font: 700 30px "DM Mono", monospace; text-shadow: 0 0 22px currentColor; }.provider-transport { flex-wrap: wrap; }.provider-transport button { padding: 7px 10px; font-size: 10px; }.provider-transport label { display: flex; align-items: center; gap: 6px; margin-left: auto; color: #9db0ca; font: 500 9px "DM Mono", monospace; }.provider-transport input { width: 82px; accent-color: #ff8f9d; }
.glass-submenu { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 18px; }
.glass-submenu button { padding: 7px 9px; color: #aebed6; background: rgba(255,255,255,.04); border: 1px solid rgba(205,224,255,.13); border-radius: 6px; font: 500 9px "DM Mono", monospace; text-transform: uppercase; }
.glass-submenu button:hover, .glass-submenu button.is-active { color: #fff; border-color: var(--window-accent); box-shadow: 0 0 14px color-mix(in srgb, var(--window-accent), transparent 80%); }
.glass-detail-panel { display: grid; gap: 12px; margin-bottom: 18px; }
.glass-detail-panel > strong { color: var(--window-accent); font: 600 10px "DM Mono", monospace; letter-spacing: .12em; text-transform: uppercase; }
.glass-subheading { margin-top: 8px; color: var(--window-accent); font: 600 9px "DM Mono", monospace; letter-spacing: .12em; text-transform: uppercase; }
.glass-download-button { display: inline-block; width: fit-content; padding: 9px 12px; color: #dffcff; background: rgba(126,251,255,.06); border: 1px solid rgba(126,251,255,.2); border-radius: 6px; font: 500 10px "DM Mono", monospace; text-decoration: none; }
.glass-chart { display: flex; align-items: end; gap: 8px; height: 112px; padding: 12px; background: repeating-linear-gradient(to top, rgba(205,224,255,.08) 0 1px, transparent 1px 25%); border: 1px solid rgba(205,224,255,.12); border-radius: 8px; }
.glass-chart i { flex: 1; min-height: 8px; background: var(--window-accent); box-shadow: 0 0 16px color-mix(in srgb, var(--window-accent), transparent 50%); border-radius: 4px 4px 1px 1px; }
.economy-intelligence { display: grid; gap: 10px; margin-bottom: 22px; padding: 12px; background: linear-gradient(135deg, rgba(255,210,126,.06), rgba(126,176,255,.035)); border: 1px solid rgba(255,210,126,.16); border-radius: 9px; }
.economy-section-head, .economy-signal-strip, .economy-axis, .economy-panel-label { display: flex; align-items: center; gap: 10px; color: #9db0ca; font: 500 9px "DM Mono", monospace; letter-spacing: .1em; text-transform: uppercase; }
.economy-section-head { padding-bottom: 9px; border-bottom: 1px solid rgba(205,224,255,.1); }.economy-section-head strong, .economy-signal-strip strong { margin-left: auto; color: #ffd27e; font-weight: 600; }.economy-section-head .is-positive, .economy-signal-strip .is-positive { color: #8dffb2; }
.economy-market-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }.economy-market-cell { display: grid; gap: 7px; min-width: 0; padding: 10px; background: rgba(7,12,28,.4); border: 1px solid rgba(205,224,255,.1); border-radius: 6px; }.economy-market-cell > div { display: flex; justify-content: space-between; gap: 6px; }.economy-market-cell strong { color: #f5f7ff; font: 700 12px "DM Mono", monospace; }.economy-market-cell small { overflow: hidden; color: #7187a6; font: 500 8px "DM Mono", monospace; text-overflow: ellipsis; white-space: nowrap; }.economy-market-cell b { color: #fff; font: 600 16px "DM Mono", monospace; }.economy-market-cell > span { font: 600 10px "DM Mono", monospace; }.is-positive { color: #8dffb2 !important; }.is-negative { color: #ff8f9d !important; }.economy-empty { grid-column: 1 / -1; padding: 12px; color: #9db0ca; font: 500 10px "DM Mono", monospace; }
.economy-data-row { display: grid; grid-template-columns: 1.5fr 1fr; gap: 6px; }.economy-graph-panel, .economy-gas-panel { min-width: 0; padding: 10px; background: rgba(7,12,28,.35); border: 1px solid rgba(205,224,255,.1); border-radius: 6px; }.economy-panel-label { justify-content: space-between; }.economy-panel-label small { color: #7187a6; font-size: 8px; letter-spacing: .02em; text-transform: none; }.economy-sparkline { display: flex; align-items: end; gap: 4px; height: 72px; margin-top: 12px; padding: 8px 4px 0; background: repeating-linear-gradient(to top, rgba(205,224,255,.08) 0 1px, transparent 1px 33%); }.economy-sparkline i { flex: 1; min-height: 8px; background: linear-gradient(to top, #ffd27e, #ff9fd8); box-shadow: 0 0 12px rgba(255,210,126,.35); border-radius: 3px 3px 0 0; animation: economy-rise .7s ease both; }.economy-axis { justify-content: space-between; margin-top: 6px; color: #7187a6; font-size: 8px; letter-spacing: .02em; }.economy-gas-panel { display: grid; align-content: start; gap: 9px; }.economy-gas-panel > strong { color: #f5f7ff; font: 600 22px "DM Mono", monospace; }.economy-gas-panel > small { color: #8fa5c4; font: 500 9px/1.3 "DM Mono", monospace; }.economy-meter { height: 4px; margin-top: 8px; background: rgba(255,255,255,.08); border-radius: 4px; overflow: hidden; }.economy-meter i { display: block; height: 100%; background: #7eb0ff; box-shadow: 0 0 12px #7eb0ff; border-radius: inherit; transition: width .6s ease; }.economy-signal-strip { padding-top: 9px; border-top: 1px solid rgba(205,224,255,.1); }.economy-signal-strip small { margin-left: auto; color: #7187a6; font-size: 8px; letter-spacing: .02em; text-transform: none; }.economy-source-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }.economy-source-grid div { display: grid; gap: 4px; padding: 7px; background: rgba(255,255,255,.035); border-left: 2px solid #ffd27e; }.economy-source-grid span { color: #7187a6; font: 500 8px "DM Mono", monospace; }.economy-source-grid b { color: #dffcff; font: 600 9px "DM Mono", monospace; }
@keyframes economy-rise { from { opacity: .2; transform: scaleY(.2); transform-origin: bottom; } to { opacity: 1; transform: scaleY(1); transform-origin: bottom; } }
@keyframes glass-window-in { from { opacity: 0; transform: scale(.96) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }
@keyframes glass-toast-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 760px) {
  .glass-tab-rail { top: auto; bottom: 14px; transform: none; flex-direction: row; gap: 5px; }
  .glass-tab-rail-left { left: 10px; right: 10px; justify-content: flex-start; }
  .glass-tab-rail-right { left: 10px; right: 10px; bottom: 64px; justify-content: flex-end; }
  .glass-tab-rail button, .glass-tab-rail button:hover, .glass-tab-rail button.is-active { width: 12.1vw; max-width: 66px; min-width: 44px; min-height: 42px; grid-template-columns: 1fr; justify-items: center; gap: 2px; padding: 5px 3px; transform: none; }
  .glass-tab-rail span { width: 100%; font-size: 7px; letter-spacing: 0; }
  .glass-info-window { inset: 5vh 10px 74px; }
  .glass-settings-trigger { top: 10px; right: 10px; }
  .glass-voice-dock { left: 10px; right: 10px; bottom: 122px; width: auto; transform: none; grid-template-columns: minmax(0, 1fr) auto auto auto; }
  .glass-voice-dock button { padding-inline: 7px; }
  .glass-window-header { padding: 20px 18px 14px; }
  .glass-window-body { padding: 18px; }
  .glass-capability-grid, .glass-task-composer, .glass-local-conversation, .glass-thought-reply { grid-template-columns: 1fr; }
}

@media (max-width: 760px) and (orientation: portrait) {
  .glass-tab-rail { top: 50%; bottom: auto; flex-direction: column; transform: translateY(-50%); gap: 5px; width: 52px; }
  .glass-tab-rail-left { left: 5px; right: auto; align-items: stretch; }
  .glass-tab-rail-right { left: auto; right: 5px; bottom: auto; justify-content: initial; align-items: stretch; }
  .glass-tab-rail button, .glass-tab-rail button:hover, .glass-tab-rail button.is-active { width: 52px; max-width: 52px; min-width: 52px; min-height: 40px; grid-template-columns: 1fr; justify-items: center; gap: 2px; padding: 4px 2px; transform: none; }
  .glass-tab-rail b { font-size: 8px; }
  .glass-tab-rail span { width: 100%; font-size: 6px; text-align: center; }
  .glass-info-window { inset: 7vh 64px 96px; border-radius: 10px; }
  .glass-window-header { padding: 13px 14px 10px; }
  .glass-window-header h2 { font-size: 20px; }
  .glass-window-body { width: 100%; padding: 14px; }
  .glass-voice-dock { left: 64px; right: 64px; bottom: 10px; width: auto; grid-template-columns: minmax(0, 1fr) auto auto auto; padding: 5px; }
  .glass-voice-dock input { font-size: 9px; }
  .glass-voice-dock button { min-width: 38px; padding: 7px 5px; font-size: 8px; }
  .glass-settings-trigger { top: 8px; right: 64px; padding: 6px 8px; font-size: 8px; }
  .glass-toast { right: 10px; bottom: 70px; max-width: calc(100% - 20px); }
  .provider-window { top: 48px; right: 58px; width: min(300px, calc(100vw - 116px)); }
  .glass-capability-grid { grid-template-columns: 1fr 1fr; }
  .economy-market-grid, .economy-data-row { grid-template-columns: 1fr; }
  .economy-source-grid { grid-template-columns: 1fr 1fr 1fr; }
}

/* Side controls float over the artwork; only the rails move, never the open panel. */
.glass-tab-rail { background: transparent; box-shadow: none; }
.glass-tab-rail-left button { animation: glass-tab-drift-left 4.2s ease-in-out infinite; }
.glass-tab-rail-right button { animation: glass-tab-drift-right 4.6s ease-in-out infinite; }
.glass-tab-rail button { box-shadow: none !important; }
.glass-tab-rail button:hover, .glass-tab-rail button.is-active { animation: none; }
.glass-tab-rail-left button:hover, .glass-tab-rail-left button.is-active { transform: translateX(12px) rotate(.7deg); }
.glass-tab-rail-right button:hover, .glass-tab-rail-right button.is-active { transform: translateX(-12px) rotate(-.7deg); }
@keyframes glass-tab-drift-left { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-1px) rotate(.12deg); } }
@keyframes glass-tab-drift-right { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(1px) rotate(-.12deg); } }

.glass-execution-terminal {
  position: fixed;
  top: 8vh;
  right: 28px;
  z-index: 20;
  width: min(620px, calc(100vw - 56px));
  height: min(470px, 68vh);
  display: flex;
  flex-direction: column;
  color: #dffcff;
  background: rgba(5, 12, 24, .78);
  border: 1px solid rgba(126, 251, 255, .42);
  border-radius: 18px 7px 15px 9px;
  backdrop-filter: blur(22px) saturate(145%);
  -webkit-backdrop-filter: blur(22px) saturate(145%);
  box-shadow: 0 24px 70px rgba(0, 0, 0, .42), inset 0 1px rgba(255,255,255,.16), 0 0 28px rgba(126,251,255,.12);
  overflow: hidden;
  animation: glass-window-in .3s ease both;
}
.glass-execution-terminal header { display: flex; justify-content: space-between; gap: 14px; padding: 15px 16px 12px; border-bottom: 1px solid rgba(126,251,255,.18); }
.glass-execution-terminal header div { min-width: 0; display: grid; gap: 5px; }
.glass-execution-terminal header span, .glass-terminal-status, .glass-terminal-peek { color: #7efbff; font: 600 9px "DM Mono", monospace; letter-spacing: .1em; text-transform: uppercase; }
.glass-execution-terminal header strong { overflow: hidden; color: #f5f7ff; font: 600 13px "DM Mono", monospace; text-overflow: ellipsis; white-space: nowrap; }
.glass-terminal-status { display: flex; align-items: center; gap: 7px; padding: 10px 16px; color: #8dffb2; border-bottom: 1px solid rgba(126,251,255,.1); }
.glass-terminal-status i, .glass-terminal-peek i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; box-shadow: 0 0 12px currentColor; }
.glass-terminal-status small { margin-left: auto; color: rgba(223,252,255,.52); font-size: 8px; letter-spacing: .04em; text-transform: none; }
.glass-execution-terminal pre, .glass-code-stream pre { min-height: 0; margin: 0; padding: 15px 16px; overflow: auto; color: #c7faff; font: 11px/1.7 "DM Mono", monospace; white-space: pre-wrap; scrollbar-width: thin; scrollbar-color: rgba(126,251,255,.7) transparent; }
.glass-execution-terminal pre { flex: 1; }
.glass-code-stream { display: flex; flex-direction: column; height: 190px; margin: 0 0 16px; border: 1px solid rgba(255,179,126,.28); border-radius: 10px 5px 8px 6px; background: rgba(5,12,24,.48); overflow: hidden; }
.glass-code-stream header { display: flex; justify-content: space-between; padding: 9px 11px; color: #ffb37e; border-bottom: 1px solid rgba(255,179,126,.16); font: 600 9px "DM Mono", monospace; letter-spacing: .1em; text-transform: uppercase; }
.glass-code-stream header strong { color: #8dffb2; }
.glass-code-stream pre { flex: 1; padding: 10px 11px; font-size: 10px; }
.glass-terminal-peek { position: fixed; right: 28px; bottom: 84px; z-index: 19; display: inline-flex; align-items: center; gap: 7px; padding: 9px 11px; color: #dffcff; background: rgba(5,12,24,.64); border: 1px solid rgba(126,251,255,.35); border-radius: 8px 4px 7px 5px; backdrop-filter: blur(14px); cursor: pointer; }

@media (max-width: 760px) {
  .glass-tab-rail-left button { animation-name: glass-tab-drift-left-mobile; }
  .glass-tab-rail-right button { animation-name: glass-tab-drift-right-mobile; }
  .glass-tab-rail button:hover, .glass-tab-rail button.is-active { animation: none; transform: translateY(0); }
  .glass-execution-terminal { top: 6vh; right: 12px; width: calc(100vw - 24px); height: min(430px, 64vh); }
  .glass-terminal-peek { right: 12px; bottom: 142px; }
}
@keyframes glass-tab-drift-left-mobile { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-1px); } }
@keyframes glass-tab-drift-right-mobile { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(1px); } }

/* Clear instrument glass: the artwork stays legible while the type carries the contrast. */
.glass-tab-rail button,
.glass-info-window,
.glass-subwindow,
.glass-reading-card,
.glass-detail-grid button,
.glass-subtabs button,
.glass-metric,
.glass-readout,
.glass-live-chart,
.glass-detail-readout {
  background: rgba(9, 16, 34, .05);
  backdrop-filter: blur(5px) saturate(165%);
  -webkit-backdrop-filter: blur(5px) saturate(165%);
}

.glass-tab-rail button {
  min-height: 52px;
  border-radius: 22px 7px 18px 9px;
  border-color: color-mix(in srgb, var(--tab-accent), transparent 66%);
  box-shadow: inset 0 1px rgba(255,255,255,.17), 0 14px 30px rgba(0,0,0,.2), 0 0 18px color-mix(in srgb, var(--tab-accent), transparent 90%);
  text-shadow: 0 0 12px rgba(231,248,255,.65), 1px 1px 0 rgba(5,10,24,.88);
  transition: transform .45s cubic-bezier(.16,1,.3,1), border-radius .45s ease, background .45s ease, box-shadow .45s ease;
}
.glass-tab-rail button:hover, .glass-tab-rail button.is-active {
  min-height: 58px;
  border-radius: 8px 27px 10px 22px;
  background: color-mix(in srgb, var(--tab-accent), transparent 93%);
  box-shadow: inset 0 1px rgba(255,255,255,.24), 0 18px 38px rgba(0,0,0,.24), 0 0 28px color-mix(in srgb, var(--tab-accent), transparent 78%);
}
.glass-tab-rail-left button:hover, .glass-tab-rail-left button.is-active { transform: translateX(12px) rotate(.7deg); }
.glass-tab-rail-right button:hover, .glass-tab-rail-right button.is-active { transform: translateX(-12px) rotate(-.7deg); }
.glass-tab-rail span, .glass-tab-rail b { text-shadow: 0 0 10px currentColor, 1px 1px 0 rgba(4,8,20,.95); }

.glass-info-window {
  inset: 6vh 12vw;
  border-radius: 34px 11px 29px 15px;
  border-color: color-mix(in srgb, var(--window-accent), transparent 54%);
  box-shadow: 0 30px 100px rgba(0,0,0,.42), 0 0 85px color-mix(in srgb, var(--window-accent), transparent 88%), inset 0 1px rgba(255,255,255,.2);
  perspective: 1200px;
}
.glass-window-header { padding: 27px 32px 19px; border-bottom-color: color-mix(in srgb, var(--window-accent), transparent 78%); }
.glass-window-header h2, .glass-subwindow-header h3 { text-shadow: 0 0 22px color-mix(in srgb, var(--window-accent), transparent 42%), 1px 1px 0 rgba(3,7,18,.95); }
.glass-kicker, .glass-subwindow-header span, .glass-section-label { text-shadow: 0 0 13px var(--window-accent), 1px 1px 0 rgba(3,7,18,.95); }
.glass-subtabs { gap: 9px; margin-bottom: 20px; }
.glass-subtabs button {
  min-height: 39px;
  border-radius: 19px 6px 15px 8px;
  color: rgba(231,244,255,.82);
  border-color: color-mix(in srgb, var(--window-accent), transparent 82%);
  text-shadow: 0 0 9px rgba(226,248,255,.6), 1px 1px 0 rgba(4,8,20,.9);
  transition: transform .38s cubic-bezier(.16,1,.3,1), border-radius .38s ease, background .38s ease;
}
.glass-subtabs button:hover, .glass-subtabs button.is-active { transform: translateY(-4px) rotate(-1deg); border-radius: 7px 18px 8px 17px; background: color-mix(in srgb, var(--window-accent), transparent 91%); }

.glass-subwindow {
  inset: 10px 8px 8px 18px;
  overflow: hidden;
  isolation: isolate;
  border-radius: 31px 10px 24px 13px;
  border-color: color-mix(in srgb, var(--subwindow-accent), transparent 48%);
  box-shadow: 18px 18px 0 -1px color-mix(in srgb, var(--subwindow-accent), transparent 94%), 32px 32px 0 -2px rgba(255,255,255,.035), 0 30px 78px rgba(0,0,0,.3), inset 0 1px rgba(255,255,255,.24);
  animation: glass-cascade-in .58s cubic-bezier(.16,1,.3,1) both;
}
.glass-subwindow::before, .glass-subwindow::after {
  content: '';
  position: absolute;
  inset: 10px;
  z-index: -1;
  pointer-events: none;
  border: 1px solid color-mix(in srgb, var(--subwindow-accent), transparent 82%);
  border-radius: 24px 8px 18px 11px;
  transform: translate(13px, 13px) rotate(.35deg);
  box-shadow: 0 0 28px color-mix(in srgb, var(--subwindow-accent), transparent 91%);
}
.glass-subwindow::after { inset: 18px; opacity: .55; transform: translate(25px, 25px) rotate(.8deg); border-color: rgba(255,255,255,.1); }
.glass-subwindow-header { padding: 19px 22px 15px; border-bottom-color: color-mix(in srgb, var(--subwindow-accent), transparent 78%); }
.glass-subwindow-header h3 { font-size: 22px; }
.glass-subwindow-header p { max-width: 58ch; margin: 8px 0 0; color: rgba(223,239,255,.82); font: 500 10px/1.55 "DM Mono", monospace; text-shadow: 0 1px 0 rgba(3,7,18,.95); }
.glass-subwindow-body { padding: 16px 22px 22px; }
.glass-reading-card, .glass-detail-grid button { border-radius: 18px 5px 14px 7px; border-color: color-mix(in srgb, var(--subwindow-accent), transparent 83%); text-shadow: 0 0 9px rgba(231,248,255,.5), 1px 1px 0 rgba(3,7,18,.95); transition: transform .35s cubic-bezier(.16,1,.3,1), border-radius .35s ease, background .35s ease; }
.glass-reading-card:hover, .glass-detail-grid button:hover { transform: translateY(-3px) rotate(-.5deg); border-radius: 6px 16px 7px 15px; background: color-mix(in srgb, var(--subwindow-accent), transparent 92%); }
.glass-live-chart { position: relative; gap: 9px; height: 148px; padding: 42px 13px 13px; border-radius: 25px 7px 20px 10px; border-color: color-mix(in srgb, var(--subwindow-accent), transparent 80%); }
.glass-chart-caption { position: absolute; top: 12px; left: 14px; right: 14px; display: flex; justify-content: space-between; color: rgba(223,239,255,.72); font: 500 8px "DM Mono", monospace; letter-spacing: .12em; text-shadow: 0 0 10px var(--subwindow-accent), 1px 1px 0 rgba(3,7,18,.95); }
.glass-chart-caption strong { color: var(--subwindow-accent); }
.glass-live-chart i { border-radius: 8px 3px 6px 2px; box-shadow: 0 0 20px color-mix(in srgb, var(--subwindow-accent), transparent 32%); }
.glass-detail-readout { border-left-width: 3px; border-radius: 5px 18px 7px 14px; border-color: color-mix(in srgb, var(--subwindow-accent), transparent 78%); }
.glass-detail-readout strong, .glass-reading-card span, .glass-detail-grid span { text-shadow: 0 0 10px var(--subwindow-accent), 1px 1px 0 rgba(3,7,18,.95); }

@keyframes glass-cascade-in {
  from { opacity: 0; transform: translate3d(56px, 12px, 0) rotate(1.2deg) scale(.97); }
  to { opacity: 1; transform: translate3d(0, 0, 0) rotate(0) scale(1); }
}

@media (max-width: 760px) {
  .glass-info-window { inset: 5vh 10px 74px; border-radius: 25px 9px 21px 12px; }
  .glass-subwindow { inset: 8px 5px 6px 10px; }
  .glass-subwindow::before { transform: translate(8px, 8px); }
  .glass-subwindow::after { transform: translate(15px, 15px); }
  .glass-subwindow-header p { font-size: 9px; }
}

/* LCD glass labels: the words remain the controls, while the rail carries the depth. */
.glass-tab-rail {
  padding: 12px 10px;
  gap: 4px;
  isolation: isolate;
}
.glass-tab-rail::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0;
  background: linear-gradient(90deg, rgba(5, 10, 26, .78), rgba(10, 17, 39, .3) 72%, transparent);
  border: 1px solid rgba(188, 221, 255, .18);
  box-shadow: inset 1px 0 rgba(255, 255, 255, .18), 16px 20px 42px rgba(0, 0, 0, .22);
  backdrop-filter: blur(9px) saturate(145%);
  -webkit-backdrop-filter: blur(9px) saturate(145%);
  clip-path: polygon(0 2%, 86% 0, 100% 5%, 92% 96%, 10% 100%, 0 95%);
}
.glass-tab-rail-right::before {
  background: linear-gradient(270deg, rgba(5, 10, 26, .78), rgba(10, 17, 39, .3) 72%, transparent);
  box-shadow: inset -1px 0 rgba(255, 255, 255, .18), -16px 20px 42px rgba(0, 0, 0, .22);
}
.glass-tab-rail::after {
  content: '';
  position: absolute;
  z-index: -1;
  top: 4%;
  left: 12%;
  width: 62%;
  height: 1px;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--tab-accent, #7efbff), white 45%), transparent);
  opacity: .7;
  transform: rotate(-8deg);
  box-shadow: 0 0 12px var(--tab-accent, #7efbff);
}
.glass-tab-rail-right::after { left: auto; right: 12%; transform: rotate(8deg); }
.glass-tab-rail button,
.glass-tab-rail button:hover,
.glass-tab-rail button.is-active {
  width: 128px;
  min-height: 42px;
  padding: 6px 3px;
  color: rgba(224, 243, 255, .68);
  background: transparent;
  border: 0;
  border-bottom: 1px solid rgba(205, 224, 255, .13);
  border-radius: 0;
  box-shadow: none;
  transform: none;
  text-shadow: 0 0 10px currentColor, 1px 1px 0 rgba(4, 8, 20, .95);
  transition: color .22s ease, padding .22s ease, text-shadow .22s ease;
}
.glass-tab-rail button:hover,
.glass-tab-rail button.is-active {
  padding-inline: 9px;
  color: #fff;
  border-bottom-color: var(--tab-accent);
  box-shadow: 0 8px 16px -14px var(--tab-accent);
}
.glass-tab-rail-right button:hover,
.glass-tab-rail-right button.is-active { transform: none; }
.glass-tab-rail b { font-size: 9px; }
.glass-tab-rail span { font-size: 8px; }
.glass-subtabs button,
.glass-subtabs button:hover,
.glass-subtabs button.is-active,
.glass-submenu button,
.glass-submenu button:hover,
.glass-submenu button.is-active {
  min-height: 30px;
  padding: 5px 2px;
  color: rgba(211, 235, 255, .66);
  background: transparent;
  border: 0;
  border-bottom: 1px solid rgba(205, 224, 255, .14);
  border-radius: 0;
  box-shadow: none;
  transform: none;
  text-shadow: 0 0 9px currentColor;
}
.glass-subtabs button:hover,
.glass-subtabs button.is-active,
.glass-submenu button:hover,
.glass-submenu button.is-active {
  color: #fff;
  border-bottom-color: var(--window-accent);
}
.glass-info-window {
  background: linear-gradient(135deg, rgba(6, 12, 29, .68), rgba(8, 9, 24, .58));
  backdrop-filter: blur(14px) saturate(135%);
  -webkit-backdrop-filter: blur(14px) saturate(135%);
}
.glass-info-window:not(.has-subwindow) { background: linear-gradient(135deg, rgba(6, 12, 29, .68), rgba(8, 9, 24, .58)); }
.glass-settings-trigger {
  padding: 5px 2px;
  color: rgba(234, 248, 255, .72);
  background: transparent;
  border: 0;
  border-bottom: 1px solid rgba(213, 196, 255, .32);
  border-radius: 0;
  box-shadow: none;
  text-shadow: 0 0 10px currentColor;
}

@media (max-width: 760px) {
  .glass-tab-rail { padding: 8px 4px; }
  .glass-tab-rail::before { backdrop-filter: blur(7px) saturate(140%); -webkit-backdrop-filter: blur(7px) saturate(140%); }
  .glass-tab-rail button,
  .glass-tab-rail button:hover,
  .glass-tab-rail button.is-active { width: 12.1vw; min-width: 44px; min-height: 38px; padding-inline: 2px; }
  .glass-tab-rail button:hover,
  .glass-tab-rail button.is-active { padding-inline: 2px; }
}

/* Keep the folding glass geometry after the compact LCD label overrides. */
@media (max-width: 760px) {
  .glass-tab-rail { padding: 9px 5px; gap: 4px; }
  .glass-tab-rail::before { clip-path: polygon(0 2%, 88% 0, 100% 5%, 94% 96%, 10% 100%, 0 95%); }
  .glass-tab-rail button,
  .glass-tab-rail button:hover,
  .glass-tab-rail button.is-active {
    min-height: 40px;
    border: 1px solid color-mix(in srgb, var(--tab-accent), transparent 66%);
    border-radius: 18px 6px 15px 8px;
    background: rgba(9, 16, 34, .14);
    box-shadow: inset 0 1px rgba(255,255,255,.16), 0 10px 22px rgba(0,0,0,.22);
    transform: none;
  }
  .glass-tab-rail button:hover,
  .glass-tab-rail button.is-active {
    border-radius: 7px 19px 8px 16px;
    background: color-mix(in srgb, var(--tab-accent), transparent 88%);
  }
}

@media (max-width: 760px) and (orientation: portrait) {
  .glass-tab-rail { width: 58px; }
  .glass-tab-rail-left { left: max(4px, env(safe-area-inset-left)); right: auto; }
  .glass-tab-rail-right { left: auto; right: max(4px, env(safe-area-inset-right)); }
  .glass-tab-rail button,
  .glass-tab-rail button:hover,
  .glass-tab-rail button.is-active {
    width: 58px;
    max-width: 58px;
    min-width: 58px;
    min-height: 42px;
    padding: 5px 3px;
  }
  .glass-tab-rail-left button:hover,
  .glass-tab-rail-left button.is-active { transform: translateX(5px) rotate(.7deg); }
  .glass-tab-rail-right button:hover,
  .glass-tab-rail-right button.is-active { transform: translateX(-5px) rotate(-.7deg); }
  .glass-info-window {
    top: 7vh;
    right: calc(70px + env(safe-area-inset-right));
    bottom: 96px;
    left: calc(70px + env(safe-area-inset-left));
    border-radius: 25px 9px 21px 12px;
  }
  .glass-voice-dock {
    left: calc(70px + env(safe-area-inset-left));
    right: calc(70px + env(safe-area-inset-right));
  }
}
