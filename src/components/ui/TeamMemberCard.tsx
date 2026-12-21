import { useState } from "react"
import type { TeamMember } from "../../types/database"

export function TeamMemberCard({ member }: { member: TeamMember }) {
  const [imageError, setImageError] = useState(false)
  const showImage = member.image_url && !imageError

  return (
    <div className="card card-hover group flex h-full flex-col overflow-hidden p-2">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-moss">
        {showImage ? (
          <img
            src={member.image_url}
            alt={member.name}
            loading="lazy"
            className="h-full w-full object-cover grayscale-[35%] transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:grayscale-0"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(63,94,58,0.7),transparent_70%)] text-6xl font-medium tracking-[-0.04em] text-sage">
            {member.name.charAt(0)}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night/70 to-transparent" />
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <h3 className="text-lg font-medium tracking-[-0.02em] text-bone">{member.name}</h3>
        <p className="label mt-2 normal-case tracking-normal text-[13px] leading-snug">{member.role}</p>
      </div>
    </div>
  )
}
