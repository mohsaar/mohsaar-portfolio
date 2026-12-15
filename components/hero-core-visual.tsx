'use client'

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

const modes = [
  { label: 'APPSEC', header: 'APPSEC', focus: 'APPLICATION SECURITY', detail: 'Auth / ingress controls · input & access testing', signal: 'APPLICATION SECURITY' },
  { label: 'FULL-STACK', header: 'FULL-STACK', focus: 'FULL-STACK ARCHITECTURE', detail: 'API flows · core runtime · relational data', signal: 'SYSTEM DESIGN' },
  { label: 'SYSTEMS', header: 'HUNTING / RECON', focus: 'HUNTING / RECON', detail: 'Surface mapping · enumeration · systems research', signal: 'SURFACE ANALYSIS' },
]

const architectureNodes = [
  { id: 'ingress', label: 'INGRESS', x: 92, y: 150, signature: 'Routes · exposed surfaces', detail: 'Entry points and input boundaries', skillName: 'Input & Ingress Validation', callout: 'Input surfaces & entry points', signal: 'ENTRY SURFACE', width: 58 },
  { id: 'auth', label: 'AUTH', x: 150, y: 92, signature: 'Identity · access control', detail: 'Session and authorization flows', skillName: 'Auth & Session Security', callout: 'Identity & access checks', signal: 'IDENTITY LAYER', width: 48 },
  { id: 'query', label: 'QUERY', x: 208, y: 150, signature: 'Queries · state boundaries', detail: 'Relational data and cache paths', skillName: 'Database & Query Design', callout: 'Database queries & data flow', signal: 'DATA PLANE', width: 54 },
  { id: 'core', label: 'CORE', x: 150, y: 208, signature: 'Runtime · compiler stages', detail: 'Trusted internals and execution paths', skillName: 'Runtime & Compiler Systems', callout: 'Runtime & compiler internals', signal: 'SYSTEMS CORE', width: 48 },
]

const skillNodes = [
  { id: 'appsec', label: 'APPSEC', signature: 'SQLi / XSS / IDOR', detail: 'Application security testing', skillName: 'Input & Access Security', callout: 'Input validation & access flaws', signal: 'APPLICATION SECURITY', x: 150, y: 28, target: { x: 150, y: 92 } },
  { id: 'recon', label: 'RECON', signature: 'SUBFINDER / NMAP / FFUF', detail: 'Surface discovery and service mapping', skillName: 'Subdomain & Attack Surface Recon', callout: 'Surface discovery & enumeration', signal: 'HUNTING / RECON', x: 236, y: 64, target: { x: 92, y: 150 } },
  { id: 'exploit', label: 'EXPLOIT', signature: 'BURP / NUCLEI', detail: 'Request analysis and validation', skillName: 'Endpoint & Request Validation', callout: 'Request testing & validation', signal: 'EXPLOITATION TOOLING', x: 272, y: 150, target: { x: 150, y: 92 } },
  { id: 'full-stack', label: 'FULL-STACK', signature: 'LARAVEL / NEXT.JS', detail: 'Secure product flows end to end', skillName: 'API & Backend Architecture', callout: 'Secure application flows', signal: 'APPLICATION ARCHITECTURE', x: 236, y: 236, target: { x: 208, y: 150 } },
  { id: 'data', label: 'DATA', signature: 'POSTGRES / REDIS', detail: 'Relational state and cache design', skillName: 'Database & Query Design', callout: 'Relational data & cache', signal: 'DATA SYSTEMS', x: 150, y: 272, target: { x: 150, y: 208 } },
  { id: 'systems', label: 'SYSTEMS', signature: 'DFA COMPILER / ASM', detail: 'Lexers, parsers and low-level craft', skillName: 'Compiler & Low-Level Systems', callout: 'Lexers, parsers & assembly', signal: 'LOW-LEVEL SYSTEMS', x: 64, y: 236, target: { x: 150, y: 208 } },
  { id: 'network', label: 'NETWORK', signature: 'FORTINET / EJPT', detail: 'Network defense and practical testing', skillName: 'Endpoint & Port Enumeration', callout: 'Network discovery & services', signal: 'NETWORK SECURITY', x: 28, y: 150, target: { x: 92, y: 150 } },
  { id: 'research', label: 'RESEARCH', signature: '@0XMOHSAAR', detail: 'Independent security research and writing', skillName: 'Security Research & Analysis', callout: 'Security research & findings', signal: 'RESEARCH NOTES', x: 64, y: 64, target: { x: 92, y: 150 } },
]

