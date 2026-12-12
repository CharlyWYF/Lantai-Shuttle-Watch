import test from 'node:test'
import assert from 'node:assert/strict'
import {
  departuresFor, upcoming, tripsFor, minute, automaticMode, chinaNow,
  upcomingCycle, buildView, headerText
} from '../src/common/schedule.js'

test('纪忠楼去程 participates in the next departure with its full route', () => {
  const next = upcoming('work', 0, 605)[0]
  assert.equal(next.time, '10:20')
  assert.deepEqual(next.trips, [{ time: '10:20', route: '兰台 → 北门 → 文学院 → 纪忠楼', kind: 'jizhong' }])
})

test('simultaneous direct and Jizhong routes are both retained', () => {
  const next = upcoming('work', 0, 1021)[0]
  assert.equal(next.time, '17:10')
  assert.deepEqual(next.trips.map(t => t.kind), ['direct', 'jizhong'])
  assert.equal(departuresFor('work', 0).filter(t => t.time === '17:10').length, 1)
})

test('North Gate return does not use departures from Jizhong', () => {
  const next = upcoming('work', 1, 641)[0]
  assert.equal(next.time, '11:10')
  assert.equal(next.trips[0].route, '北门 → 兰台')
  assert.ok(tripsFor('work', 1).every(t => t.kind === 'direct'))
})

test('holiday 7:40 is labelled as Jizhong without adding weekday services', () => {
  assert.equal(upcoming('holiday', 0, 450)[0].trips[0].kind, 'jizhong')
  assert.equal(upcoming('holiday', 0, 601)[0].time, '10:30')
  assert.equal(upcoming('holiday', 1, 775)[0].time, '12:55')
})

test('the current departure remains for its minute and disappears the next minute', () => {
  assert.equal(upcoming('work', 0, 620.99)[0].time, '10:20')
  assert.equal(upcoming('work', 0, 621)[0].time, '10:30')
  assert.deepEqual(upcoming('work', 1, 1351), [])
})

test('all stations and modes remain chronologically sorted', () => {
  for (const mode of ['work', 'holiday']) for (const direction of [0, 1, 2]) {
    const departures = departuresFor(mode, direction)
    assert.ok(departures.every((d, i) => !i || minute(d.time) > minute(departures[i - 1].time)))
  }
  assert.equal(tripsFor('work', 0).length, 52)
})

test('workday morning is a continuous service, with station-specific boundaries', () => {
  assert.deepEqual(upcomingCycle('work', 0, 500), { start: '7:20', end: '9:40', route: '兰台 → 北门 → 纪忠楼', active: true })
  assert.equal(upcomingCycle('work', 2, 400).active, false)
  assert.equal(upcomingCycle('work', 1, 590.99).end, '9:50')
  assert.equal(upcomingCycle('work', 1, 591), null)
  assert.equal(upcomingCycle('work', 0, 581), null)
  assert.equal(upcomingCycle('holiday', 0, 500), null)
  assert.equal(upcoming('work', 0, 500)[0].time, '10:00')
})

test('Jizhong shows its own departure times and return route', () => {
  const next = upcoming('work', 2, 700)[0]
  assert.equal(next.time, '11:40')
  assert.deepEqual(next.trips, [{ time: '11:40', route: '纪忠楼 → 文学院 → 北门 → 兰台', kind: 'jizhong' }])
  assert.equal(departuresFor('work', 2).length, 11)
  assert.equal(upcoming('work', 2, 1301).length, 0)
})

test('no Jizhong holiday timetable is invented', () => {
  assert.deepEqual(tripsFor('holiday', 2), [])
  assert.deepEqual(upcoming('holiday', 2, 600), [])
})

test('2026 calendar still honors holiday, adjusted workday and Beijing midnight', () => {
  assert.equal(automaticMode(3, '2026.10.07'), 'holiday')
  assert.equal(automaticMode(6, '2026.10.10'), 'work')
  assert.equal(chinaNow(new Date('2026-10-07T16:00:00Z')).date, '2026.10.08')
})

test('2027 State Council calendar: holidays', () => {
  for (const date of ['2027.01.01', '2027.02.05', '2027.02.09', '2027.04.04', '2027.05.03',
    '2027.06.09', '2027.09.15', '2027.10.01', '2027.10.07']) {
    assert.equal(automaticMode(3, date), 'holiday', date)
  }
})

test('2027 State Council calendar: adjusted workdays', () => {
  for (const date of ['2027.01.31', '2027.02.14', '2027.05.08', '2027.09.26', '2027.10.09']) {
    assert.equal(automaticMode(0, date), 'work', date)
  }
})

test('2027 ordinary weekdays and weekends fall back to weekday logic', () => {
  assert.equal(automaticMode(1, '2027.03.01'), 'work')
  assert.equal(automaticMode(0, '2027.03.07'), 'holiday')
  assert.equal(automaticMode(5, '2028.01.01'), 'work', 'no table for 2028 -> weekday')
})

test('chinaNow converts 2027 spring festival eve to Beijing date', () => {
  const now = chinaNow(new Date('2027-02-04T16:30:00Z'))
  assert.equal(now.date, '2027.02.05')
  assert.equal(now.hour, 0)
})

test('buildView: normal state keeps next in hero and the rest in rows', () => {
  const v = buildView('work', 0, 605)
  assert.equal(v.state, 'normal')
  assert.equal(v.big, '10:20')
  assert.equal(v.count, 15)
  assert.deepEqual(v.routes, ['兰台 → 北门 → 文学院 → 纪忠楼'])
  assert.equal(v.rows[0].time, '10:30')
})

test('buildView: imminent when the next bus is this minute', () => {
  const v = buildView('work', 0, 620.5)
  assert.equal(v.state, 'imminent')
  assert.equal(v.big, '10:20')
  assert.equal(v.count, 0)
})

test('buildView: dual-route departure returns two route strings', () => {
  const v = buildView('work', 0, 1021)
  assert.equal(v.big, '17:10')
  assert.equal(v.routes.length, 2)
})

test('buildView: morning cycle and the wait before it', () => {
  const active = buildView('work', 0, 500)
  assert.equal(active.state, 'cycle')
  assert.equal(active.big, '循环发车')
  assert.equal(active.sub, '7:20–9:40')
  assert.equal(active.listNote, '循环结束后')
  assert.equal(active.rows[0].time, '10:00')

  const wait = buildView('work', 0, 400)
  assert.equal(wait.state, 'cycleWait')
  assert.equal(wait.big, '7:20')
  assert.equal(wait.count, 40)
  assert.deepEqual(wait.routes, ['兰台 → 北门 → 纪忠楼'])
  assert.deepEqual(wait.dests, ['→ 纪忠楼'])
  assert.equal(wait.sub, '循环发车 7:20–9:40')
})

test('buildView: ended and no-timetable states', () => {
  const ended = buildView('work', 1, 1351)
  assert.equal(ended.state, 'ended')
  assert.equal(ended.big, '已结束')
  assert.deepEqual(ended.rows, [])

  const none = buildView('holiday', 2, 600)
  assert.equal(none.state, 'noTimetable')
  assert.equal(none.big, '未列出')
})

test('headerText shows automatic weekday or manual table', () => {
  const now = chinaNow(new Date('2026-12-12T11:20:00Z'))
  assert.equal(headerText(now, 'holiday', false), '周六 · 节假日')
  assert.equal(headerText(now, 'work', true), '工作日 · 手动')
})
