import { colorPaletteOutline, cutOutline, sparklesOutline, waterOutline, flowerOutline, manOutline } from "ionicons/icons";

/** Τα εικονίδια που χρησιμοποιεί το {@link serviceIcon} (για addIcons στα components). */
export const SERVICE_ICONS = { colorPaletteOutline, cutOutline, sparklesOutline, waterOutline, flowerOutline, manOutline };

/**
 * Εικονίδιο ανά είδος υπηρεσίας, ώστε το μάτι να ξεχωρίζει κατηγορίες (όχι ψαλίδι παντού).
 * Βγαίνει από το όνομα, γιατί η υπηρεσία δεν έχει (ακόμα) πεδίο κατηγορίας.
 */
export function serviceIcon(name: string, byRequest = false): string {
  const text = name.toLowerCase();
  if (byRequest || /balayage|babylights|ανταύγ/.test(text)) return "sparkles-outline";
  if (/βαφ|ρεφλ|χρώμα|color|gloss/.test(text)) return "color-palette-outline";
  if (/μάσκα|θεραπ|λούσ|κερατ|botox|mask/.test(text)) return "water-outline";
  if (/χτέν|βραδιν|styling|φορμάρ/.test(text) && !/κούρεμα/.test(text)) return "flower-outline";
  if (/μούσι|γεν|beard/.test(text)) return "man-outline";
  return "cut-outline";
}

/** Οι κατηγορίες της Αρχικής/Κράτησης (κλειδί μετάφρασης + φωτογραφία). */
export const SERVICE_CATEGORIES = [
  { id: "cut", key: "home.catCut", image: "assets/img/cat-cut.jpg" },
  { id: "color", key: "home.catColor", image: "assets/img/cat-color.jpg" },
  { id: "styling", key: "home.catStyling", image: "assets/img/cat-styling.jpg" },
  { id: "care", key: "home.catCare", image: "assets/img/cat-care.jpg" },
  { id: "men", key: "home.catMen", image: "assets/img/cat-men.jpg" },
] as const;

export type ServiceCategoryId = (typeof SERVICE_CATEGORIES)[number]["id"];

/** Σε ποια κατηγορία ανήκει μια υπηρεσία (από το ίδιο εικονίδιο). */
export function serviceCategory(name: string, byRequest = false): ServiceCategoryId {
  const byIcon: Record<string, ServiceCategoryId> = {
    "sparkles-outline": "color",
    "color-palette-outline": "color",
    "water-outline": "care",
    "flower-outline": "styling",
    "man-outline": "men",
  };
  return byIcon[serviceIcon(name, byRequest)] ?? "cut";
}
