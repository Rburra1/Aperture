import { useMemo, useState } from 'react';
import { services } from './data/catalog';
import type { Service, ServiceCategory } from './lib/types';
import { ServiceDetail } from './components/ServiceDetail';
import { Dashboard } from './components/Dashboard';
import { BudgetView } from './components/BudgetView';
import { AIAgent } from './components/AIAgent';

const CATEGORIES: (ServiceCategory | 'All')[] = [
  'All',
  'End User Computing',
  'Identity & Access',
  'Infrastructure & Network',
  'GxP Application Support',
  'Lab Systems & Connectivity',
  'Compliance & Validation',
  'Security',
  'Strategic & Project',
];

const tierClass = (tier: Service['tier']) => {
  if (tier.startsWith('Tier 1')) return 'tag tag-tier1';
  if (tier.startsWith('Tier 2')) return 'tag tag-tier2';
  return 'tag tag-tier3';
};

export default function App() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'All'>('All');
  const [selected, setSelected] = useState<Service | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (activeCategory !== 'All' && s.category !== activeCategory) return false;
      if (!q) return true;
      const haystack = [
        s.id,
        s.name,
        s.shortDescription,
        s.description,
        s.category,
        s.owner,
        ...s.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, activeCategory]);

  const totalBudget = useMemo(
    () => services.reduce((sum, s) => sum + s.annualBudget, 0),
    [],
  );

  return (
    <>
      <header className="site-header">
        <div className="shell site-header-inner">
          <div className="brand">
            <span className="brand-mark">
              <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="11" fill="none" stroke="var(--sage)" strokeWidth="1.5" />
                <circle cx="16" cy="16" r="3" fill="var(--sage)" />
              </svg>
            </span>
            Aperture
            <span className="brand-tag">IT · Service Catalog</span>
          </div>
          <nav className="site-nav">
            <a href="#catalog">Catalog</a>
            <a href="#dashboard">Dashboard</a>
            <a href="#budget">Budget</a>
            <a href="#agent">Agent</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="shell">
            <div className="hero-eyebrow">Reference Implementation · Clinical-Stage Biotech</div>
            <h1 className="hero-title">
              The IT department, made <em>navigable</em>.
            </h1>
            <p className="hero-lede">
              A working IT Service Catalog for a regulated biotech: 15 services, ITIL-aligned SLAs,
              Run / Grow / Transform spend categorization, mock real-time dashboards, and an AI
              service-discovery agent that maps stakeholder requests to catalog entries.
            </p>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-value">{services.length}</div>
                <div className="hero-stat-label">Cataloged Services</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">
                  ${(totalBudget / 1000000).toFixed(1)}M
                </div>
                <div className="hero-stat-label">Annualized Spend</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">
                  {services.filter((s) => s.cfrPart11).length}
                </div>
                <div className="hero-stat-label">Part 11 In-Scope</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">
                  {services.filter((s) => s.tier.startsWith('Tier 1')).length}
                </div>
                <div className="hero-stat-label">Tier 1 Critical</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="catalog">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-num">§ 01 — Catalog</div>
                <h2 className="section-title">Cataloged services</h2>
              </div>
              <p className="section-kicker">
                Each entry maps to a defined owner, SLA, request workflow, and Run/Grow/Transform
                classification. GxP-relevant services are flagged.
              </p>
            </div>

            <div className="filter-bar">
              <div className="search">
                <svg
                  className="search-icon"
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, owner, tag, or system…"
                />
              </div>
              <div className="chips">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    className={`chip${activeCategory === c ? ' active' : ''}`}
                    onClick={() => setActiveCategory(c)}
                  >
                    {c === 'All' ? 'All' : c}
                  </button>
                ))}
              </div>
            </div>

            <div className="service-list">
              {filtered.map((s) => (
                <div key={s.id} className="service-row" onClick={() => setSelected(s)}>
                  <div className="service-id">{s.id}</div>
                  <div>
                    <div className="service-row-name">{s.name}</div>
                    <div className="service-row-desc">{s.shortDescription}</div>
                  </div>
                  <div className="service-meta">
                    <span className={tierClass(s.tier)}>{s.tier.split(' — ')[0]}</span>
                    <span className={`tag tag-rgt-${s.rgt}`}>{s.rgt}</span>
                  </div>
                  <div className="row-arrow" aria-hidden="true">→</div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div style={{ padding: '40px 0', color: 'var(--ink-faint)', textAlign: 'center' }}>
                  No services match — try clearing filters.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section" id="dashboard">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-num">§ 02 — Dashboard</div>
                <h2 className="section-title">Operational health</h2>
              </div>
              <p className="section-kicker">
                Live-style metrics across the catalog. Sorted by SLA risk; lowest-compliance
                services surface at the top so issues don't bury themselves.
              </p>
            </div>
            <Dashboard services={services} onServiceClick={setSelected} />
          </div>
        </section>

        <section className="section" id="budget">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-num">§ 03 — Budget</div>
                <h2 className="section-title">Run / Grow / Transform</h2>
              </div>
              <p className="section-kicker">
                IT financial governance categorization — every service in the catalog is classified
                against the Run / Grow / Transform framework so spend can be reviewed by intent
                rather than by line item.
              </p>
            </div>
            <BudgetView services={services} />
          </div>
        </section>

        <section className="section" id="agent">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-num">§ 04 — Agent</div>
                <h2 className="section-title">Service discovery, in plain language</h2>
              </div>
              <p className="section-kicker">
                Most stakeholders don't know which service to request. This agent maps a
                natural-language ask to the relevant catalog entries and drafts a starting ticket.
                Powered by Claude Haiku 4.5 against the full catalog as context.
              </p>
            </div>
            <AIAgent services={services} onServiceClick={setSelected} />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-grid">
            <div>
              <div className="footer-h">About</div>
              <div className="footer-about">
                Aperture is a reference IT Service Catalog for a clinical-stage biotech IT
                operations team. It's a portfolio piece — not a real product, not a real company.
                All companies, ticket counts, SLA percentages, and budget figures are illustrative
                and modeled for plausibility, not accuracy. Service definitions follow ITIL 4
                conventions; financial classification follows the Run / Grow / Transform framework.
              </div>
            </div>
            <div>
              <div className="footer-h">Frameworks</div>
              <ul className="footer-list">
                <li>ITIL 4</li>
                <li>GAMP 5</li>
                <li>FDA 21 CFR Part 11</li>
                <li>Run / Grow / Transform</li>
              </ul>
            </div>
            <div>
              <div className="footer-h">Stack</div>
              <ul className="footer-list">
                <li>React 18 + TypeScript</li>
                <li>Vite</li>
                <li>Vercel Edge Functions</li>
                <li>Anthropic Claude Haiku 4.5</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>Aperture · Reference Implementation · 2026</span>
            <span>Built by Rithvik Burra</span>
          </div>
        </div>
      </footer>

      {selected && <ServiceDetail service={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
