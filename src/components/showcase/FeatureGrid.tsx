import { FEATURES } from '../../data/features';
import type { Feature } from '../../data/features';
import { Container, Pill, SectionHeading } from './ui';

export function FeatureGrid({ onTry }: { onTry: (feature: Feature) => void }) {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-t border-oat-line">
      <Container className="py-20 lg:py-28">
        <SectionHeading
          tag="Features"
          title="Built around the way you brew"
          titleId="features-title"
          intro="Every card is wired to the machine above. Pick one and it powers up, spotlights the right control and sets it for you."
        />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[10px] border border-oat-line bg-oat-line sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <li key={f.id} className="group relative flex min-h-[290px] flex-col bg-oat p-7 transition-colors hover:bg-paper">
              <Pill className="self-start !text-[11px]">{f.tag}</Pill>
              <h3 className="mt-10 text-[1.6rem] leading-[1.05] tracking-[-0.03em]">{f.title}</h3>
              <p className="mt-3 mb-6 text-[15px] leading-[1.4] text-ink-soft">{f.description}</p>
              <button
                type="button"
                onClick={() => onTry(f)}
                className="mt-auto self-start text-[15px] text-brand after:absolute after:inset-0 after:content-['']"
              >
                {f.cta} <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </button>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
