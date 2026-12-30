import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FeedbackHost } from '@shared/components/feedback-host/feedback-host';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, FeedbackHost],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