const routes = skillNodes.map((node, index) => ({
  ...node,
  path: `M ${node.x} ${node.y} L ${node.target.x} ${node.target.y}`,
  from: { x: node.x, y: node.y },
  to: node.target,
  duration: 6.4 + index * 0.32,
  delay: index * 0.38,
}))

type CategoryId = 'appsec' | 'recon' | 'full-stack'

const modeCategoryIds: CategoryId[] = ['appsec', 'full-stack', 'recon']
const modeIndexByCategory: Record<CategoryId, number> = {
  appsec: 0,
  'full-stack': 1,
  recon: 2,
}
const categoryGroups: Record<CategoryId, { nodeIds: string[]; routeIds: string[] }> = {
  appsec: {
    nodeIds: ['ingress', 'auth', 'appsec', 'exploit'],
    routeIds: ['appsec', 'exploit'],
  },
  recon: {
    nodeIds: ['ingress', 'core', 'recon', 'network', 'research', 'systems'],
    routeIds: ['recon', 'network', 'research', 'systems'],
  },
  'full-stack': {
    nodeIds: ['query', 'core', 'full-stack', 'data'],
    routeIds: ['full-stack', 'data'],
  },
}

function distanceToSegment(x: number, y: number, from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSquared = dx * dx + dy * dy
  const projection = Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / lengthSquared))
  return Math.hypot(x - (from.x + projection * dx), y - (from.y + projection * dy))
}

type ThemeTokens = {
  accent: string
  cyan: string
  background: string
  foreground: string
  muted: string
  font: string
}

const polarTicks = Array.from({ length: 72 }, (_, index) => {
  const angle = (index * 5 - 90) * (Math.PI / 180)
  const major = index % 6 === 0
  const innerRadius = major ? 132 : 137
  const outerRadius = 143

  return {
    x1: (150 + Math.cos(angle) * innerRadius).toFixed(2),
    y1: (150 + Math.sin(angle) * innerRadius).toFixed(2),
    x2: (150 + Math.cos(angle) * outerRadius).toFixed(2),
    y2: (150 + Math.sin(angle) * outerRadius).toFixed(2),
    major,
  }
})

type HeroCoreVisualProps = {
  activeMode: number
  onModeChange: (index: number) => void
  onCategorySelectionChange: (selected: boolean) => void
  onInteractionStart: () => void
  onInteractionEnd: () => void
}

type NodeCalloutPosition = { nodeId: string; left: number; top: number }

