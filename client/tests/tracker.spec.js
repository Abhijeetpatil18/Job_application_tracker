import { test, expect } from '@playwright/test'

async function lifecycle(page) {
  await page.getByText('Add application',{exact:true}).first().click()
  await page.getByLabel('Company',{exact:true}).fill('Acme')
  await page.getByLabel('Job role').fill('Developer')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button',{name:'Add application'}).click()
  const row = page.getByRole('button',{name:'Edit Developer at Acme'})
  await row.click()
  await dialog.getByLabel('Status').selectOption('Selected')
  await dialog.getByText('Save changes').click()
  await expect(row).toContainText('Selected')
  await page.reload()
  await expect(row).toContainText('Selected')
  await row.click()
  await dialog.getByLabel('Delete application').click()
  await dialog.getByText('Delete',{exact:true}).click()
  await expect(dialog).toHaveCount(0)
  await expect(row).toHaveCount(0)
}

test('local applications on mobile',async ({page})=>{
  await page.setViewportSize({width:375,height:812})
  await page.goto('/')
  await lifecycle(page)
  await page.getByLabel('Search applications').fill('Google')
  await expect(page.locator('button.row')).toHaveCount(1)
  await page.getByLabel('Grid view').click()
  await page.getByLabel('Filter status').selectOption('Applied')
  await page.getByText('Clear filters').click()
  await page.getByLabel('Next page').click()
  await page.getByText('Analytics').click()
  await expect(page.getByText('Weekly applications')).toBeVisible()
})

test('layout fits phones, tablets and desktops',async ({page})=>{
  await page.goto('/')
  await page.getByText('Google',{exact:true}).waitFor()
  for (const width of [320,375,430,540,768,920,1024,1280,1440]) {
    await page.setViewportSize({width,height:900})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth),String(width)).toBe(width)
    await page.screenshot({path:'test-results/'+width+'.png'})
  }
})

test('API mode handles retry and persists through REST requests',async ({page})=>{
  let rows = [], fail = true
  const methods = []
  await page.route('**/api/auth/me', route=>route.fulfill({json:{success:true,data:{email:'demo@example.com'}}}))
  await page.route('**/api/jobs**',async route=>{
    const req = route.request()
    const method = req.method()
    methods.push(method)
    if (fail) {
      fail=false
      return route.fulfill({status:500,json:{success:false,message:'Unavailable'}})
    }
    if (['PUT','DELETE'].includes(method)) expect(req.url()).toMatch(/jobs\/123$/)
    if (['POST','PUT'].includes(method)) rows = [{...req.postDataJSON(),_id:'123'}]
    const data = method==='GET' ? rows : rows[0]
    if(method==='DELETE') rows=[]
    await route.fulfill({json:{success:true,data}})
  })
  await page.goto('http://127.0.0.1:5179')
  await page.getByText('Retry').click()
  await lifecycle(page)
  expect(methods).toEqual(['GET','GET','POST','PUT','GET','DELETE'])
})
