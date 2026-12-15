// Run after building client/. Uses a fresh local database, never the configured Atlas URI.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const { chromium } = require('../../client/node_modules/@playwright/test');
const { resolve } = require('node:path');

async function run() {
  const database = 'trackly_test_' + randomUUID().replaceAll('-', '');
  const web = express();
  const server = web.listen(0, '127.0.0.1');
  let browser;
  try {
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    process.env.CLIENT_ORIGIN = origin;
    process.env.NODE_ENV = 'test';
    web.use(express.static(resolve(__dirname, '../../client/dist')));
    web.use(require('../src/app'));
    await mongoose.connect('mongodb://127.0.0.1:27017/' + database, { serverSelectionTimeoutMS: 5000 });
    const { User, Session } = require('../src/models/auth');
    await Promise.all([User.init(), Session.init()]);
    browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chromium' });
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    page.setDefaultTimeout(8000);
    const request = page.context().request;
    const jobs = origin + '/api/jobs';
    const auth = origin + '/api/auth/';
    const data = { email: 'first@example.com', password: randomUUID() };
    const button = name => page.getByRole('button', { name, exact: true });
    const enter = async () => {
      await page.getByLabel('Email address').fill(data.email);
      await page.getByLabel('Password', { exact: true }).fill(data.password);
    };
    assert.equal((await request.get(jobs)).status(), 401);
    assert.equal((await request.post(auth+'signup', {data:{...data,password:'short'}})).status(), 400);
    await page.goto(origin);
    await button('Sign up').click();
    await enter();
    await button('Create account').click();
    await button('Log out').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375);
    const cookie = (await page.context().cookies(auth)).find(c=>c.name==='trackly_sid');
    assert.ok(cookie.httpOnly);
    const me = await request.get(auth+'me');
    assert.deepEqual((await me.json()).data, { email:data.email });
    const created = await request.post(jobs,{ data:{ company:'Example', role:'Designer' } });
    assert.equal(created.status(),201);
    const target = jobs + '/' + (await created.json()).data._id;
    await page.reload();
    await button('Edit Designer at Example').waitFor();
    const other = await browser.newContext();
    const second = other.request;
    assert.equal((await second.post(auth+'signup',{data:{...data,email:data.email.toUpperCase()}})).status(),409);
    assert.equal((await second.post(auth+'signup',{data:{...data,email:'second@example.com'}})).status(),201);
    assert.deepEqual((await (await second.get(jobs)).json()).data,[]);
    assert.equal((await (await second.get(jobs+'/stats')).json()).data.total,0);
    assert.equal((await second.get(target)).status(),404);
    assert.equal((await second.put(target,{data:{role:'Changed'}})).status(),404);
    assert.equal((await second.delete(target)).status(),404);
    await button('Log out').click();
    await button('Log in').waitFor();
    assert.equal((await request.get(jobs)).status(),401);
    assert.equal(await Session.countDocuments(),1);
    assert.equal((await request.post(auth+'login',{data:{...data,password:randomUUID()}})).status(),401);
    await enter();
    await button('Log in').click();
    await button('Edit Designer at Example').waitFor();
    assert.equal((await request.put(target,{data:{status:'Selected'}})).status(),200);
    assert.equal((await (await request.get(jobs+'/stats')).json()).data.Selected,1);
    assert.equal((await request.delete(target)).status(),200);
    await Session.updateMany({}, {expiresAt:new Date(0)});
    assert.equal((await request.get(jobs)).status(),401);
    console.log('PASS signup, session, isolation, logout, login, owner CRUD, expiry');
  } finally {
    if (browser) await browser.close();
    server.close();
    if (mongoose.connection.name === database && mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  }
}
run().catch(error=>{ console.error(error); process.exitCode=1; });
