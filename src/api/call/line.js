import request from '@/utils/request'

// 查询中继线路网关表列表
export function listLine(query) {
  return request({
    url: '/api/call/line/list',
    method: 'get',
    params: query
  })
}

// 查询中继线路网关表详细
export function getLine(id) {
  return request({
    url: '/api/call/line/' + id,
    method: 'get'
  })
}

// 新增中继线路网关表
export function addLine(data) {
  return request({
    url: '/api/call/line',
    method: 'post',
    data: data
  })
}

// 修改中继线路网关表
export function updateLine(data) {
  return request({
    url: '/api/call/line',
    method: 'put',
    data: data
  })
}

// 删除中继线路网关表
export function delLine(id) {
  return request({
    url: '/api/call/line/' + id,
    method: 'delete'
  })
}
export function getLineInfo(){
  return request({
    url: '/api/call/line/assign',
    method: 'get',
  })
}

export function assignLine(data){
  return request({
    url: '/api/call/assign/line',
    method: 'post',
    data: data
  })
}

export function getAssignInfo(id){
  return request({
    url: '/api/call/assign/lineId/'+id,
    method: 'get',
  })
}