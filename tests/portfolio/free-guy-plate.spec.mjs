import { expect, test } from '@playwright/test';

test('the Free Guy clean plate keeps its split in the detail view and across languages', async ({page}) => {
  await page.goto('/projects/free-guy.html?lang=en#plate-cleanup');
  const section=page.locator('#plate-cleanup');
  await expect(section.getByRole('heading', {name:'Plate cleanup'})).toBeInViewport();
  const slider=section.getByRole('slider');
  await slider.fill('28');
  await section.getByRole('button', {name:'Enlarge facade'}).click();
  const detail=section.getByRole('dialog');
  const zoomSlider=detail.getByRole('slider');
  await expect(zoomSlider).toHaveValue('28');
  await zoomSlider.fill('73');
  await detail.getByRole('button', {name:'Close'}).click();
  await expect(slider).toHaveValue('73');
  await page.locator('[data-language]').click();
  await expect(section.getByRole('heading', {name:'底片清理'})).toBeInViewport();
  await expect(slider).toHaveValue('73');
  await expect(section.locator('.plate-frame').first()).toHaveCSS('--cut','73%');
});
