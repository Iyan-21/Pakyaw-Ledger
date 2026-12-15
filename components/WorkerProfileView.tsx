import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getServiceArea } from '../constants/serviceAreas';
import { tradeDisplayName, TRANSLATIONS, type AppLanguage } from '../constants/i18n';
import type { ThemeColors } from '../constants/theme';
import { TRADE_OPTIONS, type WorkerListing, type WorkerReview } from '../constants/types';

type Props = {
  worker: WorkerListing;
  reviews: WorkerReview[];
  reviewsLoading: boolean;
  isFavorite: boolean;
  colors: ThemeColors;
  lang: AppLanguage;
  onToggleFavorite: (workerId: string) => void;
  onRequestWorker: (worker: WorkerListing) => void;
  onSubmitReport: (workerId: string, reason: string) => Promise<boolean>;
};

export default function WorkerProfileView({
  worker,
  reviews,
  reviewsLoading,
  isFavorite,
  colors,
  lang,
  onToggleFavorite,
  onRequestWorker,
  onSubmitReport,
}: Props) {
  const t = TRANSLATIONS[lang];
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportSending, setReportSending] = useState(false);

  const area = getServiceArea(worker.service_area);
  const tradeColor = TRADE_OPTIONS.find((item) => item.label === worker.trade)?.color ?? colors.teal;
  const allTrades = [worker.trade, ...(worker.extra_trades ?? []).filter((extra) => extra && extra !== worker.trade)];

  async function handleSendReport() {
    if (reportSending) return;
    if (reportReason.trim().length < 5) {
      setReportMessage('Enter at least 5 characters describing the issue.');
      return;
    }
    setReportSending(true);
    setReportMessage('');
    const ok = await onSubmitReport(worker.user_id, reportReason.trim());
    setReportSending(false);
    if (ok) {
      setReportReason('');
      setShowReport(false);
      setReportMessage('Report recorded. Thank you for helping keep Pakyaw Ledger safe.');
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={[styles.eyebrow, { color: colors.teal }]}>TRABAHADOR · PROFILE</Text>
      <View style={[styles.hero, { backgroundColor: colors.paper, borderColor: colors.line }]}>
        <View style={[styles.avatar, { backgroundColor: tradeColor }]}>
          <Text style={styles.avatarText}>{worker.display_name.slice(0, 1).toUpperCase() || 'W'}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={[styles.name, { color: colors.ink }]}>{worker.display_name}</Text>
          <Text style={[styles.smallMuted, { color: colors.muted }]}>
            {allTrades.map((item) => tradeDisplayName(item, lang)).join(' · ')}
          </Text>
          <Text style={[styles.smallMuted, { color: worker.availability === 'available' ? colors.green : colors.amber }]}>
            ● {worker.availability === 'available' ? t.statusAvailable : t.statusBusy} · {area.label}
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <Text style={[styles.statNum, { color: colors.ink }]}>{worker.completed_jobs_count ?? 0}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>{t.completedJobsLabel}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <Text style={[styles.statNum, { color: colors.ink }]}>
            {worker.avg_rating ? `${worker.avg_rating} ★` : '—'}
          </Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>
            {worker.review_count ?? 0} {t.ratingsLabel}
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <Text style={[styles.statNum, { color: colors.ink }]}>{worker.endorsement_count ?? 0}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Endorsed</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.paper, borderColor: colors.line }]}>
        <Text style={[styles.cardTitle, { color: colors.ink }]}>Skills & Pakyaw range</Text>
        <Text style={[styles.smallMuted, { color: colors.ink }]}>{worker.price_range}</Text>
        {worker.skills ? <Text style={[styles.smallMuted, { color: colors.muted }]}>{worker.skills}</Text> : null}
        {worker.introduction ? <Text style={[styles.intro, { color: colors.ink }]}>{worker.introduction}</Text> : null}
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onToggleFavorite(worker.user_id)}
          style={[
            styles.secondaryBtn,
            {
              flex: 1,
              borderColor: isFavorite ? colors.teal : colors.line,
              backgroundColor: isFavorite ? colors.tealLight : colors.paper,
            },
          ]}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.teal }]}>
            {isFavorite ? '★ Saved' : '☆ Save worker'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowReport((value) => !value)}
          style={[styles.secondaryBtn, { borderColor: colors.line, backgroundColor: colors.paper }]}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.red }]}>{t.reportUserBtn}</Text>
        </Pressable>
      </View>

      {showReport ? (
        <View style={[styles.card, { backgroundColor: colors.noticeBg, borderColor: colors.line }]}>
          <Text style={[styles.cardTitle, { color: colors.ink }]}>Report safety or pricing issue</Text>
          <TextInput
            value={reportReason}
            onChangeText={setReportReason}
            placeholder="Describe the concern (min 5 chars)"
            placeholderTextColor={colors.inputPlaceholder}
            multiline
            style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.line, color: colors.ink }]}
          />
          <Pressable
            onPress={() => {
              void handleSendReport();
            }}
            disabled={reportSending}
            style={[styles.primaryBtn, { backgroundColor: colors.red, opacity: reportSending ? 0.6 : 1 }]}
          >
            <Text style={styles.primaryBtnText}>{reportSending ? 'Sending…' : 'Submit report'}</Text>
          </Pressable>
        </View>
      ) : null}

      {reportMessage ? (
        <View style={[styles.card, { backgroundColor: colors.tealLight, borderColor: colors.teal }]}>
          <Text style={[styles.smallMuted, { color: colors.ink }]}>{reportMessage}</Text>
        </View>
      ) : null}

      <Pressable
        disabled={worker.availability !== 'available'}
        onPress={() => onRequestWorker(worker)}
        style={[
          styles.primaryBtn,
          { backgroundColor: colors.teal, opacity: worker.availability === 'available' ? 1 : 0.5 },
        ]}
      >
        <Text style={styles.primaryBtnText}>
          {worker.availability === 'available' ? t.requestQuoteBtn : `${t.statusBusy} · not taking requests`}
        </Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.ink }]}>{t.ratingsLabel}</Text>
      {reviewsLoading ? <Text style={[styles.smallMuted, { color: colors.muted }]}>Loading reviews…</Text> : null}
      {!reviewsLoading && reviews.length === 0 ? (
        <Text style={[styles.smallMuted, { color: colors.muted }]}>
          No confirmed job reviews yet. Ratings appear only after a homeowner confirms photo proof.
        </Text>
      ) : null}
      {reviews.map((review) => (
        <View key={review.service_request_id} style={[styles.card, { backgroundColor: colors.paper, borderColor: colors.line }]}>
          <View style={styles.reviewHead}>
            <Text style={[styles.cardTitle, { color: colors.amber }]}>
              {'★'.repeat(review.rating)}{'☆'.repeat(Math.max(0, 5 - review.rating))}
            </Text>
            <Text style={[styles.smallMuted, { color: colors.muted }]}>
              {new Date(review.created_at).toLocaleDateString()}
            </Text>
          </View>
          {review.endorsed ? (
            <Text style={[styles.endorsed, { color: colors.green }]}>✓ Neighbor endorsed (Na-endorso)</Text>
          ) : null}
          {review.comment ? <Text style={[styles.smallMuted, { color: colors.ink }]}>{review.comment}</Text> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  flex: { flex: 1 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 8 },
  hero: { flexDirection: 'row', gap: 13, borderRadius: 17, borderWidth: 1, padding: 15, alignItems: 'center' },
  avatar: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '800' },
  smallMuted: { fontSize: 13, lineHeight: 19 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, borderWidth: 1, borderRadius: 14, padding: 11, alignItems: 'center', gap: 2 },
  statNum: { fontSize: 18, fontWeight: '900' },
  statLabel: { fontSize: 11, textAlign: 'center' },
  card: { borderWidth: 1, borderRadius: 15, padding: 14, gap: 5 },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  intro: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8 },
  secondaryBtn: {
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '800' },
  primaryBtn: { minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  input: { borderWidth: 1, minHeight: 74, borderRadius: 12, padding: 12, fontSize: 14, textAlignVertical: 'top' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  endorsed: { fontSize: 12, fontWeight: '700' },
});
