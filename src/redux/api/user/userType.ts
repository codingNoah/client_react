export interface TUserProfile {
  id: string;
  name: string;
  firstName: string;
  location?: string;
  email: string;
  img?: string; // for profile picture
  hideEmail: boolean;
  phone: string;
  hideNumber: boolean;
  created: string;
  updatedAt: string;
  expertise?: string;
}
