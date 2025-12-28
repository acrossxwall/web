<template>
    <!-- 添加或修改话术对话框 -->
    <el-drawer :title="title" v-model="open" size="50%" append-to-body>
      <el-form ref="verbalRef" :model="form" :rules="rules" label-width="80px">
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-drawer>
</template>
<script setup name="AddVerbal">
  const props = defineProps({
    title:{
        type: String,
        default: ''
    },
    open:{
        type: Boolean,
        default: false,
    }
  })
  const data = reactive({
    form: {
        id: null,
        type: null,
        name: null,
    },
    rules: {
        name: [{ required: true, message: "标题不能为空", trigger: "blur" }, { min: 1, max: 20, message: "长度必须介于 1 和 20 之间", trigger: "blur" }],
        type: [{ required: true, message: "类型不能为空", trigger: "blur" }],
    }
  })
  const { form, rules } = toRefs(data)
  const emit = defineEmits(['update:visible', 'save'])

  
/** 提交按钮 */
function submitForm() {
  proxy.$refs["verbalRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updateVerbal(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('save', response)
        })
      } else {
        addVerbal(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          emit('save', response)
        })
      }
    }
  })
}
// 取消按钮
function cancel() {
  emit('update:visible', false)
}
</script>