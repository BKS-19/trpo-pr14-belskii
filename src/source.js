import itemsUrl from '../dataset/items.json?url&no-inline'
import brokenItems from '../dataset/broken_items.json'
import edgeCases from '../dataset/edge_cases.json'

export async function fetchItems(sample) {
    if (sample === 'broken_items') {
        return brokenItems
    }

    const scenario = edgeCases.find((item) => item.case === sample)

    if (scenario) {
        return scenario.items
    }

    const response = await fetch(itemsUrl)

    if (!response.ok) {
        throw new Error('Не удалось загрузить список.')
    }

    return response.json()
}
