import useI18n from '../hooks/useI18n';
import { t } from '../i18n/runtime';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import LegalText from '../components/LegalText';
import AppButton from '../components/AppButton';
import { useAuth } from '../contexts/AuthContext';
import ScreenContainer from '../components/ScreenContainer';
import SocialPillButton from '../components/SocialPillButton';
import useSocialSignIn from '../hooks/useSocialSignIn';
import { colors, textStyles } from '../styles/theme';

export default function WelcomeScreen() {
  useI18n();
  const router = useRouter();
  const { sessionError, retryRestore, enterGuest, isGuest } = useAuth();
  const { loadingProvider, signIn } = useSocialSignIn();
  const [entering, setEntering] = useState(false);
  const [entryError, setEntryError] = useState(false);
  const isBusy = entering || loadingProvider !== null;

  async function openGuestCatalog() {
    setEntering(true);
    setEntryError(false);
    try {
      if (!isGuest) await enterGuest();
      router.replace(isGuest ? '/home' : '/');
    } catch {
      setEntryError(true);
    } finally {
      setEntering(false);
    }
  }

  const buttons = [
    {
      id: 'google',
      title: t("Continue with Google"),
      icon: 'google',
      variant: 'accent',
      onPress: () => signIn('google'),
    },
    {
      id: 'email',
      title: t('createEmail'),
      icon: 'gmail',
      variant: 'light',
      onPress: () => router.push('/create-account'),
    },
  ];

  return (
    <ScreenContainer padded={false}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroRing} />
          <Image source={require('../../assets/animequiz-mark.png')} style={styles.mark} resizeMode="contain" accessible={false} />
          <Text style={styles.brand}>AnimeQuiz</Text>
          <Text accessibilityRole="header" style={styles.slogan}>{t('Ready to test your anime knowledge?')}</Text>
        </View>

        <View style={styles.guest}>
          <AppButton title={t(isGuest ? 'guestBack' : 'guestPlay')} onPress={openGuestCatalog} isLoading={entering} disabled={isBusy} primary />
          <Text style={styles.guestHint}>{t('guestEntryHint')}</Text>
          {entryError ? <Text accessibilityRole="alert" style={textStyles.error}>{t('guestStorageRetry')}</Text> : null}
        </View>

        <View style={styles.online}>
          {sessionError ? <View style={styles.sessionError}><Text style={textStyles.error}>{sessionError}</Text><AppButton title={t('Tentar novamente')} onPress={retryRestore} /></View> : null}
          {buttons.map((button) => (
            <SocialPillButton
              key={button.id}
              title={button.title}
              icon={button.icon}
              variant={button.variant}
              onPress={button.onPress}
              isLoading={loadingProvider === button.id}
              disabled={isBusy}
            />
          ))}
          <Text style={styles.footerText}>{t('Already have an account?')}{' '}
            <Text
              style={styles.footerLink}
              accessibilityRole="link"
              onPress={() => router.push('/login')}
            >{t('Log in')}</Text>
          </Text>
          <LegalText />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 460,
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 22,
  },
  hero: {
    overflow: 'hidden',
    minHeight: 228,
    justifyContent: 'flex-end',
    padding: 20,
    gap: 10,
    backgroundColor: '#171A32',
    borderRadius: 24,
    borderColor: '#7C92FA52',
    borderWidth: 1,
  },
  heroRing: { position: 'absolute', width: 178, height: 178, borderRadius: 89, borderWidth: 1, borderColor: '#8B9CFF4D', right: -28, top: -28 },
  mark: { position: 'absolute', width: 150, height: 150, right: -5, top: -10, opacity: 0.8 },
  brand: { ...textStyles.caption, color: '#ADC0FF', fontSize: 17, fontWeight: '800', letterSpacing: 0.25 },
  slogan: {
    ...textStyles.title,
    fontSize: 31,
    lineHeight: 36,
    maxWidth: 270,
  },
  guest: { gap: 9 },
  guestHint: { ...textStyles.caption, textAlign: 'center' },
  online: { gap: 13, alignItems: 'center', paddingTop: 19, borderTopWidth: 1, borderTopColor: colors.surfaceBorder },
  sessionError: { gap: 10, alignSelf: 'stretch' },
  footerText: {
    ...textStyles.small,
    textAlign: 'center',
  },
  footerLink: {
    color: '#C8D0FF',
    fontWeight: '800',
  },
});
