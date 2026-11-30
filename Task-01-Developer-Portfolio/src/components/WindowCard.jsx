// A panel styled like a code editor window.
function WindowCard({ file, children }) {
  return (
    <div className="h-full overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-3 rounded-full bg-red-500" />
        <span className="size-3 rounded-full bg-yellow-400" />
        <span className="size-3 rounded-full bg-green-500" />
        <span className="ml-3 font-mono text-xs text-muted">{file}</span>
      </div>
      {children}
    </div>
  )
}

export default WindowCard