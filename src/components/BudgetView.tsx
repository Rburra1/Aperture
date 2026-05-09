import type { Service, RunGrowTransform } from '../lib/types';

interface Props {
  services: Service[];
}

const formatUSD = (n: number) =>
  n >= 1000000
    ? `$${(n / 1000000).toFixed(2)}M`
    : `$${(n / 1000).toFixed(0)}K`;

const COPY: Record<RunGrowTransform, { label: string; blurb: string; cls: string }> = {
  Run: {
    label: 'Run',
    blurb: 'Keep-the-lights-on operational spend. Predictable, repeatable, and the floor of IT capacity.',
    cls: 'rgt-card run',
  },
  Grow: {
    label: 'Grow',
    blurb: 'Scaling existing capability to support business growth — more users, more data, more locations.',
    cls: 'rgt-card grow',
  },
  Transform: {
    label: 'Transform',
    blurb: 'New capability that changes what the business can do. Strategic, board-visible, capital-efficient.',
    cls: 'rgt-card transform',
  },
};

export function BudgetView({ services }: Props) {
  const totals: Record<RunGrowTransform, { amount: number; services: Service[] }> = {
    Run: { amount: 0, services: [] },
    Grow: { amount: 0, services: [] },
    Transform: { amount: 0, services: [] },
  };

  for (const s of services) {
    totals[s.rgt].amount += s.annualBudget;
    totals[s.rgt].services.push(s);
  }

  const grandTotal = totals.Run.amount + totals.Grow.amount + totals.Transform.amount;

  return (
    <div className="rgt-grid">
      {(['Run', 'Grow', 'Transform'] as RunGrowTransform[]).map((bucket) => {
        const data = totals[bucket];
        const pct = grandTotal === 0 ? 0 : (data.amount / grandTotal) * 100;
        const meta = COPY[bucket];
        return (
          <div key={bucket} className={meta.cls}>
            <div className="rgt-label">{meta.label}</div>
            <div className="rgt-amount">{formatUSD(data.amount)}</div>
            <div className="rgt-pct">
              {pct.toFixed(1)}% of IT spend · {data.services.length} services
            </div>
            <p
              style={{
                fontSize: 13,
                color: 'var(--ink-muted)',
                lineHeight: 1.5,
                marginBottom: 18,
              }}
            >
              {meta.blurb}
            </p>
            <div className="rgt-services-label">Services in bucket</div>
            <div className="rgt-services">
              {data.services.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span>
                    <span style={{ fontFamily: 'var(--mono)', color: 'var(--ink-faint)', marginRight: 8 }}>
                      {s.id}
                    </span>
                    {s.name}
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>
                    {formatUSD(s.annualBudget)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
