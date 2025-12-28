<template>
   <div class="app-container"> 
     <el-drawer :title="title" size="50%" :model-value="open"  append-to-body @close="cancel" @open="openAddKnowledge">
      <el-form ref="knowledgeRef" :model="form" :rules="rules" label-width="116px" :disabled="readonly">
        <el-form-item label="知识库类型" prop="type">
          <el-radio-group v-model="form.type"  >
            <el-radio  :value="1">业务问题</el-radio>
            <el-radio  :value="2">一般问题</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="知识库标题" prop="name">
          <el-input v-model="form.name" placeholder="请输入知识库标题" clearable />
        </el-form-item>
        <div v-for="(item,index) in verbalList"  >
            <el-form-item :label="`回答话术-${index+1}`"  prop="verbalContent">
              <el-input
                v-model="item.verbalContent"
                type="textarea"
                :rows="3"
                placeholder="请输入回答话术" clearable
              />
            </el-form-item>
            <el-form-item label="上传录音">
                <el-upload ref="verbalForm" :file-list="item.verbalFileList"  action="#"
                    :data="{ index: index }"
                    :before-upload="verbalFormBeforeUpload" 
                    :http-request="requestUpload" :limit="1" accept=".wav">
                    <el-button  type="primary" >点击上传</el-button>
                </el-upload>
            </el-form-item>
          </div>
        <el-form-item label="触发意图"  prop="intentionId" >
          <el-select v-model="form.intentionId" placeholder="请选择意图"  style="width: 240px" clearable>
            <el-option
                v-for="item in intentionList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
          </el-select>
          <el-button type="primary" style="margin-left:20px;" @click="changeTrigger"> 新增意图</el-button>
        </el-form-item>
        <el-form-item label="下一步" prop="action">
          <el-select v-model="form.action" placeholder="请选择" @change="changeNextTrigger">
            <el-option label="回到跳出主流程节点" :value="1"></el-option>
            <el-option label="回到跳出主流程的上个节点" :value="2"></el-option>
            <el-option label="指定节点" :value="3"></el-option>
            <el-option label="转人工" :value="4"></el-option>
            <el-option label="挂断" :value="5"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="node" v-if="form.action === 3">
          <el-select v-model="form.targetFlowId" placeholder="请选择节点" clearable>
            <el-option :label="item.nodeName" :value="item.id" v-for="item in nodeList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.action === 4">
          <el-select   v-model="form.transferType" style="width: 240px;" placeholder="转接方式">
            <el-option label="固定坐席号码" :value="1" />
            <el-option label="坐席组" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.action === 4 && form.transferType === 1">
          <el-input maxlength="256"
            v-model="form.transferNumber"
            placeholder="请输入坐席号码"
          />
        </el-form-item>
        <el-form-item v-if="form.action === 4 && form.transferType === 2">
          <el-select   v-model="form.agentGroupId" style="width: 240px;" placeholder="请选择坐席组">
          </el-select>
        </el-form-item>
        <el-form-item label="高级配置"  >
          <el-checkbox :true-value="1" :disabled="hangupKnowledge" :false-value="0"   v-model="form.enableInterrupt" >允许打断</el-checkbox>
        </el-form-item>
        <el-form-item >
          <el-checkbox :true-value="1" :false-value="0" v-model="form.enableSendSms" >发送短信</el-checkbox>
        </el-form-item>
        <el-form-item>
          <el-select v-if="form.enableSendSms"  v-model="form.smsTemplateId" style="width: 240px;" placeholder="请选择短信模板">
            <el-option v-for="item in smsOptions" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="定义节点标签" prop="label">
          <el-input maxlength="256"
            v-model="form.label"
            placeholder="选填，自定义触发该节点时的标签"
            
          />
        </el-form-item>
      </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="cancel">取 消</el-button>
            <el-button type="primary" @click="submitForm" :disabled="readonly">确 定</el-button>
          </div>
        </template>
      </el-drawer>
      <add-intention  title="新增意图" :open="openAddIntention" :call-template-id="callTemplateId" @cancel="cancelAddIntention" @submit="submitAddIntention"/>
    </div>
