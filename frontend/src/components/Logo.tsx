function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary font-mono text-sm font-bold text-white">
        {'</>'}
      </div>
      <span className="text-lg font-bold tracking-tight">
        Beat<span className="text-primary">Code</span>
      </span>
    </div>
  )
}

export default Logo