import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';

export interface Bar {
  label: string;
  value: number;
  /** Not happened yet, or closed. */
  muted?: boolean;
  /** A word under the column; with it the value shows above, unless the chart hides values. */
  axis?: string;
  past?: boolean;
  current?: boolean;
}

/** Columns scaled to the tallest one. Each bar says its own value to assistive tech and on hover. */
@Component({
  selector: 'sp-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ul class="chart" [class.chart--axis-only]="hideValues()" [class.chart--dense]="bars().length > 16" [attr.aria-label]="label()">
    @for (bar of bars(); track $index) {
      <li [attr.title]="bar.label + ': ' + bar.value" [attr.aria-label]="bar.label + ': ' + bar.value">
        <span class="chart__track">
          @if (bar.axis && !hideValues()) {
            <span class="chart__value" aria-hidden="true">{{ bar.value }}</span>
          }
          <span class="chart__bar" [class.chart__bar--muted]="bar.muted" [class.chart__bar--past]="bar.past" [style.height.%]="height(bar)"></span>
        </span>
        @if (bar.axis) {
          <span class="chart__axis" [class.chart__axis--current]="bar.current" aria-hidden="true">{{ bar.axis }}</span>
        }
      </li>
    }
  </ul>`,
  styleUrl: './bar-chart.scss',
})
export class BarChart {
  readonly bars = input.required<Bar[]>();
  readonly label = input.required<string>();
  readonly hideValues = input(false, { transform: booleanAttribute });
  private readonly max = computed(() => Math.max(1, ...this.bars().map((bar) => bar.value)));

  protected height(bar: Bar): number {
    return Math.max(4, (bar.value / this.max()) * 100);
  }
}
