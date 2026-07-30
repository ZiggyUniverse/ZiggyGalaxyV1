.neo-shell {
  min-height: 100vh;
  padding: 0.9rem clamp(0.7rem, 2vw, 1.4rem) 5.4rem;
  background: radial-gradient(circle at 16% 0%, rgba(50, 105, 255, 0.18), transparent 44%), radial-gradient(circle at 84% 12%, rgba(0, 232, 255, 0.14), transparent 40%), linear-gradient(180deg, #060816 0%, #05060f 100%);
  color: #eaf2ff;
  position: relative;
}

.neo-grid-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image: linear-gradient(rgba(151, 227, 255, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(151, 227, 255, 0.08) 1px, transparent 1px);
  background-size: 34px 34px;
  opacity: 0.2;
}

.glass-panel {
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(118, 207, 255, 0.32);
  border-radius: 14px;
  backdrop-filter: blur(16px);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 20px 44px rgba(0, 0, 0, 0.35);
  padding: 0.72rem;
  position: relative;
  z-index: 1;
}

.glass-panel .panel-title {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.7rem;
}

.neo-topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.neo-topbar h1 {
  margin: 0;
  font-size: clamp(1.6rem, 3vw, 2.8rem);
  letter-spacing: -0.04em;
}

.micro {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.8;
}

.subline {
  margin: 0.35rem 0 0;
  opacity: 0.86;
}

.neo-status {
  display: grid;
  gap: 0.5rem;
  justify-items: end;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 99px;
  margin-right: 0.4rem;
}

.dot-on { background: #45ffbf; box-shadow: 0 0 12px #45ffbf; }
.dot-off { background: #ff6f95; }

.neo-menu-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 0.65rem;
}

.menu-card h3 {
  margin: 0;
  font-size: 0.95rem;
}

.menu-card-head {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.7rem;
}

.menu-card-head span {
  font-size: 0.72rem;
  text-transform: uppercase;
  color: #9bd9ff;
}

.menu-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.45rem;
}

.menu-actions button,
.menu-submenu button,
.core-row button,
.task-action-buttons button {
  width: 100%;
  min-height: 38px;
}

.menu-submenu {
  margin-top: 0.65rem;
  display: grid;
  gap: 0.35rem;
}

.neo-core {
  display: grid;
  grid-template-columns: 1.4fr 0.95fr;
  gap: 0.6rem;
  margin-bottom: 0.6rem;
}

.neo-core-right h2 {
  margin: 0 0 0.45rem;
}

.control-stack-panel {
  display: grid;
  gap: 0.55rem;
}

.small-control-label {
  font-size: 0.72rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #94a7ce;
  font-family: "DM Mono", monospace;
}

.compact-thoughts {
  max-height: 180px;
}

.controls-panel-compact {
  padding: 0.45rem;
}

.controls-panel-compact .panel-header {
  margin-bottom: 0.35rem;
}

.controls-panel-compact .panel-header h2 {
  font-size: 0.95rem;
}

.controls-panel-compact .control-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem;
}

.controls-panel-compact button {
  min-height: 34px;
  padding: 0.5rem 0.65rem;
  font-size: 0.82rem;
}

.core-row {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
  margin-top: 0.55rem;
}

.neo-feature-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
  margin-bottom: 0.6rem;
}

.thought-stream-wrap {
  overflow: hidden;
  max-height: 146px;
  border: 1px solid rgba(159, 215, 255, 0.2);
  border-radius: 10px;
  background: rgba(5, 14, 26, 0.4);
}

.thought-stream-track {
  display: grid;
  gap: 0.35rem;
  padding: 0.5rem;
  animation: thought-scroll 28s linear infinite;
}

.thought-row {
  display: grid;
  grid-template-columns: 86px 1fr;
  gap: 0.5rem;
  font-size: 0.82rem;
  line-height: 1.3;
}

.thought-row strong {
  text-transform: uppercase;
  color: #86dcff;
  font-size: 0.74rem;
  letter-spacing: 0.04em;
}

@keyframes thought-scroll {
  0% { transform: translateY(0); }
  100% { transform: translateY(-50%); }
}

