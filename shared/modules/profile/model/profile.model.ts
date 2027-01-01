export interface Profile {
  id: number;
  fullName: string;
  email: string;
  countryCode: string | null;
  phoneNumber: string | null;
  role: string;
  imageUrl: string | null;
}

export type ProfilePayload = Pick<Profile, 'fullName' | 'email'> & {
  countryCode: string;
  phoneNumber: string;
  image: File | null;
  removeImage: boolean;
};
