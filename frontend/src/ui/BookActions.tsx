import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/ui/shadcn/button";
import { ReadActions } from "./ReadActions";

export type BookActionsProps = {
  download: {
    downloaded: boolean;
    busy: boolean;
    label: string;
    failed: boolean;
    onDownload: () => void;
  };
  readHref: string;
  listenHref: string;
};

/** A book is downloaded first, and then read or listened to. */
export function BookActions({ download, readHref, listenHref }: BookActionsProps) {
  if (download.downloaded) return <ReadActions readHref={readHref} listenHref={listenHref} />;

  return (
    <>
      <Button size="lg" className="rounded-full px-6 tabular-nums" disabled={download.busy} onClick={download.onDownload}>
        {download.busy ? <LoaderCircle className="animate-spin" /> : <Download />} {download.label}
      </Button>
      {download.failed && (
        <p role="alert" className="order-last w-full text-sm text-red-400">
          The download failed. Try again.
        </p>
      )}
    </>
  );
}
