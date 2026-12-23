import Link from 'next/link';

export interface NavLinkProps {
  absolutePath?: boolean;
  children: React.ReactNode;
  href?: string;
  to?: string;
  className?: string;
}

export function NavLink({
  absolutePath,
  children,
  href,
  to,
  className,
}: NavLinkProps) {
  const classes = `text-orbit/text md:text-orange-400 hover:transition-colors ${
    className || ''
  }`;
  
  return (
    <Link
      absolutePath={absolutePath}
      to={to || href ? undefined : undefined}
      className={classes}
      style={{
      }}
    >
      {children}
    </Link>
  );
}