import test from 'node:test'
import assert from 'node:assert/strict'
import items from '../dataset/items.json' with { type: 'json' }
import edgeCases from '../dataset/edge_cases.json' with { type: 'json' }
import { filterItems, normalizeItems } from '../src/items.js'

test('Поиск и фильтрация по активности совпадают с исходным каталогом', () => {
    const rows = normalizeItems(items)

    assert.equal(rows.length, 10)
    assert.deepEqual(filterItems(rows, '', 'active').map((item) => item.id), [2, 4, 6, 8, 10])
    assert.deepEqual(filterItems(rows, ' ЭЛЕМЕНТ 4 ', 'active').map((item) => item.id), [4])
    assert.deepEqual(filterItems(rows, 'Элемент 4', 'inactive'), [])
})

for (const scenario of edgeCases) {
    test(scenario.case, () => {
        const rows = normalizeItems(scenario.items)

        if (scenario.case === 'empty_list') {
            assert.deepEqual(filterItems(rows, '', 'all'), [])
        } else {
            assert.deepEqual(rows, [{ id: 1, title: 'Без статуса', active: false }])
        }
    })
}
