export const EMAIL = "ulbgroup8@gmail.com";
export const PHONE = "+237678994026";
export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61556011924688";
export const TIKTOK_URL = "https://www.tiktok.com/@ulb_agence";
export const WHATSAPP_URL = "https://wa.me/237678994026";

export const whatsappUrl = (text: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
export const mailtoUrl = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
