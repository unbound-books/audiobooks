import { Check, ChevronDown, CircleCheck, Download, LoaderCircle } from "lucide-react";
import { Button } from "@/ui/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/shadcn/dropdown-menu";

export type DownloadMenuProps = {
  label: string;
  failed: boolean;
  formats: { label: string; kept: boolean; busy: boolean; onSelect: () => void }[];
};

export function DownloadMenu({ label, failed, formats }: DownloadMenuProps) {
  const busy = formats.some((format) => format.busy);
  const kept = formats.some((format) => format.kept);
  const Icon = busy ? LoaderCircle : kept ? CircleCheck : Download;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="lg" variant="outline" className="rounded-full border-white/20 bg-transparent px-6 tabular-nums">
            <Icon className={busy ? "animate-spin" : undefined} /> {label} <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44">
          {formats.map((format) => (
            <DropdownMenuItem key={format.label} disabled={format.kept || format.busy} onSelect={format.onSelect}>
              {format.label} {format.kept && <Check className="ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {failed && (
        <p role="alert" className="order-last w-full text-sm text-red-400">
          The download failed. Try again.
        </p>
      )}
    </>
  );
}