.telemetry-list {
  display: grid;
  gap: 0.45rem;
  max-height: 260px;
  overflow: auto;
}

.telemetry-item {
  border: 1px solid rgba(159, 215, 255, 0.25);
  border-radius: 12px;
  padding: 0.55rem 0.65rem;
  background: rgba(5, 16, 28, 0.5);
  display: grid;
  gap: 0.2rem;
}

.telemetry-item strong {
  margin-right: 0.45rem;
}

.task-stack h2 {
  margin-top: 0;
}

.task-form {
  display: grid;
  grid-template-columns: 1fr 1.2fr auto;
  gap: 0.4rem;
  margin-bottom: 0.55rem;
}

.bluetooth-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.55rem;
}

.bluetooth-grid span {
  font-size: 0.84rem;
  opacity: 0.86;
}

.task-form button {
  min-width: 120px;
}

.task-preview {
  margin-top: 0.7rem;
  display: grid;
  gap: 0.35rem;
}

.task-preview textarea {
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(159, 215, 255, 0.3);
  background: rgba(7, 18, 34, 0.55);
  color: #e8f5ff;
  padding: 0.55rem;
  resize: vertical;
}

.media-vault-panel .media-controls {
  display: grid;
  grid-template-columns: auto auto 1fr 1fr;
  gap: 0.6rem;
  align-items: center;
}

.media-vault-panel .media-controls label {
  display: grid;
  gap: 0.25rem;
  font-size: 0.85rem;
}

.media-vault-panel .media-meta {
  display: grid;
  gap: 0.25rem;
  margin: 0.55rem 0;
}

.opportunity-intel-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  margin-top: 0.7rem;
}

.opportunity-intel-grid > div {
  border: 1px solid rgba(159, 215, 255, 0.22);
  border-radius: 12px;
  padding: 0.55rem 0.65rem;
  background: rgba(6, 16, 34, 0.45);
  display: grid;
  gap: 0.2rem;
}

.opportunity-intel-grid strong {
  font-size: 1.08rem;
}

.opportunity-intel-grid span {
  font-size: 0.82rem;
  opacity: 0.84;
}

.opportunity-intel-notes p {
  margin: 0.7rem 0 0;
  opacity: 0.9;
}

.glass-command {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  width: min(1120px, calc(100vw - 24px));
  z-index: 120;
  border-radius: 999px;
  border: 1px solid rgba(146, 228, 255, 0.38);
  background: rgba(9, 16, 31, 0.72);
  backdrop-filter: blur(18px);
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.6rem;
  padding: 0.42rem;
}

.glass-command input {
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #f2f8ff;
  padding: 0.64rem 0.85rem;
}

.glass-command button {
  border-radius: 999px;
  min-width: 96px;
}

.glass-command .voice-button {
  min-width: 110px;
}

.glass-command .voice-button.listening {
  background: linear-gradient(120deg, #76fff2, #8fd2ff);
  color: #05111d;
  border-color: rgba(180, 241, 255, 0.82);
}

@media (max-width: 1200px) {
  .neo-menu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .opportunity-intel-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .neo-core,
  .neo-feature-row,
  .task-form {
    grid-template-columns: 1fr;
  }

  .neo-status {
    justify-items: start;
  }

  .neo-topbar {
    flex-direction: column;
  }

  .media-vault-panel .media-controls {
    grid-template-columns: 1fr 1fr;
  }

  .glass-command {
    width: calc(100vw - 16px);
    bottom: 8px;
  }
}

@media (max-width: 640px) {
  .neo-shell {
    padding: 0.56rem 0.46rem 6.2rem;
  }

  .neo-menu-grid {
    grid-template-columns: 1fr;
  }

  .menu-actions {
    grid-template-columns: 1fr;
  }

  .opportunity-intel-grid {
    grid-template-columns: 1fr;
  }

  .glass-command {
    grid-template-columns: 1fr auto auto;
    padding: 0.36rem;
  }

  .thought-row {
    grid-template-columns: 72px 1fr;
    font-size: 0.78rem;
  }
}
