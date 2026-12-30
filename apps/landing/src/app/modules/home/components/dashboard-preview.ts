import { Component } from '@angular/core';
import { DASHBOARD } from '../../../content/landing.content';
import { Icon } from '../../../shared/icon';
import { Reveal } from '../../../shared/reveal';
import { ScrollProgress } from '../../../shared/scroll-effects';

@Component({
  selector: 'app-dashboard-preview',
  imports: [Icon, Reveal, ScrollProgress],
  templateUrl: './dashboard-preview.html',
  styleUrl: './dashboard-preview.scss',
})
export class DashboardPreview {
  protected readonly t = DASHBOARD;
}
