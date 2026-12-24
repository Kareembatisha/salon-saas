import { TestBed } from '@angular/core/testing';
import { AccentService } from './accent.service';

describe('AccentService', () => {
  const applied = () => document.documentElement.getAttribute('data-accent');

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('starts on the default when nothing valid is saved', () => {
    localStorage.setItem('sp-accent', 'neon');
    expect(TestBed.inject(AccentService).accent()).toBe('ink');
    expect(applied()).toBe('ink');
  });

  it('applies and remembers a choice', () => {
    TestBed.inject(AccentService).use('teal');
    expect(applied()).toBe('teal');
    expect(localStorage.getItem('sp-accent')).toBe('teal');
  });
});
