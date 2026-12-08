import useI18n from '../hooks/useI18n';
import { t } from '../i18n/runtime';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import CategoryChips from '../components/CategoryChips';
import HomeHeader from '../components/HomeHeader';
import QuizCard from '../components/QuizCard';
import ScreenContainer from '../components/ScreenContainer';
import SectionHeader from '../components/SectionHeader';
import StatusCard from '../components/StatusCard';
import AppButton from '../components/AppButton';
import AnimatedEntrance from '../components/AnimatedEntrance';
import { useAuth } from '../contexts/AuthContext';
import useHomeData from '../hooks/useHomeData';
import { colors, metrics, textStyles } from '../styles/theme';

// Home / dashboard: greeting, player status, category filter and quiz list.
export default function HomeScreen() {
  useI18n();
  const router = useRouter();
  const { isGuest, enterGuest } = useAuth();

  const timed = true;
  const { player, categories, selectedCategoryId, selectCategory, quizzes, loadError, isLoadingQuizzes, refreshPlayer, refreshQuizzes } = useHomeData();

  function handlePlay(quiz) {

    router.push({ pathname: '/quiz', params: { quizId: quiz.id, timed: String(timed) } });
  }

  async function switchToGuest() {
    try { await enterGuest(); router.replace('/'); }
    catch { router.push('/profile'); }
  }

  const header = (
    <View style={styles.header}>
      <AnimatedEntrance style={styles.padded}>
        <HomeHeader name={player.name} />
        {loadError ? (
          <View style={styles.actions}>
            <Text onPress={() => { refreshPlayer(); refreshQuizzes(); }} style={styles.loadError}>{t("Não foi possível carregar os dados. Toque para tentar novamente.")}</Text>
            <AppButton title={t('guestPlay')} onPress={switchToGuest} />
          </View>
        ) : null}
        <View style={styles.statusCard}>
          <StatusCard player={player} />
        </View>

        <View style={styles.actions}>
          <HomeShortcut icon="♡" label={t('myFavorites')} onPress={() => router.push('/favorites')} />
          {isGuest ? <HomeShortcut icon="↺" label={t('guestHistory')} onPress={() => router.push('/history')} /> : null}
        </View>
        {!isGuest ? <Text style={styles.languageNote}>{t('questionLanguage')}</Text> : null}
        {!isGuest ? <View style={styles.challenge}>
          <View style={{ flex: 1, gap: 4 }}><Text style={textStyles.body}>{t("Desafio com tempo")}</Text><Text style={styles.challengeHint}>{t("Ao zerar, a pergunta fica sem resposta.")}</Text></View>
          <Text style={textStyles.caption}>{t('difficultyTimes')}</Text>
        </View> : null}
      </AnimatedEntrance>

      <View style={styles.section}>
        <SectionHeader title={t('Quizzes')} hint={t('availableCount', { count: quizzes.length })} />
        <View style={styles.chips}>
          <CategoryChips categories={categories} selectedId={selectedCategoryId} onSelect={selectCategory} />
        </View>
      </View>

    </View>
  );

  return (
    <ScreenContainer scrollable={false} padded={false}>
      <FlatList
        data={quizzes}
        keyExtractor={(quiz) => quiz.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <QuizCard quiz={item} onPlay={handlePlay} />
          </View>
        )}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoadingQuizzes ? (
            <ActivityIndicator color={colors.accent} style={styles.loading} />
          ) : (
            <Text style={styles.empty}>{t("Nenhum quiz disponível nesta categoria.")}</Text>
          )
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

function HomeShortcut({ label, icon, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}>
      <Text style={styles.shortcutIcon} accessible={false}>{icon}</Text>
      <Text style={styles.shortcutLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 13 },
  shortcut: { flexGrow: 1, minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 11, borderRadius: 13, borderColor: colors.surfaceBorder, borderWidth: 1 },
  shortcutIcon: { color: '#BBC6FF', fontSize: 20, fontWeight: '700' },
  shortcutLabel: { ...textStyles.button, flexShrink: 1, fontSize: 14 },
  pressed: { opacity: 0.7 },
  languageNote: { ...textStyles.caption, marginTop: 12 },
  challenge: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  challengeHint: { ...textStyles.caption, fontSize: 14 },
  listContent: {
    paddingTop: metrics.homeHeaderTop,
    paddingBottom: 32,
  },
  header: {
    paddingBottom: metrics.cardGap,
  },
  padded: {
    paddingHorizontal: metrics.homePaddingX,
  },
  statusCard: {
    marginTop: 16,
  },
  section: {
    marginTop: metrics.homeSectionGap,
  },
  chips: {
    marginTop: metrics.cardGap,
  },
  cardWrapper: {
    paddingHorizontal: metrics.homePaddingX,
  },
  separator: {
    height: metrics.cardGap,
  },
  loadError: {
    ...textStyles.caption,
    color: colors.error,
    marginTop: 6,
  },
  loading: {
    paddingVertical: 32,
  },
  empty: {
    ...textStyles.body,
    textAlign: 'center',
    paddingHorizontal: metrics.homePaddingX,
    paddingVertical: 32,
  },
});
