import type { HTMLAttributes } from 'react'

type SkeletonProps = HTMLAttributes<HTMLDivElement>

export function Skeleton({ className = '', ...props }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-bone/[0.06] ${className}`}
      aria-hidden="true"
      {...props}
    />
  )
}

export function HeroSkeleton() {
  return (
    <section className="relative min-h-[92vh] overflow-hidden bg-night">
      <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-5 pb-24 pt-40 lg:px-8">
        <Skeleton className="h-7 w-64 rounded-full" />
        <Skeleton className="mt-6 h-14 w-full max-w-2xl" />
        <Skeleton className="mt-3 h-14 w-full max-w-xl" />
        <Skeleton className="mt-6 h-6 w-full max-w-lg" />
        <div className="mt-10 flex gap-4">
          <Skeleton className="h-12 w-40" />
          <Skeleton className="h-12 w-36" />
        </div>
      </div>
    </section>
  )
}

export function StatsSkeleton() {
  return (
    <section className="bg-night py-14">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 lg:grid-cols-4 lg:px-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="text-center">
            <Skeleton className="mx-auto h-12 w-24" />
            <Skeleton className="mx-auto mt-3 h-4 w-20" />
          </div>
        ))}
      </div>
    </section>
  )
}

export function ServicesGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-bone/8 bg-forest">
          <Skeleton className="h-32 w-full rounded-none sm:h-36" />
          <div className="p-5 sm:p-6">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function TeamGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-bone/8 bg-forest">
          <Skeleton className="aspect-[4/5] w-full rounded-none" />
          <div className="p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="mt-2 h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PartnersGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="min-h-44 w-full rounded-3xl" />
      ))}
    </div>
  )
}

export function BlogGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-bone/8 bg-forest">
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="p-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-6 w-full" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function WhyUsGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-3xl border border-bone/8 bg-forest p-7">
          <Skeleton className="h-7 w-7 rounded-full" />
          <Skeleton className="mt-4 h-6 w-1/2" />
          <Skeleton className="mt-3 h-4 w-full" />
        </div>
      ))}
    </div>
  )
}

export function TextBlockSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-5 ${i === lines - 1 ? 'w-4/5' : 'w-full'}`} />
      ))}
    </div>
  )
}

export function NavbarSkeleton() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-6 lg:pt-4">
      <div className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-5 py-3">
        <Skeleton className="h-8 w-32 rounded-full" />
        <div className="hidden gap-2 lg:flex">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-16 rounded-full" />
          ))}
        </div>
        <Skeleton className="hidden h-10 w-28 rounded-full lg:block" />
      </div>
    </header>
  )
}

export function ContactInfoSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-4 rounded-3xl border border-bone/8 bg-forest p-6">
          <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="flex-1">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="mt-2 h-6 w-48" />
          </div>
        </div>
      ))}
    </div>
  )
}
