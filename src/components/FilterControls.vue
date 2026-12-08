<script setup>
const query = defineModel('query', { type: String, required: true })
const status = defineModel('status', { type: String, required: true })
const emit = defineEmits(['reset'])
</script>

<template>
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
        <button type="button" class="button secondary" @click="emit('reset')">Сбросить</button>
    </form>
</template>
