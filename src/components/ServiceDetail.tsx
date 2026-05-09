import { useEffect } from 'react';
import type { Service } from '../lib/types';

interface Props {
  service: Service;
  onClose: () => void;
}

const formatUSD = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

const tierClass = (tier: Service['tier']) => {
  if (tier.startsWith('Tier 1')) return 'tag tag-tier1';
  if (tier.startsWith('Tier 2')) return 'tag tag-tier2';
  return 'tag tag-tier3';
};

export function ServiceDetail({ service, onClose }: Props) {
  // Lock body scroll while the detail panel is open and support Escape to close.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="detail-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="detail-panel" role="dialog" aria-modal="true">
        <div className="detail-header">
          <div>
            <div className="detail-id">{service.id} · {service.category}</div>
            <h2 className="detail-title">{service.name}</h2>
            <div className="detail-tags">
              <span className={tierClass(service.tier)}>{service.tier}</span>
              <span className={`tag tag-rgt-${service.rgt}`}>{service.rgt}</span>
              {service.gxp && <span className="tag tag-gxp">GxP</span>}
              {service.cfrPart11 && <span className="tag tag-gxp">21 CFR Part 11</span>}
            </div>
          </div>
          <button type="button" className="detail-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <section className="detail-section">
          <div className="detail-section-label">Description</div>
          <p className="detail-description">{service.description}</p>
        </section>

        <section className="detail-section">
          <div className="detail-section-label">Service Level Agreement</div>
          <div className="sla-grid">
            <div className="sla-cell">
              <div className="sla-cell-label">Response Time</div>
              <div className="sla-cell-value">{service.sla.responseTime}</div>
            </div>
            <div className="sla-cell">
              <div className="sla-cell-label">Resolution Time</div>
              <div className="sla-cell-value">{service.sla.resolutionTime}</div>
            </div>
            <div className="sla-cell">
              <div className="sla-cell-label">Coverage Hours</div>
              <div className="sla-cell-value">{service.sla.hours}</div>
            </div>
            <div className="sla-cell">
              <div className="sla-cell-label">SLA Target</div>
              <div className="sla-cell-value">{service.sla.target}</div>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <div className="detail-section-label">Request Workflow</div>
          {service.requestFlow.map((step) => (
            <div key={step.step} className="flow-step">
              <div className="flow-step-num">{step.step.toString().padStart(2, '0')}</div>
              <div>
                <div className="flow-step-title">{step.title}</div>
                <div className="flow-step-desc">{step.description}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="detail-section">
          <div className="detail-section-label">Ownership & Governance</div>
          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <div className="sla-cell-label">Service Owner</div>
              <div className="sla-cell-value">{service.owner}</div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">Owner Contact</div>
              <div className="sla-cell-value" style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>
                {service.ownerEmail}
              </div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">Annual Budget</div>
              <div className="sla-cell-value">{formatUSD(service.annualBudget)}</div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">Run / Grow / Transform</div>
              <div className="sla-cell-value">{service.rgt}</div>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <div className="detail-section-label">Current-Month Performance</div>
          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <div className="sla-cell-label">Open Tickets</div>
              <div className="sla-cell-value">{service.metrics.openTickets}</div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">Closed (MTD)</div>
              <div className="sla-cell-value">{service.metrics.closedThisMonth}</div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">SLA Compliance</div>
              <div className="sla-cell-value">{service.metrics.slaCompliancePct}%</div>
            </div>
            <div className="detail-meta-item">
              <div className="sla-cell-label">Avg. Resolution</div>
              <div className="sla-cell-value">{service.metrics.avgResolutionHours} hrs</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
