import { FormSheetPlaceholderScreen } from '@/features/shell/screens/route-placeholder-screen';

/** Skeleton for `/transactions/new?kind=expense|income|transfer|adjustment`. */
export default function NewTransactionRoute() {
  return <FormSheetPlaceholderScreen titleKey="routes.transactionsNew" />;
}
