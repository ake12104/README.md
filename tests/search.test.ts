import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/core/catalog';
import { searchFoods } from '../src/core/foods';

const names = (q: string) => searchFoods([], CATALOG, q, 5).map((h) => h.name);

describe('searchFoods (Suche beim Tippen)', () => {
  it('findet Präfixe und Teilwörter', () => {
    expect(names('mozz')[0]).toMatch(/Mozzarella/);
    expect(names('sky')[0]).toMatch(/Skyr/);
    expect(names('haferfl')[0]).toMatch(/Hafer/);
    expect(names('hähnchen')[0]).toMatch(/Hähnchen/);
  });
  it('verzeiht Tippfehler', () => {
    expect(names('mozarella')[0]).toMatch(/Mozzarella/);
  });
});
