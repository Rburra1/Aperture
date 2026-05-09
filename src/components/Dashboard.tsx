import type { Service } from '../lib/types';

interface Props {
  services: Service[];
  onServiceClick: (service: Service) => void;
}

export function Dashboard({ services, onServiceClick }: Props) {
  // Aggregate fleet-wide metrics from the catalog.
  const totalOpen = services.reduce((sum, s) => sum + s.metrics.openTickets, 0);
  const totalClosed = services.reduce((sum, s) => sum + s.metrics.closedThisMonth, 0);
  const avgCompliance = Math.round(
    services.reduce((sum, s) => sum + s.metrics.slaCompliancePct, 0) / services.length,
  );
  const tier1Count = services.filter((s) => s.tier.startsWith('Tier 1')).length;

  // Sort services by SLA risk (lowest compliance first) for the table view.
  const sorted = [...services].sort(
    (a, b) => a.metrics.slaCompliancePct - b.metrics.slaCompliancePct,
  );

  return (
    <>
      <div className="dash-grid">
        <div className="dash-tile">
          <div className="dash-tile-label">Open Tickets</div>
          <div className="dash-tile-value">{totalOpen}</div>
          <div className="dash-tile-trend down">↑ 12 vs. last week</div>
        </div>
        <div className="dash-tile">
          <div className="dash-tile-label">Closed MTD</div>
          <div className="dash-tile-value">{totalClosed}</div>
          <div className="dash-tile-trend up">↑ 8% vs. prior month</div>
        </div>
        <div className="dash-tile">
          <div className="dash-tile-label">Avg. SLA Compliance</div>
          <div className="dash-tile-value">{avgCompliance}%</div>
          <div className="dash-tile-trend up">↑ 1.2 pts MoM</div>
        </div>
        <div className="dash-tile">
          <div className="dash-tile-label">Tier 1 Services</div>
          <div className="dash-tile-value">{tier1Count}</div>
          <div className="dash-tile-trend">stable</div>
        </div>
      </div>

      <table className="sla-table">
        <thead>
          <tr>
            <th style={{ width: '92px' }}>ID</th>
            <th>Service</th>
            <th style={{ width: '100px' }}>Tier</th>
            <th style={{ width: '90px', textAlign: 'right' }}>Open</th>
            <th style={{ width: '120px', textAlign: 'right' }}>Avg. Resolve (h)</th>
            <th style={{ width: '180px' }}>SLA Compliance</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((s) => {
            const pct = s.metrics.slaCompliancePct;
            const barCls = pct >= 92 ? '' : pct >= 85 ? ' warn' : ' crit';
            return (
              <tr key={s.id} onClick={() => onServiceClick(s)} style={{ cursor: 'pointer' }}>
                <td style={{ fontFamily: 'var(--mono)', color: 'var(--ink-faint)' }}>{s.id}</td>
                <td>{s.name}</td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-muted)' }}>
                  {s.tier.replace('Tier ', 'T').split(' — ')[0]}
                </td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--mono)' }}>
                  {s.metrics.openTickets}
                </td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--mono)' }}>
                  {s.metrics.avgResolutionHours}
                </td>
                <td>
                  <span
                    className={`sla-bar${barCls}`}
                    style={{ width: `${Math.max(8, pct * 1.2)}px` }}
                  />
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{pct}%</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
