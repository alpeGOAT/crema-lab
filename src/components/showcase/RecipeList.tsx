import { MILK_RECIPES, RECIPES, RECIPE_ORDER } from '../../data/recipes';
import { Fragment } from 'react';
import { AROMA_LEVELS } from '../../simulation';
import type { RecipeId } from '../../simulation';
import { RecipeIcon } from '../machine/RecipeIcon';
import { Container, Pill, SectionHeading } from './ui';

export function RecipeList({ selected, onSelect }: { selected: RecipeId; onSelect: (id: RecipeId) => void }) {
  return (
    <section id="recipes" aria-labelledby="recipes-title" className="scroll-mt-20 border-t border-oat-line">
      <Container className="py-20 lg:py-28">
        <SectionHeading
          tag="One-touch recipes"
          title="Ten drinks, one tap each"
          titleId="recipes-title"
          intro="Six black coffees and four LatteCrema milk drinks. Each preset loads sensible coffee, water and milk defaults you can still fine-tune on the display."
        />
        <ul className="mt-14 border-t border-ink">
          {RECIPE_ORDER.map((id) => {
            const r = RECIPES[id];
            const isSelected = id === selected;
            const firstMilk = id === MILK_RECIPES[0];
            return (
              <Fragment key={id}>
              {firstMilk && (
                <li className="border-b border-oat-line pt-12 pb-4">
                  <Pill>LatteCrema Hot · milk drinks</Pill>
                </li>
              )}
              <li
                className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 border-b border-oat-line py-6 transition-colors hover:bg-paper md:grid-cols-[auto_minmax(0,14rem)_1fr_9rem_9rem_auto] md:gap-x-8"
              >
                <RecipeIcon id={id} className="size-9 text-ink" />
                <h3 className="text-[1.75rem] leading-none tracking-[-0.03em]">{r.name}</h3>
                <p className="col-span-3 col-start-2 row-start-2 text-[15px] text-ink-soft md:col-span-1 md:col-start-auto md:row-start-auto">
                  {r.tagline}
                </p>
                <div className="hidden items-center gap-1 md:flex" aria-label={r.supportsAroma ? `Default aroma ${r.defaultAroma} of 5` : 'No coffee'}>
                  {r.supportsAroma ? (
                    AROMA_LEVELS.map((l) => (
                      <span
                        key={l}
                        className={`h-3.5 w-2.5 rounded-[50%] ${l <= r.defaultAroma ? 'bg-ink' : 'border border-oat-line'}`}
                      />
                    ))
                  ) : (
                    <span className="font-mono text-[12px] text-muted uppercase">water only</span>
                  )}
                </div>
                <span className="hidden font-mono text-[14px] text-ink-soft md:block">
                  {r.milk ? `${r.defaultWaterMl} + ${r.milk.defaultMl} ml` : `${r.defaultWaterMl} ml`}
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-label={`Select ${r.name} on the machine`}
                  className={`col-start-3 row-start-1 w-28 rounded-[6px] px-4 py-2.5 text-[15px] leading-none transition-colors after:absolute after:inset-0 after:content-[''] md:col-start-auto md:row-start-auto ${
                    isSelected ? 'bg-brand text-oat' : 'border border-ink/70 group-hover:bg-ink group-hover:text-oat'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </button>
              </li>
              </Fragment>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
