<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="类型" prop="type">
        <el-select
            v-model="queryParams.type"
            placeholder="操作类型"
            clearable
            style="width: 240px"
        >
            <el-option
              v-for="dict in operator_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
        </el-select>
      </el-form-item>
      <el-form-item label="操作时间" style="width: 308px">
        <el-date-picker
            v-model="dateRange"
            value-format="YYYY-MM-DD"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading"  :data="operatorList"  >
      <el-table-column label="操作时间" align="center" prop="createTime" width="250">
        <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作类型" prop="name"   width="200"  >
        <template #default="scope">
            <dict-tag :options="operator_type" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column label="操作人" prop="createBy"  width="200" />
      <el-table-column label="操作内容" prop="content"  />
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="TemplateOperator">
import { listOperator} from "@/api/dialogue/operator"
import { watch } from "vue"

const { proxy } = getCurrentInstance()
const { operator_type } = proxy.useDict('operator_type')
const props = defineProps({
  callTemplateId: {
    type: Number,
  }
})
const operatorList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const dateRange = ref([])
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    callTemplateId: undefined
  },
})

const { queryParams  } = toRefs(data)

/** 查询话术模板操作日志列表 */
function getList() {
  loading.value = true
  queryParams.value.callTemplateId = queryParams.value.callTemplateId || props.callTemplateId
  listOperator(queryParams.value).then(response => {
    response = response.data
    operatorList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}


/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}
function changeTemplateId(value){
 queryParams.value.callTemplateId = value
 handleQuery()
}
onActivated(()=>{
  console.log('activate')
})
/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

getList()
watch(() => props.callTemplateId, value => changeTemplateId(value))
</script>
