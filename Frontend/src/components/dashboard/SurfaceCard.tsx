import type { FC, ReactNode } from "react";

type SurfaceCardProps = {
  children: ReactNode;
  className?: string;
};

const SurfaceCard: FC<SurfaceCardProps> = ({ children, className = "" }) => {
  return (
    <div
      className={`rounded-[28px] border border-white/75 bg-white/88 p-6 shadow-[0_24px_80px_-48px_rgba(15,23,42,0.38)] backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
};

export default SurfaceCard;
