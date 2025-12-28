<template>
    <div class="app-container">
        <!-- 添加或修改意图分支对话框 -->
        <el-dialog :title="title" :model-value="open" width="500px" append-to-body @close="cancel" @open="openAddDialog">
          <el-form ref="intentionRef" :model="form" :rules="rules" label-width="80px" :disabled="readonly">
            <el-form-item label="意图名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入意图名称" />
            </el-form-item>
            <el-form-item label="关键词" prop="keywords">
            <el-input v-model="keyword" @keyup.enter="addKeyWord"  placeholder="请输入内容并按回车键添加" />
            </el-form-item>
            <el-form-item  >
            <el-button  type="primary" @click="importKeyword">一键导入</el-button>
            <el-button  type="danger" @click="clearKeyword">一键清空</el-button>
            </el-form-item>
            <el-form-item>
                <div class="keywordTag">
                    <el-tag
                    v-for="tag in keywords"
                    :key="tag"
                    size="large"
                    closable
                    :disable-transitions="false"
                    @close="handleClose(tag)"
                    >
                    {{ tag }}
                    </el-tag>
                </div>
            </el-form-item>
            <el-form-item label="意图属性" prop="classify">
            <el-select v-model="form.classify" placeholder="请选择意图属性" clearable style="width: 200px">
                  <el-option
                      v-for="dict in intention_classify"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                  />
                </el-select>
            </el-form-item>
            <el-form-item label="排序" prop="sort">
            <el-input-number v-model="form.sort" placeholder="请输入排序" />
            </el-form-item>
          </el-form>
          <template #footer>
            <div class="dialog-footer">
            <el-button type="primary" @click="submitForm" :disabled="readonly">确 定</el-button>
            <el-button @click="cancel">取 消</el-button>
            </div>
          </template>
        </el-dialog>
        <import-category :visible="showImportWords" @cancel="cancelImport" @submit="submitImport"/>
    </div>
</template>
<script setup name="AddIntention">
import {  addIntention, updateIntention } from "@/api/dialogue/intention"
import ImportCategory from '../words/importCategory.vue'
const { proxy } = getCurrentInstance()
const { intention_classify  } = proxy.useDict("intention_classify" )

const data = reactive({
  form: {
    id: null,
    name: null,
    sort: null,
    keywords: null,
    callTemplateId:null,
    classify: null
  },
  rules: {
    name: [{ required: true, message: "意图不能为空", trigger: "blur" }, { min: 1, max: 10, message: "长度必须介于 1 和 10 之间", trigger: "blur" }],
    keywords: [{ required: true, message: "关键词不能为空", trigger: "blur" }  ],
    sort: [{ required: true, message: "排序不能为空", trigger: "blur" }],
  }
})
function reset() {
  form.value = {
    id: null,
    name: null,
    keywords: null,
    sort: null,
    classify: null,
  }
  keyword.value=''
  keywords.value=[]
  proxy.resetForm("intentionRef")
}
const props = defineProps({
    title:{
        type: String
    },
    open:{
        type: Boolean,
        default: false,
    },
    formData:{
        type: Object,
        default: {}
    },
    callTemplateId:{
        type: Number
    },
    readonly:{
      type: Boolean,
      default: false
    }
})
const emit = defineEmits(['cancel', 'submit'])
const showImportWords=ref(false)
const keyword=ref("")
const keywords=ref([])
const handleClose = (tag ) => {
  keywords.value.splice(keywords.value.indexOf(tag), 1)
  form.value.keywords = keywords.value.join('@')
  if (keywords.value.length==0) {
    form.value.keywords='';
  }
}
const {   form, rules } = toRefs(data)
// 取消按钮
function cancel() {
  emit('cancel')
}
function openAddDialog(){
  let editData = props.formData
  if (editData.id) {
    form.value = editData
    keywords.value = editData.keywords.split('@')
  }else{
    reset()
  }
}
function clearKeyword(){
  keywords.value = []
  form.value.keywords = ''
}
function importKeyword(){
  showImportWords.value = true
}
function cancelImport(){
  showImportWords.value = false
}
function submitImport(data){
  console.log(data)
  data.map(item=>{
    keywords.value.push(item)
  })
  form.value.keywords = keywords.value.join('@')
  showImportWords.value = false
}
function addKeyWord(){
  let tag = keyword.value
  if (!tag) {
    return;
  }
  keywords.value.push(tag)
  keyword.value=''
  form.value.keywords = keywords.value.join('@')
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["intentionRef"].validate(valid => {
    if (valid) {
      form.value.callTemplateId =  props.callTemplateId
      if (form.value.id != null) {
        updateIntention(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('submit',response.data)
        })
      } else {
        addIntention(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          emit('submit',response.data)
        })
      }
    }
  })
}
</script>
<style lang="scss">
  .keywordTag {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
</style>