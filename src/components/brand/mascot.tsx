import Image from "next/image";

type MascotPose =
  | "confused"
  | "delivering"
  | "done"
  | "excited"
  | "grateful"
  | "inspecting"
  | "overwhelmed"
  | "proud"
  | "sad"
  | "sleepy"
  | "surprised"
  | "waving"
  | "face-done"
  | "face-sad"
  | "face-surprised"
  | "face-waving";

type MascotProps = {
  pose: MascotPose;
  size: number;
  alt?: string;
  className?: string;
};

export function Mascot({ pose, size, alt = "", className }: MascotProps) {
  return (
    <Image
      src={`/images/mascot/${pose}.webp`}
      alt={alt}
      width={size}
      height={size}
      className={className}
    />
  );
}
