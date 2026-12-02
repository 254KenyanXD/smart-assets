"use client";

import { useState } from "react";

export interface InventoryPanelRow {
  readonly title: string;
  readonly tag: string;
  readonly stateLabel: string;
  readonly locationName: string;
  readonly conditionLabel: string;
}

export function InventoryPanel(props: { readonly rows: readonly InventoryPanelRow[] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible =
    needle.length === 0
      ? props.rows
      : props.rows.filter((row) => {
          return (
            row.title.toLowerCase().includes(needle) ||
            row.tag.toLowerCase().includes(needle) ||
            row.stateLabel.toLowerCase().includes(needle) ||
            row.locationName.toLowerCase().includes(needle) ||
            row.conditionLabel.toLowerCase().includes(needle)
          );
        });
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-[2px]">
          <h2 className="font-display text-[15px] font-semibold text-ink">Assets</h2>
          <p className="text-[12px] text-ink2">Only Available assets can go out.</p>
        </div>
        <input
          type="search"
          aria-label="Search assets, tags, locations"
          placeholder="Search assets, tags, locations"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-[38px] w-full rounded-[10px] border border-line bg-alt px-3 text-[12px] text-ink outline-none placeholder:text-ink3 focus:border-accent md:w-[280px]"
        />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              {["Asset", "Tag", "Status", "Location", "Condition"].map((label) => (
                <th key={label} scope="col" className="py-2.5 pr-3 text-[10px] font-semibold text-ink3">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-sm text-ink2">
                  No assets yet.
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-sm text-ink2">
                  No assets match that search.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.tag} className="border-b border-line last:border-b-0">
                  <td className="py-3 pr-3 text-[12px] font-medium text-ink">{row.title}</td>
                  <td className="py-3 pr-3 font-mono text-[11px] text-ink3">{row.tag}</td>
                  <td className="py-3 pr-3 text-[12px] text-ink">{row.stateLabel}</td>
                  <td className="py-3 pr-3 text-[12px] text-ink2">{row.locationName}</td>
                  <td className="py-3 text-[12px] text-ink2">{row.conditionLabel}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
