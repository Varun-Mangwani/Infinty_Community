import styles from "./InfinityLoader.module.css";

export type LoaderVariant =
  | "default"
  | "community"
  | "dashboard"
  | "projects"
  | "detail"
  | "profile";

interface InfinityLoaderProps {
  label?: string;
  variant?: LoaderVariant;
}

function Bone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`${styles.bone} ${className}`} />;
}

export default function InfinityLoader({
  label = "Loading",
  variant = "default",
}: InfinityLoaderProps) {
  return (
    <div
      className={styles.overlay}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      {/* Monochrome header skeleton */}
      <div className={styles.topBar}>
        <div className="flex items-center gap-3">
          <Bone className={`h-8 w-8 ${styles.pill}`} />
          <Bone className="h-3.5 w-20" />
        </div>
        <div className="hidden items-center gap-6 md:flex">
          <Bone className="h-3 w-24" />
          <Bone className="h-3 w-20" />
          <Bone className="h-3 w-20" />
        </div>
        <div className="flex items-center gap-3">
          <Bone className={`h-8 w-24 ${styles.pill}`} />
        </div>
      </div>

      {/* Variant-aware page content skeleton */}
      <div className={styles.container}>
        {variant === "community" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr_260px]">
            <div className="hidden space-y-3 lg:block">
              <Bone className="h-3 w-20" />
              {Array.from({ length: 7 }).map((_, i) => (
                <Bone key={i} className="h-9 w-full" />
              ))}
            </div>
            <div className="space-y-4">
              <Bone className="h-8 w-48" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-lg border border-white/[0.06] bg-[#0a0a0a] p-5"
                >
                  <div className="flex items-center gap-3">
                    <Bone className={`h-8 w-8 ${styles.pill}`} />
                    <Bone className="h-3 w-32" />
                  </div>
                  <Bone className="h-5 w-3/4" />
                  <Bone className="h-3 w-full" />
                  <Bone className="h-3 w-5/6" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 lg:block">
              <Bone className="h-3 w-24" />
              <Bone className="h-28 w-full" />
              <Bone className="h-28 w-full" />
            </div>
          </div>
        ) : variant === "dashboard" ? (
          <div className="space-y-8">
            <div className="flex items-end justify-between border-b border-white/[0.08] pb-6">
              <div className="space-y-2.5">
                <Bone className="h-3 w-28" />
                <Bone className="h-8 w-56" />
                <Bone className="h-3 w-72" />
              </div>
              <Bone className={`h-9 w-28 ${styles.pill}`} />
            </div>
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Bone className="h-3 w-20" />
                  <Bone className="h-9 w-16" />
                  <Bone className="h-2.5 w-24" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Bone key={i} className="h-16 w-full" />
                ))}
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Bone key={i} className="h-20 w-full" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="space-y-4">
              <Bone className="h-3 w-32" />
              <Bone className="h-10 w-72 max-w-full" />
              <Bone className="h-4 w-96 max-w-full" />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-4 rounded-lg border border-white/[0.06] bg-[#0a0a0a] p-4"
                >
                  <Bone className="aspect-[16/9] w-full" />
                  <div className="space-y-2">
                    <Bone className="h-4 w-2/3" />
                    <Bone className="h-3 w-full" />
                    <Bone className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <span className={styles.sr}>{label}</span>
    </div>
  );
}
