import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ShoppingListModal } from './ShoppingListModal';
import type { Recipe } from '../types';

const makeRecipe = (id: string, ingredient: string): Recipe => ({
  id,
  name: `Recipe ${id}`,
  emoji: '🍅',
  ingredients: [ingredient],
  steps: [],
  time: 10,
  tags: [],
  requiredIngredients: [ingredient],
  isAI: false,
  isPublic: false,
});

const storageKeyFor = (recipeId: string) => `kdj-shop-${recipeId}`;

const isRowChecked = (ingredientName: string) =>
  screen.getByText(ingredientName).closest('.shop-row')?.classList.contains('checked');

const renderModal = (recipe: Recipe, open = true) =>
  render(<ShoppingListModal open={open} onClose={() => {}} recipe={recipe} fridge={[]} lang="en" />);

describe('ShoppingListModal – saved ticks', () => {
  beforeEach(() => localStorage.clear());

  it('shows ingredients ticked in a previous session', () => {
    localStorage.setItem(storageKeyFor('r1'), JSON.stringify(['tomato']));
    renderModal(makeRecipe('r1', 'tomato'));
    expect(isRowChecked('tomato')).toBe(true);
  });

  it('loads the ticks of the new recipe when the recipe changes', () => {
    localStorage.setItem(storageKeyFor('r2'), JSON.stringify(['basil']));
    const { rerender } = renderModal(makeRecipe('r1', 'basil'));
    expect(isRowChecked('basil')).toBe(false);

    rerender(<ShoppingListModal open onClose={() => {}} recipe={makeRecipe('r2', 'basil')} fridge={[]} lang="en" />);
    expect(isRowChecked('basil')).toBe(true);
  });

  it('reloads the saved ticks when the modal is reopened', () => {
    const recipe = makeRecipe('r1', 'garlic');
    const { rerender } = renderModal(recipe, false);

    localStorage.setItem(storageKeyFor('r1'), JSON.stringify(['garlic']));
    rerender(<ShoppingListModal open onClose={() => {}} recipe={recipe} fridge={[]} lang="en" />);
    expect(isRowChecked('garlic')).toBe(true);
  });
});
