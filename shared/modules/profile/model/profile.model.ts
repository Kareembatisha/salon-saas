export interface Profile {
  id: number;
  fullName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  role: string;
  imageUrl: string | null;
}

export type ProfilePayload = Pick<Profile, 'fullName' | 'email' | 'countryCode' | 'phoneNumber'> & {
  image: File | null;
  removeImage: boolean;
};
