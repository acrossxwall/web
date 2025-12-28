<template>
    <div class="app-container">
        <!-- 添加或修改词库分类对话框 -->
        <el-dialog :title="title" :model-value="open" width="500px" @open="openDialog" @close="cancel">
            <el-form ref="categoryRef" :model="form" :rules="rules" label-width="80px">
                <el-form-item label="名称" prop="name">
                    <el-input v-model="form.name" type="text" placeholder="请输入内容" />
                </el-form-item>
                <el-form-item label="类型" prop="type">
                    <el-select v-model="form.type" placeholder="请选择分类">
                        <el-option label="通用词库" :value="1"/>
                        <el-option label="行业词库" :value="2"/>
                    </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                <el-button type="primary" @click="submitForm">确 定</el-button>
                <el-button @click="cancel">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="AddCategory">
import {  addCategory, updateCategory } from "@/api/dialogue/category"
const { proxy } = getCurrentInstance()
  const props = defineProps({
    title:{
        type: String,
        default: '',
    },
    open:{
        type: Boolean,
        default: false,
    },
    formData:{
        type: Object,
        default: {}
    }
  })

  function openDialog(){
    form.value = props.formData
  }
const data = reactive({
  form: {
    id: null,
    name: null,
    type: null
  },
  rules: {
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }, { min: 1, max: 20, message: "长度必须介于 1 和 20 之间", trigger: "blur" }],
    type: [{ required: true, message: "类型不能为空", trigger: "blur" }],
  }
})

const {  form, rules } = toRefs(data)
const emit = defineEmits(['cancel', 'submit'])
// 取消按钮
function cancel() {
  reset()
  emit('cancel')
}

// 表单重置
function reset() {
  form.value = {
    id: null,
    name: null,
    type: null,
  }
  proxy.resetForm("categoryRef")
}


/** 提交按钮 */
function submitForm() {
  proxy.$refs["categoryRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateCategory(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('submit')
        })
      } else {
        addCategory(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          emit('submit')
        })
      }
    }
  })
}
</script>