export {};

declare global {
  type TxGlobal = {
    setUserId: (userId: number) => void;
  };

  type AccessElfLocationData = {
    city?: string;
  };

  type AccessElfGlobal = {
    getLocationData: () => Promise<AccessElfLocationData | undefined>;
  };

  // webpack Hot Module Replacement API (only present in dev-server builds).
  namespace NodeJS {
    interface Module {
      hot?: { accept: () => void };
    }
  }

  // Scripts loaded from index.html expose these on window (may not have loaded yet).
  interface Window {
    TX?: TxGlobal;
    AccessElf?: AccessElfGlobal;
  }
}
