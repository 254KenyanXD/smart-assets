"use client";

import { useState } from "react";

import { SchoolRail } from "@/components/school-rail";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { routeScan, type ScanPhase } from "@/lib/scan/route";

import { checkInAsset, checkoutAsset, previewBorrower, type BorrowerPreview } from "./actions";
import { ScanPanel } from "./scan-panel";

export interface DeskLoan {
  readonly assetId: string;

  readonly assetTitle: string;

  readonly assetTag: string;

  readonly studentLabel: string;

  readonly borrowerName: string;

  readonly when: string;
}

export interface DeskBoardProps {
  readonly universityName: string;

  readonly userName: string;

  readonly userInitials: string;

  readonly userRoleLabel: string;

  readonly subtitle: string;

  readonly loans: readonly DeskLoan[];

  readonly strip: {
    readonly outNow: number;
    readonly dueToday: number;
    readonly overdue: number;
    readonly returnsToday: number;
    readonly foundTags: number;
  };
}

export function DeskBoard(props: DeskBoardProps) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [tag, setTag] = useState("");
  const [student, setStudent] = useState("");
  const [phase, setPhase] = useState<ScanPhase>("asset");
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const [preview, setPreview] = useState<BorrowerPreview | null>(null);
  const needle = query.trim().toLowerCase();
  const visible =
    needle.length === 0
      ? props.loans
      : props.loans.filter((loan) => {
          return (
            loan.assetTitle.toLowerCase().includes(needle) ||
            loan.assetTag.toLowerCase().includes(needle) ||
            loan.studentLabel.toLowerCase().includes(needle) ||
            loan.borrowerName.toLowerCase().includes(needle)
          );
        });

  async function showBorrower(key: string): Promise<void> {
    const typed = key.trim();
    if (typed.length === 0) {
      setPreview(null);
      return;
    }
    setPreview(await previewBorrower(typed));
  }

  function handleHit(text: string): void {
    const route = routeScan(phase, text, props.loans);
    if (route.kind === "rejected") {
      setScanNotice(route.message);
      return;
    }
    setScanNotice(null);
    if (route.kind === "student") {
      setStudent(route.value);
      setPhase("asset");
      void showBorrower(route.value);
      return;
    }
    if (route.kind === "loan") {
      setPhase("asset");
      const loan = props.loans.find((row) => row.assetId === route.assetId);
      if (loan !== undefined) focusCondition(loan.assetTag);
      return;
    }
    setTag(route.value);
    setPhase("student");
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg md:flex-row">
      <SchoolRail
        universityName={props.universityName}
        userName={props.userName}
        userInitials={props.userInitials}
        userRoleLabel={props.userRoleLabel}
        ariaLabel="Desk"
        current="Desk"
        hrefs={{ Desk: "/desk", Inventory: "/desk/inventory", "Found tags": "/desk/found" }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b border-line bg-surface px-5 py-3 md:flex-row md:items-center md:justify-between md:px-7">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-[6px] text-[12px]">
              <li className="text-ink3">{props.universityName}</li>
              <li aria-hidden="true" className="text-ink3">
                <svg viewBox="0 0 14 14" className="h-3 w-3" aria-hidden="true">
                  <path d="M5 3.5 L8.5 7 L5 10.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </li>
              <li className="font-medium text-ink2">Desk</li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-center gap-[10px]">
            <input
              type="search"
              aria-label="Search open loans"
              placeholder="Search open loans"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-[38px] w-full min-w-0 rounded-[10px] border border-line bg-alt px-3 text-[12px] text-ink outline-none placeholder:text-ink3 focus:border-accent md:w-[260px]"
            />
            <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-accsoft text-[10px] font-semibold text-accent">
              {props.userInitials}
            </span>
          </div>
        </header>
        <main className="flex flex-col gap-5 p-[20px] md:p-[24px_28px_26px_28px]">
          <div className="flex flex-col gap-[6px]">
            <h1 className="font-display text-[24px] font-semibold text-ink">Desk</h1>
            <p className="text-[12.5px] text-ink3">{props.subtitle}</p>
          </div>
          <section className="flex h-[52px] w-full items-center gap-0 rounded-[14px] border border-line bg-surface px-4">
            {[
              { label: "Out now", value: props.strip.outNow, tone: "accent" as const },
              { label: "Due today", value: props.strip.dueToday, tone: "accent" as const },
              { label: "Overdue", value: props.strip.overdue, tone: "red" as const },
              { label: "Returns today", value: props.strip.returnsToday, tone: "accent" as const },
              { label: "Found tags", value: props.strip.foundTags, tone: "amber" as const },
            ].map((item) => (
              <div key={item.label} className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className={`h-[6px] w-[6px] shrink-0 rounded-full ${
                    item.tone === "red" ? "bg-red" : item.tone === "amber" ? "bg-amber" : "bg-accent"
                  }`}
                />
                <span className="truncate text-[11px] text-ink2">{item.label}</span>
                <span
                  className={`font-mono text-[14px] font-semibold ${
                    item.tone === "red" ? "text-red" : item.tone === "amber" ? "text-amber" : "text-ink"
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </section>
          {message !== null ? <p className="text-sm text-ink2">{message}</p> : null}
          <form
            className="grid gap-3 rounded-[18px] border border-line bg-surface p-[18px] md:grid-cols-2"
            action={async (formData) => {
              const result = await checkoutAsset(formData);
              setMessage(result.message);
              if (result.message === null) {
                setTag("");
                setStudent("");
                setPreview(null);
                setPhase("asset");
              }
            }}
          >
            <h2 className="font-display text-[15px] font-semibold text-ink md:col-span-2">Checkout</h2>
            <label className="flex flex-col gap-1 text-[11px] text-ink3">
              Asset tag
              <Input
                name="tag"
                required
                maxLength={64}
                autoCapitalize="off"
                value={tag}
                onChange={(event) => setTag(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-ink3">
              Student email or admission number
              <Input
                name="student"
                required
                autoCapitalize="off"
                value={student}
                onChange={(event) => setStudent(event.target.value)}
                onBlur={() => {
                  void showBorrower(student);
                }}
              />
            </label>
            {preview !== null ? <BorrowerCard preview={preview} /> : null}
            <ScanPanel label={phase === "student" ? "Scan student badge" : "Scan tag"} onHit={handleHit} />
            {scanNotice !== null ? (
              <p className="rounded-xl bg-amberbg px-3 py-2 text-sm text-amber md:col-span-2">{scanNotice}</p>
            ) : null}
            <label className="flex flex-col gap-1 text-[11px] text-ink3">
              Due date
              <Input name="due" type="date" />
            </label>
            <div className="flex items-end">
              <Button type="submit">Confirm checkout</Button>
            </div>
          </form>
          <section className="min-w-0 rounded-[18px] border border-line bg-surface p-[18px]">
            <h2 className="font-display text-[15px] font-semibold text-ink">Open loans</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="py-2.5 pr-3 text-[10px] font-semibold text-ink3">
                      Time
                    </th>
                    <th scope="col" className="py-2.5 pr-3 text-[10px] font-semibold text-ink3">
                      Asset
                    </th>
                    <th scope="col" className="py-2.5 pr-3 text-[10px] font-semibold text-ink3">
                      Student
                    </th>
                    <th scope="col" className="py-2.5 pr-3 text-[10px] font-semibold text-ink3">
                      Condition
                    </th>
                    <th scope="col" className="py-2.5 text-[10px] font-semibold text-ink3">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {props.loans.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-sm text-ink2">
                        Nothing is out.
                      </td>
                    </tr>
                  ) : visible.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-sm text-ink2">
                        No open loans match that search.
                      </td>
                    </tr>
                  ) : (
                    visible.map((loan) => (
                      <tr key={loan.assetId} className="border-b border-line last:border-b-0">
                        <td className="py-3 pr-3 font-mono text-[11px] text-ink3">{loan.when}</td>
                        <td className="py-3 pr-3">
                          <p className="text-[12px] text-ink">{loan.assetTitle}</p>
                          <p className="font-mono text-[11px] text-ink3">{loan.assetTag}</p>
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-mono text-[11px] text-ink">{loan.studentLabel}</p>
                          {loan.studentLabel !== loan.borrowerName ? (
                            <p className="text-[11px] text-ink3">{loan.borrowerName}</p>
                          ) : null}
                        </td>
                        <td className="py-3 pr-3" colSpan={2}>
                          <form
                            className="flex flex-wrap items-center gap-2"
                            action={async (formData) => {
                              const result = await checkInAsset(formData);
                              setMessage(result.message);
                            }}
                          >
                            <input type="hidden" name="assetId" value={loan.assetId} />
                            <select
                              name="condition"
                              defaultValue="good"
                              aria-label={`Condition for ${loan.assetTag}`}
                              className="h-9 rounded-xl border border-line bg-surface px-2 text-[12px] text-ink"
                            >
                              <option value="good">Good</option>
                              <option value="wear">Minor wear</option>
                              <option value="damaged">Damaged</option>
                            </select>
                            <Button type="submit" className="h-9 px-3">
                              Check in
                            </Button>
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function BorrowerCard({ preview }: { readonly preview: BorrowerPreview }) {
  if (preview.name === null) {
    return (
      <div className="rounded-xl border border-line bg-alt px-3 py-2 md:col-span-2">
        <p className="text-[12px] text-ink2">
          {preview.message ?? "The borrower is not a student at this university."}
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-alt px-3 py-2 md:col-span-2">
      {preview.photoUrl !== null ? (
        <img src={preview.photoUrl} alt={preview.name} className="h-10 w-10 rounded-full object-cover" />
      ) : null}
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-ink">{preview.name}</p>
        <p className="font-mono text-[11px] text-ink3">{preview.officialId ?? "No admission number"}</p>
      </div>
    </div>
  );
}

function focusCondition(tag: string): void {
  const field = document.querySelector<HTMLSelectElement>(`select[aria-label="Condition for ${CSS.escape(tag)}"]`);
  field?.focus();
}
