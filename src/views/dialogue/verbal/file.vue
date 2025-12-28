<template>
  <div class="app-container">
    <el-dialog :model-value="dialogVisible" @open="onOpen" width="500px" @close="onClose" title="批量上传录音">
      <el-form ref="formRef" :model="formData" :rules="rules" size="default" :disabled="readonly" label-width="100px">
        <el-form-item label="上传" prop="fileId" required>
            <el-upload ref="verbalForm" :file-list="verbalFormFileList"  action="#"
                :before-upload="verbalFormBeforeUpload" 
                :http-request="requestUpload"
                :on-error="errorUpload"
                :on-success="successUpload" :limit="1" accept=".zip,application/zip,application/x-zip-compressed">
                <el-button  type="primary" >点击上传</el-button>
                <template #tip>
                    <div class="el-upload__tip ">
                        <div>仅支持<span class="text-red">zip</span>压缩文件</div>
                        <div>文件名字需要和话术编号保持一致</div>
                    </div>
                </template>
            </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="handelConfirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup name="VerbalWavImport">
import { add } from '@/api/tool/localStorage'
import {importVerbal} from '@/api/dialogue/verbal'
const {proxy} = getCurrentInstance()
const formRef = ref()
const props =  defineProps({
    callTemplateId:{
        type: Number
    },
    dialogVisible:{
        type: Boolean,
        default: false
    },
    readonly:{
      type: Boolean,
      default: false
    }
})
const data = reactive({
  formData: {
    callTemplateId: null,
    fileId: null
  },
  rules: {
    fileId: [{ required: true, message: "请选择文件", trigger: "blur" }]
  }
})
const {
  formData,
  rules
} = toRefs(data)
// 上传文件列表
const verbalFormFileList = ref([])
/**
 * @name: 上传之前的文件判断
 * @description: 上传之前的文件判断，判断文件大小文件类型等
 * @param {*} file
 * @return {*}
 */
function verbalFormBeforeUpload(file) {
  let isRightSize = file.size / 1024 / 1024 < 10
  if (!isRightSize) {
    proxy.$modal.msgError('文件大小超过 10MB')
  }
  const isZip = file.type === 'application/zip' || 
            file.type === 'application/x-zip-compressed' ||
            /\.zip$/i.test(file.name);

    if (!isZip) {
        proxy.$modal.msgError('只能上传 ZIP 文件!');
        return false;
    }
  return isRightSize
}
function successUpload(res){
    console.log('res',res)
}
function errorUpload(){
    proxy.$modal.msgError('上传失败');
}
// 弹窗确认回调
const emit = defineEmits(['confirm','cancel'])
/**
 * @name: 弹窗打开后执行
 * @description: 弹窗打开后执行方法
 * @return {*}
 */
function onOpen() {
    verbalFormFileList.value=[]
}
/**
 * @name: 弹窗关闭时执行
 * @description: 弹窗关闭方法，重置表单
 * @return {*}
 */
function onClose() {
  formRef.value.resetFields()
  emit('cancel')
}
/**
 * @name: 弹窗取消
 * @description: 弹窗取消方法
 * @return {*}
 */
function cancel() { 
  emit('cancel')
}
function requestUpload(options){
    console.log(options)
    const {  file  } = options;
    let data = new FormData()
    data.append("file", file, options.file.name)
    add(data).then(res => {
        console.log(res)
        formData.value.callTemplateId = props.callTemplateId
        formData.value.fileId = res.data
    })
}
/**
 * @name: 弹窗表单提交
 * @description: 弹窗表单提交方法
 * @return {*}
 */
function handelConfirm() {
    if (!formData.value.fileId) {
        return
    }
    importVerbal(formData.value).then(res=>{
        console.log(res)
        proxy.$modal.msgSuccess('上传成功')
        // 回调父级组件
        emit('confirm')
    })
}

</script>
<style>
.el-upload__tip {
  line-height: 1.2;
}

</style>
