'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ArrowDownRight, ArrowRight, ArrowUpRight, AtSign, BookOpen, Braces, Check, ChevronDown, Code2, Command, Contact as ContactIcon, Copy, Crosshair, Download, Globe2, LockKeyhole, Menu, MessageSquare, Network, Shield, Terminal, X, Zap } from 'lucide-react'
import HeroCoreVisual from '@/components/hero-core-visual'
import ProjectPreview from '@/components/project-preview'

type PortfolioData = {
  name: string; handle: string; roles: string[]; tagline: string; email: string; linkedin: string; about: string
  location: string; focus: string; status: string; profileSlides: string[]; education: string[]; experience: string[]
  securitySkills: string[]; backendSkills: string[]; frontendSkills: string[]; projects: string[]
  services: string[]; certifications: string[]; highlights: string[]
}

const sections = [
  { label: 'About', id: 'about' },
  { label: 'Experience', id: 'experience' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Services', id: 'services' },
  { label: 'Contact', id: 'contact' },
] as const
type SectionId = (typeof sections)[number]['id']
function getSocials(linkedin: string) {
  return [
    { name: 'GitHub', href: 'https://github.com/mohsaar', icon: Code2 },
    { name: 'X', href: 'https://x.com/0xmohsaar', icon: AtSign },
    { name: 'Medium', href: 'https://medium.com/@0xmohsaar', icon: BookOpen },
    { name: 'LinkedIn', href: linkedin, icon: ContactIcon },
  ]
}
const skillTabs = ['Offensive Security', 'Backend & Data', 'Frontend & Tools'] as const

type SkillTab = (typeof skillTabs)[number]

const binaryStreams = [
  { text: '0\n1\n0\n1\n1\n0\n0\n1\n0\n1\n0\n0', left: '8%', delay: 0, duration: 38 },
  { text: '1\n0\n1\n0\n0\n1\n1\n0\n1\n0\n1\n1', left: '24%', delay: 7, duration: 44 },
  { text: '0\n0\n1\n1\n0\n1\n0\n0\n1\n1\n0\n1', left: '47%', delay: 15, duration: 41 },
  { text: '1\n0\n0\n1\n1\n0\n1\n0\n1\n0\n0\n1', left: '73%', delay: 4, duration: 47 },
  { text: '0\n1\n1\n0\n1\n0\n0\n1\n1\n0\n1\n0', left: '92%', delay: 21, duration: 40 },
]

function AmbientBinaryLayer() {
  const shouldReduceMotion = useReducedMotion() ?? false
  return (
    <div className="ambient-binary-layer" aria-hidden="true">
      {binaryStreams.map((stream, index) => (
        <motion.span
          key={stream.left}
          className="ambient-binary-stream"
          style={{ left: stream.left }}
          initial={{ y: '-18vh', opacity: 0 }}
          animate={shouldReduceMotion
            ? { y: '0vh', opacity: 0.035 }
            : { y: ['-18vh', '108vh'], opacity: [0, 0.075, 0.045, 0] }}
          transition={shouldReduceMotion
            ? { duration: 0 }
            : { duration: stream.duration, delay: stream.delay, repeat: Infinity, ease: 'linear' }}
        >
          {stream.text}
        </motion.span>
      ))}
      <span className="ambient-terminal-cue cue-top">0x01 / TRACE READY</span>
      <span className="ambient-terminal-cue cue-bottom">// packet watch · passive</span>
    </div>
  )
}

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const shouldReduceMotion = useReducedMotion() ?? false
  return <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 'some' }} transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div>
}

function SectionHeading({ index, title, note }: { index: string; title: string; note: string }) {
  return <div className="section-heading"><span className="eyebrow"><span className="eyebrow-dot" />{index} / {note}</span><h2>{title}</h2></div>
}

