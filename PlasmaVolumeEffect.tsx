.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.95fr);
  gap: 1rem;
  margin-top: 1.5rem;
}
.dashboard-left,
.dashboard-right {
  display: grid;
  gap: 1rem;
}
.overview-panel .panel-title,
.report-panel .panel-title,
.assistant-panel .panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.overview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1rem;
}
.core-hud {
  display: grid;
  gap: 1rem;
}
.core-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(120px, 1fr));
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.core-summary div {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.core-summary strong {
  font-size: 1.05rem;
}
.dashboard-panels {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}
.report-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1rem;
  margin-top: 1rem;
}
.report-card {
  padding: 1rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.settings-container {
  position: fixed;
  right: 12px;
  top: 84px;
  z-index: 50;
}
.dashboard-footer {
  margin-top: 2rem;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.dashboard-footer button {
  margin-left: auto;
}
.task-list {
  margin-top: 1rem;
  display: grid;
  gap: 0.8rem;
}
.task {
  padding: 0.9rem 1rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
}
.task small {
  color: #94a7ce;
}
.task button {
  min-width: 92px;
}
.hero-actions button.listening {
  background: rgba(116, 130, 255, 0.2);
  border-color: #8a9bff;
}
@media (max-width: 1024px) {
  .dashboard-grid,
  .dashboard-panels,
  .report-grid,
  .core-summary {
    grid-template-columns: 1fr;
  }
  .settings-container {
    position: fixed;
    right: 0;
    left: 0;
    bottom: 0;
    top: auto;
    padding: 0 12px 12px;
  }
}
@media (max-width: 720px) {
  .topbar { flex-direction: column; align-items: flex-start; gap: 0.75rem; }
  .hero-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .panel { padding: 1rem; }
  .settings-panel { width: 100%; border-radius: 16px 16px 0 0; }
}
