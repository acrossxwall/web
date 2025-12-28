<template>
    <div class="app-container">
        <el-dialog :title="title" :model-value="open" width="500"  @close="closeDialog" @open="resetForm">
            <el-form ref="rejectTemplateRef" :model="form" :rules="rules" lable-width="80px">
                <el-form-item  label="驳回理由"  prop="remark">
                    <el-input
                        v-model="form.remark"
                        type="textarea"
                        :rows="3"
                        placeholder="请输入驳回理由" clearable
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="closeDialog">取 消</el-button>
                    <el-button type="primary" @click="submitForm"  >确 定</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="RejectTemplate">
import {  reviewTemplate  } from "@/api/dialogue/review"
const { proxy } = getCurrentInstance()
    const props = defineProps({
        title:{
            type:String
        },
        open:{
            type: Boolean,
            default: false
        },
        callTemplateId:{
            type: Number
        }
    })
    const rules = ref({
        remark:  [{ required: true, message: "理由不能为空", trigger: "blur" }]
    })
    const form=ref({
        remark: ''
    })
    const emits = defineEmits(['close','submit' ])
    function closeDialog(){
        emits('close')
    }
    function submitForm(){
        proxy.$refs["rejectTemplateRef"].validate(valid => {
            if (valid) {
                let data = {
                    status: 4,
                    callTemplateId: props.callTemplateId,
                    remark: form.value.remark
                }
                reviewTemplate(data).then(res=>{
                    proxy.$modal.msgSuccess("操作成功")
                    emits('submit')
                })
            }
            
        })
        
    }
    function resetForm(){
        form.value.remark = ''
    }

</script>