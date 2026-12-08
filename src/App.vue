<script>
import ItemRow from './components/ItemRow.vue'
import { filterItems, normalizeItems } from './items.js'
import { fetchItems } from './source.js'

export default {
    components: { ItemRow },
    data() {
        return {
            items: [],
            query: '',
            status: 'all',
            loading: true,
            error: ''
        }
    },
    computed: {
        visibleItems() {
            return filterItems(this.items, this.query, this.status)
        }
    },
    methods: {
        async load() {
            this.loading = true
            this.error = ''

            try {
                const sample = new URLSearchParams(location.search).get('sample')
                this.items = normalizeItems(await fetchItems(sample))
            } catch (error) {
                this.items = []
                this.error = error instanceof Error ? error.message : 'Не удалось прочитать данные.'
            } finally {
                this.loading = false
            }
        },
        toggle(id) {
            const item = this.items.find((entry) => entry.id === id)

            if (item) {
                item.active = !item.active
            }
        },
        reset() {
            this.query = ''
            this.status = 'all'
        }
    },
    mounted() {
        this.load()
    }
}
</script>

<template>
    <header class="topbar">
        <div class="wrap">Каталог</div>
    </header>
    <main class="wrap">
        <h1>Список элементов</h1>
        <form class="toolbar" @submit.prevent>
            <label>
                Поиск по названию
                <input v-model="query" type="search" placeholder="Например, Элемент 4">
            </label>
            <label>
                Статус
                <select v-model="status">
                    <option value="all">Все</option>
                    <option value="active">Активные</option>
                    <option value="inactive">Неактивные</option>
                </select>
            </label>
            <button type="button" class="button secondary" @click="reset">Сбросить</button>
        </form>

        <p v-if="loading" class="state" role="status">Загружаем список…</p>
        <div v-else-if="error" class="state error" role="alert">
            <p>{{ error }}</p>
            <button type="button" class="button secondary" @click="load">Повторить</button>
        </div>
        <p v-else-if="items.length === 0" class="state" role="status">Список пуст.</p>
        <p v-else-if="visibleItems.length === 0" class="state" role="status">По фильтрам ничего не найдено.</p>
        <section v-else aria-label="Результаты">
            <p class="count" aria-live="polite">Показано {{ visibleItems.length }} из {{ items.length }}</p>
            <ul class="items">
                <ItemRow v-for="item in visibleItems" :key="item.id" :item="item" @toggle="toggle" />
            </ul>
        </section>
    </main>
</template>
