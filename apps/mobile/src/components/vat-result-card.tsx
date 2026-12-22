import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { splitAddressLines, type VatHistoryEntry } from '@vat-check/shared';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { cardShadow, Fonts, Radius, Spacing } from '@/constants/theme';
import { useRequester } from '@/context/requester-context';
import { canExportCheckRecord, exportCheckRecord } from '@/lib/check-record';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

const COPIED_FEEDBACK_MS = 1600;

type CopyableField = 'address' | 'company' | 'consultation' | 'vatNumber';

type VatResultCardProps = {
  /** Stored records say so, so an old verdict never reads as a fresh one. */
  isSaved?: boolean;
  result: VatHistoryEntry;
};

export function VatResultCard({ isSaved = false, result }: VatResultCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { formatDate, formatDateTime, language, proof, t } = useI18n();
  const { requesterVatNumber } = useRequester();
  const [isExporting, setIsExporting] = useState(false);
  const [copiedField, setCopiedField] = useState<CopyableField | null>(null);
  const accentColor = result.valid ? theme.success : theme.danger;
  const statusLabel = result.valid ? t.validLabel : t.invalidLabel;
  const addressLines = splitAddressLines(result.address);

  // A rejected own number deserves a pointer whatever the verdict was. The other
  // two only matter for a number someone is about to invoice.
  const proofNote =
    result.consultationStatus === 'requester_invalid'
      ? { opensSettings: true, text: proof.requesterRejected }
      : !result.valid || isSaved
        ? null
        : result.consultationStatus === 'unavailable'
          ? { opensSettings: false, text: proof.consultationUnavailable }
          : !result.consultationStatus && !requesterVatNumber
            ? { opensSettings: true, text: proof.setupPrompt }
            : null;

  useEffect(() => {
    if (!copiedField) {
      return;
    }

    const timeout = setTimeout(() => setCopiedField(null), COPIED_FEEDBACK_MS);

    return () => clearTimeout(timeout);
  }, [copiedField]);

  async function copyField(field: CopyableField, value: string) {
    await Clipboard.setStringAsync(value);
    setCopiedField(field);
  }

  async function handleShare() {
    const lines = [
      `${result.formattedVatNumber} — ${statusLabel}`,
      result.companyName ? `${t.companyLabel}: ${result.companyName}` : null,
      addressLines.length ? `${t.addressLabel}: ${addressLines.join(', ')}` : null,
      `${t.lastCheckedLabel}: ${formatDateTime(result.lookedUpAt)}`,
      result.consultationNumber ? `${proof.consultationLabel}: ${result.consultationNumber}` : null,
      `${t.sourceLabel}: EU VIES`,
    ].filter(Boolean);

    await Share.share({ message: lines.join('\n') });
  }

  async function handleExport() {
    setIsExporting(true);

    try {
      await exportCheckRecord(result, {
        checkedAt: formatDateTime(result.lookedUpAt),
        labels: {
          address: t.addressLabel,
          checkedAt: t.lastCheckedLabel,
          company: t.companyLabel,
          consultationNumber: proof.consultationLabel,
          footnote: proof.pdfFootnote,
          notReturned: t.emptyValueLabel,
          requestDate: t.requestDateLabel,
          requester: proof.requesterLabel,
          source: t.sourceLabel,
          title: proof.pdfTitle,
          vatNumber: t.vatLabel,
          verdict: statusLabel,
        },
        language,
        requestDate: formatDate(result.requestDate),
      });
    } catch {
      Alert.alert(proof.pdfErrorTitle, proof.pdfErrorBody);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <Animated.View entering={FadeInDown.duration(360).springify().damping(18)}>
      <ThemedView
        type="backgroundElement"
        style={[styles.card, { borderColor: theme.border }, cardShadow(theme.shadow)]}>
        <View style={[styles.topBand, { backgroundColor: theme.accent }]} />
        <View style={styles.header}>
          <PressableScale
            accessibilityLabel={t.copyAccessibilityLabel.replace('{label}', result.formattedVatNumber)}
            accessibilityRole="button"
            onPress={() => void copyField('vatNumber', result.formattedVatNumber)}
            scaleTo={0.98}
            style={styles.headerCopy}>
            <ThemedText type="caption" themeColor="textTertiary">
              {isSaved ? t.savedResultLabel : t.sourceLabel} · EU VIES
            </ThemedText>
            <View style={styles.vatNumberRow}>
              <ThemedText
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                numberOfLines={1}
                style={[styles.vatNumberText, { color: theme.text }]}>
                {result.formattedVatNumber}
              </ThemedText>
              <Icon
                name={copiedField === 'vatNumber' ? 'check' : 'copy'}
                size={14}
                themeColor={copiedField === 'vatNumber' ? 'success' : 'textTertiary'}
              />
            </View>
          </PressableScale>
          <View style={[styles.stamp, { borderColor: accentColor }]}>
            <ThemedText style={[styles.stampText, { color: accentColor }]}>{statusLabel}</ThemedText>
          </View>
        </View>

        <Divider color={theme.border} />

        <View style={styles.body}>
          <DetailRow
            copiedLabel={t.copiedLabel}
            copyAccessibilityLabel={t.copyAccessibilityLabel}
            isCopied={copiedField === 'company'}
            label={t.companyLabel}
            muted={!result.companyName}
            onCopy={result.companyName ? () => void copyField('company', result.companyName ?? '') : undefined}
            value={result.companyName ?? t.emptyValueLabel}
          />
          <Divider color={theme.border} />
          <DetailRow
            copiedLabel={t.copiedLabel}
            copyAccessibilityLabel={t.copyAccessibilityLabel}
            isCopied={copiedField === 'address'}
            label={t.addressLabel}
            muted={!addressLines.length}
            onCopy={
              addressLines.length ? () => void copyField('address', addressLines.join('\n')) : undefined
            }
            value={addressLines.length ? addressLines.join('\n') : t.emptyValueLabel}
          />
          {result.consultationNumber ? (
            <>
              <Divider color={theme.border} />
              <DetailRow
                copiedLabel={t.copiedLabel}
                copyAccessibilityLabel={t.copyAccessibilityLabel}
                isCopied={copiedField === 'consultation'}
                label={proof.consultationLabel}
                onCopy={() => void copyField('consultation', result.consultationNumber ?? '')}
                value={result.consultationNumber}
              />
            </>
          ) : proofNote ? (
            <>
              <Divider color={theme.border} />
              <PressableScale
                accessibilityRole="button"
                disabled={!proofNote.opensSettings}
                onPress={() => router.push('/settings')}
                scaleTo={0.99}
                style={styles.proofNote}>
                <Icon name="shield" size={16} themeColor={proofNote.opensSettings ? 'accent' : 'textTertiary'} />
                <ThemedText
                  type="small"
                  themeColor={proofNote.opensSettings ? 'accent' : 'textSecondary'}
                  style={styles.proofNoteText}>
                  {proofNote.text}
                </ThemedText>
                {proofNote.opensSettings ? <Icon name="chevron-right" size={14} themeColor="accent" /> : null}
              </PressableScale>
            </>
          ) : null}
          <Divider color={theme.border} />
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <ThemedText type="caption" themeColor="textTertiary">
                {t.lastCheckedLabel}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatDateTime(result.lookedUpAt)}
              </ThemedText>
            </View>
            {canExportCheckRecord ? (
              <PressableScale
                accessibilityLabel={proof.pdfButton}
                accessibilityRole="button"
                disabled={isExporting}
                onPress={() => void handleExport()}
                scaleTo={0.94}
                style={[styles.pdfButton, { borderColor: theme.borderStrong }]}>
                {isExporting ? (
                  <ActivityIndicator color={theme.accent} size="small" />
                ) : (
                  <Icon name="file-text" size={16} themeColor="accent" />
                )}
                <ThemedText type="smallBold" themeColor="accent">
                  PDF
                </ThemedText>
              </PressableScale>
            ) : null}
            <PressableScale
              accessibilityLabel={t.shareLabel}
              accessibilityRole="button"
              onPress={handleShare}
              scaleTo={0.9}
              style={[styles.shareButton, { borderColor: theme.borderStrong }]}>
              <Icon name="share" size={16} themeColor="accent" />
            </PressableScale>
          </View>
        </View>
      </ThemedView>
    </Animated.View>
  );
}

