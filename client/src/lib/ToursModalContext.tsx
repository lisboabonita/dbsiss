import { createContext, useContext, useState, ReactNode } from "react";
import ToursModal from "@/components/ToursModal";

interface ToursModalContextType {
  openToursModal: () => void;
  closeToursModal: () => void;
}

const ToursModalContext = createContext<ToursModalContextType | undefined>(undefined);

export function ToursModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openToursModal = () => setIsOpen(true);
  const closeToursModal = () => setIsOpen(false);

  return (
    <ToursModalContext.Provider value={{ openToursModal, closeToursModal }}>
      {children}
      <ToursModal isOpen={isOpen} onClose={closeToursModal} />
    </ToursModalContext.Provider>
  );
}

export function useToursModal() {
  const context = useContext(ToursModalContext);
  if (context === undefined) {
    throw new Error("useToursModal must be used within a ToursModalProvider");
  }
  return context;
}
