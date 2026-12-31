import type { ImagePickerAsset } from 'expo-image-picker';
import type { Item } from '@/types/item';

export interface ItemFormValues {
  name: string;
  serialNumber: string;
  purchaseDate: string;
  description: string;
  notes: string;
  image: ImagePickerAsset | null;
  /** One of the person's own places, or null for none or a new one. */
  placeId: number | null;
  /** True while a new place is being described; the fields below are only for that. */
  newPlace: boolean;
  locationName: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  } | null;
}

export type SetField = <K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) => void;
export type ItemFormErrors = Partial<Record<'name' | 'serialNumber' | 'purchaseDate' | 'locationName' | 'form', string>>;
export type PlaceOption = NonNullable<Item['location']>;
