'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { STUDENTS, imgDims } from '../data/content'
import { EASE, viewportOnce } from '../lib/motion'
import { SectionHeading } from './ui/SectionHeading'
import { RailButtons } from './ui/RailButtons'
import { Reveal } from './ui/Reveal'
import { Lightbox } from './Lightbox'
import type { LightboxItem } from './Lightbox'

export function Teaching() {
  const { t, dir } = useI18n()
  const [active, setActive] = useState<LightboxItem | null>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(true)

  useEffect(() => {
    const node = strip.current
    if (!node) return
    const update = () => {
      const offset = Math.abs(node.scrollLeft)
      setAtStart(offset < 1)
      setAtEnd(offset + node.clientWidth >= node.scrollWidth - 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    for (const child of node.children) observer.observe(child)
    node.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', update)
    }
  }, [dir])

  function step(delta: number) {
    const node = strip.current
    if (!node) return
    node.scrollBy({ left: (dir === 'rtl' ? -1 : 1) * delta * node.clientWidth * 0.8 })
  }

  function openAt(i: number) {
    setActive({ images: STUDENTS, startIndex: i, title: t.teaching.title, subtitle: t.teaching.galleryNote })
  }

  return (
    <section id="teaching" className="border-t border-line bg-paper-2/40">
      <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 sm:py-28 md:py-36">
        <SectionHeading
          index="07"
          eyebrow={t.teaching.eyebrow}
          title={t.teaching.title}
          lead={t.teaching.lead}
          className="max-w-3xl"
        />

        {/* Stats */}
        <Reveal className="mt-12">
          <div className="grid grid-cols-2 gap-px overflow-hidden soft-panel border border-line bg-line md:grid-cols-4">
            {t.teaching.stats.map((s) => (
              <div key={s.label} className="@container bg-paper p-4 sm:p-5 lg:p-7">
                <div className="font-display text-[min(21cqw,3rem)] leading-none tracking-tight whitespace-nowrap text-ink">{s.value}</div>
                <div className="mt-2 text-pretty text-sm text-ink-soft">{s.label}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Student filmstrip */}
        <div className="mt-14">
          <p className="eyebrow mb-4 text-ink-soft">{t.teaching.galleryNote}</p>

          <div className="relative" role="group" aria-label={t.teaching.galleryNote}>
            <RailButtons controls="student-gallery" atStart={atStart} atEnd={atEnd} onStep={step} />
            <motion.div
              id="student-gallery"
              ref={strip}
              initial="hidden"
              whileInView="show"
              viewport={viewportOnce}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
              className="-mx-5 flex snap-x snap-mandatory scroll-px-5 sm:scroll-px-8 gap-4 overflow-x-auto px-5 py-2 sm:-mx-8 sm:px-8 motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {STUDENTS.map((src, i) => (
                <motion.button
                  key={src}
                  type="button"
                  onClick={() => openAt(i)}
                  aria-label={`${t.teaching.galleryNote} · ${i + 1}`}
                  variants={{
                    hidden: { opacity: 0, y: 24 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                  }}
                  className="group relative shrink-0 snap-start overflow-hidden soft-panel border border-line bg-paper"
                >
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    {...imgDims(src)}
                    className="h-60 w-auto align-bottom transition-transform duration-[900ms] ease-out group-hover:scale-[1.05] sm:h-72"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/10" />
                </motion.button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>{active && <Lightbox item={active} onClose={() => setActive(null)} />}</AnimatePresence>
    </section>
  )
}