</template>
<script setup name="AddKnowledge">
import {getNodeList} from '@/api/dialogue/flow'
import {listAllIntention} from '@/api/dialogue/intention'
import {  addKnowledge, updateKnowledge } from "@/api/dialogue/knowledge"
import addIntention from "../intention/addIntention.vue"
import { add as uploadFile } from '@/api/tool/localStorage'
  const data = reactive({
  form: {
    id: null,
    type: 2,
    name: null,
    intentionId: null,
    action: null,  
    node: null,
    tag: null,
    smsTemplateId: null,
    
  },
  rules: {
    name: [{ required: true, message: "标题不能为空", trigger: "blur" }, { min: 1, max: 20, message: "长度必须介于 1 和 20 之间", trigger: "blur" }],
    type: [{ required: true, message: "类型不能为空", trigger: "blur" }],
    intentionId: [{ required: true, message: "触发意图", trigger: "blur" }],
    action: [{ required: true, message: "下一步不能为空", trigger: "blur" }],
  }
})

const {  form, rules } = toRefs(data)
const { proxy } = getCurrentInstance()
const emit = defineEmits(['cancel', 'confirm'])
const smsOptions = ref([])
const nodeList = ref([])
const intentionList=ref([])
const hangupKnowledge=ref(false)
const callTemplateId = ref(null)
const openAddIntention=ref(false)
const verbalList = ref([])
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title:{
    type: String,
    default: ''
  },
  callTemplateId:{
    type:Number,
  },
  formData:{
    type: Object
  },
  readonly:{
    type: Boolean,
    default: false
  }
})
function openAddKnowledge(){
  if ( props.formData && props.formData.id) {
    form.value = props.formData
    let action = form.value.action 
    changeNextTrigger(action)
    if ( props.formData.verbalList) {
      verbalList.value = props.formData.verbalList.map(s=>{
        if (s.verbalFileName) {
          s.verbalFileList=[{name: s.verbalFileName}]
        }else{
          s.verbalFileList=[]
        }
        return s;
      })
    }else{
      verbalList.value=[{}]
    }
  }else{
    hangupKnowledge.value = false
    verbalList.value=[{}]
  }
  getFlowList()
  getIntentionList()
}
function changeNextTrigger(val){
  hangupKnowledge.value = val===5 || val===4 
}
// 表单重置
function reset() {
  form.value = {
    id: null,
    type: null,
    name: null,
    intentionId: null,
    action: null,  
    node: null,
    tag: null,
    smsTemplateId: null,
  }
  proxy.resetForm("knowledgeRef")
}
// 取消按钮
function cancel() {
  reset()
  emit('cancel')
}
function getFlowList() {
  let id = props.callTemplateId
  getNodeList(id).then(res=>{
    nodeList.value = res.data
  })
}
function changeTrigger(){
  callTemplateId.value = callTemplateId.value || props.callTemplateId
  openAddIntention.value = true
}
function cancelAddIntention(){
  openAddIntention.value = false
}
function submitAddIntention(res){
  console.log(res)
  openAddIntention.value = false
  form.value.intentionId = res
  getIntentionList()
}
function getIntentionList() {
  let id = props.callTemplateId
  listAllIntention(id).then(res=>{
    intentionList.value = res.data
  })
}
function changeTemplateId(value){
  callTemplateId.value = value
}
/** 提交按钮 */
function submitForm() {
  proxy.$refs["knowledgeRef"].validate(valid => {
    if (valid) {
      form.value.callTemplateId = callTemplateId.value
      form.value.verbalList = verbalList.value
      if (form.value.id != null) {
        updateKnowledge(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          emit('confirm')
        })
      } else {
        addKnowledge(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          emit('confirm')
        })
      }
    }
  })
}
function verbalFormBeforeUpload(file) {
  let isRightSize = file.size / 1024 / 1024 < 10
  if (!isRightSize) {
    proxy.$modal.msgError('文件大小超过 10MB')
    return false
  }
  const isWAV =  /\.wav$/i.test(file.name);

  if (!isWAV) {
      proxy.$modal.msgError('只能上传 WAV 文件!');
      return false;
  }
  return true
}

function requestUpload(options){
    console.log(options)
    const {  file  } = options;
    let index = options.data.index
    let data = new FormData()
    data.append("file", file, options.file.name)
    uploadFile(data).then(res => {
      if (res.code=='200') {
        verbalList.value[index].fileId = res.data
      }
    })
}
watch(() => props.callTemplateId, value => changeTemplateId(value))
</script>