import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { evaluateQuote, FAIR_PRICE_RANGES, type PriceRangeItem } from '../constants/priceRanges';
import { tradeDisplayName, TRANSLATIONS, type AppLanguage } from '../constants/i18n';
import type { ThemeColors } from '../constants/theme';

type Props = {
  colors: ThemeColors;
  lang: AppLanguage;
  onFindTradeWorkers?: (trade: PriceRangeItem['trade']) => void;
};

export default function PriceEstimator({ colors, lang, onFindTradeWorkers }: Props) {
  const t = TRANSLATIONS[lang];
  const [selectedId, setSelectedId] = useState<string>(FAIR_PRICE_RANGES[0].id);
  const [units, setUnits] = useState(1);
  const [quotedInput, setQuotedInput] = useState('');

  const item = FAIR_PRICE_RANGES.find((entry) => entry.id === selectedId) ?? FAIR_PRICE_RANGES[0];
  const lowTotal = item.lowPerUnit * units;
  const typicalTotal = item.typicalPerUnit * units;
  const highTotal = item.highPerUnit * units;

  const quotedNumber = Number(quotedInput.trim());
  const hasQuoted = quotedInput.trim().length > 0 && Number.isFinite(quotedNumber) && quotedNumber >= 0;
  const verdict = hasQuoted ? evaluateQuote(lowTotal, highTotal, quotedNumber) : null;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.eyebrow, { color: colors.teal }]}>PAKYAW · {t.tabPresyo.toUpperCase()}</Text>
      <Text style={[styles.title, { color: colors.ink }]}>{t.estimatorTitle}</Text>
      <Text style={[styles.lead, { color: colors.muted }]}>{t.estimatorLead}</Text>

      <Text style={[styles.label, { color: colors.ink }]}>
        {lang === 'ceb' ? 'Pilia ang trabaho (Select task)' : lang === 'tl' ? 'Piliin ang trabaho' : 'Select common job'}
      </Text>
      <View style={styles.taskList}>
        {FAIR_PRICE_RANGES.map((entry) => {
          const active = entry.id === item.id;
          return (
            <Pressable
              key={entry.id}
              onPress={() => setSelectedId(entry.id)}
              style={[
                styles.taskCard,
                {
                  backgroundColor: active ? colors.tealLight : colors.paper,
                  borderColor: active ? colors.teal : colors.line,
                },
              ]}
            >
              <Text style={[styles.taskTrade, { color: colors.teal }]}>{tradeDisplayName(entry.trade, lang)}</Text>
              <Text style={[styles.taskName, { color: colors.ink }]}>
                {lang === 'en' ? entry.taskEn : `${entry.taskCeb} (${entry.taskEn})`}
              </Text>
              <Text style={[styles.taskRate, { color: colors.muted }]}>
                ₱{entry.lowPerUnit.toLocaleString()} – ₱{entry.highPerUnit.toLocaleString()} / {entry.unitLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.stepperRow, { backgroundColor: colors.paper, borderColor: colors.line }]}>
        <View style={styles.flex}>
          <Text style={[styles.cardTitle, { color: colors.ink }]}>
            {lang === 'ceb' ? 'Gidaghanon (Quantity)' : lang === 'tl' ? 'Dami (Quantity)' : 'Quantity'}
          </Text>
          <Text style={[styles.smallMuted, { color: colors.muted }]}>{item.unitLabel}</Text>
        </View>
        <View style={styles.stepperControls}>
          <Pressable
            accessibilityLabel="Decrease quantity"
            onPress={() => setUnits((value) => Math.max(1, value - 1))}
            style={[styles.stepBtn, { borderColor: colors.line, backgroundColor: colors.canvas }]}
          >
            <Text style={[styles.stepBtnText, { color: colors.ink }]}>−</Text>
          </Pressable>
          <Text style={[styles.stepCount, { color: colors.ink }]}>{units}</Text>
          <Pressable
            accessibilityLabel="Increase quantity"
            onPress={() => setUnits((value) => Math.min(20, value + 1))}
            style={[styles.stepBtn, { borderColor: colors.line, backgroundColor: colors.canvas }]}
          >
            <Text style={[styles.stepBtnText, { color: colors.ink }]}>+</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.resultCard, { backgroundColor: colors.tealLight, borderColor: colors.teal }]}>
        <Text style={[styles.resultEyebrow, { color: colors.teal }]}>
          {lang === 'ceb' ? 'KASAGARANG PAKYAW RANGE (TYPICAL)' : 'ESTIMATED PAKYAW RANGE'}
        </Text>
        <Text style={[styles.resultBig, { color: colors.ink }]}>
          ₱{lowTotal.toLocaleString()} – ₱{highTotal.toLocaleString()}
        </Text>
        <Text style={[styles.smallMuted, { color: colors.ink }]}>
          {lang === 'ceb' ? 'Kasagarang bayad (Typical): ' : 'Typical midpoint: '}₱{typicalTotal.toLocaleString()}
        </Text>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.ink }]}>{t.quotedLabel}</Text>
        <TextInput
          value={quotedInput}
          onChangeText={setQuotedInput}
          placeholder="e.g. 650"
          placeholderTextColor={colors.inputPlaceholder}
          keyboardType="number-pad"
          style={[styles.input, { backgroundColor: colors.paper, borderColor: colors.line, color: colors.ink }]}
        />
      </View>

      {verdict && (
        <View
          style={[
            styles.verdictBox,
            {
              backgroundColor:
                verdict === 'fair' ? colors.greenBg : verdict === 'too_low' ? colors.amberBg : colors.noticeBg,
              borderColor: verdict === 'fair' ? colors.green : verdict === 'too_low' ? colors.amber : colors.red,
            },
          ]}
        >
          <Text
            style={[
              styles.verdictText,
              { color: verdict === 'fair' ? colors.green : verdict === 'too_low' ? colors.amber : colors.red },
            ]}
          >
            {verdict === 'too_low' ? t.verdictTooLow : verdict === 'fair' ? t.verdictFair : t.verdictTooHigh}
          </Text>
        </View>
      )}

      {onFindTradeWorkers ? (
        <Pressable
          onPress={() => onFindTradeWorkers(item.trade)}
          style={[styles.actionBtn, { backgroundColor: colors.teal }]}
        >
          <Text style={styles.actionBtnText}>
            {lang === 'ceb'
              ? `Pangita ug ${tradeDisplayName(item.trade, lang)} sa Mapa`
              : `Find ${tradeDisplayName(item.trade, lang)} on Map`}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  flex: { flex: 1 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 8 },
  title: { fontSize: 28, lineHeight: 33, letterSpacing: -0.6, fontWeight: '800' },
  lead: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  taskList: { gap: 8 },
  taskCard: { borderWidth: 1.5, borderRadius: 14, padding: 12, gap: 3 },
  taskTrade: { fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  taskName: { fontSize: 14, fontWeight: '700' },
  taskRate: { fontSize: 12 },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    marginTop: 4,
  },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  smallMuted: { fontSize: 12, lineHeight: 18 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontSize: 20, fontWeight: '800' },
  stepCount: { fontSize: 18, fontWeight: '800', minWidth: 26, textAlign: 'center' },
  resultCard: { borderWidth: 1.5, borderRadius: 16, padding: 16, gap: 4 },
  resultEyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  resultBig: { fontSize: 28, fontWeight: '900' },
  field: { gap: 6, marginTop: 4 },
  input: { borderWidth: 1, minHeight: 50, borderRadius: 13, paddingHorizontal: 14, fontSize: 15 },
  verdictBox: { borderWidth: 1.5, borderRadius: 13, padding: 13 },
  verdictText: { fontSize: 13, fontWeight: '700', lineHeight: 19 },
  actionBtn: { minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 4, paddingHorizontal: 16 },
  actionBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
