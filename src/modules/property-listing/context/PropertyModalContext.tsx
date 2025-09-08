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
  | "report-data-review"
  | "add-member"
  | "publish-preview"; // NEW: publish preview modal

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
  "add-member": { propertyId?: string } | null; // optional property scope
  "publish-preview": null;
};

type ActiveModal = { id: ModalId; payload?: any }; // payload kept loose at runtime

type ModalCtx = {
  /** Top-most modal (back-compat with previous single-modal API) */
  active: ActiveModal | null;
  /** Full stack (bottom -> top) */
  stack: ActiveModal[];
  /** Open (or replace) a primary modal; clears existing stack */
  openModal: <T extends ModalId>(id: T, payload?: ModalPayload[T]) => void;
  /** Push a secondary modal on top of current stack */
  pushModal: <T extends ModalId>(id: T, payload?: ModalPayload[T]) => void;
  /** Close top-most, or a specific id if provided */
  closeModal: (id?: ModalId) => void;
  /** Close everything */
  closeAll: () => void;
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
  const [stack, setStack] = useState<ActiveModal[]>([]);

  const openModal = useCallback(
    <T extends ModalId>(id: T, payload?: ModalPayload[T]) => {
      setStack([{ id, payload }]);
    },
    [],
  );

  const pushModal = useCallback(
    <T extends ModalId>(id: T, payload?: ModalPayload[T]) => {
      setStack((prev) => [...prev, { id, payload }]);
    },
    [],
  );

  const closeModal = useCallback((id?: ModalId) => {
    setStack((prev) => {
      if (!prev.length) return prev;
      if (!id) return prev.slice(0, -1); // pop top
      // remove all with that id (should usually be max 1)
      return prev.filter((m) => m.id !== id);
    });
  }, []);

  const closeAll = useCallback(() => setStack([]), []);

  const active = stack.length ? stack[stack.length - 1] : null;

  const value = useMemo(
    () => ({ active, stack, openModal, pushModal, closeModal, closeAll }),
    [active, stack, openModal, pushModal, closeModal, closeAll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
