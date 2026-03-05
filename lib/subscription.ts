import { Platform } from 'react-native';
import type { PurchasesPackage } from 'react-native-purchases';

const REVENUECAT_API_KEY_APPLE = process.env.EXPO_PUBLIC_REVENUECAT_APPLE_KEY ?? '';
const REVENUECAT_API_KEY_GOOGLE = process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_KEY ?? '';
const ENTITLEMENT_ID = 'premium';

const isConfigured = () =>
  REVENUECAT_API_KEY_APPLE.length > 0 || REVENUECAT_API_KEY_GOOGLE.length > 0;

let Purchases: any = null;
let isInitialized = false;

async function getPurchases() {
  if (!isConfigured()) return null;
  if (!Purchases) {
    try {
      Purchases = require('react-native-purchases').default;
    } catch {
      return null;
    }
  }
  return Purchases;
}

export async function initRevenueCat(userId?: string): Promise<void> {
  if (isInitialized || !isConfigured()) return;
  const sdk = await getPurchases();
  if (!sdk) return;

  const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEY_APPLE : REVENUECAT_API_KEY_GOOGLE;
  sdk.configure({ apiKey, appUserID: userId });
  isInitialized = true;
}

export async function checkPremiumStatus(): Promise<boolean> {
  try {
    const sdk = await getPurchases();
    if (!sdk) return false;
    const customerInfo = await sdk.getCustomerInfo();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}

export async function getOfferings(): Promise<PurchasesPackage[]> {
  try {
    const sdk = await getPurchases();
    if (!sdk) return [];
    const offerings = await sdk.getOfferings();
    if (offerings.current) return offerings.current.availablePackages;
    return [];
  } catch {
    return [];
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<boolean> {
  try {
    const sdk = await getPurchases();
    if (!sdk) return false;
    const { customerInfo } = await sdk.purchasePackage(pkg);
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch (error: any) {
    if (error.userCancelled) return false;
    throw error;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const sdk = await getPurchases();
    if (!sdk) return false;
    const customerInfo = await sdk.restorePurchases();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}

export async function identifyUser(userId: string): Promise<void> {
  try {
    const sdk = await getPurchases();
    if (!sdk) return;
    await sdk.logIn(userId);
  } catch {
    // Silently fail
  }
}
