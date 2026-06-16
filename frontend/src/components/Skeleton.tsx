export function CaseFolderSkeleton() {
  return (
    <div className="raw hard relative h-44 overflow-hidden bg-panel-2 p-4">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-3 h-7 w-3/4" />
      <div className="skeleton mt-3 h-3 w-full" />
      <div className="skeleton mt-2 h-3 w-5/6" />
      <div className="absolute bottom-4 left-4 right-4 flex justify-between">
        <div className="skeleton h-4 w-16" />
        <div className="skeleton h-4 w-20" />
      </div>
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <CaseFolderSkeleton key={i} />
      ))}
    </div>
  );
}
