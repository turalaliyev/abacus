import { Link } from "react-router-dom"
import type { ReactNode } from "react"

type ButtonProps = {
  children: ReactNode
  href?: string
  to?: string
  /**
   * primary — fern fill with a sage rim, the main call to action.
   * glass   — frosted pill for secondary actions over imagery.
   * outline — alias of glass, kept for older call sites.
   * light   — bone fill, for the rare action that must out-shout primary.
   * ghost   — text-weight action with a hairline.
   */
  variant?: "primary" | "glass" | "outline" | "light" | "ghost"
  size?: "sm" | "md" | "lg"
  className?: string
  onClick?: () => void
  disabled?: boolean
  type?: "button" | "submit"
}

const variants = {
  primary:
    "border border-sage/30 bg-fern text-bone shadow-[var(--shadow-pill)] hover:bg-fern-light hover:border-sage/50",
  glass:
    "border border-bone/16 bg-moss/60 text-bone shadow-[var(--shadow-pill)] backdrop-blur-md hover:bg-moss hover:border-bone/25",
  outline:
    "border border-bone/16 bg-moss/60 text-bone shadow-[var(--shadow-pill)] backdrop-blur-md hover:bg-moss hover:border-bone/25",
  light: "border border-bone bg-bone text-night hover:bg-sage hover:border-sage",
  ghost: "border border-bone/12 text-bone hover:border-bone/30 hover:bg-bone/5",
}

const sizes = {
  sm: "px-4 py-2 text-[13px]",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-4 text-[15px]",
}

export function Button({
  children,
  href,
  to,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  disabled,
  type = "button",
}: ButtonProps) {
  const base =
    "group/btn inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:pointer-events-none disabled:opacity-40"

  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  if (href) {
    // tel: and mailto: open in place; only web links get a new tab.
    const external = /^https?:/.test(href)
    return (
      <a
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    )
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
