// Συμπληρώματα (polyfills) για να τρέχουν τα τεστ μέσα στο jsdom (το περιβάλλον του Vitest).
// Κομμάτια του Ionic όπως το ion-menu και το ion-split-pane ρωτούν το `window.matchMedia`,
// που το jsdom δεν το έχει.
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
