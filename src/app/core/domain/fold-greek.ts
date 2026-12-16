/** Τα γράμματα με τόνο/διαλυτικά και το «ίσιο» τους ζευγάρι, όπως στη fold_greek() της βάσης. */
const ACCENTED = "άέήίόύώϊϋΐΰς";
const PLAIN = "αεηιουωιυιυσ";

/**
 * Κάνει ένα κείμενο «ίσιο» για αναζήτηση: πεζά, χωρίς τόνους, ς = σ. Έτσι το «βασω» βρίσκει τη «Βάσω».
 * @param text Το κείμενο
 * @returns Το ίδιο κείμενο, ισιωμένο
 */
export function foldGreek(text: string): string {
  return [...text.toLowerCase()]
    .map((letter) => {
      const accentedIndex = ACCENTED.indexOf(letter);
      return accentedIndex === -1 ? letter : PLAIN[accentedIndex];
    })
    .join("");
}
