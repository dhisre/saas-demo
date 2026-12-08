import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-semibold tracking-tight">
      {brand.logoPath ? <Image src={brand.logoPath} alt="" width={24} height={24} /> : null}
      {brand.name}
    </Link>
  );
}
