export default function Settings() {
  return (
    <div className="flex flex-col w-full max-w-4xl">
      <div className="pb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">Settings & Administration</h1>
        <p className="text-xs text-secondary">Manage workspace configuration, user privileges, and export preferences</p>
      </div>

      <div className="bg-surface border border-outline-variant divide-y divide-outline-variant">
        <div className="p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-on-surface mb-1">Organization Profile</h2>
          <p className="text-xs text-secondary mb-4">Enterprise reporting workspace identity</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="companyName" className="block text-secondary mb-1">Company Name</label>
              <input
                id="companyName"
                type="text"
                defaultValue="Acme Corporation"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none"
              />
            </div>
            <div>
              <label htmlFor="exportFormat" className="block text-secondary mb-1">Default Export Format</label>
              <select
                id="exportFormat"
                defaultValue="csv"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none"
              >
                <option value="csv">CSV (Raw Data)</option>
                <option value="pdf">PDF (Executive Brief)</option>
                <option value="json">JSON (BI Schema)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <h2 className="text-sm font-semibold text-on-surface mb-1">Security & Authentication</h2>
          <p className="text-xs text-secondary mb-4">Manage JWT session lifetime and SSO settings</p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
            <span className="px-2 py-1 bg-tertiary-container text-on-tertiary-container font-mono text-[11px]">JWT: 7 Days</span>
            <span className="px-2 py-1 bg-primary-container text-on-primary-fixed-variant font-mono text-[11px]">Bcrypt Salt: 10 Rounds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
