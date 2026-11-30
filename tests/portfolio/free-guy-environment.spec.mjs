import { test, expect } from '@playwright/test';

test('the projection study keeps its view and opens the original material plates', async ({page}) => {
  await page.goto('/projects/free-guy.html?lang=en#environment-projection');
  const section=page.locator('#environment-projection');
  await expect(section.getByRole('heading').first()).toBeInViewport();
  for(const [i,label] of ['Blockout','Before projection','After projection'].entries()){
    const stage=section.getByRole('button',{name:label,exact:true});
    await stage.click();
    await expect(stage).toHaveAttribute('aria-pressed','true');
    await expect(section.locator('[data-env-panel]:visible')).toHaveAttribute('data-env-panel',String(i));
  }
  await section.locator('summary').click();
  await page.locator('[data-language]').click();
  await expect(section.getByRole('button',{name:'投影后',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(section.locator('details')).toHaveAttribute('open','');
  for(const key of ['after','shader','uv']){
    await section.locator(`[data-env-open="${key}"]`).click();
    const modal=section.getByRole('dialog');
    await expect(modal.locator('img')).toHaveAttribute('src',new RegExp(key+'\\.webp$'));
    await expect.poll(()=>modal.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(900);
    await modal.getByRole('button',{name:'原始大小'}).click();
    await expect(modal.locator('img')).toHaveJSProperty('complete',true);
    await expect.poll(()=>modal.locator('img').evaluate(img=>img.clientWidth===img.naturalWidth)).toBe(true);
    await modal.getByRole('button',{name:'关闭'}).click();
    await expect(modal).toBeHidden();
  }
});
