"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FoundReportRow } from "@/lib/found-store";

import { reportFound } from "../actions";
import { FoundQueue } from "../found-queue";

export function FoundPanel(props: { readonly rows: readonly FoundReportRow[] }) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [foundTitle, setFoundTitle] = useState<string | null>(null);
  const [foundLocation, setFoundLocation] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();
  const visible =
    needle.length === 0
      ? props.rows
      : props.rows.filter((row) => {
          return (
            row.assetTitle.toLowerCase().includes(needle) ||
            row.assetTag.toLowerCase().includes(needle) ||
            (row.locationName ?? "").toLowerCase().includes(needle) ||
            (row.note ?? "").toLowerCase().includes(needle)
          );
        });
  const emptyLabel = props.rows.length === 0 ? "No found tags." : "No found tags match that search.";
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-[2px]">
          <h2 className="font-display text-[15px] font-semibold text-ink">Reported missing from their tags</h2>
          <p className="text-[12px] text-ink2">Handed in at a desk and not yet claimed.</p>
        </div>
        <input
          type="search"
          aria-label="Search found tags"
          placeholder="Search found tags"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-[38px] w-full rounded-[10px] border border-line bg-alt px-3 text-[12px] text-ink outline-none placeholder:text-ink3 focus:border-accent md:w-[280px]"
        />
      </div>
      <div className="mt-3">
        <FoundQueue rows={visible} emptyLabel={emptyLabel} />
      </div>
      {message !== null ? <p className="mt-3 text-sm text-ink2">{message}</p> : null}
      <form
        className="mt-4 grid gap-3 rounded-[18px] border border-line bg-alt p-[18px] md:grid-cols-2"
        action={async (formData) => {
          const result = await reportFound(formData);
          setMessage(result.message);
          setFoundTitle(result.foundTitle);
          setFoundLocation(result.foundLocation);
        }}
      >
        <h2 className="font-display text-[15px] font-semibold text-ink md:col-span-2">Report a found tag</h2>
        <label className="flex flex-col gap-1 text-[11px] text-ink3">
          Asset tag
          <Input name="tag" required maxLength={64} autoCapitalize="off" />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-ink3">
          Note
          <Input name="note" />
        </label>
        <div className="md:col-span-2">
          <Button type="submit" variant="quiet">
            Report found tag
          </Button>
        </div>
        {foundTitle !== null ? (
          <p className="text-sm text-ink md:col-span-2">
            {foundTitle}
            {foundLocation === null ? ". No location is recorded." : ` at ${foundLocation}.`}
          </p>
        ) : null}
      </form>
    </>
  );
}
