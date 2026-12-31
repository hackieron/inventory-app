import { router } from 'expo-router';

import ItemForm from '@/features/items/components/ItemForm';

export default function CreateItemScreen() {
  const close = () => (router.canGoBack() ? router.back() : router.replace('/app/tabs/items'));
  return <ItemForm onClose={close} onSaved={close} />;
}
