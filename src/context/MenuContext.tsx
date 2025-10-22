import React, { createContext, useContext, useState } from 'react';

interface MenuContextType {
  mainMenuId: string | null;
  setMainMenuId: (id: string) => void;
  subMenuId: string | null;
  setSubMenuId: (id: string) => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used within a MenuProvider');
  return ctx;
};

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mainMenuId, setMainMenuId] = useState<string | null>(null);
  const [subMenuId, setSubMenuId] = useState<string | null>(null);
  return (
    <MenuContext.Provider value={{ mainMenuId, setMainMenuId, subMenuId, setSubMenuId }}>
      {children}
    </MenuContext.Provider>
  );
};