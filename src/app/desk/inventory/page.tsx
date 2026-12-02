import { SchoolRail } from "@/components/school-rail";
import { labelStaffRole } from "@/domain/staff-invite";
import { listAssets } from "@/lib/asset-store";
import { orm } from "@/lib/auth-server";

import { requireUniversityRole } from "../../school/guard";
import { InventoryPanel, type InventoryPanelRow } from "./inventory-panel";

export default async function DeskInventoryPage() {
  const access = await requireUniversityRole(["attendant"]);
  const now = new Date();
  const rows: readonly InventoryPanelRow[] = listAssets(orm, access.organizationId, now).map((row) => ({
    title: row.title,
    tag: row.tag,
    stateLabel: row.stateLabel,
    locationName: row.locationName.length === 0 ? "No location" : row.locationName,
    conditionLabel: row.conditionLabel.length === 0 ? "None yet" : row.conditionLabel,
  }));
  return (
    <div className="flex min-h-screen flex-col bg-bg md:flex-row">
      <SchoolRail
        universityName={access.universityName}
        userName={access.userName}
        userInitials={initials(access.userName)}
        userRoleLabel={labelStaffRole("attendant")}
        ariaLabel="Desk"
        current="Inventory"
        hrefs={{ Desk: "/desk", Inventory: "/desk/inventory", "Found tags": "/desk/found" }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b border-line bg-surface px-5 py-3 md:flex-row md:items-center md:justify-between md:px-7">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-[6px] text-[12px]">
              <li className="text-ink3">{access.universityName}</li>
              <li aria-hidden="true" className="text-ink3">
                <svg viewBox="0 0 14 14" className="h-3 w-3" aria-hidden="true">
                  <path d="M5 3.5 L8.5 7 L5 10.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </li>
              <li className="font-medium text-ink2">Inventory</li>
            </ol>
          </nav>
          <div className="flex items-center gap-[10px]">
            <span className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-accsoft text-[10px] font-semibold text-accent">
              {initials(access.userName)}
            </span>
          </div>
        </header>
        <main className="flex flex-col gap-5 p-[20px] md:p-[24px_28px_26px_28px]">
          <div className="flex flex-col gap-[6px]">
            <h1 className="font-display text-[24px] font-semibold text-ink">Inventory</h1>
            <p className="text-[12.5px] text-ink3">
              {access.universityName} - {rows.length} {rows.length === 1 ? "asset" : "assets"}
            </p>
          </div>
          <section className="flex flex-col gap-3 rounded-[18px] border border-line bg-surface p-[18px] md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-ink">Day report</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/reports/custody?format=csv"
                className="inline-flex h-[38px] items-center justify-center rounded-xl border border-line bg-surface px-3 text-[13.5px] font-semibold text-ink"
              >
                Export CSV
              </a>
              <a
                href="/reports/custody?format=pdf"
                className="inline-flex h-[38px] items-center justify-center rounded-xl bg-accent-fill px-3 text-[13.5px] font-semibold text-white"
              >
                Export PDF
              </a>
            </div>
          </section>
          <section className="min-w-0 rounded-[18px] border border-line bg-surface p-[18px]">
            <InventoryPanel rows={rows} />
          </section>
        </main>
      </div>
    </div>
  );
}

function initials(name: string): string {
  const parts = name.split(" ").filter((part) => part.length > 0);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  const mark = (first + last).toUpperCase();
  return mark.length > 0 ? mark : "?";
}
