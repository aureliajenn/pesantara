"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type NoticeActions = {
  // "path" is the page that opens next, when it is not the current one.
  showNotice: (text: string, path?: string) => void;
  hideNotice: () => void;
};

const NoticeContext = createContext<NoticeActions>({ showNotice() {}, hideNotice() {} });

export function useNotice() {
  return useContext(NoticeContext);
}

// Confirms a finished action above the page, until it is closed or another page opens.
export function NoticeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [notice, setNotice] = useState<{ text: string; path: string } | null>(null);
  const actions = useMemo(
    () => ({
      showNotice: (text: string, path = pathname) => setNotice({ text, path }),
      hideNotice: () => setNotice(null),
    }),
    [pathname],
  );

  return (
    <NoticeContext value={actions}>
      {notice?.path === pathname && (
        <Alert
          tone="success"
          className="mx-5 my-3 shrink-0"
          action={
            <Button
              iconOnly
              variant="ghost"
              aria-label="Tutup pesan"
              title="Tutup pesan"
              onClick={actions.hideNotice}
            >
              <CloseIcon />
            </Button>
          }
        >
          {notice.text}
        </Alert>
      )}
      {children}
    </NoticeContext>
  );
}
