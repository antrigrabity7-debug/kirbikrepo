import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  searchOpen: boolean;
  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarOpen: true,
      searchOpen: false,

      toggleTheme: () => {
        document.documentElement.classList.remove('dark');
        set({ theme: 'light' });
      },

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    {
      name: 'kirbik-ui',
      onRehydrateStorage: () => {
        return (state) => {
          document.documentElement.classList.remove('dark');
          if (state) {
            state.theme = 'light';
          }
        };
      },
    }
  )
);
