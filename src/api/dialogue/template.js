import request from '@/utils/request'

// 查询ai拨打话术列表
export function listTemplate(query) {
  return request({
    url: '/api/dialogue/template/list',
    method: 'get',
    params: query
  })
}

// 查询ai拨打话术详细
export function getTemplate(id) {
  return request({
    url: '/api/dialogue/template/' + id,
    method: 'get'
  })
}

// 新增ai拨打话术
export function addTemplate(data) {
  return request({
    url: '/api/dialogue/template',
    method: 'post',
    data: data
  })
}

// 修改ai拨打话术
export function updateTemplate(data) {
  return request({
    url: '/api/dialogue/template',
    method: 'put',
    data: data
  })
}

// 删除ai拨打话术
export function delTemplate(id) {
  return request({
    url: '/api/dialogue/template/' + id,
    method: 'delete'
  })
}


// 根据模板查询流程节点详细
export function getFlowbyCallTemplateId(id) {
  return request({
    url: '/api/dialogue/template/flow/' + id,
    method: 'get'
  })
}

// 根据模板查询流程节点详细
export function saveFlowbyCallTemplateId(data) {
  return request({
    url: '/api/dialogue/template/flow' ,
    method: 'post',
    data:data
  })
}

// review ai拨打话术
export function reviewTemplate(data) {
  return request({
    url: '/api/dialogue/template/review',
    method: 'post',
    data: data
  })
}

// 获取review 通过拨打话术
export function getReviewPassTemplate() {
  return request({
    url: '/api/dialogue/template/reviewPass',
    method: 'get',
  })
}