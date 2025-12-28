import request from '@/utils/request'

// 查询客户名单批次详细表列表
export function listDetail(query) {
  return request({
    url: '/api/call/detail/list',
    method: 'get',
    params: query
  })
}

// 查询客户名单批次详细表详细
export function getDetail(id) {
  return request({
    url: '/api/call/detail/' + id,
    method: 'get'
  })
}

// 新增客户名单批次详细表
export function addDetail(data) {
  return request({
    url: '/api/call/detail',
    method: 'post',
    data: data
  })
}

// 修改客户名单批次详细表
export function updateDetail(data) {
  return request({
    url: '/api/call/detail',
    method: 'put',
    data: data
  })
}

// 删除客户名单批次详细表
export function delDetail(id) {
  return request({
    url: '/api/call/detail/' + id,
    method: 'delete'
  })
}
