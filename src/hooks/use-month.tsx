import { createContext, useContext, useState, type ReactNode } from "react";

interface MonthContextValue {
  month: number;
  year: number;
  setMonth: (month: number, year: number) => void;
}

const now = new Date();

const MonthContext = createContext<MonthContextValue>({
  month: now.getMonth() + 1,
  year: now.getFullYear(),
  setMonth: () => {},
});

/** The selected month drives every screen's data window. */
export function MonthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  return (
    <MonthContext.Provider
      value={{
        ...state,
        setMonth: (month, year) => setState({ month, year }),
      }}
    >
      {children}
    </MonthContext.Provider>
  );
}

export function useMonth() {
  return useContext(MonthContext);
}