export default function HeroCoreVisual({ activeMode, onModeChange, onCategorySelectionChange, onInteractionStart, onInteractionEnd }: HeroCoreVisualProps) {
  const shouldReduceMotion = useReducedMotion() ?? false
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const visualRef = useRef<HTMLDivElement>(null)
  const springX = useSpring(pointerX, { stiffness: 260, damping: 30, mass: 0.2 })
  const springY = useSpring(pointerY, { stiffness: 260, damping: 30, mass: 0.2 })
  const outerX = useTransform(springX, (value) => value * 0.35)
  const outerY = useTransform(springY, (value) => value * 0.35)
  const mode = modes[activeMode]
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | null>(null)
  const [ambientCategoryId, setAmbientCategoryId] = useState<CategoryId | null>(null)
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [calloutPosition, setCalloutPosition] = useState<NodeCalloutPosition | null>(null)
  const [pulseBoosted, setPulseBoosted] = useState(false)
  const [themeTokens, setThemeTokens] = useState<ThemeTokens | null>(null)
  const activeCategoryId = selectedCategoryId
  const activeCategory = selectedCategoryId ? categoryGroups[selectedCategoryId] : null
  const ambientCategory = ambientCategoryId ? categoryGroups[ambientCategoryId] : null
  const calloutNodeId = focusedNodeId ?? selectedNodeId

  useEffect(() => {
    if (selectedCategoryId || shouldReduceMotion) {
      setAmbientCategoryId(null)
      return
    }

    const phases: Array<{ category: CategoryId | null; duration: number }> = [
      { category: 'appsec', duration: 850 },
      { category: 'recon', duration: 850 },
      { category: 'full-stack', duration: 850 },
      { category: null, duration: 700 },
    ]
    let phaseIndex = 0
    let timer: number
    const advance = () => {
      const phase = phases[phaseIndex]
      setAmbientCategoryId(phase.category)
      phaseIndex = (phaseIndex + 1) % phases.length
      timer = window.setTimeout(advance, phase.duration)
    }

    timer = window.setTimeout(advance, 300)
    return () => window.clearTimeout(timer)
  }, [selectedCategoryId, shouldReduceMotion])

  useEffect(() => {
    if (!calloutNodeId) {
      setCalloutPosition(null)
      return
    }

    const node = skillNodes.find((item) => item.id === calloutNodeId)
      ?? architectureNodes.find((item) => item.id === calloutNodeId)
    const instrument = visualRef.current?.querySelector('.core-instrument')
    if (!node || !instrument) return

    const updatePosition = () => {
      const instrumentBounds = instrument.getBoundingClientRect()
      const left = instrumentBounds.width * node.x / 300
      const top = instrumentBounds.height * node.y / 300

      setCalloutPosition((current) => (
        current?.nodeId === calloutNodeId && current.left === left && current.top === top
          ? current
          : { nodeId: calloutNodeId, left, top }
      ))
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [calloutNodeId])

  useEffect(() => {
    if (!selectedNodeId && !selectedCategoryId) return

    const dismissOnOutsidePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !visualRef.current?.contains(event.target)) {
        setSelectedNodeId(null)
        if (selectedCategoryId) {
          setSelectedCategoryId(null)
          onCategorySelectionChange(false)
        }
      }
    }

    document.addEventListener('pointerdown', dismissOnOutsidePointerDown)
    return () => document.removeEventListener('pointerdown', dismissOnOutsidePointerDown)
  }, [onCategorySelectionChange, selectedCategoryId, selectedNodeId])

  useEffect(() => {
    const root = document.documentElement
    const body = document.body
    const updateTokens = () => {
      const rootStyle = getComputedStyle(root)
      const bodyStyle = getComputedStyle(body)
      const token = (name: string, fallback: string) => (
        bodyStyle.getPropertyValue(name).trim()
        || rootStyle.getPropertyValue(name).trim()
        || fallback
      )
      const nextTokens = {
        accent: token('--primary', token('--green', '#10b981')),
        cyan: token('--accent', token('--cyan', '#06b6d4')),
        background: token('--background', '#090b0a'),
        foreground: token('--foreground', '#e7ece8'),
        muted: token('--muted-foreground', '#828c85'),
        font: token('--font-mono', bodyStyle.fontFamily || 'monospace'),
      }

      setThemeTokens((current) => (
        current
        && current.accent === nextTokens.accent
        && current.cyan === nextTokens.cyan
        && current.background === nextTokens.background
        && current.foreground === nextTokens.foreground
        && current.muted === nextTokens.muted
        && current.font === nextTokens.font
          ? current
          : nextTokens
      ))
    }

    updateTokens()
    const observer = new MutationObserver(updateTokens)
    const options = { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] }
    observer.observe(root, options)
    observer.observe(body, options)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual) return

    const updatePointer = (event: PointerEvent) => {
      if (shouldReduceMotion || event.pointerType === 'touch') return
      const bounds = visual.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return
      pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 10)
      pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 10)

      const instrument = visual.querySelector('.core-instrument')
      if (!instrument) return
      const instrumentBounds = instrument.getBoundingClientRect()
      if (instrumentBounds.width === 0 || instrumentBounds.height === 0) return
      const x = ((event.clientX - instrumentBounds.left) / instrumentBounds.width) * 300
      const y = ((event.clientY - instrumentBounds.top) / instrumentBounds.height) * 300
      const nearRoute = routes.some((route) => distanceToSegment(x, y, route.from, route.to) < 18)
      setPulseBoosted((current) => current === nearRoute ? current : nearRoute)
    }

    const nodeIdForTarget = (target: EventTarget | null) => (
      target instanceof Element
        ? target.closest('[data-node-id]')?.getAttribute('data-node-id') ?? null
        : null
    )
    const handlePointerOver = (event: PointerEvent) => {
      const nodeId = nodeIdForTarget(event.target)
      if (nodeId) setFocusedNodeId(nodeId)
    }
    const handlePointerOut = (event: PointerEvent) => {
      if (!nodeIdForTarget(event.target)) return
      setFocusedNodeId(nodeIdForTarget(event.relatedTarget))
    }
    const handlePointerLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
      setPulseBoosted(false)
      setFocusedNodeId(null)
      onInteractionEnd()
    }

    visual.addEventListener('pointerenter', onInteractionStart)
    visual.addEventListener('pointermove', updatePointer)
    visual.addEventListener('pointerover', handlePointerOver)
    visual.addEventListener('pointerout', handlePointerOut)
    visual.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      visual.removeEventListener('pointerenter', onInteractionStart)
      visual.removeEventListener('pointermove', updatePointer)
      visual.removeEventListener('pointerover', handlePointerOver)
      visual.removeEventListener('pointerout', handlePointerOut)
      visual.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [onInteractionEnd, onInteractionStart, pointerX, pointerY, shouldReduceMotion])

  const themeStyle = themeTokens
    ? {
        '--core-accent': themeTokens.accent,
        '--core-cyan': themeTokens.cyan,
        '--core-background': themeTokens.background,
        '--core-foreground': themeTokens.foreground,
        '--core-muted': themeTokens.muted,
        '--core-font': themeTokens.font,
      } as CSSProperties
    : undefined

  const focusNode = (id: string) => setFocusedNodeId(id)
  const blurNode = (id: string) => setFocusedNodeId((current) => current === id ? null : current)
  const toggleCategory = (categoryId: CategoryId) => {
    const nextCategory = selectedCategoryId === categoryId ? null : categoryId
    setSelectedCategoryId(nextCategory)
    setSelectedNodeId(null)
    if (nextCategory) onModeChange(modeIndexByCategory[nextCategory])
    onCategorySelectionChange(nextCategory !== null)
  }
  const selectNode = (id: string) => {
    setFocusedNodeId(id)
    setSelectedNodeId((current) => current === id ? null : id)
  }
  const clearCategorySelection = () => {
    if (!selectedCategoryId) return
    setSelectedCategoryId(null)
    onCategorySelectionChange(false)
  }
  const categoryClass = (id: string, ids: string[]) => (
    activeCategory ? (ids.includes(id) ? ' is-highlighted' : ' is-dimmed') : ''
  )
  const ambientClass = (id: string, ids: string[]) => (
    !selectedCategoryId && ambientCategory && ids.includes(id) ? ' is-ambient-highlighted' : ''
  )
  const ambientLabelClass = (categoryId: CategoryId) => (
    !selectedCategoryId && ambientCategoryId === categoryId ? ' is-ambient-active' : ''
  )
  const handleNodeKeyDown = (event: React.KeyboardEvent<SVGGElement>, id: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    selectNode(id)
  }

  const orbitTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 64, repeat: Infinity, ease: 'linear' as const }
  const focusedSkill = skillNodes.find((node) => node.id === focusedNodeId)
  const focusedArchitectureNode = architectureNodes.find((node) => node.id === focusedNodeId)
  const readoutTitle = focusedSkill
    ? `${focusedSkill.label} · ${focusedSkill.signature}`
    : focusedArchitectureNode
      ? `${focusedArchitectureNode.label} · ${focusedArchitectureNode.signature}`
      : `${String(activeMode + 1).padStart(2, '0')} // ${mode.focus}`
  const readoutDetail = focusedSkill?.detail ?? focusedArchitectureNode?.detail ?? mode.detail
  const readoutSignal = focusedSkill?.signal ?? focusedArchitectureNode?.signal ?? mode.signal
  const calloutNode = skillNodes.find((node) => node.id === calloutNodeId)
    ?? architectureNodes.find((node) => node.id === calloutNodeId)
  const calloutOffset = calloutNodeId === 'core'
    ? 42
    : architectureNodes.some((node) => node.id === calloutNodeId) ? 32 : 18

  return (
    <div
      ref={visualRef}
      className="hero-core-visual"
      data-mode={activeMode}
      data-active-category={activeCategoryId}
      data-ambient-category={ambientCategoryId}
      data-pulse-boosted={pulseBoosted}
      style={themeStyle}
      role="group"
      aria-label="Autonomous Threat and Architecture Core"
      onFocusCapture={onInteractionStart}
      onClick={(event) => {
        const target = event.target instanceof Element ? event.target : null
        if (!target || target.closest('.core-micro-label, .core-mode, .core-node-callout')) return
        clearCategorySelection()
        if (!target.closest('.core-graph-layer [data-node-id]')) {
          setSelectedNodeId(null)
        }
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusedNodeId(null)
          onInteractionEnd()
        }
      }}
    >
      <div className="core-shell">
        <div className="core-header">
          <span><i className="core-status-light" /> AUTONOMOUS THREAT / {mode.header}</span>
          <span className="core-location">EGYPT</span>
        </div>
        <div className="core-instrument">
          <motion.svg
            className="core-orbit-layer core-orbit-outer"
            aria-hidden="true"
            viewBox="0 0 300 300"
            style={{ x: outerX, y: outerY }}
            animate={shouldReduceMotion ? { rotate: 0 } : { rotate: 360 }}
            transition={orbitTransition}
          >
            <circle className="core-ring-muted" cx="150" cy="150" r="143" />
            <circle className="core-ring-emerald" cx="150" cy="150" r="126" />
            <circle className="core-ring-cyan" cx="150" cy="150" r="111" />
            {polarTicks.map((tick, index) => (
              <line
                key={index}
                className={tick.major ? 'core-polar-tick is-major' : 'core-polar-tick'}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
              />
            ))}
            <text className="core-degree" x="150" y="13" textAnchor="middle">000°</text>
            <text className="core-degree" x="287" y="153" textAnchor="end">090°</text>
            <text className="core-degree" x="150" y="296" textAnchor="middle">180°</text>
            <text className="core-degree" x="13" y="153" textAnchor="start">270°</text>
          </motion.svg>
          <motion.svg
            className="core-orbit-layer core-orbit-inner"
            aria-hidden="true"
            viewBox="0 0 300 300"
            style={{ x: springX, y: springY }}
            animate={shouldReduceMotion ? { rotate: 0 } : { rotate: -360 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 86, repeat: Infinity, ease: 'linear' }}
          >
            <circle className="core-ring-dashed" cx="150" cy="150" r="98" />
            <circle className="core-ring-dashed core-ring-dashed-small" cx="150" cy="150" r="78" />
            <path className="core-reticle" d="M150 31v18m0 202v18M31 150h18m202 0h18M66 66l13 13m142 142 13 13m0-168-13 13M79 221l-13 13" />
          </motion.svg>
          <motion.div
            className="core-radar-sweep"
            aria-hidden="true"
            animate={shouldReduceMotion ? { rotate: 0, opacity: 0.12 } : { rotate: 360, opacity: [0.2, 0.55, 0.2] }}
            transition={shouldReduceMotion ? { duration: 0 } : { rotate: { duration: 24, repeat: Infinity, ease: 'linear' }, opacity: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
          />
          <motion.svg
            className="core-graph-layer"
            viewBox="0 0 300 300"
            role="group"
            aria-label="Interactive capability nodes and architecture routes"
            style={{ x: springX, y: springY }}
          >
            <defs>
              <radialGradient id="core-node-glow">
                <stop offset="0%" stopColor="var(--telemetry-accent)" stopOpacity=".24" />
                <stop offset="100%" stopColor="var(--telemetry-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            {routes.map((route) => (
              <path
                key={route.id}
                className={`core-route-glow${categoryClass(route.id, activeCategory?.routeIds ?? [])}${ambientClass(route.id, ambientCategory?.routeIds ?? [])}`}
                d={route.path}
              />
            ))}
            {routes.map((route) => (
              <path
                key={`${route.id}-line`}
                className={`core-route${categoryClass(route.id, activeCategory?.routeIds ?? [])}${ambientClass(route.id, ambientCategory?.routeIds ?? [])}`}
                d={route.path}
              />
            ))}
            {routes.map((route) => (
              <motion.path
                key={`${route.id}-trail`}
                className={`core-pulse-trail${categoryClass(route.id, activeCategory?.routeIds ?? [])}${ambientClass(route.id, ambientCategory?.routeIds ?? [])}`}
                d={route.path}
                pathLength={100}
                strokeDasharray="13 87"
                initial={{ strokeDashoffset: 100, opacity: 0 }}
                animate={shouldReduceMotion
                  ? { strokeDashoffset: 0, opacity: 0.18 }
                  : { strokeDashoffset: [100, 0], opacity: [0, pulseBoosted ? 1 : 0.65, 0] }}
                transition={shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: route.duration / (pulseBoosted ? 2.3 : 1), delay: pulseBoosted ? 0 : route.delay, repeat: Infinity, ease: 'linear' }}
              />
            ))}
            {routes.map((route, index) => (
              <motion.circle
                key={`${route.id}-packet`}
                className={`${index % 2 === 0 ? 'core-data-packet' : 'core-data-packet is-cyan'}${categoryClass(route.id, activeCategory?.routeIds ?? [])}${ambientClass(route.id, ambientCategory?.routeIds ?? [])}`}
                r={pulseBoosted ? 2.8 : index % 2 === 0 ? 2.2 : 1.7}
                initial={{ cx: route.from.x, cy: route.from.y, opacity: 0 }}
                animate={shouldReduceMotion
                  ? { cx: route.from.x, cy: route.from.y, opacity: 0.75 }
                  : { cx: [route.from.x, route.to.x], cy: [route.from.y, route.to.y], opacity: [0, 1, 1, 0] }}
                transition={shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: route.duration / (pulseBoosted ? 2.3 : 1), delay: pulseBoosted ? 0 : route.delay, repeat: Infinity, ease: 'linear' }}
              />
            ))}
            {architectureNodes.map((node) => (
              <g
                key={node.id}
                data-node-id={node.id}
                className={`core-node${node.id === 'core' ? ' core-node-primary' : ''}${focusedNodeId === node.id || selectedNodeId === node.id ? ' is-active' : ''}${categoryClass(node.id, activeCategory?.nodeIds ?? [])}${ambientClass(node.id, ambientCategory?.nodeIds ?? [])}`}
                transform={`translate(${node.x} ${node.y})`}
                tabIndex={0}
                role="button"
                aria-label={`${node.skillName}: ${node.callout}. ${node.signature}.`}
                aria-expanded={calloutNodeId === node.id}
                aria-controls="core-node-callout"
                onFocus={() => focusNode(node.id)}
                onBlur={() => blurNode(node.id)}
                onClick={() => selectNode(node.id)}
                onKeyDown={(event) => handleNodeKeyDown(event, node.id)}
              >
                <circle className="core-node-aura" r={focusedNodeId === node.id ? 36 : 28} fill="url(#core-node-glow)" />
                <rect x={-node.width / 2} y="-10" width={node.width} height="20" rx="2" />
                <circle className="core-node-indicator" cx={-node.width / 2 + 8} cy="0" r="2" />
                <text x="3" y="3">{node.label}</text>
              </g>
            ))}
            {skillNodes.map((node) => (
              <g
                key={node.id}
                data-node-id={node.id}
                className={`core-capability-node${focusedNodeId === node.id || selectedNodeId === node.id ? ' is-active' : ''}${categoryClass(node.id, activeCategory?.nodeIds ?? [])}${ambientClass(node.id, ambientCategory?.nodeIds ?? [])}`}
                transform={`translate(${node.x} ${node.y})`}
                tabIndex={0}
                role="button"
                aria-label={`${node.skillName}: ${node.callout}. ${node.signature}.`}
                aria-expanded={calloutNodeId === node.id}
                aria-controls="core-node-callout"
                onFocus={() => focusNode(node.id)}
                onBlur={() => blurNode(node.id)}
                onClick={() => selectNode(node.id)}
                onKeyDown={(event) => handleNodeKeyDown(event, node.id)}
              >
                <circle className="core-capability-halo" r="13" />
                <circle className="core-capability-point" r="3" />
                <circle className="core-capability-hit" r="14" />
              </g>
            ))}
          </motion.svg>
          <button
            type="button"
            className={`core-micro-label core-label-appsec${activeCategoryId === 'appsec' ? ' is-active' : ''}${ambientLabelClass('appsec')}`}
            data-category-id="appsec"
            aria-pressed={activeCategoryId === 'appsec'}
            onClick={() => toggleCategory('appsec')}
          >
            APPSEC
          </button>
          <button
            type="button"
            className={`core-micro-label core-label-recon${activeCategoryId === 'recon' ? ' is-active' : ''}${ambientLabelClass('recon')}`}
            data-category-id="recon"
            aria-pressed={activeCategoryId === 'recon'}
            onClick={() => toggleCategory('recon')}
          >
            HUNTING / RECON
          </button>
          <button
            type="button"
            className={`core-micro-label core-label-stack${activeCategoryId === 'full-stack' ? ' is-active' : ''}${ambientLabelClass('full-stack')}`}
            data-category-id="full-stack"
            aria-pressed={activeCategoryId === 'full-stack'}
            onClick={() => toggleCategory('full-stack')}
          >
            FULL-STACK
          </button>
          {calloutNode && calloutPosition?.nodeId === calloutNodeId && (
            <div
              id="core-node-callout"
              className="core-node-callout"
              role="status"
              aria-live="polite"
              style={{
                left: `clamp(88px, ${calloutPosition.left}px, calc(100% - 88px))`,
                top: `${calloutPosition.top}px`,
                '--node-callout-offset': `${calloutOffset}px`,
              } as CSSProperties}
            >
              <span className="core-node-callout-title">{calloutNode.skillName}</span>
              <span className="core-node-callout-detail">{calloutNode.callout}</span>
            </div>
          )}
        </div>
        <div className="core-readout" id="core-readout" role="region" aria-label="Core focus readout" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={focusedNodeId ?? `mode-${activeMode}`}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
            >
              <span className="core-focus">{readoutTitle}</span>
              <p>{readoutDetail}</p>
            </motion.div>
          </AnimatePresence>
          <span className="core-signal">{readoutSignal}</span>
        </div>
        <div className="core-modes" role="group" aria-label="Core focus modes">
          {modes.map((item, index) => (
            <button
              key={item.label}
              id={`core-mode-${index + 1}`}
              type="button"
              aria-pressed={selectedCategoryId === modeCategoryIds[index]}
              aria-controls="core-readout"
              aria-label={`Select ${String(index + 1).padStart(2, '0')} // ${item.focus}`}
              className={`core-mode${selectedCategoryId === modeCategoryIds[index] ? ' is-active' : ''}${ambientLabelClass(modeCategoryIds[index])}`}
              onClick={() => toggleCategory(modeCategoryIds[index])}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>{item.label}
            </button>
          ))}
        </div>
        <span className="core-corner core-corner-tl" />
        <span className="core-corner core-corner-br" />
      </div>
    </div>
  )
}
