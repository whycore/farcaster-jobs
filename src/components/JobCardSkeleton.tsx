export function JobCardSkeleton() {
  return (
    <div className="bg-farcaster-dark-gray border border-farcaster-medium-gray rounded-xl p-4 sm:p-6 animate-pulse">
      <div className="flex items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3 mb-2">
            <div className="h-6 sm:h-7 bg-farcaster-medium-gray rounded w-3/4"></div>
            <div className="h-5 bg-farcaster-medium-gray rounded w-24"></div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3">
            <div className="h-4 bg-farcaster-medium-gray rounded w-32"></div>
            <div className="h-4 bg-farcaster-medium-gray rounded w-28"></div>
            <div className="h-4 bg-farcaster-medium-gray rounded w-24"></div>
          </div>
        </div>
      </div>

      <div className="mb-3 sm:mb-4 space-y-2">
        <div className="h-4 bg-farcaster-medium-gray rounded w-full"></div>
        <div className="h-4 bg-farcaster-medium-gray rounded w-5/6"></div>
        <div className="h-4 bg-farcaster-medium-gray rounded w-4/6"></div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3 sm:mb-4">
        <div className="h-6 bg-farcaster-medium-gray rounded-full w-20"></div>
        <div className="h-6 bg-farcaster-medium-gray rounded-full w-16"></div>
        <div className="h-6 bg-farcaster-medium-gray rounded-full w-24"></div>
      </div>

      <div className="h-11 bg-farcaster-medium-gray rounded-lg w-full"></div>
    </div>
  );
}

