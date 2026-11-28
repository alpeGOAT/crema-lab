import { Logo } from './SiteHeader';
import { RevealHeading } from './RevealHeading';
import { Container } from './ui';

const SPECS = [
  { value: '1.9', unit: 'L', label: 'Removable water tank' },
  { value: '250', unit: 'g', label: 'Bean hopper' },
  { value: '3.5', unit: '"', label: 'Full-touch TFT display' },
  { value: '5', unit: '', label: 'Aroma levels · 7–14 g' },
  { value: '10', unit: '', label: 'One-touch recipes' },
  { value: '3', unit: '', label: 'LatteCrema foam levels' },
];

export function SpecsBand() {
  return (
    <section id="specs" aria-labelledby="specs-title" className="bg-ink text-oat">
      <Container className="py-20 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealHeading
            id="specs-title"
            lines={['By the numbers']}
            className="text-[clamp(2rem,3.6vw,3.25rem)] leading-[0.95] font-medium tracking-[-0.04em]"
          />
          <p className="font-mono text-[11px] tracking-[0.1em] text-oat/50 uppercase">
            Coffee · water · LatteCrema Hot milk system
          </p>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-oat/15 pt-10 md:grid-cols-3 lg:grid-cols-6">
          {SPECS.map((s) => (
            <div key={s.label}>
              <dd className="text-[clamp(3rem,4.6vw,4.5rem)] leading-none font-medium tracking-[-0.05em]">
                {s.value}
                <span className="text-oat/45">{s.unit}</span>
              </dd>
              <dt className="mt-3 font-mono text-[11px] tracking-[0.08em] text-oat/60 uppercase">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-oat-line">
      <Container className="flex flex-col items-start gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <Logo />
        <p className="max-w-xl text-[14px] leading-[1.4] text-muted md:translate-y-[3px]">
          An independent, fan-made product simulation inspired by the De’Longhi Magnifica Plus (ECAM320.70 /
          ECAM322.70). Not affiliated with or endorsed by De’Longhi.
        </p>
      </Container>
    </footer>
  );
}
