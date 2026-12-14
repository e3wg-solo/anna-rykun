'use client'

import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Stack } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import type { Dict } from '../i18n/en'
import { MEDIA_FILTERS, WORK_GROUPS, WORKS, imgDims } from '../data/content'
import type { Medium, WorkGroup, WorkItem } from '../data/content'
import { EASE, SPRING } from '../lib/motion'
import { cn } from '../lib/utils'
import { SectionHeading } from './ui/SectionHeading'
import { Lightbox } from './Lightbox'
import type { LightboxItem } from './Lightbox'

type Filter = Medium | 'all'

function workSubtitle(work: WorkItem, t: Dict) {
  const parts = [t.work.mediumLabels[work.medium]]
  if (work.year) parts.unshift(String(work.year))
  if (work.sizeCm) {
    const dimensions = work.sizeCm.join(' × ')
    // Keep the measurements in the artist's order within Arabic text.
    const size = t.dir === 'rtl' ? `\u2066${dimensions}\u2069` : dimensions
    parts.push(`${size}\u00a0${t.work.cm}`)
  }
  return parts.join(' · ')
}

export function Gallery() {
  const { t } = useI18n()
  const [filter, setFilter] = useState<Filter>('all')
  const [active, setActive] = useState<LightboxItem | null>(null)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: WORKS.length }
    for (const work of WORKS) c[work.medium] = (c[work.medium] ?? 0) + 1
    return c
  }, [])

  const visibleGroups = WORK_GROUPS.map((group) => ({
    ...group,
    items: filter === 'all' ? group.items : group.items.filter((work) => work.medium === filter),
  })).filter((group) => group.items.length > 0)

  function openWork(work: WorkItem, source: HTMLImageElement) {
    const meta = t.work.items[work.slug]
    setActive({
      images: work.images,
      source,
      title: meta?.title,
      subtitle: workSubtitle(work, t),
      desc: meta?.desc,
      details: meta?.details,
      detailsLabel: t.work.aboutPainting,
    })
  }

  return (
    <section id="work" className="border-t border-line bg-paper-2/40">
      <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 sm:py-28 md:py-36">
        <SectionHeading
          index="04"
          eyebrow={t.work.eyebrow}
          title={t.work.title}
          lead={t.work.lead}
          className="max-w-3xl"
        />

        <div className="work-filters mt-10 flex flex-wrap gap-2 lg:mt-12">
          {MEDIA_FILTERS.map((medium) => {
            if (!counts[medium]) return null
            const isActive = filter === medium
            return (
              <button
                key={medium}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(medium)}
                className="pressable relative min-h-11 rounded-full px-4 py-2 text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {isActive && (
                  <motion.span
                    layoutId="work-filter"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ ...SPRING, stiffness: 430, damping: 35 }}
                  />
                )}
                <span className={cn('relative z-10 flex items-center gap-1.5', isActive ? 'text-cream' : 'text-ink-soft hover:text-ink')}>
                  {t.work.filters[medium]}
                  <span className={cn('font-mono-ui text-xs', isActive ? 'text-cream/60' : 'text-ink-faint')}>
                    {counts[medium]}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        <motion.div
          key={filter}
          className="mt-10 space-y-6 sm:mt-16 sm:space-y-12"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
        >
          {visibleGroups.map((group) => {
            const groupMeta = t.work.groups[group.key]
            return (
              <motion.section
                key={group.key}
                aria-labelledby={`work-group-${group.key}`}
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
                }}
              >
                <div className="grid gap-4 border-t border-line-strong pt-5 sm:grid-cols-12 sm:items-start">
                  <div className="sm:col-span-5">
                    <p className="font-mono-ui text-xs text-accent">{String(WORK_GROUPS.findIndex((item) => item.key === group.key) + 1).padStart(2, '0')}</p>
                    <h3 id={`work-group-${group.key}`} className="mt-2 font-display text-3xl leading-none text-ink sm:text-4xl">
                      {groupMeta.title}
                    </h3>
                  </div>
                  <p className="max-w-[52ch] text-pretty text-sm leading-relaxed text-ink-soft sm:col-span-7 sm:justify-self-end sm:text-base">
                    {groupMeta.lead}
                  </p>
                </div>

                <WorkCarousel group={group} onOpen={openWork} />
              </motion.section>
            )
          })}
        </motion.div>
      </div>

      <AnimatePresence initial={false}>
        {active && <Lightbox item={active} onClose={() => setActive(null)} />}
      </AnimatePresence>
    </section>
  )
}

