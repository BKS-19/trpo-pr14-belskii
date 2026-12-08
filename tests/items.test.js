import { expect, test } from 'vitest'
import items from '../dataset/items.json'
import edgeCases from '../dataset/edge_cases.json'
import performanceCases from '../dataset/performance_cases.json'
import { filterByStatus, normalizeItems, searchByTitle } from '../src/items.js'

test('Поиск и фильтрация по активности совпадают с исходным каталогом', () => {
    const rows = normalizeItems(items)

    expect(rows).toHaveLength(10)
    expect(filterByStatus(rows, 'active').map((item) => item.id)).toEqual([2, 4, 6, 8, 10])
    expect(filterByStatus(searchByTitle(rows, ' ЭЛЕМЕНТ 4 '), 'active').map((item) => item.id)).toEqual([4])
    expect(filterByStatus(searchByTitle(rows, 'Элемент 4'), 'inactive')).toHaveLength(0)
})

for (const scenario of edgeCases) {
    test(scenario.case, () => {
        const rows = normalizeItems(scenario.items)

        if (scenario.case === 'empty_list') {
            expect(rows).toHaveLength(0)
        } else {
            expect(rows).toMatchObject([{ id: 1, title: 'Без статуса', active: false, missingTitle: false }])
        }
    })
}

const filterCase = performanceCases.find(({ case: id }) => id === 'filter_1000')
const switchCase = performanceCases.find(({ case: id }) => id === 'rapid_filter_switch')
const largeList = normalizeItems(Array.from({ length: filterCase.items }, (_, index) => ({
    id: index + 1,
    title: 'Позиция ' + (index + 1),
    active: index % 2 === 0
})))

test(filterCase.case, () => {
    const matches = searchByTitle(largeList, 'ПОЗИЦИЯ')

    expect(matches).toHaveLength(filterCase.items)
    expect(filterByStatus(matches, 'active')).toHaveLength(filterCase.items / 2)
    expect(searchByTitle(largeList, 'позиция 1000').map((item) => item.id)).toEqual([1000])
})

test(switchCase.case, () => {
    const matches = searchByTitle(largeList, 'позиция')
    const expected = filterCase.items / 2

    for (let index = 0; index < switchCase.switches; index += 1) {
        const active = index % 2 === 0
        const rows = filterByStatus(matches, active ? 'active' : 'inactive')

        expect(rows).toHaveLength(expected)
        expect(rows.every((item) => item.active === active)).toBe(true)
    }
})

test('У записей должны быть уникальные положительные ID', () => {
    expect(() => normalizeItems([items[0], items[0]])).toThrow(/повторяющимся номером/)
})
