/**
 * Single source of truth for branding, social links and contact details.
 * Leave a value `null` until the real one is known — the UI hides it.
 */
export interface SiteConfig {
  name: string;
  title: string;
  tagline: string;
  description: string;
  descriptionMy: string;
  /** Short "About" statement, English + Burmese. */
  mission: { en: string; my: string };
  /** e.g. "https://myolearninglab.vercel.app" — needed for sitemap/OG (step 08). */
  productionUrl: string | null;
  social: {
    tiktok: string | null;
    facebook: string | null;
  };
  contact: {
    email: string | null;
    facebook: string | null;
    telegram: string | null;
  };
}

export const site: SiteConfig = {
  name: 'Myo’ Learning Lab',
  title: 'Myo’ Learning Lab — Digital Learning Library',
  tagline: 'One Library. Unlimited Learning.',
  description: 'Free and premium IT handbooks, practical source code, and short video courses.',
  descriptionMy:
    'အခမဲ့နှင့် Premium IT လက်စွဲစာအုပ်များ၊ လက်တွေ့ source code များနှင့် video သင်ခန်းစာတိုများ။',
  mission: {
    en: 'Myo’ Learning Lab is a digital library that brings IT handbooks, practical source code and short video courses together in one place, with descriptions in Burmese and English and the technical terms kept in English.',
    my: 'Myo’ Learning Lab သည် IT လက်စွဲစာအုပ်များ၊ လက်တွေ့ source code များနှင့် video သင်ခန်းစာတိုများကို တစ်နေရာတည်းတွင် စုစည်းထားသော digital library ဖြစ်ပါသည်။ ဖော်ပြချက်များကို မြန်မာ၊ အင်္ဂလိပ် နှစ်ဘာသာဖြင့် ရေးသားထားပြီး technical term များကို English အတိုင်း ထားရှိပါသည်။',
  },
  productionUrl: null,
  social: {
    tiktok: 'https://www.tiktok.com/@myolearninglab',
    facebook: null,
  },
  contact: {
    email: null,
    facebook: null,
    telegram: null,
  },
};
