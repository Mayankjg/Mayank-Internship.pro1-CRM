import Link from "next/link";

interface AuthLinkProps {
  href: string;
  text: string;
  label?: string;
}

export function AuthLink({ href, text, label }: AuthLinkProps) {
  return (
    <div className="text-center text-sm">
      {label && <span className="text-gray-600">{label} </span>}
      <Link href={href} className="font-medium text-blue-600 hover:text-blue-500">
        {text}
      </Link>
    </div>
  );
}
