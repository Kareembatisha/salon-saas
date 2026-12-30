import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { BookingSlot, BookingSlots } from '../../model/booking.model';
import { salonInstant } from '../../utils/booking-time';

/** Where each part of the day ends, by the hour of the slot's own clock. */
const PARTS = [
  { label: 'BOOKINGS.NEW_MORNING', until: 12 },
  { label: 'BOOKINGS.NEW_AFTERNOON', until: 17 },
  { label: 'BOOKINGS.NEW_EVENING', until: 24 },
];

/** Step 2: today's times, the nearest free one offered first. */
@Component({
  selector: 'app-slot-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule],
  templateUrl: './slot-picker.html',
  styleUrl: './slot-picker.scss',
})
export class SlotPicker {
  readonly data = input.required<BookingSlots>();
  readonly selected = input<string | null>(null);
  readonly picked = output<string>();

  protected readonly when = dateLabels();
  protected readonly time = (slot: { startAt: string }) => this.when.time(salonInstant(slot.startAt));

  protected readonly nearest = computed(() => this.data().slots.find((slot) => slot.isAvailable) ?? null);
  protected readonly wait = computed(() => {
    const nearest = this.nearest();
    return nearest ? Math.max(0, Math.round((Date.parse(salonInstant(nearest.startAt)) - Date.now()) / 60_000)) : 0;
  });
  protected readonly groups = computed(() => {
    // Times past midnight belong to the evening they continue.
    const day = this.data().slots[0]?.startAt.slice(0, 10);
    const partOf = (slot: BookingSlot) => (slot.startAt.slice(0, 10) === day ? PARTS.findIndex((part) => Number(slot.startAt.slice(11, 13)) < part.until) : PARTS.length - 1);
    return PARTS.map((part, index) => ({ label: part.label, slots: this.data().slots.filter((slot) => partOf(slot) === index) })).filter((group) => group.slots.length);
  });
}
