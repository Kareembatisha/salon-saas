import { Signal, computed, inject } from '@angular/core';
import { LanguageService } from '@shared/core/i18n/language.service';
import { SelectOption } from '@shared/components/select-field/select-field';
import { BranchStore } from './branch.store';

/** The user's own branches, named in the current language. Call in an injection context. */
export function branchOptions(): Signal<SelectOption[]> {
  const branches = inject(BranchStore);
  const languages = inject(LanguageService);
  return computed(() => branches.branches().map(({ id, name }) => ({ value: id, label: name[languages.language()] })));
}
