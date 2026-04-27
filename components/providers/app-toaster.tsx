"use client";

import { Toaster } from "react-hot-toast";

/** Global toast host; place once in the root layout. */
export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      gutter={12}
      containerStyle={{ top: 16, right: 16 }}
      toastOptions={{
        duration: 4000,
        className:
          "!rounded-lg !border !border-slate-200 !bg-white !px-4 !py-3 !text-sm !font-medium !text-slate-900 !shadow-lg dark:!border-slate-700 dark:!bg-slate-800 dark:!text-slate-100",
        success: {
          duration: 3500,
          className:
            "!rounded-lg !border !border-emerald-200 !bg-emerald-50 !px-4 !py-3 !text-sm !font-medium !text-emerald-900 !shadow-lg dark:!border-emerald-800 dark:!bg-emerald-950/90 dark:!text-emerald-100",
        },
        error: {
          duration: 5500,
          className:
            "!rounded-lg !border !border-red-200 !bg-red-50 !px-4 !py-3 !text-sm !font-medium !text-red-900 !shadow-lg dark:!border-red-900 dark:!bg-red-950/90 dark:!text-red-100",
        },
      }}
    />
  );
}
