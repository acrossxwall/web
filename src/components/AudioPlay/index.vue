<template>
    <el-dialog :model-value="visiable" :title="title" width="500px" @close="audioClose">
        <div class="audio-container">
            <audio :src="url" controls/> 
        </div>
    </el-dialog>
</template>
<script setup >
    const props = defineProps({
        url: {
            type: String,
        },
        visiable:{
            type: Boolean,
            default: false,
        },
        title:{
            type: String,
            default: '播放音频'
        }
    })

    const  emit = defineEmits(['close'])
    function audioClose(){
        emit('close')
    }
</script>

<style scoped>
.audio-container {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
}
</style>