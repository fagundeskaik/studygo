import AsyncStorage from "@react-native-async-storage/async-storage";

// Armazenamento local para dados maiores (estado do jogo, avatar, foto). O token de login continua no SecureStore.
export const local = {
  get: async (key: string): Promise<string | null> => AsyncStorage.getItem(key),
  set: async (key: string, value: string): Promise<void> => { await AsyncStorage.setItem(key, value); },
  del: async (key: string): Promise<void> => { await AsyncStorage.removeItem(key); },
};
