import { useLedger } from '@/lib/finance/ledger-context';

/** Mutation commands for the categories feature. */
export function useCategoryCommands() {
  const { saveCategory, updateCategory, archiveCategory, unarchiveCategory } =
    useLedger();

  return {
    saveCategory,
    updateCategory,
    archiveCategory,
    unarchiveCategory,
  };
}
