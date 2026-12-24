'use client'

import type { ThemeContextValue } from '@/types/shell'
import { createContext } from 'react'

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggleTheme: () => {},
})
