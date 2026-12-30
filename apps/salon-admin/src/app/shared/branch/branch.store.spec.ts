import { TestBed } from '@angular/core/testing';
import { MOCK_BRANCHES } from '../../mock/branches.mock';
import { BranchStore } from './branch.store';

describe('BranchStore', () => {
  beforeEach(() => localStorage.clear());

  function store() {
    const branches = TestBed.inject(BranchStore);
    branches.load(MOCK_BRANCHES);
    return branches;
  }

  it('starts on all branches and remembers a choice', () => {
    const branches = store();
    expect(branches.selectedId()).toBeNull();
    branches.select(MOCK_BRANCHES[1].id);
    expect(branches.selected()).toBe(MOCK_BRANCHES[1]);
    expect(localStorage.getItem('sp-branch')).toBe(String(MOCK_BRANCHES[1].id));
  });

  it('falls back to all branches when the saved one is gone', () => {
    localStorage.setItem('sp-branch', '99');
    expect(store().selectedId()).toBeNull();
  });
});
