import { Platform } from 'react-native';
import type { RewardedAd as RewardedAdType } from 'react-native-google-mobile-ads';

/**
 * Rewarded video ads — the app's only source of revenue.
 *
 * A ticket must never be credited before Google confirms the reward, so
 * `showRewarded()` resolves true only after the EARNED_REWARD event. Closing
 * the video early resolves false and the caller grants nothing.
 *
 * The native module does not exist in Expo Go. Rather than crash the whole app
 * we degrade: in a dev build the ad is skipped and the reward granted so the
 * rest of the flow stays testable, in a release build no ad means no reward.
 */

type AdsApi = typeof import('react-native-google-mobile-ads');

let adsApi: AdsApi | null = null;
try {
  adsApi = require('react-native-google-mobile-ads');
} catch {
  adsApi = null;
}

/**
 * Real ad units are only ever requested from a release build. Google suspends
 * accounts that generate impressions on their own inventory during
 * development, so a dev build always talks to the test unit.
 */
function rewardedAdUnitId(): string {
  const testId = adsApi!.TestIds.REWARDED;
  if (__DEV__) {
    return testId;
  }

  const configured =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS
      : process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID;

  return configured || testId;
}

class AdsService {
  private initialized = false;
  private initializing: Promise<void> | null = null;
  private rewarded: RewardedAdType | null = null;
  private loading: Promise<void> | null = null;

  /** True once a preloaded video is sitting ready to play. */
  private loaded = false;

  /**
   * Whether personalised ads may be requested. Stays false until the consent
   * form says otherwise — non-personalised ads pay less but are always legal.
   */
  private personalised = false;

  get available(): boolean {
    return adsApi !== null;
  }

  /** True when a video is ready right now, so the UI can show its state. */
  get ready(): boolean {
    return this.loaded;
  }

  /**
   * Gather consent, start the SDK, and preload the first video. Safe to call
   * repeatedly; the work happens once.
   */
  async initialize(): Promise<void> {
    if (!this.available || this.initialized) {
      return;
    }
    if (this.initializing) {
      return this.initializing;
    }

    this.initializing = this.runInitialize().finally(() => {
      this.initializing = null;
    });

    return this.initializing;
  }

  private async runInitialize(): Promise<void> {
    const { AdsConsent } = adsApi!;
    const mobileAds = adsApi!.default;

    try {
      // Shows the EU consent form when one is required, and does nothing in
      // regions that do not need it.
      const consent = await AdsConsent.gatherConsent();

      if (!consent.canRequestAds) {
        // The user refused everything. The SDK stays uninitialised — asking
        // for an ad now would be a policy violation.
        console.warn('Ads: consent withheld, no ads will be requested');
        return;
      }

      try {
        const choices = await AdsConsent.getUserChoices();
        this.personalised = choices.selectPersonalisedAds === true;
      } catch {
        // Outside the TCF region there are no per-purpose choices to read.
        // Non-personalised is the safe assumption.
        this.personalised = false;
      }
    } catch (error) {
      console.error('Ads: consent flow failed:', error);
      return;
    }

    try {
      await mobileAds().initialize();
      this.initialized = true;
      void this.preload();
    } catch (error) {
      console.error('Ads: SDK initialization failed:', error);
    }
  }

  /**
   * Fetch the next video in the background. A RewardedAd instance is
   * single-use, so every completed or failed showing gets a fresh one.
   */
  private preload(): Promise<void> {
    if (!this.initialized) {
      return Promise.resolve();
    }
    if (this.loading) {
      return this.loading;
    }
    if (this.loaded && this.rewarded) {
      return Promise.resolve();
    }

    const { RewardedAd, RewardedAdEventType, AdEventType } = adsApi!;

    this.loading = new Promise<void>((resolve) => {
      const ad = RewardedAd.createForAdRequest(rewardedAdUnitId(), {
        requestNonPersonalizedAdsOnly: !this.personalised,
      });

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        unsubscribeLoaded();
        unsubscribeError();
        this.loading = null;
        resolve();
      };

      const unsubscribeLoaded = ad.addAdEventListener(
        RewardedAdEventType.LOADED,
        () => {
          this.rewarded = ad;
          this.loaded = true;
          finish();
        },
      );

      const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, (error) => {
        // No fill is routine — the user simply cannot earn right now.
        console.warn('Ads: failed to load rewarded video:', error);
        this.rewarded = null;
        this.loaded = false;
        finish();
      });

      ad.load();
    });

    return this.loading;
  }

  /**
   * Play a rewarded video.
   *
   * @returns true only if the user watched far enough to earn the reward.
   */
  async showRewarded(): Promise<boolean> {
    if (!this.available) {
      if (__DEV__) {
        console.warn('Ads: native module missing (Expo Go), granting reward unearned');
        return true;
      }
      return false;
    }

    await this.initialize();

    if (!this.initialized) {
      return false;
    }

    // Nothing preloaded — either the first play or the previous one just
    // consumed the instance. Wait for this one.
    if (!this.loaded) {
      await this.preload();
    }

    const ad = this.rewarded;
    if (!ad || !this.loaded) {
      return false;
    }

    // Hand the instance over: it can only be shown once.
    this.rewarded = null;
    this.loaded = false;

    const earned = await this.playAndAwaitReward(ad);

    // Start fetching the next one so the button is responsive again.
    void this.preload();

    return earned;
  }

  private playAndAwaitReward(ad: RewardedAdType): Promise<boolean> {
    const { RewardedAdEventType, AdEventType } = adsApi!;

    return new Promise<boolean>((resolve) => {
      let earned = false;
      let settled = false;

      const settle = (result: boolean) => {
        if (settled) return;
        settled = true;
        unsubscribeReward();
        unsubscribeClosed();
        unsubscribeError();
        resolve(result);
      };

      const unsubscribeReward = ad.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          // Google confirmed the user watched enough. CLOSED still follows and
          // is what actually settles, so the ticket lands once the video ends.
          earned = true;
        },
      );

      const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
        settle(earned);
      });

      const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, (error) => {
        console.warn('Ads: rewarded video failed during playback:', error);
        settle(earned);
      });

      try {
        ad.show();
      } catch (error) {
        console.error('Ads: could not show rewarded video:', error);
        settle(false);
      }
    });
  }

  /** Re-open the consent form, e.g. from a privacy entry in the profile. */
  async showPrivacyOptions(): Promise<void> {
    if (!this.available) {
      return;
    }

    try {
      await adsApi!.AdsConsent.showPrivacyOptionsForm();
    } catch (error) {
      console.error('Ads: could not show privacy options:', error);
    }
  }
}

export const adsService = new AdsService();
