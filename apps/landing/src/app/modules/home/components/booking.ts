import { Component } from '@angular/core';
import { BOOKING } from '../../../content/landing.content';
import { Icon } from '../../../shared/icon';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-booking',
  imports: [Icon, Reveal],
  templateUrl: './booking.html',
  styleUrl: './booking.scss',
})
export class Booking {
  protected readonly t = BOOKING;
}
