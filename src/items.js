export function normalizeItems(payload) {
    if (!Array.isArray(payload)) {
        throw new Error('В источнике должен быть список элементов.')
    }

    const uniqueIds = new Set()

    return payload.map((item) => {
        if (!Number.isSafeInteger(item?.id) || item.id < 1 || uniqueIds.has(item.id)) {
            throw new Error('В списке есть запись с неверным или повторяющимся номером.')
        }

        const rawTitle = typeof item.title === 'string' ? item.title.trim() : ''
        const title = rawTitle || 'Без названия'

        uniqueIds.add(item.id)

        return {
            id: item.id,
            title,
            searchTitle: title.toLocaleLowerCase('ru'),
            missingTitle: rawTitle === '',
            active: item.active === true
        }
    })
}

export function searchByTitle(items, query) {
    const term = query.trim().toLocaleLowerCase('ru')

    return term === '' ? items : items.filter((item) => item.searchTitle.includes(term))
}

export function filterByStatus(items, status) {
    if (status === 'all') {
        return items
    }

    return items.filter((item) => item.active === (status === 'active'))
}
