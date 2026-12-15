export const statuses = ['Applied', 'Interview', 'Selected', 'Rejected']
export function day(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() - offset)
  return [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}

function samples() {
  return [
    ['Google','Frontend Developer',1,0],
    ['Figma','Product Designer',0,1],
    ['Spotify','React Developer',2,3],
    ['Amazon','Software Engineer',0,4],
    ['Microsoft','Full Stack Developer',1,5],
    ['Airbnb','UI/UX Designer',3,7],
    ['Stripe','Frontend Engineer',0,7],
    ['Netflix','Software Developer',0,8],
    ['Adobe','Product Designer',1,9],
    ['GitHub','Frontend Engineer',0,10],
    ['Slack','Web Developer',3,11],
    ['Meta','Software Engineer',0,11],
    ['Dropbox','Product Designer',1,12],
    ['Notion','Full Stack Engineer',0,13],
    ['Apple','UI Engineer',2,15],
    ['Vercel','Frontend Developer',1,17],
    ['Atlassian','Software Engineer',0,17],
    ['Shopify','Web Developer',3,18],
    ['Canva','UI Developer',0,19],
    ['Linear','Frontend Developer',0,20],
    ['Uber','Software Engineer',1,21],
    ['Pinterest','Product Designer',0,23],
    ['Zoom','React Developer',3,24],
    ['Oracle','Web Developer',0,26],
  ].map(([company,role,index,age]) => ({
    _id: company, company, role, appliedDate: day(age), status: statuses[index], description: ''
  }))
}

const key = 'trackly.jobs.v1'
function save(rows) {
  localStorage.setItem(key, JSON.stringify(rows))
  return rows
}
const local = {
  list: () => JSON.parse(localStorage.getItem(key)) ?? save(samples()),
  create: data => save([{...data, _id: crypto.randomUUID()}, ...local.list()])[0],
  update(id, data) {
    const rows = local.list()
    const job = rows.find(row => row._id === id)
    if (!job) throw new Error('Application no longer exists. Refresh the page.')
    Object.assign(job, data)
    save(rows)
    return job
  },
  remove: id => save(local.list().filter(row => row._id !== id))
}

import { api, online } from './api'

function request(method, id, data) {
  return api('/jobs' + (id ? '/' + encodeURIComponent(id) : ''), method, data)
}

export const jobs = online ? {
  list: () => request('GET'),
  create: data => request('POST', null, data),
  update: (id, data) => request('PUT', id, data),
  remove: id => request('DELETE', id)
} : local
