import request from '@/utils/request'

// 查询流程节点列表
export function listFlow(query) {
  return request({
    url: '/api/dialogue/flow/list',
    method: 'get',
    params: query
  })
}

// 查询流程节点详细
export function getFlow(id) {
  return request({
    url: '/api/dialogue/flow/' + id,
    method: 'get'
  })
}

// 新增流程节点
export function addFlow(data) {
  return request({
    url: '/api/dialogue/flow',
    method: 'post',
    data: data
  })
}

// 修改流程节点
export function updateFlow(data) {
  return request({
    url: '/api/dialogue/flow/update',
    method: 'post',
    data: data
  })
}

// 删除流程节点
export function delFlow(id) {
  return request({
    url: '/api/dialogue/flow/' + id,
    method: 'delete'
  })
}


// 获取节点列表（用于跳转节点选择）
export function getNodeList(id) {
  return request({
    url: '/api/dialogue/flow/all/'+id,
    method: 'get',
  })
}

export function deleteNodeAndEdge(data){
  return request({
    url: '/api/dialogue/flow/deleteNodeAndEdge',
    method: 'post',
    data: data
  })
}

// 获取节点标签列表（用于意向等级选择）
export function getNodeLabelsList(id) {
  return request({
    url: '/api/dialogue/flow/allLabels/'+id,
    method: 'get',
  })
}
