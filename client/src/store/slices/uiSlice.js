import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: false,
    chatbotOpen: false,
    darkMode: localStorage.getItem('darkMode') === 'true',
    searchQuery: '',
  },
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action) => { state.sidebarOpen = action.payload; },
    toggleChatbot: (state) => { state.chatbotOpen = !state.chatbotOpen; },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; },
  },
});

export const { toggleSidebar, setSidebarOpen, toggleChatbot, toggleDarkMode, setSearchQuery } = uiSlice.actions;
export default uiSlice.reducer;
