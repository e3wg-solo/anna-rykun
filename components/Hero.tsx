'use client'

import Image from 'next/image'
import { motion, useReducedMotion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowRight, ArrowDown, ArrowDownRight } from '@phosphor-icons/react'
import { useI18n } from '../i18n'
import { HERO_PORTRAIT, imgDims } from '../data/content'
import { EASE } from '../lib/motion'
import { scrollToId } from '../lib/utils'

export function Hero() {
  const { t } = useI18n()
  const reduce = useReducedMotion()

  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const rotateX = useSpring(ty, { stiffness: 170, damping: 25 })
  const rotateY = useSpring(tx, { stiffness: 170, damping: 25 })
  const parent = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
  }
  const child = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
  }

  return (
    <section id="top" className="relative bg-gradient-to-b from-[#f4f0eb] to-paper">
      <div className="mx-auto max-w-[1400px] px-5 pt-24 pb-14 sm:px-8 md:pt-28 lg:py-32">
        <div className="grid gap-6 md:grid-cols-2 md:gap-x-10 lg:gap-x-16 xl:gap-x-20">
          <motion.div
            variants={parent}
            initial="hidden"
            animate="show"
            className="min-w-0 self-end"
          >
            <motion.p variants={child} className="eyebrow text-ink-soft">
              {t.hero.eyebrow}
            </motion.p>

            <motion.h1
              variants={child}
              className="mt-3 font-display text-[clamp(2.7rem,13vw,5rem)] leading-none tracking-[-0.055em] text-ink md:text-[clamp(3rem,7.1vw,6.5rem)] rtl:mt-6 rtl:tracking-normal"
            >
              {t.hero.name}<span className="text-accent">.</span>
            </motion.h1>

            <motion.a
              variants={child}
              href="#certificate-cuar"
              className="mt-4 inline-block max-w-[34ch] text-balance font-display text-xl leading-tight tracking-tight text-ink transition-colors hover:text-accent-deep focus-visible:outline-accent md:text-[clamp(1.25rem,2vw,1.75rem)]"
            >
              {t.hero.membership}
              <ArrowDownRight aria-hidden className="ms-1 inline-block align-baseline text-[.7em] text-accent rtl:-scale-x-100" />
            </motion.a>
          </motion.div>

          <motion.div variants={parent} initial="hidden" animate="show" className="order-last min-w-0 md:order-none md:row-start-2">
            <motion.p
              variants={child}
              className="max-w-[44ch] text-pretty text-base leading-relaxed text-ink-soft sm:text-lg"
            >
              {t.hero.intro}
            </motion.p>

            <motion.div variants={child} className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToId('work')}
                className="pressable group inline-flex min-h-11 items-center gap-2 rounded-full bg-ink py-3 ps-5 pe-3 text-sm font-medium text-cream hover:bg-accent"
              >
                {t.hero.ctaWork}
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cream/10">
                  <ArrowRight
                    size={16}
                    weight="bold"
                    className="transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToId('contact')}
                className="pressable inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 py-3 text-sm font-medium text-ink hover:border-ink"
              >
                {t.nav.contact}
              </button>
            </motion.div>

            {/* Stats — clean row, tabular nums */}
            <motion.ul
              variants={child}
              className="hero-stats mt-10 grid grid-cols-3 gap-3 sm:max-w-md"
            >
              {t.hero.stats.map((s, i) => (
                <motion.li key={s.label} className="min-w-0"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.36 + i * 0.065, ease: EASE }}>
                  <p className="font-mono-ui text-xl tracking-tight text-ink sm:text-2xl">{s.value}</p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-ink-soft sm:text-xs">{s.label}</p>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Portrait — concentric radii: outer 28 = inner 20 + pad 8 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.15 }}
            className="min-w-0 self-center md:col-start-2 md:row-span-2 md:row-start-1"
          >
            <div className="mx-auto w-full max-w-[34rem] md:me-0">
              <motion.div
                className="portrait-frame rounded-[1.75rem] bg-paper-2 p-2 shadow-frame sm:rounded-[2rem] sm:p-2.5"
                style={{ transformPerspective: 1200, rotateX, rotateY }}
                onPointerMove={(e) => {
                  if (reduce || e.pointerType !== 'mouse') return
                  const r = e.currentTarget.getBoundingClientRect()
                  tx.set(4 * ((e.clientX - r.left) / r.width - 0.5))
                  ty.set(-4 * ((e.clientY - r.top) / r.height - 0.5))
                }}
                onPointerLeave={() => { tx.set(0); ty.set(0) }}
              >
                <div className="overflow-hidden rounded-[1.25rem] sm:rounded-[1.375rem]">
                  <Image
                    src={HERO_PORTRAIT}
                    alt="Anna Rykun"
                    {...imgDims(HERO_PORTRAIT)}
                    preload
                    sizes="(min-width: 1200px) 524px, (min-width: 768px) 44vw, 90vw"
                    className="img-outline aspect-[6/5] h-auto w-full object-cover object-[center_15%] md:aspect-[4/5] md:max-h-[max(27rem,68svh)]"
                  />
                </div>
              </motion.div>

              <div className="mt-4 hidden items-center justify-between gap-4 md:flex">
                <p className="max-w-[28ch] text-pretty text-sm leading-relaxed text-ink-soft">
                  {t.hero.titleA}{' '}
                  <span className="italic text-accent">{t.hero.titleB}</span>
                </p>
                <button
                  type="button"
                  onClick={() => scrollToId('about')}
                  aria-label={t.hero.scroll}
                  className="pressable grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink"
                >
                  <motion.span
                    animate={reduce ? undefined : { y: [0, 3, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="grid place-items-center"
                  >
                    <ArrowDown size={16} weight="bold" />
                  </motion.span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <p className="mt-8 hidden text-sm text-ink-soft lg:block">{t.hero.availability}</p>
      </div>
    </section>
  )
}
