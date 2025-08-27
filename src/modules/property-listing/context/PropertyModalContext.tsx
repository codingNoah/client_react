/* eslint-disable react-refresh/only-export-components */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ModalId =
  | "property-detail"
  | "deal-structure"
  | "deal-tracker"
  | "presentations"
  | "image-gallery"
  | "image-gallery-update"
  | "upload-documents"
  | "member-permission"
  | "report-data-review"; // NEW: report data review modal

export type ModalPayload = {
  "deal-structure": { propertyId: string };
  "property-detail": null;
  "deal-tracker": { propertyId: string };
  presentations: { propertyId: string };
  "image-gallery": null;
  "image-gallery-update": { propertyId: string };
  "upload-documents": { propertyId?: string } | null;
  "member-permission": { propertyId?: string } | null; // optional property scope
  "report-data-review": { propertyId?: string } | null; // optional property scope
};

type ActiveModal = { id: ModalId; payload?: unknown } | null;

type ModalCtx = {
  active: ActiveModal;
  openModal: <T extends ModalId>(id: T, payload?: ModalPayload[T]) => void;
  closeModal: () => void;
};

const Ctx = createContext<ModalCtx | null>(null);

export function usePageModal() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error(
      "usePageModal must be used within PropertyListingModalProvider",
    );
  return ctx;
}

export function PropertyListingModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [active, setActive] = useState<ActiveModal>(null);

  const openModal = useCallback(
    <T extends ModalId>(id: T, payload?: ModalPayload[T]) => {
      setActive({ id, payload });
    },
    [],
  );

  const closeModal = useCallback(() => setActive(null), []);

  const value = useMemo(
    () => ({ active, openModal, closeModal }),
    [active, openModal, closeModal],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