function WorkCarousel({ group, onOpen }: {
  group: WorkGroup
  onOpen: (work: WorkItem, source: HTMLImageElement) => void
}) {
  const { t, dir } = useI18n()
  const rail = useRef<HTMLDivElement>(null)
  const [first, setFirst] = useState(0)
  const [slots, setSlots] = useState(1)
  const total = group.items.length
  const lastStart = Math.max(0, total - slots)
  const start = Math.min(first, lastStart)
  const end = Math.min(total, start + slots)
  const id = 'works-' + group.key
  const number = new Intl.NumberFormat(t.code)
  const range = number.format(start + 1) + (end > start + 1 ? '–' + number.format(end) : '')

  // Measure the real distance between cards, including the gap, in either direction.
  function stride(node: HTMLElement) {
    if (node.children.length < 2) return 0
    const [a, b] = node.children
    return Math.abs(a.getBoundingClientRect().left - b.getBoundingClientRect().left)
  }

  useEffect(() => {
    const node = rail.current
    if (!node) return
    let step = 0
    const update = () => {
      setFirst(step ? Math.round(Math.abs(node.scrollLeft) / step) : 0)
    }
    const measure = () => {
      step = stride(node)
      const visible = node.children[0].getBoundingClientRect().width <= node.clientWidth / 2 ? 2 : 1
      setSlots(visible)
      update()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(node.children[0])
    node.addEventListener('scroll', update, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', update)
    }
  }, [dir])

  function go(index: number) {
    const node = rail.current
    if (!node) return
    const target = Math.max(0, Math.min(index, lastStart))
    node.scrollTo({ left: (dir === 'rtl' ? -1 : 1) * target * stride(node) })
  }

  return (
    <div
      className="work-carousel"
      role="group"
      aria-labelledby={`work-group-${group.key}`}
      onKeyDown={e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !lastStart) return
        const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        let next
        if (e.key === 'Home') next = 0
        else if (e.key === 'End') next = lastStart
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') next = start + (e.key === forward ? 1 : -1)
        else return
        e.preventDefault()
        if (rail.current?.contains(e.target as Node)) {
          const focused = (e.target as HTMLElement).closest('article')
          if (!focused) return
          const index = Array.from(rail.current.children).indexOf(focused)
          const dest = e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : index + (e.key === forward ? 1 : -1)
          rail.current.children[dest]?.querySelector('button')?.focus({ preventScroll: true })
          if (dest < start || dest >= end) go(dest < start ? dest : dest - slots + 1)
        } else go(next)
      }}
    >
      {total > 1 && (
        <div className="rail-tools">
          <span role="status" aria-atomic="true" className="rail-count font-mono-ui">
            <bdi dir="ltr">{range}</bdi> {t.work.of} {number.format(total)}
          </span>
          <div className="rail-progress" aria-hidden="true">
            {group.items.map((item, i) => (
              <span key={item.slug} data-visible={i >= start && i < end} />
            ))}
          </div>
          <div className="rail-buttons" hidden={!lastStart}>
            <button type="button" aria-controls={id} aria-label={t.work.prev}
              aria-disabled={start === 0} onClick={() => go(start - 1)} className="pressable">
              <ArrowLeft size={19} className="rtl:rotate-180" />
            </button>
            <button type="button" aria-controls={id} aria-label={t.work.next}
              aria-disabled={start === lastStart} onClick={() => go(start + 1)} className="pressable">
              <ArrowRight size={19} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}
      <div id={id} ref={rail} className="work-rail" tabIndex={-1}>
        {group.items.map((work, i) => (
          <WorkCard key={work.slug} work={work} index={i}
            visible={i >= start && i < end}
            onOpen={source => {
              if (i < start || i >= end) go(i)
              else onOpen(work, source)
            }}
          />
        ))}
      </div>
    </div>
  )
}

function WorkCard({
  work,
  index,
  visible,
  onOpen,
}: {
  work: WorkItem
  index: number
  visible: boolean
  onOpen: (source: HTMLImageElement) => void
}) {
  const { t } = useI18n()
  const meta = t.work.items[work.slug]
  const dimensions = imgDims(work.images[0])

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 40px' }}
      transition={{ duration: 0.55, ease: EASE, delay: (index % 2) * 0.06 }}
      data-active={visible} className="work-slide">
      <button
        type="button"
        onClick={e => onOpen(e.currentTarget.querySelector('img')!)}
        tabIndex={visible ? 0 : -1}
        className="work-card mx-auto group block w-full text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <span className="work-frame relative block w-full overflow-hidden">
          <Image
            src={work.images[0]}
            alt={meta?.title ?? work.slug}
            width={dimensions.width}
            height={dimensions.height}
            sizes="(min-width: 768px) 50vw, 90vw"
            className="block h-auto w-full"
          />

          {work.images.length > 1 && (
            <span className="absolute end-3 top-3 rounded-full flex items-center gap-1 bg-ink/75 px-2.5 py-1 font-mono-ui text-xs text-cream backdrop-blur-sm">
              <Stack size={13} weight="bold" />
              {work.images.length}
            </span>
          )}

          <span className="work-arrow absolute end-3 bottom-3 grid h-10 w-10 place-items-center rounded-full bg-cream text-ink opacity-0 shadow-diffuse transition-[opacity,transform] duration-300 group-hover:-translate-y-1 group-hover:opacity-100 max-lg:opacity-100">
            <ArrowUpRight size={16} weight="bold" className="rtl:-scale-x-100" />
          </span>
        </span>

        <span className="work-label block">
          <span>
            <span className="block font-display text-xl leading-tight text-ink sm:text-2xl">{meta?.title}</span>
            <span className="mt-1 block text-sm text-ink-soft">
              {workSubtitle(work, t)}
            </span>
          </span>

        </span>
      </button>
    </motion.article>
  )
}
