import request from '@/utils/request'

// 查询词库分类列表
export function listCategory(query) {
  return request({
    url: '/api/dialogue/category/list',
    method: 'get',
    params: query
  })
}

// 查询词库分类详细
export function getCategory(id) {
  return request({
    url: '/api/dialogue/category/' + id,
    method: 'get'
  })
}

// 新增词库分类
export function addCategory(data) {
  return request({
    url: '/api/dialogue/category',
    method: 'post',
    data: data
  })
}

// 修改词库分类
export function updateCategory(data) {
  return request({
    url: '/api/dialogue/category',
    method: 'put',
    data: data
  })
}

// 删除词库分类
export function delCategory(id) {
  return request({
    url: '/api/dialogue/category/' + id,
    method: 'delete'
  })
}

// 全部词库分类
export function getCategoryAll() {
  return request({
    url: '/api/dialogue/category/all',
    method: 'get'
  })
}
