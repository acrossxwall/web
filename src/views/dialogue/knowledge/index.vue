<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="60px">
      <el-form-item label="名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入知识库名称"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px;"
        />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="请选择知识库类型"  style="width: 240px" clearable>
          <el-option label="业务问题" :value="1" />
          <el-option label="一般问题" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8" v-if="!readonly">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          :disabled="readonly"
          @click="handleAdd"
          v-hasPermi="['dialogue:template:add']"
        >新增</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="knowledgeList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="主键" align="center" prop="id" />
      <el-table-column label="名称" align="center" prop="name" />
      <el-table-column label="类型" align="center" prop="type" >
         <template #default="scope">
          {{ parseKnowledgeType(scope.row.type) }}
         </template>
      </el-table-column>
      <el-table-column prop="keyWordNumber" align="left" label="关键词数量" ></el-table-column>
      <el-table-column label="操作" align="center" v-if="!readonly" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button :disabled="readonly"  link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:template:edit']">修改</el-button>
          <el-button :disabled="readonly"  link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['dialogue:template:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改知识库对话框 -->
      <AddKnowledge :open="open" :title="title" @cancel="cancelAdd" @confirm="confirmAdd" :readonly="readonly" :form-data="form" :call-template-id="callTemplateId" />
  </div>
</template>

<script setup name="Knowledge">
import { listKnowledge, getKnowledge, delKnowledge } from "@/api/dialogue/knowledge"
import AddKnowledge from "./add.vue"
const { proxy } = getCurrentInstance()
const knowledgeList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const callTemplateId = ref()
const readonly = ref(false)
const props = defineProps({
  callTemplateId: {
    type: Number,
  },
  templateReadonly: {
    type: Boolean,
    default: false,
  }
})
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    type: null,
    callTemplateId: null
  },
})

const { queryParams, form  } = toRefs(data)

/** 查询知识库列表 */
function getList() {
  loading.value = true
  readonly.value = props.templateReadonly
  queryParams.value.callTemplateId = callTemplateId.value || props.callTemplateId
  listKnowledge(queryParams.value).then(res => {
    res = res.data
    knowledgeList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.id)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  callTemplateId.value = callTemplateId.value || props.callTemplateId
  open.value = true
  title.value = "添加知识库"
  
}
function cancelAdd(){
  open.value = false
}
function confirmAdd(){
  open.value = false
  getList()
}
/** 修改按钮操作 */
function handleUpdate(row) {
  const _id = row.id || ids.value
  callTemplateId.value = callTemplateId.value || props.callTemplateId
  getKnowledge(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改知识库"
  })
}
function parseKnowledgeType(type){
  return type===1?'业务问题':'一般问题';
}


/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value
  proxy.$modal.confirm('是否确认删除知识库编号为"' + _ids + '"的数据项？').then(function() {
    return delKnowledge(_ids)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}
function changeTemplateId(value){
 queryParams.value.callTemplateId = value
 callTemplateId.value = value
 handleQuery()
}

getList()
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
</script>
