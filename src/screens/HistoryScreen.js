import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import { useAccount } from '../contexts/AccountContext';
import { useGuest } from '../contexts/GuestContext';
import useI18n from '../hooks/useI18n';
import { metrics, textStyles } from '../styles/theme';

export default function HistoryScreen() {
  const router = useRouter();
  const { history } = useGuest();
  const { locale, t } = useI18n();

  return (
    <ScreenContainer scrollable={false}>
      <ScreenHeader title={t('guestHistory')} onBackPress={() => router.canGoBack() ? router.back() : router.replace('/home')} />
      <FlatList
        data={history}
        keyExtractor={(attempt) => attempt.attemptId}
        renderItem={({ item }) => <HistoryEntry attempt={item} locale={locale} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={textStyles.body}>{t('guestHistoryEmpty')}</Text>}
      />
    </ScreenContainer>
  );
}

function HistoryEntry({ attempt, locale }) {
  const { t } = useI18n();
  const { colors } = useAccount();
  const date = new Date(attempt.completedAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' });
  return (
    <View style={[styles.entry, { backgroundColor: colors.fieldFill, borderColor: colors.surfaceBorder }]}>
      <View style={styles.details}>
        <Text style={textStyles.heading}>{attempt.quizTitle}</Text>
        <Text style={textStyles.caption}>{date}</Text>
        <Text style={textStyles.caption}>{t('guestHistoryScore', { correct: attempt.correctAnswers, total: attempt.totalQuestions })}</Text>
      </View>
      <Text style={[textStyles.heading, { color: colors.accent }]}>{t('points', { count: attempt.points })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: metrics.cardGap, paddingBottom: 28 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderRadius: 16, borderWidth: 1 },
  details: { flex: 1, gap: 4 },
});
