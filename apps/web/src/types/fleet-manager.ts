export interface IFleetManager {
  id: number;
  fullName: string;
  email: string;
  password?: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface ICreateFleetManager {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  role: string;
  isActive?: boolean;
}

export interface IUpdateFleetManager extends Partial<ICreateFleetManager> {
  id: number;
}