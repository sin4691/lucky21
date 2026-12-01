import { test, expect } from '@playwright/test';
import { boot, startAt } from './helpers.mjs';

async function setup(page) {
  await boot(page);
  await page.evaluate(() => { closePanel(); newRun(); S.charms = ['heart', 'seven', 'streak'].map(id => makeCharm(CHARMS.find(c => c.id === id))); renderSide(); renderCharms(); S.busy = false; });
}
// 터치 포인터 이벤트로 꾹 누르기 → 끌기 → 놓기
async function holdDrag(page, fromSel, toX, holdMs = 450) {
  const box = await page.locator(fromSel).boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.evaluate(({ sel, x, y }) => { const el = document.querySelector(sel); el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })); }, { sel: fromSel, x, y });
  await page.waitForTimeout(holdMs);
  for (let i = 1; i <= 8; i++) await page.evaluate(({ x, y }) => dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })), { x: x + (toX - x) * i / 8, y });
  await page.evaluate(({ x, y }) => dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })), { x: toX, y });
}

test('터치: 부적을 꾹 눌러 오른쪽 끝으로 옮기면 순서가 바뀐다 @mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', '터치 전용');
  await setup(page);
  const last = await page.locator('#charmBar .charm').nth(2).boundingBox();
  await holdDrag(page, '#charmBar .charm[data-id="heart"]', last.x + last.width - 2);
  expect(await page.evaluate(() => S.charms.map(c => c.id))).toEqual(['seven', 'streak', 'heart']);
});

test('터치: 짧게 누르고 끌면(스와이프) 순서는 그대로 @mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', '터치 전용');
  await setup(page);
  const last = await page.locator('#charmBar .charm').nth(2).boundingBox();
  await holdDrag(page, '#charmBar .charm[data-id="heart"]', last.x + last.width - 2, 80);
  expect(await page.evaluate(() => S.charms.map(c => c.id))).toEqual(['heart', 'seven', 'streak']);
});

test('터치 화면에는 ESC·H/S/D 안내가 없고, PC에는 있다 @mobile', async ({ page }, info) => {
  await setup(page);
  const touch = info.project.name === 'mobile';
  await expect(page.locator('#btnHit .kbd-only')).toBeVisible({ visible: !touch });
  await page.evaluate(() => document.querySelector('#side').classList.add('menu'));
  await expect(page.locator('#btnPause .kbd-only')).toBeVisible({ visible: !touch });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#charmBar .charm')).getPropertyValue('touch-action'))).toBe('none');
});

// 상점·카드 고르기·덱 보기는 폰에서 비율로 줄이지 않고 원래 글씨 크기로 스크롤한다
test('폰: 상점·카드 고르기·덱 보기 창은 줄이지 않고 스크롤 @mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', '폰 전용');
  await boot(page);
  await startAt(page, 2);
  const zoomOf = () => page.evaluate(() => { const p = document.querySelector('#overlay .panel'); return [p.dataset.kind, p.style.zoom, p.scrollHeight > p.clientHeight]; });
  await page.evaluate(() => { closePanel(); S.busy = false; S.gold = 99; openShop(); });
  await page.waitForTimeout(50);
  if (process.env.SHOTS) await page.screenshot({ path: '/tmp/shot-shop.png' });
  expect(await zoomOf()).toEqual(['shopv', '', true]);
  await page.evaluate(() => openDeckView(renderShop));
  await page.waitForTimeout(50);
  if (process.env.SHOTS) await page.screenshot({ path: '/tmp/shot-deck.png' });
  expect((await zoomOf()).slice(0, 2)).toEqual(['deckv', '']);
  await page.evaluate(() => openMultiPicker('test', 'hint', 2, 'OK', () => {}));
  await page.waitForTimeout(50);
  if (process.env.SHOTS) await page.screenshot({ path: '/tmp/shot-multi.png' });
  expect((await zoomOf()).slice(0, 2)).toEqual(['picker', '']);
  await page.evaluate(() => openPicker('test', 'hint', () => {}));
  await page.waitForTimeout(50);
  expect((await zoomOf()).slice(0, 2)).toEqual(['picker', '']);
});
