import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

/** A full-width bar of this height, or [width, height]. */
export type SkeletonLine = string | readonly [width: string, height?: string];

/**
 * The placeholder bars of a block that is loading. Sits on the block itself, so the block keeps its
 * own layout: `<div class="sp-card" [spSkeleton]="[['12rem', '1.5rem'], '0.75rem']"></div>`.
 */
@Component({
  selector: '[spSkeleton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule],
  template: `
    @for (line of spSkeleton(); track $index) {
      @if (isHeight(line)) {
        <p-skeleton [height]="line" />
      } @else {
        <p-skeleton [width]="line[0]" [height]="line[1] ?? '1rem'" />
      }
    }
  `,
})
export class Skeleton {
  readonly spSkeleton = input.required<readonly SkeletonLine[]>();

  protected isHeight(line: SkeletonLine): line is string {
    return typeof line === 'string';
  }
}
