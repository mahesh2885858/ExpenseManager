import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Keyboard,
  KeyboardAvoidingView,
  StyleSheet,
  TextInput,
  ToastAndroid,
  View,
} from 'react-native';
import { Icon } from 'react-native-paper';
import { EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';
import { v4 as uuid } from 'uuid';
import {
  AppTheme,
  borderRadius,
  spacing,
  textSize,
  useAppTheme,
} from '../../../theme';
import PressableWithFeedback from '../../components/atoms/PressableWithFeedback';
import AppText, { fontsMap } from '../../components/molecules/AppText';
import AmountInputBoard from '../../components/organisms/AmountInputBoard';
import CurrencySelectionModal from '../../components/organisms/CurrencySelectionModal';
import { seedDefaultCategories } from '../../db/helpers/seedDefaultCategories';
import useBottomSheetModal from '../../hooks/useBottomSheetModal';
import useHelpers from '../../hooks/useHelpers';
import useProfiles from '../../hooks/useProfiles';
import useWallets from '../../hooks/useWallets';
import useProfileStore from '../../stores/profileStore';
import useWalletStore from '../../stores/walletsStore';
import { TRootStackParamList } from '../../types';

const WalletSetup = () => {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const route = useRoute<RouteProp<TRootStackParamList, 'WalletSetup'>>();
  const styles = createStyles(theme.colors, insets);
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [walletName, setWalletName] = useState('');
  const { createNewWallet } = useWallets();
  const currency = useWalletStore(state => state.currency);
  const setIsInitialSetupDone = useWalletStore(
    state => state.setIsInitialSetupDone,
  );
  const setDefaultWalletId = useWalletStore(state => state.setDefaultWalletId);
  const { setSelectedWalletId } = useWallets();
  const { createProfile } = useProfiles();
  const { getFormattedAmount } = useHelpers();
  const setSelectedProfile = useProfileStore(
    state => state.setSelectedProfileId,
  );

  const { btmShtRef, handlePresent, handleSheetChange } = useBottomSheetModal();
  const {
    btmShtRef: amountBtmShtRef,
    handlePresent: amountBoardPresent,
    handleSheetChange: amountBoardSheetChange,
  } = useBottomSheetModal();

  const saveWallet = useCallback(async () => {
    try {
      const profile = await createProfile(route.params.profileName);
      setSelectedProfile(profile.id);
      const id = uuid();
      const amt = parseFloat(amount) || 0;
      await createNewWallet({
        name: walletName,
        initBalance: amt,
        id,
        profileId: profile.id,
      });
      setDefaultWalletId(id);
      setSelectedWalletId(id);
      await seedDefaultCategories(profile.id);
      Keyboard.dismiss();
      setIsInitialSetupDone(true);
    } catch (e) {
      console.log({ e });
      ToastAndroid.show(
        e instanceof Error ? e.message : t('common.unknownErr'),
        2000,
      );
    }
  }, [
    setSelectedProfile,
    createNewWallet,
    createProfile,
    route.params.profileName,
    t,
    walletName,
    setDefaultWalletId,
    setSelectedWalletId,
    amount,
    setIsInitialSetupDone,
  ]);

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.container, {}]}>
      <View>
        <AppText.SemiBold style={[styles.getStarted]}>
          {t('walletSetup.getYouStarted')}
        </AppText.SemiBold>
      </View>

      <View style={[styles.walletIconBox]}>
        <Icon source={'wallet'} size={96} />
      </View>
      <View>
        <AppText.SemiBold style={[styles.createFirstText]}>
          {t('walletSetup.createFirst')}
        </AppText.SemiBold>
        <AppText.ExtraLight style={[styles.walletDesc]}>
          {t('walletSetup.desc')}
        </AppText.ExtraLight>
      </View>

      <View style={[{ gap: spacing.md }]}>
        {/*wallet name starts*/}
        <View style={[{ paddingHorizontal: spacing.md, gap: spacing.xs }]}>
          <AppText.SemiBold
            style={[
              {
                fontSize: textSize.md,
                color: theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {t('walletSetup.name')}
          </AppText.SemiBold>
          <TextInput
            autoFocus
            style={[styles.texInput]}
            placeholder={t('walletSetup.name')}
            placeholderTextColor={theme.colors.onSurfaceDisabled}
            keyboardType="default"
            value={walletName}
            onChangeText={setWalletName}
          />
        </View>
        {/*wallet name ends*/}

        {/*Currency starts*/}
        <View style={[{ paddingHorizontal: spacing.md, gap: spacing.xs }]}>
          <AppText.SemiBold
            style={[
              {
                fontSize: textSize.md,
                color: theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {t('walletSetup.currency')}
          </AppText.SemiBold>
          <PressableWithFeedback
            onPress={handlePresent}
            style={[styles.currencyBox]}
          >
            <AppText.SemiBold style={[styles.currencyText]}>
              {currency.code + ' (' + currency.symbol + ')'}
            </AppText.SemiBold>
            <Icon
              source={'chevron-right'}
              size={textSize.xl}
              color={theme.colors.onSurface}
            />
          </PressableWithFeedback>
        </View>
        {/*Currency ends*/}

        {/*Initial balance starts*/}
        <View style={[{ paddingHorizontal: spacing.md, gap: spacing.xs }]}>
          <AppText.SemiBold
            style={[
              {
                fontSize: textSize.md,
                color: theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {t('walletSetup.initBalance')}
          </AppText.SemiBold>
          <PressableWithFeedback
            onPress={amountBoardPresent}
            style={[styles.currencyBox]}
          >
            <AppText.SemiBold
              style={[
                styles.currencyText,
                {
                  color:
                    amount.length === 0
                      ? theme.colors.onSurfaceDisabled
                      : theme.colors.onSurface,
                },
              ]}
            >
              {amount.length === 0
                ? t('common.amount') + ' (' + t('common.optional') + ')'
                : getFormattedAmount(amount, false)}
            </AppText.SemiBold>
            <Icon
              source={'chevron-right'}
              size={textSize.xl}
              color={theme.colors.onSurface}
            />
          </PressableWithFeedback>
        </View>
        {/*Initial balance ends*/}
        <PressableWithFeedback
          disabled={walletName.trim().length === 0}
          style={[styles.continueButton]}
          onPress={saveWallet}
        >
          <AppText.SemiBold style={[styles.continueText]}>
            {t('common.continue')}
          </AppText.SemiBold>
        </PressableWithFeedback>
      </View>

      <CurrencySelectionModal
        handleSheetChanges={handleSheetChange}
        ref={btmShtRef}
      />
      <AmountInputBoard
        ref={amountBtmShtRef}
        handleSheetChanges={amountBoardSheetChange}
        amountInput={amount}
        setAmountInput={setAmount}
      />
    </KeyboardAvoidingView>
  );
};

export default WalletSetup;

const createStyles = (colors: AppTheme['colors'], insets: EdgeInsets) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: spacing.md,
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
      backgroundColor: colors.background,
    },

    getStarted: {
      color: colors.onBackground,
      fontSize: textSize.xxxl,
      textAlign: 'center',
    },
    walletIconBox: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 50,
      marginBottom: 50,
    },
    createFirstText: {
      color: colors.onSurface,
      fontSize: textSize.xxl,
      textAlign: 'center',
    },
    walletDesc: {
      color: colors.onSurfaceVariant,
      textAlign: 'center',
      marginBottom: spacing.xxl,
    },

    texInput: {
      borderRadius: borderRadius.sm,
      fontSize: textSize.md,
      backgroundColor: colors.surfaceContainerHigh,
      fontFamily: fontsMap.SemiBold,
      color: colors.onSurface,
      paddingLeft: spacing.sm,
    },
    currencyBox: {
      borderRadius: borderRadius.sm,
      backgroundColor: colors.surfaceContainerHigh,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
    },
    currencyText: {
      fontSize: textSize.md,
      fontFamily: 'PoppinsSemiBold',
      color: colors.onSurface,
      flex: 1,
    },

    continueButton: {
      backgroundColor: colors.primary,
      height: 60,
      width: '80%',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: borderRadius.sm,
      marginTop: spacing.xl,
      alignSelf: 'center',
    },
    continueText: {
      fontSize: textSize.lg,
      color: colors.onPrimary,
    },
  });
