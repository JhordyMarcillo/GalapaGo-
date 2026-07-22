import { test, expect } from '@playwright/test';

test('el simulador recorre todas las preguntas hasta la pantalla de resultados', async ({ page }) => {
  await page.goto('/simulador');

  const simulador = page.locator('[data-testid="pantalla-inicio"], [data-testid="pantalla-juego"], [data-testid="pantalla-resultados"]');
  await expect(simulador).toBeVisible();
  await expect(page.getByTestId('titulo-simulador')).toBeVisible();
  await page.getByTestId('btn-comenzar').click();

  await expect(page.getByTestId('pantalla-juego')).toBeVisible();
  await expect(page.getByTestId('btn-accion')).toBeVisible();

  for (let i = 0; i < 10; i++) {
    const opciones = page.locator('[data-testid^="opcion-"]');
    await expect(opciones.first()).toBeVisible();
    await opciones.first().evaluate((element) => {
      (element as HTMLElement).click();
    });

    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="btn-accion"]') as HTMLButtonElement | null;
      return !!button && !button.disabled;
    });

    await page.getByTestId('btn-accion').click();
    await expect(page.locator('.feedback-in-game')).toBeVisible();

    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="btn-accion"]') as HTMLButtonElement | null;
      return !!button && !button.disabled;
    });

    if (i < 9) {
      await page.getByTestId('btn-accion').click();
      await page.waitForTimeout(200);
    } else {
      await page.getByTestId('btn-accion').click();
      await page.waitForTimeout(200);
    }
  }

  await expect(page.getByTestId('pantalla-resultados')).toBeVisible();
  await expect(page.locator('.circular-chart')).toBeVisible();
  await expect(page.getByTestId('btn-reiniciar')).toBeVisible();
  await page.pause();
});
