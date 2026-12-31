import { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';

import { getItems } from '@/api/items';
import { createLocation } from '@/api/locations';
import type { Item } from '@/types/item';
import { isoDay, pickedDay } from '@/utils/dates';
import { placeName } from '@/utils/places';
import { createItemWithImage } from '../services/createItemWithImage';
import { submitItemUpdate } from '../services/updateItemWithImage';
import type { ItemFormErrors, ItemFormValues, PlaceOption, SetField } from '../types';

function checkDate(value: string): string | undefined {
  if (!value) return undefined;
  const day = pickedDay(value);
  if (!day || isoDay(day) !== value) return 'Pick a real date.';
  if (value > isoDay(new Date())) return 'This date is still to come.';
  return undefined;
}

/** The person's places, each once, as their items know them. */
function placesOf(items: Item[]): PlaceOption[] {
  const places = new Map<number, PlaceOption>();
  for (const { location } of items) if (location) places.set(location.id, location);
  return [...places.values()].sort((a, b) => placeName(a).localeCompare(placeName(b)));
}

/** Adding an item, or editing the one given. */
export function useItemForm(item?: Item) {
  const [values, setValues] = useState<ItemFormValues>({
    name: item?.name ?? '',
    serialNumber: item?.serial_number ?? '',
    purchaseDate: item?.purchase_date?.slice(0, 10) ?? '',
    description: item?.description ?? '',
    notes: item?.notes ?? '',
    image: null,
    placeId: item?.location_id ?? null,
    newPlace: false,
    locationName: '',
    address: '',
    coordinates: null,
  });
  const [places, setPlaces] = useState<PlaceOption[]>(item?.location ? [item.location] : []);
  const [errors, setErrors] = useState<ItemFormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    // Without the list a new place can still be described, so a failure here stays quiet.
    getItems().then((items) => { if (active) setPlaces(placesOf(items)); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const setField: SetField = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined, form: undefined }));
  };

  /** The id of the chosen place, made first when it is new. */
  const resolvePlace = async (): Promise<number | null> => {
    if (!values.newPlace) return values.placeId;
    const name = values.locationName.trim();
    const address = values.address.trim();
    if (!name) return null;

    const known = places.find((place) => place.name?.trim().toLowerCase() === name.toLowerCase());
    if (known) return known.id;

    const made = await createLocation({
      name,
      description: null,
      address: address || null,
      latitude: values.coordinates?.latitude ?? null,
      longitude: values.coordinates?.longitude ?? null,
    });
    // Kept as chosen, so trying again after another error does not make the place twice.
    setPlaces((previous) => [...previous, made]);
    setValues((previous) => ({ ...previous, placeId: made.id, newPlace: false }));
    return made.id;
  };

  const submit = async (): Promise<boolean> => {
    if (saving) return false;
    const wrong: ItemFormErrors = {
      name: values.name.trim() ? undefined : 'Give the item a name.',
      purchaseDate: checkDate(values.purchaseDate),
    };
    // The server keeps no place without a name.
    if (values.newPlace && !values.locationName.trim() && (values.address.trim() || values.coordinates)) wrong.locationName = 'Give the place a name.';
    const first = wrong.name ?? wrong.locationName ?? wrong.purchaseDate;
    if (first) {
      setErrors({ ...wrong, form: first });
      return false;
    }

    setSaving(true);
    setErrors({});
    let step: 'place' | 'item' = 'place';
    try {
      const placeId = await resolvePlace();
      step = 'item';
      const payload = {
        name: values.name.trim(),
        serial_number: values.serialNumber.trim() || null,
        purchase_date: values.purchaseDate || null,
        description: values.description.trim() || null,
        notes: values.notes.trim() || null,
        image: values.image,
        location_id: placeId,
      };
      if (item) await submitItemUpdate(item.id, payload);
      else await createItemWithImage(payload);
      Toast.show({ type: 'success', text1: item ? 'Changes saved' : `${payload.name} added` });
      return true;
    } catch (error: any) {
      const given: Record<string, string[]> = error?.response?.data?.errors ?? {};
      const next: ItemFormErrors = step === 'place'
        ? { locationName: given.name && 'Someone already uses this place name. Add a word to it, like “Garage, upstairs”.' }
        : { name: given.name?.[0], serialNumber: given.serial_number?.[0], purchaseDate: given.purchase_date?.[0] };
      next.form = Object.values(next).find(Boolean)
        ?? Object.values(given).flat()[0]
        ?? error?.response?.data?.message
        ?? 'This did not save. Check your connection, then try again.';
      setErrors(next);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { values, setField, places, errors, saving, submit };
}
