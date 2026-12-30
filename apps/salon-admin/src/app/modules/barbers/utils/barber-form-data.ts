import { BarberPayload } from '../model/barber.model';

export function toBarberFormData({ branchId, fullName, phone, image, removeImage }: BarberPayload): FormData {
  const body = new FormData();
  body.append('BranchId', String(branchId));
  body.append('FullName', fullName);
  body.append('Phone', phone);
  if (image) body.append('Image', image, image.name);
  if (removeImage !== undefined) body.append('RemoveImage', String(removeImage && !image));
  return body;
}
