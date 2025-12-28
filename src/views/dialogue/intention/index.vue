<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="意图名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入意图名称"
          clearable
          @keyup.enter="handleQuery"
          style="width: 240px;"
        />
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
          :disabled="readonly"
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['dialogue:template:add']"
        >新增</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="intentionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="意图名称" align="center" prop="name" />
      <el-table-column label="关键词" align="center" prop="keywords" />
      <el-table-column label="意图属性" prop="classify"   width="200"  >
        <template #default="scope">
            <dict-tag :options="intention_classify" :value="scope.row.classify" />
        </template>
      </el-table-column>
      <el-table-column label="排序" align="center" prop="sort" />
      <el-table-column label="操作" align="center" v-if="!readonly" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button :disabled="readonly" link type="primary" v-if="scope.row.type !== 1" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['dialogue:template:edit']">修改</el-button>
          <el-button :disabled="readonly" link type="primary"  v-if="scope.row.type !== 1" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['dialogue:template:remove']">删除</el-button>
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
    <add-intention :title="title" :open="open" :call-template-id="callTemplateId" :readonly="readonly" :form-data="form" @cancel="cancelAdd" @submit="submitAdd"/>
  </div>
</template>

<script setup name="Intention">
import { listIntention, getIntention, delIntention } from "@/api/dialogue/intention"
import addIntention from "./addIntention.vue"
const { proxy } = getCurrentInstance()
const { intention_classify  } = proxy.useDict("intention_classify" )
const intentionList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const callTemplateId = ref(null)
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
    callTemplateId: null,
    name: null,
  },
})

const { queryParams,form  } = toRefs(data)

/** 查询意图分支列表 */
function getList() {
  loading.value = true
  readonly.value = props.templateReadonly
  queryParams.value.callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
  listIntention(queryParams.value).then(res => {
    res = res.data
    intentionList.value = res.rows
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
  form.value = {
    id: null,
    name: null,
    keywords: null,
    sort: null,
  }
  open.value = true
  callTemplateId.value = callTemplateId.value || props.callTemplateId
  title.value = "添加意图分支"
}
function cancelAdd(){
  open.value = false
}
function submitAdd(res){
  getList()
  open.value = false
}
/** 修改按钮操作 */
function handleUpdate(row) {
  const _id = row.id || ids.value
  callTemplateId.value = callTemplateId.value || props.callTemplateId
  getIntention(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改意图分支"
  })
}

function changeTemplateId(value){
  callTemplateId.value = value
 queryParams.value.callTemplateId = value
 handleQuery()
}
/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value
  proxy.$modal.confirm('是否确认删除意图分支编号为"' + _ids + '"的数据项？').then(function() {
    return delIntention(_ids)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {})
}
watch(() => props.callTemplateId, value => changeTemplateId(value))
watch(()=> props.templateReadonly, value => {readonly.value=value})
getList()
</script>
