import type { RecipeId } from '../../simulation';

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function SmallCup({ x = 0 }: { x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path {...stroke} d="M5 11h9l-1 6.5a2 2 0 0 1-2 1.5H8a2 2 0 0 1-2-1.5z" />
      <path {...stroke} d="M14 12.5h1.2a1.6 1.6 0 0 1 0 3.2H13.6" />
    </g>
  );
}

/** Tiny line icons for the one-touch recipe tiles. */
export function RecipeIcon({ id, className }: { id: RecipeId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {id === 'espresso' && <SmallCup x={2} />}
      {id === 'doppio' && (
        <>
          <SmallCup x={-3} />
          <SmallCup x={6} />
        </>
      )}
      {id === 'coffee' && (
        <>
          <path {...stroke} d="M5 8h11l-1.2 10.5A2 2 0 0 1 12.8 20H8.2a2 2 0 0 1-2-1.5z" />
          <path {...stroke} d="M16 10h1.4a2 2 0 0 1 0 4H15.5" />
          <path {...stroke} d="M9 3.5c-.8 1 .8 1.5 0 2.5M12 3.5c-.8 1 .8 1.5 0 2.5" />
        </>
      )}
      {id === 'longCoffee' && (
        <>
          <path {...stroke} d="M6 4h10v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" />
          <path {...stroke} d="M16 7h1.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H16" />
          <path {...stroke} d="M6 9h10" />
        </>
      )}
      {id === 'americano' && (
        <>
          <path {...stroke} d="M5 7h11v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
          <path {...stroke} d="M16 9.5h1.4a2 2 0 0 1 0 4H16" />
          <path {...stroke} d="M10.5 10.5s-2 2.3-2 3.6a2 2 0 0 0 4 0c0-1.3-2-3.6-2-3.6z" />
        </>
      )}
      {id === 'cappuccino' && (
        <>
          <path {...stroke} d="M4.5 10h13l-1.3 7.6a2 2 0 0 1-2 1.7H7.8a2 2 0 0 1-2-1.7z" />
          <path {...stroke} d="M17.4 11.5h1a1.8 1.8 0 0 1 0 3.6h-1.6" />
          <path {...stroke} d="M5.5 10c.6-2.4 2.6-3.6 5.5-3.6s4.9 1.2 5.5 3.6" />
          <path {...stroke} d="M3 20.5h16" />
        </>
      )}
      {id === 'latteMacchiato' && (
        <>
          <path {...stroke} d="M7 3h10l-1.4 17a1.5 1.5 0 0 1-1.5 1.3H9.9A1.5 1.5 0 0 1 8.4 20z" />
          <path {...stroke} d="M7.5 8.5h9M8 13.5h8" />
        </>
      )}
      {id === 'flatWhite' && (
        <>
          <path {...stroke} d="M4.5 9h13l-1.4 8.7a2 2 0 0 1-2 1.8H7.9a2 2 0 0 1-2-1.8z" />
          <path {...stroke} d="M17.4 11h1a1.8 1.8 0 0 1 0 3.6h-1.4" />
          <path {...stroke} d="M8.5 12.2c1.2.9 3.8.9 5 0M11 11v3" />
        </>
      )}
      {id === 'cortado' && (
        <>
          <path {...stroke} d="M7 7h10l-1 11.5a2 2 0 0 1-2 1.8h-4a2 2 0 0 1-2-1.8z" />
          <path {...stroke} d="M7.4 12.5h9.2" />
        </>
      )}
      {id === 'hotWater' && (
        <>
          <path {...stroke} d="M12 4s-5 5.6-5 9.2a5 5 0 0 0 10 0C17 9.6 12 4 12 4z" />
          <path {...stroke} d="M9.8 14.2a2.3 2.3 0 0 0 2.2 2.1" />
        </>
      )}
    </svg>
  );
}