type DetailRowProps = {
  copiedLabel: string;
  copyAccessibilityLabel: string;
  isCopied: boolean;
  label: string;
  muted?: boolean;
  /** Omitted when the member state returned nothing worth copying. */
  onCopy?: () => void;
  value: string;
};

function DetailRow({
  copiedLabel,
  copyAccessibilityLabel,
  isCopied,
  label,
  muted,
  onCopy,
  value,
}: DetailRowProps) {
  const body = (
    <>
      <View style={styles.detailLabelRow}>
        <ThemedText type="caption" themeColor="textTertiary">
          {label}
        </ThemedText>
        {onCopy ? (
          isCopied ? (
            <View style={styles.copiedRow}>
              <Icon name="check" size={12} themeColor="success" />
              <ThemedText type="caption" themeColor="success">
                {copiedLabel}
              </ThemedText>
            </View>
          ) : (
            <Icon name="copy" size={13} themeColor="textTertiary" />
          )
        ) : null}
      </View>
      <ThemedText type="default" themeColor={muted ? 'textTertiary' : 'text'} style={styles.detailValue}>
        {value}
      </ThemedText>
    </>
  );

  if (!onCopy) {
    return <View style={styles.detailRow}>{body}</View>;
  }

  return (
    <PressableScale
      accessibilityLabel={copyAccessibilityLabel.replace('{label}', label)}
      accessibilityRole="button"
      onPress={onCopy}
      scaleTo={0.99}
      style={styles.detailRow}>
      {body}
    </PressableScale>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  // Certificate accent band along the document's top edge.
  topBand: {
    height: 3,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
    minWidth: 0,
  },
  vatNumberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  vatNumberText: {
    flexShrink: 1,
    fontFamily: Fonts.monoBold,
    fontSize: 19,
    lineHeight: 24,
  },
  // The verdict, applied like a rubber stamp — slightly off-square,
  // never perfectly aligned with the document underneath.
  stamp: {
    borderRadius: Radius.sm,
    borderWidth: 2,
    paddingHorizontal: Spacing.two + Spacing.half,
    paddingVertical: Spacing.one,
    transform: [{ rotate: '-6deg' }],
  },
  stampText: {
    fontFamily: Fonts.monoBold,
    fontSize: 14,
    letterSpacing: 2,
    lineHeight: 20,
    textTransform: 'uppercase',
  },
  proofNote: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  proofNoteText: {
    flex: 1,
    lineHeight: 19,
  },
  pdfButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.one + Spacing.half,
    height: 36,
    paddingHorizontal: Spacing.three,
  },
  shareButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  body: {
    gap: Spacing.three,
    padding: Spacing.three,
    paddingTop: Spacing.three,
  },
  detailRow: {
    gap: Spacing.one,
  },
  detailLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  copiedRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.one,
  },
  detailValue: {
    lineHeight: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  metaItem: {
    flex: 1,
    gap: Spacing.one,
  },
});
