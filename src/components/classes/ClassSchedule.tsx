'use client'

import { useState } from 'react'
import { sections } from '@/data/navigation'
import SignaturePrograms from './SignaturePrograms'
import TrainingDiscovery from './TrainingDiscovery'
import type { TrainingProgram } from './classes-content'
import type { SiteCmsContent } from '@/lib/cms'
import styles from './Classes.module.css'

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const clock = (value: string) => {
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}

export default function ClassSchedule({ programs, fightingStyles, site }: {
  programs: readonly TrainingProgram[]
  fightingStyles: readonly TrainingProgram[]
  site: SiteCmsContent
}) {
  const [day, setDay] = useState(days[new Date().getDay()])
  const [category, setCategory] = useState('All')
  const categories = ['All', ...new Set([
    ...site.timetable_categories,
    ...programs.map(program => program.category),
    ...fightingStyles.map(program => program.timetableCategory || program.category),
    ...site.timetable.map(session => session.category),
  ].filter(Boolean))]
  const sessions = site.timetable.filter(session => session.day === day && (category === 'All' || session.category === category))

  return <>
    {fightingStyles.length > 0 && <TrainingDiscovery onSelectCategory={setCategory} programs={fightingStyles} />}
    <section id={sections.timetable} data-nav-theme="light" className={styles.timetable} aria-labelledby="timetable-heading" tabIndex={-1}>
      <div className={styles.container}>
        <header className={styles.sectionHeading}><h2 className={styles.sectionTitle} id="timetable-heading">Class timetable.</h2></header>
        <div className={styles.schedule}>
          <div className={styles.dates} role="group" aria-label="Day of the week">
            {days.map(value => <button key={value} type="button" aria-pressed={day === value} aria-controls="timetable-results" onClick={() => setDay(value)}><span>{value.slice(0, 3)}</span></button>)}
          </div>
          <div className={styles.filterBar}><p className={styles.eyebrow}>Training style</p><div className={styles.filters} role="group" aria-label="Class category">
            {categories.map(value => <button key={value} type="button" aria-pressed={category === value} aria-controls="timetable-results" onClick={() => setCategory(value)}>{value}</button>)}
          </div></div>
          <p className="sr-only" role="status">{sessions.length} sessions for {day}</p>
          <div id="timetable-results" className={styles.results}>
            <div className={styles.columnLabels} aria-hidden="true"><span>Start / Duration</span><span>Workout / Instructor</span><span>Intensity</span></div>
            {sessions.length ? <ul className={styles.sessions} aria-label={`Sessions for ${day}`}>
              {sessions.map(session => <li key={session.id} className={styles.session}>
                <div className={styles.sessionTime}><span>{clock(session.start_time)}</span><span className={styles.sessionDetail}>{session.duration_minutes} min</span></div>
                <div className={styles.sessionName}><h3>{session.workout}</h3>{session.instructor && <span className={styles.sessionDetail}>{session.instructor}</span>}<span className={styles.mobileIntensity}>{session.intensity} intensity</span></div>
                <span className={styles.intensity}><span className="sr-only">Intensity </span>{session.intensity}</span>
              </li>)}
            </ul> : <div className={styles.empty}><p>No classes scheduled for {day}.</p></div>}
          </div>
        </div>
      </div>
    </section>
    <SignaturePrograms onSelectCategory={setCategory} programs={programs} />
  </>
}
