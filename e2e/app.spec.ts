import { expect, test } from '@playwright/test'

test('iPhone-sized home and reading screens have no horizontal overflow', async ({ page }) => {
  for (const width of [320, 375, 390, 430]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Daily review' })).toBeVisible()
    for (const destination of ['Home', 'Read']) {
      await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: destination, exact: true }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  }
  await page.setViewportSize({ width: 320, height: 844 })
  await page.addStyleTag({ content: ':root { font-size: 200% !important }' })
  expect(await page.locator('.mobile-nav span').evaluateAll((labels) =>
    labels.every((label) => label.scrollWidth <= (label.closest('a')?.clientWidth ?? 0)))).toBe(true)
})

test('runs the three review modes, persists progress and imports and exports a backup', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Start review' }).click()
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.getByText('I, me', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Got it' }).click()
  await expect(page.getByRole('heading', { name: 'Which word did you hear?' })).toBeVisible()
  await page.getByRole('button', { name: '我們', exact: true }).click()
  await expect(page.getByText('Correct!')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { name: 'What does the highlighted word mean?' })).toBeVisible()
  await page.getByRole('button', { name: 'you', exact: true }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Leave review' }).click()
  await page.reload()
  await expect(page.getByText('Cards practiced today: 3')).toBeVisible()
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByLabel('Appearance').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export backup' }).click()
  const backup = await downloaded
  const path = await backup.path()
  await page.getByLabel('Choose a backup file').setInputFiles(path)
  await page.getByRole('button', { name: 'Confirm restore' }).click()
  await expect(page.getByText('Your progress was restored.')).toBeVisible()
})

test('looks up Traditional words, plays stroke data and reads pasted text offline', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByText('Ready offline')).toBeVisible({ timeout: 30_000 })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Daily review' })).toBeVisible()
  await page.getByRole('link', { name: 'Lookup', exact: true }).click()
  await page.getByRole('searchbox').fill('學')
  await page.getByRole('button', { name: '學 to learn', exact: true }).click()
  await page.getByRole('button', { name: 'Show pronunciation' }).click()
  await expect(page.getByText('ㄒㄩㄝˊ', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Play stroke order' }).click()
  await expect(page.getByRole('img', { name: 'Stroke order for 學' }).locator('svg')).toBeVisible()
  await page.getByRole('button', { name: 'Add to review', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Added to review', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByRole('link', { name: 'Read', exact: true }).click()
  await page.getByRole('button', { name: /Metro station exits/ }).click()
  await page.getByRole('button', { name: 'Look up 出口', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: '出口', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await page.getByRole('button', { name: 'All readings' }).click()
  await page.getByRole('button', { name: 'Paste text' }).click()
  await page.getByLabel('Paste Traditional Chinese').fill('我去便利商店買豆漿。')
  await page.getByRole('button', { name: 'Analyze text' }).click()
  await page.getByRole('button', { name: 'Look up 便利商店' }).click()
  await expect(page.getByText('convenience store', { exact: true })).toBeVisible()
})


test('reveals an English menu translation and practices Zhuyin from the offline cache', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    const played: string[] = []
    Reflect.set(window, 'playedPronunciations', played)
    const nativePlay = HTMLAudioElement.prototype.play
    HTMLAudioElement.prototype.play = function () {
      this.addEventListener('playing', () => played.push(this.currentSrc), { once: true })
      return nativePlay.call(this)
    }
  })
  await page.goto('/')
  await expect(page.getByText('Ready offline')).toBeVisible({ timeout: 30_000 })
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', { name: 'Start review' }).click()
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.getByText(/ㄨㄛˇ/)).toBeVisible()
  await page.getByRole('button', { name: 'Play audio' }).click()
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'playedPronunciations'))).toEqual([expect.stringContaining('/audio/words/')])
  await page.getByRole('button', { name: 'Leave review' }).click()
  await page.getByRole('button', { name: /Night market menu/ }).click()
  await expect(page.getByText('Rice ball: NT$40')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show English' }).click()
  await expect(page.getByText('Rice ball: NT$40')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Look up 飯糰' })).toBeVisible()
  await page.getByRole('button', { name: 'Hide English' }).click()
  await expect(page.getByText('Rice ball: NT$40')).toHaveCount(0)
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.getByRole('link', { name: /Practice Zhuyin/ }).click()
  await expect(page.getByRole('heading', { name: 'Practice Zhuyin' })).toBeVisible()
  await expect(page.locator('.sound-grid:not(.tone-grid) button')).toHaveCount(37)
  await expect(page.locator('.tone-grid button')).toHaveCount(5)
  await page.getByRole('button', { name: 'Play symbol ㄅ, Pinyin b. Example word 八, bā', exact: true }).click()
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'playedPronunciations'))).toEqual([
    expect.stringContaining('/audio/words/'),
    expect.stringContaining('/audio/zhuyin/f1.mp3'),
  ])
  const range = await page.evaluate(async () => {
    const response = await fetch('./audio/zhuyin/f1.mp3', { headers: { Range: 'bytes=0-63' } })
    return [response.status, (await response.arrayBuffer()).byteLength]
  })
  expect(range).toEqual([206, 64])
  await page.getByRole('button', { name: /Play Neutral/ }).click()
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'playedPronunciations'))).toHaveLength(3)
  await page.getByRole('button', { name: 'Quiz', exact: true }).click()
  for (let index = 0; index < 8; index += 1) {
    await page.locator('.options button').first().click()
    await expect(page.getByRole('status')).toHaveText(/Correct!|The answer is/)
    await page.getByRole('button', { name: index === 7 ? 'See score' : 'Next symbol' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Round complete' })).toBeVisible()
  await page.getByRole('button', { name: 'Try another round' }).click()
  await expect(page.getByText('Question 1 of 8')).toBeVisible()
  await page.getByRole('link', { name: 'Read', exact: true }).click()
  await page.getByRole('button', { name: 'Paste text' }).click()
  await page.getByLabel('Paste Traditional Chinese').fill('早安！')
  await page.getByRole('button', { name: 'Analyze text' }).click()
  await page.getByRole('button', { name: 'Read the opening aloud' }).click()
  await expect(page.getByRole('status')).toContainText('Audio couldn’t start.')
})
