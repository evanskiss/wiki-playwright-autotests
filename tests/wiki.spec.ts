import { expect, test } from '@playwright/test';

test.describe('Автотесты Википедии (ru.wikipedia.org)', () => {
  test('Поиск статьи с главной страницы и переход по внутренней ссылке', async ({
    page,
  }) => {
    await test.step('Шаг 1. Проверка текстов на главной странице Википедии', async () => {
      await page.goto('/wiki/Заглавная_страница');

      await expect(page).toHaveTitle(/Википедия/);

      const content = page.locator('#mw-content-text');
      await expect(content).toBeVisible();
      await expect(content).toContainText('Добро пожаловать в');
      await expect(content).toContainText('свободную энциклопедию');
      await expect(content).toContainText('Хорошая статья');
    });

    await test.step('Шаг 2. Работа с формой поиска в шапке', async () => {
      const searchField = page.locator('#searchform input[name="search"]');
      await expect(searchField).toBeVisible();
      await expect(searchField).toBeEnabled();
      await expect(searchField).toHaveAttribute('placeholder', /Искать в Википедии/);

      await searchField.click();
      await searchField.fill('HTML');
      await expect(searchField).toHaveValue('HTML');

      await searchField.clear();
      await expect(searchField).toHaveValue('');

      await searchField.pressSequentially('Python', { delay: 40 });
      await expect(searchField).toHaveValue('Python');

      const suggestions = page.locator('#searchform .cdx-menu-item');
      await suggestions
        .first()
        .waitFor({ state: 'visible', timeout: 5_000 })
        .catch(() => {});

      const searchButton = page.locator('#searchform button');
      await expect(searchButton).toBeVisible();
      await expect(searchButton).toBeEnabled();
      await searchButton.click();
    });

    await test.step('Шаг 3. Переход на страницу статьи Python и проверка содержимого', async () => {
      await expect(page).toHaveURL(/\/wiki\/Python/);
      await expect(page.locator('#firstHeading')).toHaveText('Python');
      await expect(page.locator('#mw-content-text')).toContainText(
        'Гвидо ван Россум',
      );
    });

    await test.step('Шаг 4. Переход на другую страницу по ссылке внутри статьи', async () => {
      const oopLink = page
        .locator(
          '#mw-content-text a[title="Объектно-ориентированное программирование"]',
        )
        .first();
      await expect(oopLink).toBeVisible();
      await oopLink.click();

      await expect(page).not.toHaveURL(/\/wiki\/Python$/);
      await expect(page).toHaveURL(/\/wiki\//);
      await expect(page.locator('#firstHeading')).toContainText(
        'Объектно-ориентированное программирование',
      );
    });
  });

  test('Поиск через Служебная:Поиск и открытие первой статьи', async ({
    page,
  }) => {
    await test.step('Шаг 1. Открытие страницы поиска и проверка элементов', async () => {
      await page.goto('/w/index.php?title=Служебная:Поиск');

      await expect(page.locator('#firstHeading')).toContainText('Поиск');
      await expect(page.locator('#search')).toBeVisible();
    });

    await test.step('Шаг 2. Ввод запроса Docker и получение списка результатов', async () => {
      const input = page.locator('#search #searchText input[name="search"]');
      await expect(input).toBeVisible();
      await input.fill('Docker');
      await expect(input).toHaveValue('Docker');

      const submitButton = page.locator('#search button[type="submit"]');
      await expect(submitButton).toBeVisible();
      await submitButton.click();

      await expect(page).toHaveURL(/search=Docker/);

      const results = page.locator('.mw-search-results');
      await expect(results).toBeVisible();

      const resultLinks = results.locator('.mw-search-result-heading a');
      expect(await resultLinks.count()).toBeGreaterThan(0);
    });

    await test.step('Шаг 3. Переход на первую найденную статью', async () => {
      const firstLink = page
        .locator('.mw-search-results .mw-search-result-heading a')
        .first();
      await expect(firstLink).toBeVisible();

      const expectedTitle = (await firstLink.innerText()).trim();
      await firstLink.click();

      await expect(page).toHaveURL(/\/wiki\//);
      await expect(page.locator('#firstHeading')).toContainText(expectedTitle);
    });
  });
});
