import request from '@/utils/request'

// 查询岗位列表
export function listJob(query) {
  return request({
    url: '/api/job',
    method: 'get',
    params: query
  })
}

// 查询岗位详细
export function getJob(jobId) {
  return request({
    url: '/api/job/' + jobId,
    method: 'get'
  })
}

// 新增岗位
export function addJob(data) {
  return request({
    url: '/api/job',
    method: 'post',
    data: data
  })
}

// 修改岗位
export function updateJob(data) {
  return request({
    url: '/api/job',
    method: 'put',
    data: data
  })
}

// 删除岗位
export function delJob(jobId) {
  return request({
    url: '/api/job/' + jobId,
    method: 'delete'
  })
}


// 查询启用岗位
export function listEnableJob() {
  return request({
    url: '/api/job/all' ,
    method: 'get'
  })
}
