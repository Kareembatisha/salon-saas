import { Injectable, inject } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { Profile, ProfilePayload } from '@shared/modules/profile/model/profile.model';
import { ProfileRepository } from '@shared/modules/profile/repository/profile.repository';

@Injectable({ providedIn: 'root' })
export class ProfileMockRepository implements ProfileRepository {
  private readonly auth = inject(AuthService);
  private saved: Partial<Profile> = {};

  get() {
    const user = this.auth.user()!;
    return reply<Profile>({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      countryCode: '+20',
      phoneNumber: '01000000031',
      role: this.auth.role() ?? '',
      imageUrl: user.imageUrl,
      ...this.saved,
    });
  }

  update(payload: ProfilePayload) {
    const { image, removeImage, ...details } = payload;
    const imageUrl = image ? URL.createObjectURL(image) : removeImage ? null : this.saved.imageUrl;
    this.saved = { ...details, ...(imageUrl !== undefined && { imageUrl }) };
    return reply(null);
  }
}
