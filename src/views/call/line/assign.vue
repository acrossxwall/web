<template>
    <div class="app-container">
        <el-dialog  title="分配线路" :model-value="open"     append-to-body @close="cancel" @open="openAssign">
            <el-form  ref="lineAssignRef" label-width="120px">
                <el-form-item >
                        当前线路剩余并发<span class="balance">{{ remainingConcurrency }}</span>个
                </el-form-item>
                <el-form-item label="分配部门">
                    <div v-for="(item,index) in alreadyAssign" :key="index" >
                        <el-row :gutter="10" class="mb8">
                            <el-col :span="1.5">
                                <el-tree-select
                                    v-model="item.deptId"
                                    :data="availableDeptOptions"
                                    :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
                                    value-key="id"
                                    placeholder="选择分配部门"
                                    check-strictly
                                    style="width: 180px;"
                                    @change="handleDeptChange(index)"
                                />
                            </el-col>
                            <el-col :span="1.5">
                                <el-input-number
                                v-model="item.concurrency"
                                controls-position="right"
                                @change="handleConcurrencyChange(index)"
                                placeholder="请输入并发值"
                                :min="1"
                                :max="getMaxConcurrencyForIndex(index)"
                                />
                                <div v-if="item.concurrencyError" class="error-tip">
                                    {{ item.concurrencyError }}
                                </div>
                            </el-col>
                            <el-col :span="1.5">
                                <el-icon v-if="index >= 0 && alreadyAssign.length>1" @click="removeLineAssignRule(index)" :size="20" color="#F56C6C" class="operator-icon">
                                <Delete />
                                </el-icon>
                                <el-icon v-if="index == alreadyAssign.length - 1" @click="addLineAssignRule" :size="20" color="#409EFF" class="operator-icon">
                                <CirclePlus />
                                </el-icon>
                            </el-col>
                        </el-row>
                    </div>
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
<script setup name="AssignLine">
  import { listDept } from "@/api/system/dept"
  import { CirclePlus, Delete  } from '@element-plus/icons-vue'
  import {assignLine, getAssignInfo} from "@/api/call/line"
  import { watch, computed } from "vue"
  const { proxy } = getCurrentInstance()
  const props = defineProps({
    open:{
        type: Boolean,
        default: false
    },
    lineId:{
        type: Number
    }
  })
  const balanceConcurrency=ref(0)
  const alreadyAssign= ref([{ deptId: null, concurrency: null, concurrencyError: '' }])
  const deptOptions = ref([])
  const id = ref(null)
  
  // 计算剩余并发数
  const remainingConcurrency = computed(() => {
    const usedConcurrency = alreadyAssign.value.reduce((total, item) => {
      return total + (item.concurrency && item.deptId ? Number(item.concurrency) : 0)
    }, 0)
    return Math.max(0, balanceConcurrency.value - usedConcurrency)
  })
  
  // 递归为部门及其子部门添加disabled属性
  function addDisabledToDept(dept, selectedDeptIds) {
    const newDept = {
      ...dept,
      disabled: selectedDeptIds.includes(dept.id)
    }
    
    if (dept.children && dept.children.length > 0) {
      newDept.children = dept.children.map(child => addDisabledToDept(child, selectedDeptIds))
    }
    
    return newDept
  }
  
  // 获取部门选项，为已选择的部门及其子部门添加disabled属性
  const availableDeptOptions = computed(() => {
    const selectedDeptIds = alreadyAssign.value
      .filter(item => item.deptId)
      .map(item => item.deptId)
    
    return deptOptions.value.map(dept => addDisabledToDept(dept, selectedDeptIds))
  })
  
  function getLineAssignInfo(){
    let lineId = id.value || props.lineId
    if (!lineId) {
        return;
    }
    getAssignInfo(lineId).then(res=>{
        res = res.data
        if (res ) {
            balanceConcurrency.value = res.concurrency
            alreadyAssign.value = res.assignInfo && res.assignInfo.length>0?res.assignInfo:[{}]
        } 
    })
    listDept().then(response => {
        deptOptions.value = proxy.handleTree(response.data.rows, "id", "pid")
    })
  }
  function openAssign(){
    getLineAssignInfo()
  }
  function addLineAssignRule(){
    alreadyAssign.value.push({ deptId: null, concurrency: null, concurrencyError: '' })
  }
  
  function removeLineAssignRule(index){
    alreadyAssign.value.splice(index, 1)
    // 如果删除后没有记录，添加一个空的
    if (alreadyAssign.value.length === 0) {
      alreadyAssign.value.push({ deptId: null, concurrency: null, concurrencyError: '' })
    }
  }
  
  function cancel(){
    emits('cancel')
  }
  
  function submitForm(){
    // 验证所有分配记录
    const isValid = alreadyAssign.value.every(item => {
      return item.deptId && item.concurrency && !item.concurrencyError
    })
    
    if (!isValid) {
      proxy.$modal.msgError('请检查分配信息是否正确')
      return
    }
    let data = {
        id: id.value || props.lineId,
        assignInfo: alreadyAssign.value
    }
    assignLine(data).then(res=>{
        proxy.$modal.msgSuccess("分配成功")
        emits('submit');
    })
  }
  
  function handleDeptChange(index){
    const currentItem = alreadyAssign.value[index]
    // 清除之前的错误信息
    currentItem.concurrencyError = ''
    
    // 如果之前有并发值，重新验证
    if (currentItem.concurrency) {
      validateConcurrency(index)
    }
  }
  
  function handleConcurrencyChange(index){
    validateConcurrency(index)
  }
  
  function getMaxConcurrencyForIndex(index) {
    // 计算当前记录之外的已使用并发数
    const otherUsedConcurrency = alreadyAssign.value.reduce((total, item, idx) => {
      if (idx !== index && item.concurrency && item.deptId) {
        return total + Number(item.concurrency)
      }
      return total
    }, 0)
    
    // 返回当前记录可用的最大并发数
    return Math.max(1, balanceConcurrency.value - otherUsedConcurrency)
  }
  
  function validateConcurrency(index){
    const currentItem = alreadyAssign.value[index]
    const currentConcurrency = Number(currentItem.concurrency) || 0
    
    if (currentConcurrency <= 0) {
      currentItem.concurrencyError = '并发值必须大于0'
      return
    }
    
    // 计算当前记录之外的已使用并发数
    const otherUsedConcurrency = alreadyAssign.value.reduce((total, item, idx) => {
      if (idx !== index && item.concurrency && item.deptId) {
        return total + Number(item.concurrency)
      }
      return total
    }, 0)
    
    // 计算当前记录可用的最大并发数
    const availableForCurrent = balanceConcurrency.value - otherUsedConcurrency
    
    if (currentConcurrency > availableForCurrent) {
      currentItem.concurrencyError = `并发值不能超过可用并发数 ${availableForCurrent}`
      return
    }
    
    // 验证通过，清除错误信息
    currentItem.concurrencyError = ''
  }
  
  const emits = defineEmits(['cancel', 'submit'])
  watch(()=>props.lineId, value=>{id.value=value})
</script>
<style lang="scss">
    .balance {
        padding: 0 4px;
        display: inline-block;
        color: #1278F4;
    }
    .operator-icon{
        padding-top: 10px;
        margin-right: 8px;
        cursor: pointer;
    }
    .error-tip {
        color: #F56C6C;
        font-size: 12px;
        margin-top: 4px;
    }
</style>