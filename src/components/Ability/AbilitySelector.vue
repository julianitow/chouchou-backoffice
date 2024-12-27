<template>
    <div class="grid" v-if="ready">
        <div class="box" v-for="a in abilities" :key="a.id" @click="$emit('abilitySelected', a)">
            <div class="image">
                <img :src="a.imageBlob as string" alt="Illustration" />
            </div>
            <p class="title is-5">{{ a.name }}</p>
            <p class="content">{{ a.content }}</p>
            <p class="subtitle">{{ a.updatedAt?.toString() }}</p>
        </div>
    </div>
    <div v-else>
        LOADING...
    </div>
</template>
<style scoped>
.trash {
    width: 40px;
    height: 40px;
    background: url('/trash-solid.svg') no-repeat center center;
    background-size: contain;
}

.delete-button {
    background: url('/trash-solid.svg') no-repeat center center;
    border: none;
    font-size: 1em;
}

.grid {
    display: inline-flex;
    justify-content: center;
}

.box:hover {
    cursor: pointer;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    transform: translateY(-4px);
}

.box {
    border-radius: 0px !important;
    width: 300px;
    height: 300px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.image {
    width: 100%;
    height: 150px;
    overflow: hidden;
    border-radius: 8px;
    margin-bottom: 8px;
}

.image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.title.is-5 {
    font-size: 1.2em;
    margin: 8px 0;
}

.subtitle {
    font-size: 1em;
    color: #666;
    margin: 0;
}

.content {
    font-size: 0.9em;
    color: #555;
    margin: 8px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
}
</style>

<script lang="ts">
import { defineComponent, ref } from "vue";
import { _AbilityService } from "@/services";
import type { IAbility } from "@/interfaces/IAbility";
import type { IFile } from "@/interfaces/IFile";

export default defineComponent({
    emits: ["abilitySelected"],
    data() {
        return {
            abilities: ref<IAbility[]>([]),
            ready: false,
        };
    },
    methods: {
        toImage(file: IFile): string {
            const arrayBuffer = new Uint8Array((file.content as any).data);
            const filenameSplit = file.name.split('.');
            const imageFormat = filenameSplit[filenameSplit.length - 1];
            const blob = new Blob([arrayBuffer], { type: `image/${imageFormat}` });
            return URL.createObjectURL(blob);
        },
        async fetchAbilities(): Promise<void> {
            this.abilities = await _AbilityService.fetchAll();
            for (const a of this.abilities) {
                a.imageBlob = this.toImage(a.image);
            }
            this.ready = true;
        },
    },
    created() {
        this.fetchAbilities();
    },
});
</script>
