export default function Analytics() {
  return (
    <div className="flex flex-col w-full">
      <div className="pb-6">
        <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">Analytics Deep Dive</h1>
        <p className="text-xs text-secondary">Telemetry, service performance, latency percentiles & resource allocation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        <div className="bg-surface p-4 sm:p-5 border border-outline-variant">
          <h2 className="text-sm font-semibold text-on-surface mb-4">Request Volume & Latency</h2>
          <div className="h-48 sm:h-64 bg-surface-container flex items-center justify-center text-center px-4 text-secondary text-xs font-mono">
            [ Recharts / Telemetry Stream: 99.98% SLA Guaranteed ]
          </div>
        </div>

        <div className="bg-surface p-4 sm:p-5 border border-outline-variant">
          <h2 className="text-sm font-semibold text-on-surface mb-4">Resource Utilization by Cluster</h2>
          <div className="h-48 sm:h-64 bg-surface-container flex items-center justify-center text-center px-4 text-secondary text-xs font-mono">
            [ CPU: 24% | Memory: 5.8GB / 16GB | Disk I/O: Nominal ]
          </div>
        </div>
      </div>
    </div>
  );
}
