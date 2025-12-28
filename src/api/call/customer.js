import request from '@/utils/request'

// 查询客户名单表列表
export function listCustomer(query) {
  return request({
    url: '/api/call/customer/list',
    method: 'get',
    params: query
  })
}

// 查询客户名单表详细
export function getCustomer(id) {
  return request({
    url: '/api/call/customer/' + id,
    method: 'get'
  })
}

// 新增客户名单表
export function addCustomer(data) {
  return request({
    url: '/api/call/customer',
    method: 'post',
    data: data
  })
}

// 修改客户名单表
export function updateCustomer(data) {
  return request({
    url: '/api/call/customer',
    method: 'put',
    data: data
  })
}

// 删除客户名单表
export function delCustomer(id) {
  return request({
    url: '/api/call/customer/' + id,
    method: 'delete'
  })
}
