'use client'

import Image from 'next/image'
import { useState } from 'react'

const previewDetails: Record<string, { badge: string; pillars: [string, string] }> = {
  gallcare: { badge: 'AI DIAGNOSTICS', pillars: ['Ultrasound + symptoms', 'Clinician-ready report'] },
  jawhara: { badge: 'COMMERCE PLATFORM', pillars: ['Product → basket', 'Secure order processing'] },
  'vulnerability-vault': { badge: 'SECURITY LAB', pillars: ['Identity + access', 'Guided remediation'] },
  'my-bounty-notes': { badge: 'RESEARCH NOTES', pillars: ['Recon → triage', 'Disclosure playbooks'] },
  payroll: { badge: 'PEOPLE OPERATIONS', pillars: ['Bulk payroll runs', 'Audit-ready exports'] },
  compiler: { badge: 'LANGUAGE TOOLING', pillars: ['DFA lexer', 'Recursive-descent parser'] },
}

type ProjectPreviewProps = {
  title: string
  slug: string
  image?: string
}

export default function ProjectPreview({ title, slug, image }: ProjectPreviewProps) {
  const [imageUnavailable, setImageUnavailable] = useState(false)
  const details = previewDetails[slug] ?? { badge: 'PROJECT OVERVIEW', pillars: ['Application modules', 'Secure data flow'] }

  return (
    <div className="project-visual">
      {image && !imageUnavailable ? (
        <div className="project-preview-image">
          <Image src={image} alt={`${title} project preview`} fill sizes="(max-width: 700px) 100vw, 50vw" className="project-preview-img" onError={() => setImageUnavailable(true)} />
        </div>
      ) : (
        <div className="project-architecture">
          <span className="project-architecture-kicker">{details.badge}</span>
          <div className="project-architecture-flow" role="img" aria-label={`${details.pillars[0]} flows into ${details.pillars[1]}`}>
            <span className="project-architecture-pillar">{details.pillars[0]}</span>
            <span className="project-architecture-connector" aria-hidden="true" />
            <span className="project-architecture-pillar">{details.pillars[1]}</span>
          </div>
        </div>
      )}
    </div>
  )
}
