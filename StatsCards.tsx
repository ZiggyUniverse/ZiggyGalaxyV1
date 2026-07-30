import React from "react";

interface ProfitChartProps {
    state: any;
}

export default function ProfitChart({ state }: ProfitChartProps) {
    const balance = Number(state?.balanceGBP || 0).toFixed(2);
    const earnings = Number(state?.dailyEarnings || 0).toFixed(2);
    const trend = state?.dailyTarget ? Number((state?.dailyEarnings ?? 0) / Math.max(state?.dailyTarget ?? 1, 1) * 100).toFixed(0) : '0';

    return (
        <section className="panel profit-panel">
            <div className="panel-title">
                <div>
                    <h2>📈 Profit Chart</h2>
                    <span>Revenue velocity and performance</span>
                </div>
                <div className="badge">LIVE</div>
            </div>

            <div className="profit-summary">
                <div>
                    <span>Balance</span>
                    <strong>£{balance}</strong>
                </div>
                <div>
                    <span>Daily earnings</span>
                    <strong>£{earnings}</strong>
                </div>
                <div>
                    <span>Target progress</span>
                    <strong>{trend}%</strong>
                </div>
            </div>

            <div className="profit-chart-placeholder">
                <div className="bar-row">
                    <div className="bar-label">Revenue</div>
                    <div className="bar-fill" style={{ width: `${Math.min(Number(trend), 100)}%` }} />
                </div>
                <div className="bar-row">
                    <div className="bar-label">Growth</div>
                    <div className="bar-fill" style={{ width: `${Math.min(Number(trend) * 0.9, 100)}%` }} />
                </div>
                <div className="bar-row">
                    <div className="bar-label">Forecast</div>
                    <div className="bar-fill" style={{ width: `${Math.min(Number(trend) * 1.1, 100)}%` }} />
                </div>
            </div>
        </section>
    );
}



