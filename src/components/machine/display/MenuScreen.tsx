import { useState } from 'react';
import { COFFEE_RECIPES, MILK_RECIPES, RECIPES, getRecipe } from '../../../data/recipes';
import type { MachineAction, RecipeId } from '../../../simulation';
import { RecipeIcon } from '../RecipeIcon';
import { ScreenHeader, TabSwitch, screenButton } from './shared';

interface MenuScreenProps {
  selected: RecipeId;
  dispatch: (action: MachineAction) => void;
}

type MenuTab = 'coffee' | 'milk';

export function MenuScreen({ selected, dispatch }: MenuScreenProps) {
  const [tab, setTab] = useState<MenuTab>(getRecipe(selected).kind === 'milk' ? 'milk' : 'coffee');
  const ids = tab === 'coffee' ? COFFEE_RECIPES : MILK_RECIPES;

  return (
    <div className="screen-in flex h-full flex-col gap-[0.55em]">
      <ScreenHeader
        right={
          <TabSwitch
            label="Recipe category"
            value={tab}
            options={[
              { value: 'coffee', label: 'Coffee' },
              { value: 'milk', label: 'Milk' },
            ]}
            onChange={setTab}
          />
        }
      >
        Choose a drink
      </ScreenHeader>
      <ul
        className={`grid flex-1 grid-rows-2 gap-[0.4em] ${tab === 'coffee' ? 'grid-cols-3' : 'grid-cols-2'}`}
        aria-label={tab === 'coffee' ? 'Coffee recipes' : 'LatteCrema milk recipes'}
      >
        {ids.map((id) => (
          <li key={id} className="contents">
            <button
              type="button"
              onClick={() => dispatch({ type: 'selectRecipe', recipeId: id })}
              aria-label={`Select ${RECIPES[id].name}`}
              className={`${screenButton} flex flex-col items-center justify-center gap-[0.25em] border bg-white/[0.04] hover:bg-white/10 ${
                id === selected ? 'border-crema/70' : 'border-white/8'
              }`}
            >
              <RecipeIcon id={id} className="size-[1.9em] text-crema" />
              <span className="text-[0.78em] leading-tight">{RECIPES[id].name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
