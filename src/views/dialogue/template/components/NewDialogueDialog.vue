<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title"
    width="500px"
    :before-close="handleClose"
    append-to-body
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="话术名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入话术名称" />
      </el-form-item>
      
      <el-form-item label="行业类型" prop="industry">
        <el-select v-model="formData.industry" placeholder="请选择行业类型">
          <el-option label="教育行业" value="教育行业" />
          <el-option label="金融行业" value="金融行业" />
          <el-option label="电商行业" value="电商行业" />
          <el-option label="保险行业" value="保险行业" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      
      <el-form-item label="话术描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入话术描述"
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="NewDialogueDialog">
import { ref } from 'vue'
import {addTemplate, updateTemplate} from '@/api/dialogue/template'
const { proxy } = getCurrentInstance()

const emit = defineEmits(['update:visible', 'confirm'])
const title = ref(null)
const formRef = ref(null)
const loading = ref(false)
const dialogVisible = ref(false)
const formData = ref({
  id: undefined,
  name: '',
  industry: '',
  description: '',
})

const rules = {
  name: [
    { required: true, message: '请输入话术名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  industry: [
    { required: true, message: '请选择行业类型', trigger: 'change' }
  ],
  description: [
    { max: 200, message: '描述不能超过200个字符', trigger: 'blur' }
  ],
}

const handleClose = () => {
  dialogVisible.value = false
}
function showDialog() {
  formData.value = {
    name: '',
    industry: '',
    description: '',
  }
  dialogVisible.value = true
  title.value = "新建话术模板"
}
function editDialogue(dialogue){
  formData.value.id = dialogue.id
  formData.value.name = dialogue.name
  formData.value.industry = dialogue.industry
  formData.value.description = dialogue.description
  dialogVisible.value = true
  title.value = "编辑话术模板"
}
const handleConfirm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    let requestData = formData.value
    console.log(requestData)
    if (!requestData.id) {
      console.log('add')
      addTemplate(requestData).then(res => {
        if (res.code === 200) {
          emit('confirm', res.data)
          handleClose()
        } else {
          proxy.$modal.msgError(res.msg)
        }
      }).catch(error => {
      })
    }else{
      console.log('update')
      updateTemplate(requestData).then(res => {
        if (res.code === 200) {
          emit('confirm', requestData)
          handleClose()
        } else {
          proxy.$modal.msgError(res.msg)
        }
      }).catch(error => {
      })
    }
    
  } catch (error) {
    proxy.$modal.msgError(error)
  } finally {
    loading.value = false
  }
}
defineExpose({
  showDialog,
  editDialogue
})
</script>

<style lang="scss" scoped>
.dialog-footer {
  text-align: right;
}
</style>
