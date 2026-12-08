export function normalizeItems(payload) {
    if (!Array.isArray(payload)) {
        throw new Error('В источнике должен быть список элементов.')
    }

    const uniqueIds = new Set()

    return payload.map((item) => {
        if (!Number.isSafeInteger(item?.id) || item.id < 1 || uniqueIds.has(item.id)) {
            throw new Error('В списке есть запись с неверным или повторяющимся номером.')
        }

        if (typeof item.title !== 'string' || item.title.trim() === '') {
            throw new Error('В списке есть элемент без названия.')
        }

        uniqueIds.add(item.id)

        return {
            id: item.id,
            title: item.title.trim(),
            active: item.active === true
        }
    })
}

export function filterItems(items, query, status) {
    const term = query.trim().toLocaleLowerCase('ru')

    return items.filter((item) => {
        const matchesText = item.title.toLocaleLowerCase('ru').includes(term)
        const matchesStatus = status === 'all' || item.active === (status === 'active')

        return matchesText && matchesStatus
    })
}
