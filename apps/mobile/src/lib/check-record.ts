import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import {
  buildCheckRecordHtml,
  getCheckRecordFileName,
  type CheckRecordLabels,
  type VatHistoryEntry,
} from '@vat-check/shared';

type ExportOptions = {
  checkedAt: string;
  labels: CheckRecordLabels;
  language: string;
  requestDate: string;
};

/** Printing to a file needs the native modules, so the web preview has no export. */
export const canExportCheckRecord = Platform.OS === 'ios' || Platform.OS === 'android';

export async function exportCheckRecord(record: VatHistoryEntry, options: ExportOptions) {
  const { uri } = await Print.printToFileAsync({ html: buildCheckRecordHtml({ record, ...options }) });

  // The printer names files with a random id; people file these by name.
  const target = new File(Paths.cache, getCheckRecordFileName(record));

  if (target.exists) {
    target.delete();
  }

  new File(uri).move(target);

  await Sharing.shareAsync(target.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