function SpotlightCard({ children, className = '', onMouseEnter, onMouseLeave }: { children: React.ReactNode; className?: string; onMouseEnter?: React.MouseEventHandler<HTMLDivElement>; onMouseLeave?: React.MouseEventHandler<HTMLDivElement> }) {
  return <div className={`spotlight-card ${className}`} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} onMouseMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`) }}>{children}</div>
}

function Navigation({ active, onNavigate }: { active: SectionId | ''; onNavigate: (id: SectionId) => void }) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuCloseTimer = useRef<number | null>(null)
  const shouldReduceMotion = useReducedMotion() ?? false
  const cancelMenuClose = () => {
    if (menuCloseTimer.current !== null) {
      window.clearTimeout(menuCloseTimer.current)
      menuCloseTimer.current = null
    }
  }
  const closeMenu = () => {
    cancelMenuClose()
    setMenuOpen(false)
  }
  const scheduleMenuClose = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!menuOpen || event.pointerType === 'touch') return
    cancelMenuClose()
    menuCloseTimer.current = window.setTimeout(closeMenu, 260)
  }
  useEffect(() => {
    const handleKeys = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen((open) => !open) }
      if (event.key === 'Escape') {
        setPaletteOpen(false)
        if (menuCloseTimer.current !== null) {
          window.clearTimeout(menuCloseTimer.current)
          menuCloseTimer.current = null
        }
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeys)
    return () => {
      window.removeEventListener('keydown', handleKeys)
      if (menuCloseTimer.current !== null) window.clearTimeout(menuCloseTimer.current)
    }
  }, [])
  const navigate = (id: SectionId) => {
    const target = document.getElementById(id)
    if (!target) {
      console.error(`Navigation target #${id} was not found.`)
      return
    }
    onNavigate(id)
    setPaletteOpen(false)
    closeMenu()
    window.requestAnimationFrame(() => {
      if (target.isConnected) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
  return <>
    <div className="nav-menu-region" onPointerEnter={cancelMenuClose} onPointerLeave={scheduleMenuClose}>
      <header className="site-nav"><a className="wordmark" href="#top" aria-label="Mohamed Hassan home"><span className="wordmark-icon"><Terminal size={17} /></span><span>mohsaar<span className="wordmark-dot">.</span></span></a>
        <nav className="desktop-nav" aria-label="Main navigation">{sections.map(({ label, id }) => <button key={id} className={active === id ? 'nav-link active' : 'nav-link'} onClick={() => navigate(id)}>{label}</button>)}</nav>
        <div className="nav-actions"><button className="palette-trigger" onClick={() => setPaletteOpen(true)} aria-label="Open command palette"><Command size={14} /><span>Quick nav</span><kbd>⌘ K</kbd></button><button className="mobile-menu-button" onClick={() => menuOpen ? closeMenu() : setMenuOpen(true)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button></div>
      </header>
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            key="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {sections.map(({ label, id }, index) => (
              <motion.button
                key={id}
                type="button"
                className={`mobile-nav-item${active === id ? ' is-current' : ''}`}
                aria-current={active === id ? 'location' : undefined}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18, delay: shouldReduceMotion ? 0 : index * 0.035 }}
                onClick={() => navigate(id)}
              >
                <span className="mobile-nav-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="mobile-nav-prefix" aria-hidden="true">&gt;</span>
                <span className="mobile-nav-label">{label}</span>
                <ArrowUpRight className="mobile-nav-arrow" size={15} aria-hidden="true" />
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
    <AnimatePresence initial={false}>
      {menuOpen && (
        <motion.div
          key="mobile-menu-backdrop"
          className="mobile-menu-backdrop"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
          onClick={closeMenu}
        />
      )}
    </AnimatePresence>
    {paletteOpen && <div className="palette-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false) }}><section className="command-palette" role="dialog" aria-modal="true" aria-label="Quick navigation"><div className="palette-search"><Command size={17} /><span>Jump to a section...</span><kbd>ESC</kbd></div><p className="palette-label">NAVIGATION</p>{sections.map(({ label, id }, index) => <button className="palette-item" key={id} onClick={() => navigate(id)}><span className="palette-item-icon">{index === 0 ? <Globe2 size={16} /> : index === 3 ? <Braces size={16} /> : <ArrowRight size={16} />}</span><span>{label}</span><span className="palette-enter">↵</span></button>)}</section></div>}
  </>
}

const heroRoles = [
  { color: '#10b981' },
  { color: '#f59e0b' },
  { color: '#06b6d4' },
]

function Hero({ data }: { data: PortfolioData }) {
  const [activeRole, setActiveRole] = useState(0)
  const [rolePreviewing, setRolePreviewing] = useState(false)
  const [radarCategorySelected, setRadarCategorySelected] = useState(false)
  const [typedRole, setTypedRole] = useState('')
  const [deletingRole, setDeletingRole] = useState(false)
  const [cvNotice, setCvNotice] = useState('')
  const role = heroRoles[activeRole]
  const fallbackRoles = ['Cyber Security Engineer', 'Bug Bounty Hunter', 'Full-Stack Developer']
  const roleText = data.roles[activeRole] ?? fallbackRoles[activeRole]
  const roleCount = Math.min(heroRoles.length, data.roles.length || fallbackRoles.length)
  const selectRole = (index: number) => { setTypedRole(''); setDeletingRole(false); setActiveRole(index) }

  useEffect(() => {
    if (rolePreviewing || radarCategorySelected) return
    const delay = deletingRole ? 38 : typedRole.length === roleText.length ? 1500 : typedRole.length === 0 ? 260 : 72
    const timer = window.setTimeout(() => {
      if (deletingRole && typedRole.length > 0) {
        setTypedRole((text) => text.slice(0, -1))
      } else if (deletingRole) {
        setDeletingRole(false)
        setActiveRole((index) => (index + 1) % roleCount)
      } else if (typedRole.length < roleText.length) {
        setTypedRole(roleText.slice(0, typedRole.length + 1))
      } else {
        setDeletingRole(true)
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }, [deletingRole, radarCategorySelected, rolePreviewing, roleText, roleCount, typedRole])

  const downloadCv = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    try {
      const response = await fetch('/Mohamed Hassan - Cybersecurity & Full-Stack CV.pdf', { method: 'HEAD' })
      if (!response.ok) {
        setCvNotice('The PDF CV is not available yet. Add Mohamed_Hassan_CV.pdf to the public folder to enable downloads.')
      } else {
        const downloadLink = document.createElement('a')
        downloadLink.href = '/Mohamed Hassan - Cybersecurity & Full-Stack CV.pdf'
        downloadLink.download = 'Mohamed_Hassan_CV.pdf'
        document.body.appendChild(downloadLink)
        downloadLink.click()
        downloadLink.remove()
      }
    } catch {
      setCvNotice('The PDF CV is not available yet. Add Mohamed_Hassan_CV.pdf to the public folder to enable downloads.')
    }
    window.setTimeout(() => setCvNotice(''), 5000)
  }

  return <motion.section className="hero" id="top" data-role={activeRole} animate={{ '--role-color': role.color }} transition={{ duration: 0.55, ease: 'easeInOut' }}><div className="hero-grid" aria-hidden="true" /><div className="hero-content"><motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="terminal-badge"><span className="terminal-prompt">~$</span> whoami <span className="terminal-cursor" /></motion.div>
      <motion.p className="hero-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>SECURITY RESEARCHER <span>·</span> SOFTWARE ENGINEER</motion.p>
      <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}>{data.name.split(' ')[0]}<br /><span>{data.name.split(' ').slice(1).join(' ')}</span><i className="hero-period">.</i></motion.h1>
      <div className="role-line" aria-live="polite"><motion.span className="role-prefix" animate={{ color: role.color }} transition={{ duration: 0.45 }}>&gt;</motion.span><span className="role-output"><span className="role-text" style={{ color: role.color }}>{typedRole}</span><motion.span className="role-caret" animate={{ backgroundColor: role.color }} transition={{ duration: 0.45 }} /></span></div>
      <motion.p className="hero-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{data.tagline}</motion.p>
      <motion.div className="hero-ctas" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}><a className="button-primary" href="#projects">View Projects <ArrowDownRight size={16} /></a><a className="button-secondary" href="#contact">Contact Me <ArrowUpRight size={15} /></a><a className="button-download" href="/Mohamed_Hassan_CV.pdf" download="Mohamed_Hassan_CV.pdf" onClick={downloadCv}><Download size={15} /> Download CV</a></motion.div>
      <p className="cv-notice" role="status" aria-live="polite">{cvNotice}</p>
      <motion.div className="hero-socials" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}><span className="social-caption">FIND ME ON</span>{getSocials(data.linkedin).map(({ name, href, icon: Icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="social-icon"><Icon size={16} /></a>)}</motion.div>
    </div><a href="#about" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ChevronDown size={14} /></a><HeroCoreVisual activeMode={activeRole} onModeChange={selectRole} onCategorySelectionChange={setRadarCategorySelected} onInteractionStart={() => setRolePreviewing(true)} onInteractionEnd={() => setRolePreviewing(false)} /></motion.section>
}

function About({ data }: { data: PortfolioData }) {
  const [activeProfileSlide, setActiveProfileSlide] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const manualPauseUntil = useRef(0)
  const isInView = useInView(sectionRef, { amount: 'some' })
  const profileSlides = data.profileSlides.map((slide) => {
    const [title, ...fields] = slide.split('|')
    return { title, fields: fields.map((field) => { const [label, value] = field.split('='); return { label, value } }) }
  })
  const currentSlide = profileSlides[activeProfileSlide]
  const selectProfileSlide = (index: number, manual = false) => {
    setActiveProfileSlide(index)
    if (manual) manualPauseUntil.current = Date.now() + 2500
  }
  const moveProfileSlide = (direction: number, manual = false) => {
    selectProfileSlide((activeProfileSlide + direction + profileSlides.length) % profileSlides.length, manual)
  }

  useEffect(() => {
    if (!isInView || isHovered || profileSlides.length < 2) return
    const timer = window.setInterval(() => {
      if (Date.now() >= manualPauseUntil.current) {
        setActiveProfileSlide((index) => (index + 1) % profileSlides.length)
      }
    }, 1600)
    return () => window.clearInterval(timer)
  }, [isInView, isHovered, profileSlides.length])

  return (
    <section ref={sectionRef} id="about" className="content-section about-section">
      <SectionHeading index="01" title="About me" note="A LITTLE CONTEXT" />
      <div className="about-layout">
        <Reveal className="about-copy">
          <p className="about-lead">I work where <span>curiosity meets security.</span></p>
          <p>{data.about}</p>
          <p className="about-last">From probing request flows to shaping thoughtful interfaces, I care about the details that make software resilient and a pleasure to use.</p>
        </Reveal>
        <Reveal delay={0.12}>
          <SpotlightCard className="status-card" onMouseEnter={() => { setIsHovered(true); moveProfileSlide(1) }} onMouseLeave={() => setIsHovered(false)}>
            <div className="status-title"><span className="status-lights" aria-hidden="true">{[0, 1, 2].map((index) => <motion.i key={index} animate={{ backgroundColor: activeProfileSlide === index ? '#10b981' : '#2a2f35', scale: activeProfileSlide === index ? 1.25 : 1, boxShadow: activeProfileSlide === index ? '0 0 8px #10b98188' : '0 0 0 transparent' }} transition={{ duration: 0.22, ease: 'easeOut' }} />)}</span><span>{currentSlide?.title ?? 'system.profile'}</span><span className="status-card-icon"><Terminal size={14} /></span></div>
            <div className="status-body" aria-live="polite" aria-atomic="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={currentSlide?.title ?? 'system.profile'} className="profile-slide" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
                  <div className="status-comment">// {currentSlide?.title === 'system.profile' ? 'current coordinates' : currentSlide?.title === 'current.stack' ? 'tools in rotation' : 'currently building'}</div>
                  {currentSlide?.fields.map(({ label, value }) => <p key={label}><span>{label}</span><b className={label === 'status' ? 'status-open' : undefined}>{label === 'status' && <i />}{value}</b></p>)}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="status-footer"><span><span className="green-dot" /> PROFILE ONLINE</span><div className="profile-controls"><button type="button" onClick={() => moveProfileSlide(-1, true)} aria-label="Previous profile slide">PREV</button><div className="profile-dots" role="group" aria-label="Choose profile slide">{profileSlides.map((slide, index) => <button key={slide.title} type="button" className={index === activeProfileSlide ? 'is-active' : ''} aria-label={`Show ${slide.title} slide`} aria-pressed={index === activeProfileSlide} onClick={(event) => { event.stopPropagation(); selectProfileSlide(index, true) }} />)}</div><button type="button" onClick={() => moveProfileSlide(1, true)} aria-label="Next profile slide">NEXT</button></div></div>
          </SpotlightCard>
        </Reveal>
      </div>
      <div className="education-block">
        <Reveal>
          <div className="mini-section-label"><span className="eyebrow-dot" /> EDUCATION</div>
          {data.education.map((item) => {
            const [title, school, date, detail] = item.split('|')
            return (
              <div className="education-row" key={title}>
                <div className="education-mark"><span /></div>
                <div className="education-info"><h3>{title}</h3><p>{school}</p><p className="education-detail">{detail}</p></div>
                <span className="education-date">{date}</span>
              </div>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}

function Experience({ data }: { data: PortfolioData }) {
  return <section id="experience" className="content-section experience-section"><SectionHeading index="02" title="Experience" note="FIELD NOTES" /><div className="experience-list">{data.experience.map((entry, index) => { const [title, organization, description] = entry.split('|'); return <Reveal key={title} delay={index * 0.08}><motion.article className="experience-item" whileHover={{ scale: 1.015, x: 6 }} transition={{ type: 'spring', stiffness: 280, damping: 24 }}><span className="experience-index">0{index + 1}</span><div className="experience-main"><p className="experience-org">{organization}</p><h3>{title}</h3><p className="experience-description">{description}</p></div><span className="experience-mark"><ArrowUpRight size={17} /></span></motion.article></Reveal> })}</div></section>
}

function Skills({ data }: { data: PortfolioData }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeTab = skillTabs[activeIndex]
  const skillMap: Record<SkillTab, string[]> = { 'Offensive Security': data.securitySkills, 'Backend & Data': data.backendSkills, 'Frontend & Tools': data.frontendSkills }
  const skillControls = ['▲', '●', '▼']
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let nextIndex = activeIndex
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (activeIndex + 1) % skillTabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (activeIndex - 1 + skillTabs.length) % skillTabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = skillTabs.length - 1
    else return
    event.preventDefault()
    setActiveIndex(nextIndex)
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus()
  }

  return (
    <section id="skills" className="content-section skills-section">
      <SectionHeading index="03" title="Tools of the trade" note="MY STACK" />
      <Reveal>
        <div className="skill-panel">
          <div className="skill-tabs" role="tablist" aria-label="Skill categories" onKeyDown={handleTabKeyDown}>
            {skillTabs.map((tab, index) => (
              <button
                key={tab}
                id={`skill-tab-${index}`}
                className={activeIndex === index ? 'skill-tab selected' : 'skill-tab'}
                type="button"
                role="tab"
                aria-selected={activeIndex === index}
                aria-controls="skill-grid"
                tabIndex={activeIndex === index ? 0 : -1}
                onClick={() => setActiveIndex(index)}
              >
                {tab}
                <span className="skill-tab-count">{String(skillMap[tab].length).padStart(2, '0')}</span>
                {activeIndex === index && (
                  <motion.i
                    className="skill-tab-indicator"
                    layoutId="skill-tab-indicator"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                  />
                )}
              </button>
            ))}
          </div>
          <div className="skill-explorer">
            <motion.div
              key={activeTab}
              id="skill-grid"
              className="skill-grid"
              role="tabpanel"
              aria-labelledby={`skill-tab-${activeIndex}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              {skillMap[activeTab].map((skill, index) => (
                <motion.span
                  key={skill}
                  className="skill-chip"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.025 }}
                >
                  <span className="skill-chip-dot" />
                  {skill}
                </motion.span>
              ))}
            </motion.div>
            <div className="skill-control-rail" role="group" aria-label="Quick skill category selector">
              {skillControls.map((symbol, index) => (
                <button
                  key={symbol}
                  type="button"
                  className={activeIndex === index ? 'skill-control selected' : 'skill-control'}
                  aria-label={`Select ${skillTabs[index]}`}
                  aria-pressed={activeIndex === index}
                  aria-controls="skill-grid"
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </div>
          <div className="skill-panel-footer"><span><Zap size={13} /> CONTINUOUSLY LEARNING</span><span>SELECT A CATEGORY TO EXPLORE</span></div>
        </div>
      </Reveal>
    </section>
  )
}

function Projects({ data }: { data: PortfolioData }) {
  const [filter, setFilter] = useState('All')
  const filters = ['All', 'Security', 'Full-Stack']
  const projects = data.projects.map((entry) => { const [title, category, description, slug, previewImage] = entry.split('|'); return { title, category, description, slug, previewImage } }).filter((project) => filter === 'All' || project.category === filter)
  return <section id="projects" className="content-section projects-section"><SectionHeading index="04" title="Selected projects" note="THINGS I’VE BUILT" /><Reveal><div className="projects-toolbar"><p>Security labs, useful tools, and software made with care.</p><div className="project-filters" role="group" aria-label="Filter projects">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter-button filter-active' : 'filter-button'}>{item}</button>)}</div></div></Reveal><motion.div className="project-grid">{projects.map((project, index) => <motion.article key={project.slug} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.35, delay: index * 0.04 }}><SpotlightCard className="project-card"><ProjectPreview title={project.title} slug={project.slug} image={project.previewImage} /><div className="project-body"><div className="project-title-row"><h3>{project.title}</h3><span className="project-arrow"><ArrowUpRight size={16} /></span></div><p>{project.description}</p><div className="project-card-footer"><span>{project.category === 'Security' ? <LockKeyhole size={13} /> : <Braces size={13} />}{project.category === 'Security' ? 'APPLICATION SECURITY' : 'FULL-STACK DEVELOPMENT'}</span><span>CASE STUDY <ArrowRight size={12} /></span></div></div></SpotlightCard></motion.article>)}</motion.div></section>
}

function Services({ data }: { data: PortfolioData }) {
  const icons = [Crosshair, Braces, Shield]
  return <section id="services" className="content-section services-section"><SectionHeading index="05" title="How I can help" note="WHAT I DO" /><div className="service-grid">{data.services.map((entry, index) => { const [title, description] = entry.split('|'); const Icon = icons[index] ?? Shield; return <Reveal key={title} delay={index * 0.08}><SpotlightCard className="service-card"><div className="service-icon"><Icon size={19} strokeWidth={1.6} /></div><span className="service-number">0{index + 1}</span><h3>{title}</h3><p>{description}</p><span className="service-link">LET&apos;S TALK <ArrowUpRight size={14} /></span></SpotlightCard></Reveal> })}</div></section>
}

function Achievements({ data }: { data: PortfolioData }) {
  return <section className="content-section achievements-section"><SectionHeading index="06" title="Proof of work" note="CREDENTIALS & MILESTONES" /><div className="achievements-layout"><Reveal className="cert-list">{data.certifications.map((cert, index) => <div className="cert-item" key={cert}><span className="cert-icon"><Check size={14} /></span><span>{cert}</span><span className="cert-year">0{index + 1}</span></div>)}</Reveal><Reveal className="highlights-panel" delay={0.12}><div className="highlights-header"><span><Shield size={14} /> RECOGNITION</span><span>03 ITEMS</span></div>{data.highlights.map((item) => <p className="highlight-item" key={item}><span className="highlight-dash">—</span>{item}</p>)}</Reveal></div></section>
}

function ContactSection({ data }: { data: PortfolioData }) {
  const [copied, setCopied] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionState, setSubmissionState] = useState<'success' | 'error' | 'invalid' | null>(null)
  const copyEmail = async () => { try { await navigator.clipboard.writeText(data.email); setCopied(true); window.setTimeout(() => setCopied(false), 1800) } catch { window.location.href = `mailto:${data.email}` } }
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const message = String(form.get('message') ?? '').trim()
    setSubmissionState(null)
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || '203ee094-906d-4a3b-81a0-144be3279e30'
    if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !message || message.length > 3000) {
      setSubmissionState('invalid')
      return
    }
    setIsSubmitting(true)
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name,
          email,
          message,
          subject: 'New portfolio contact form submission',
          from_name: name,
        }),
      })
      const data = await response.json()
      if (!response.ok || data.success !== true) throw new Error('Submission failed')
      formElement.reset()
      setSubmissionState('success')
    } catch {
      setSubmissionState('error')
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <section id="contact" className="content-section contact-section">
      <div className="contact-shell">
        <Reveal className="contact-intro">
          <span className="eyebrow"><span className="eyebrow-dot" />07 / OPEN CHANNEL</span>
          <h2>Have a challenge?<br /><span>Let&apos;s talk.</span></h2>
          <p>Have a security assessment in mind or a product you&apos;re building? I&apos;m always happy to talk through an interesting problem.</p>
          <button className="email-copy" type="button" onClick={copyEmail}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'Email copied' : data.email}</span>
            <ArrowUpRight size={14} />
          </button>
        </Reveal>
        <Reveal delay={0.12}>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-topline">
              <span>START A CONVERSATION</span>
              <span><i /> TYPICALLY REPLIES IN 24H</span>
            </div>
            <label>Your name<input name="name" autoComplete="name" placeholder="Jane Smith" required maxLength={100} /></label>
            <label>Email address<input name="email" type="email" autoComplete="email" placeholder="jane@company.com" required maxLength={254} /></label>
            <label>Your message<textarea name="message" placeholder="Tell me a little about what you’re working on..." rows={4} required maxLength={3000} /></label>
            <button className="form-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send a message'}
              {!isSubmitting && <ArrowUpRight size={16} />}
            </button>
            {submissionState === 'success' && <p className="form-feedback form-feedback-success" role="status">Message sent successfully! I&apos;ll contact you within 24h.</p>}
            {submissionState === 'invalid' && (
              <div className="form-feedback form-feedback-error" role="alert">
                <p>Please enter a valid name, email address, and message.</p>
                <button type="button" onClick={copyEmail}>{copied ? 'Email copied' : `Copy ${data.email}`}</button>
              </div>
            )}
            {submissionState === 'error' && (
              <div className="form-feedback form-feedback-error" role="alert">
                <p>Couldn&apos;t send your message. Please try again or email me directly.</p>
                <button type="button" onClick={copyEmail}>{copied ? 'Email copied' : `Copy ${data.email}`}</button>
              </div>
            )}
            <span className="form-note"><LockKeyhole size={12} /> Messages are delivered directly to inbox.</span>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

export default function Portfolio({ data }: { data: PortfolioData }) {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })
  const [active, setActive] = useState<SectionId | ''>('')
  useEffect(() => {
    const observers: IntersectionObserver[] = []
    sections.forEach(({ id }) => { const element = document.getElementById(id); if (!element) return; const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setActive(id) }, { rootMargin: '-35% 0px -55% 0px' }); observer.observe(element); observers.push(observer) })
    return () => observers.forEach((observer) => observer.disconnect())
  }, [])
  return <main className="portfolio-root" id="top"><AmbientBinaryLayer /><motion.div className="reading-progress" style={{ scaleX: progress }} /><Navigation active={active} onNavigate={setActive} /><Hero data={data} /><About data={data} /><Experience data={data} /><Skills data={data} /><Projects data={data} /><Services data={data} /><Achievements data={data} /><ContactSection data={data} /><footer className="site-footer"><a className="footer-brand" href="#top"><span className="wordmark-icon"><Terminal size={15} /></span> mohsaar<span>.</span></a><span className="footer-credit">CRAFTED WITH CURIOSITY <span>·</span> © 2026 MOHAMED HASSAN</span><div className="footer-socials">{getSocials(data.linkedin).map(({ name, href, icon: Icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={15} /></a>)}</div></footer></main>
}
