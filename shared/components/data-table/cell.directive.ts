import { Directive, TemplateRef, inject, input } from '@angular/core';

/** `<ng-template spCell="name" let-row>` draws the cells of that column. */
@Directive({ selector: 'ng-template[spCell]' })
export class TableCell {
  readonly spCell = input.required<string>();
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
