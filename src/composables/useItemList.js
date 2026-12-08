import { computed, onMounted, ref } from 'vue'
import { filterByStatus, normalizeItems, searchByTitle } from '../items.js'
import { fetchItems } from '../source.js'

export function useItemList() {
    const items = ref([])
    const query = ref('')
    const status = ref('all')
    const loading = ref(true)
    const error = ref('')
    const matches = computed(() => searchByTitle(items.value, query.value))
    const visibleItems = computed(() => filterByStatus(matches.value, status.value))
    const missingTitles = computed(() => items.value.filter((item) => item.missingTitle).length)

    async function load() {
        loading.value = true
        error.value = ''

        try {
            const sample = new URLSearchParams(location.search).get('sample')
            items.value = normalizeItems(await fetchItems(sample))
        } catch (reason) {
            items.value = []
            error.value = reason instanceof Error ? reason.message : 'Не удалось прочитать данные.'
        } finally {
            loading.value = false
        }
    }

    function toggle(id) {
        const item = items.value.find((entry) => entry.id === id)

        if (item) {
            item.active = !item.active
        }
    }

    function reset() {
        query.value = ''
        status.value = 'all'
    }

    onMounted(load)

    return { items, query, status, loading, error, visibleItems, missingTitles, load, toggle, reset }
}
