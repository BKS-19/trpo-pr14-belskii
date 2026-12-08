<script>
export default {
    props: {
        item: { type: Object, required: true }
    },
    emits: ['toggle']
}
</script>

<template>
    <li class="item">
        <div class="item-info">
            <span class="item-id">№ {{ item.id }}</span>
            <strong>{{ item.title }}</strong>
        </div>
        <span class="badge" :class="{ active: item.active }">
            {{ item.active ? 'Активен' : 'Неактивен' }}
        </span>
        <button type="button" class="button secondary" @click="$emit('toggle', item.id)">
            {{ item.active ? 'Деактивировать' : 'Активировать' }}
            <span class="sr-only">{{ item.title }}</span>
        </button>
    </li>
</template>
