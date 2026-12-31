import { Frame } from "@/components/analysis/Frame";
import type { BoardProps } from "@/components/board/Board";

/** A page before its rows have arrived. */
export function Waiting({ title, error }: { title: BoardProps<never>["title"]; error: string }) {
  return (
    <Frame title={title}>
      <p role="status" className="p-6 text-center text-[15px] font-medium">{error || "Loading…"}</p>
    </Frame>
  );
}
