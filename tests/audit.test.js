import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import App from '../src/App.vue'
import ItemRow from '../src/components/ItemRow.vue'
import * as transforms from '../src/items.js'
import items from '../dataset/items.json'
import brokenItems from '../dataset/broken_items.json'
import cases from '../dataset/bug_cases.json'

function scenario(id) {
    return cases.find((entry) => entry.id === id).description
}

function jsonResponse(data) {
    return { ok: true, json: async () => data }
}

const components = []

function render(component, props) {
    const target = document.createElement('div')
    const app = createApp(component, props)
    document.body.append(target)
    app.mount(target)
    components.push({ app, target })
    return target
}

async function settle() {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await nextTick()
}

async function setValue(target, selector, value, event) {
    const field = target.querySelector(selector)
    field.value = value
    field.dispatchEvent(new Event(event, { bubbles: true }))
    await nextTick()
}

beforeEach(() => {
    window.history.replaceState(null, '', '/')
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(items)))
})

afterEach(() => {
    for (const { app, target } of components.splice(0)) {
        app.unmount()
        target.remove()
    }

    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

describe('Повторная проверка каталога', () => {
    test('B01 — ' + scenario('B01'), async () => {
        const legacyFilter = vi.fn(() => items.filter((row) => row.active))

        render({
            render() {
                return h('section', [
                    h('span', String(legacyFilter().length)),
                    h('ul', legacyFilter().map((row) => h('li', { key: row.id }, row.title)))
                ])
            }
        })
        expect(legacyFilter).toHaveBeenCalledTimes(2)

        const search = vi.spyOn(transforms, 'searchByTitle')
        const app = render(App)
        await settle()
        search.mockClear()

        await setValue(app, 'input', 'элемент', 'input')
        expect(search).toHaveBeenCalledTimes(1)
        await setValue(app, 'select', 'active', 'change')
        expect(search).toHaveBeenCalledTimes(1)
        expect(app.querySelectorAll('.item')).toHaveLength(5)
    })

    test('B02 — ' + scenario('B02'), () => {
        const original = { id: 2, title: 'Тест', active: true }
        const broken = render({
            props: ['item'],
            render() {
                return h('button', { onClick: () => { this.item.active = false } }, 'Изменить')
            }
        }, { item: original })

        broken.querySelector('button').click()
        expect(original.active).toBe(false)

        const safe = Object.freeze({ ...original, active: true })
        const onToggle = vi.fn()
        const row = render(ItemRow, { item: safe, onToggle })
        row.querySelector('button').click()
        expect(onToggle).toHaveBeenCalledExactlyOnceWith(2)
        expect(safe.active).toBe(true)
    })

    test('B03 — ' + scenario('B03'), async () => {
        const rows = ref(items.slice(0, 2))
        const broken = render({
            render() {
                return h('section', rows.value.map((item, index) => h('p', { key: index }, item.title)))
            }
        })
        const reused = broken.querySelector('p')
        rows.value = [items[1]]
        await nextTick()
        expect(broken.querySelector('p')).toBe(reused)

        const app = render(App)
        await settle()
        const second = app.querySelectorAll('.item')[1]
        await setValue(app, 'select', 'active', 'change')
        expect(app.querySelector('.item')).toBe(second)
    })

    test('B04 — ' + scenario('B04'), async () => {
        expect(() => brokenItems.filter((item) => item.title.toLowerCase().includes('ok'))).toThrow(TypeError)

        window.history.replaceState(null, '', '/?sample=broken_items')
        const app = render(App)
        await settle()
        expect(app.querySelector('.warning').textContent).toContain('— 2')
        expect(Array.from(app.querySelectorAll('.item strong'), (row) => row.textContent))
            .toEqual(['OK', 'Без названия', 'Без названия'])
        await setValue(app, 'input', 'без названия', 'input')
        expect(app.querySelectorAll('.item')).toHaveLength(2)
    })
})

test('Сетевой сбой показывает ошибку, повтор загружает список', async () => {
    fetch.mockResolvedValueOnce({ ok: false })
    const app = render(App)

    await settle()
    expect(app.querySelector('[role="alert"]').textContent).toContain('Не удалось загрузить список.')
    app.querySelector('[role="alert"] button').click()
    await settle()
    expect(app.querySelectorAll('.item')).toHaveLength(10)
})
