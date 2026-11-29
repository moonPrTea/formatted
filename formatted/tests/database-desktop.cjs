const {app} = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const {setup, createWindow} = require('../../build/formatted/electron/main.js');

async function run() {
  const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), 'formatted-database-'),
  );
  app.setPath('userData', directory);
  app.setPath('sessionData', directory);
  await app.whenReady();
  await setup();
  const window = createWindow();
  const errors = [];
  window.webContents.on('console-message', event => {
    if (event.level === 'error') errors.push(event.message);
  });
  const js = code => window.webContents.executeJavaScript(code);
  const wait = async condition => {
    const until = Date.now() + 10000;
    while (!(await condition())) {
      assert.ok(Date.now() < until);
      await new Promise(r => setTimeout(r, 25));
    }
  };
  const click = async selector => {
    await js(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      const panel = element.closest('[role=tabpanel]');
      if (panel) document.getElementById(panel.getAttribute('aria-labelledby'))?.click();
    })()`);
    await js('new Promise(r => requestAnimationFrame(r))');
    await js(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await js('new Promise(r => requestAnimationFrame(r))');
  };
  await wait(() => js('!!document.querySelector("[data-view=database]")'));
  await click('[data-view=database]');
  assert.equal(
    await js('document.querySelectorAll("[data-db-step]").length'),
    6,
  );
  const sql = "SELECT '00101';\n-- </textarea><script>bad()</script>";
  await js(
    `(() => { const field = document.querySelector('#database-sql'); field.value = ${JSON.stringify(sql)}; field.dispatchEvent(new Event('input', {bubbles:true})); })()`,
  );
  await click('[name=db-answer][value="0"]');
  assert.ok(
    await js(
      'document.querySelector("#database-feedback").textContent.includes("Попробуй")',
    ),
  );
  await click('[name=db-answer][value="1"]');
  assert.ok(
    await js(
      'document.querySelector("#database-feedback").textContent.startsWith("Верно")',
    ),
  );
  await click('#database-next');
  await click('#database-prev');
  assert.equal(await js('document.querySelector("#database-sql").value'), sql);
  await js('document.documentElement.dataset.testReload = "pending"');
  window.reload();
  await wait(() =>
    js(
      '!document.documentElement.dataset.testReload && !!document.querySelector("#database-sql")',
    ),
  );
  assert.equal(await js('document.querySelector("#database-sql").value'), sql);
  assert.equal(
    await js('document.querySelector("[name=db-answer]:checked").value'),
    '1',
  );
  const download = path.join(directory, 'lesson.sql');
  const downloaded = new Promise(resolve =>
    window.webContents.session.once('will-download', (_event, item) => {
      item.setSavePath(download);
      item.once('done', (_event, state) => resolve(state));
    }),
  );
  await click('#database-download');
  assert.equal(await downloaded, 'completed');
  assert.equal(await fs.readFile(download, 'utf8'), sql);
  window.webContents.debugger.attach('1.3');
  await window.webContents.debugger.sendCommand(
    'Emulation.setFocusEmulationEnabled',
    {enabled: true},
  );
  const key = async key => {
    for (const type of ['keyDown', 'keyUp']) {
      await window.webContents.debugger.sendCommand('Input.dispatchKeyEvent', {
        type,
        key,
        code: key === ' ' ? 'Space' : key,
      });
    }
  };
  const helpVisible = () =>
    js('!!document.querySelector(".sql-about-popover")');
  const editorBounds = () =>
    js(`(() => {
      const {x, y, width, height} = document.querySelector('#database-content').getBoundingClientRect();
      return {x, y, width, height};
    })()`);
  for (const theme of ['light', 'dark']) {
    await js(`localStorage.setItem('formatted.theme', '${theme}');
      window.dispatchEvent(new StorageEvent('storage', {key: 'formatted.theme'}));`);
    await js("document.querySelector('#database-about').focus()");
    const before = await editorBounds();
    await key('Enter');
    await wait(helpVisible);
    await js(`Promise.allSettled(document.querySelector('.sql-about-popover')
      .getAnimations({subtree: true}).map(animation => animation.finished))`);
    await wait(() =>
      js('document.activeElement.closest(".sql-about-popover") !== null'),
    );
    assert.equal(
      await js('document.activeElement.closest(".sql-about-popover") !== null'),
      true,
    );
    assert.deepEqual(await editorBounds(), before);
    assert.ok(
      await js(`(() => {
        const help = document.querySelector('.sql-about-popover');
        const bounds = help.getBoundingClientRect();
        return help.querySelector('[role=dialog]').getAttribute('aria-label') === 'О практикуме'
          && bounds.left >= 0 && bounds.right <= innerWidth
          && bounds.top >= 0 && bounds.bottom <= innerHeight;
      })()`),
    );
    await key('Escape');
    await wait(async () => !(await helpVisible()));
    await wait(() => js('document.activeElement.id === "database-about"'));
    await key(' ');
    await wait(helpVisible);
    await window.webContents.debugger.sendCommand('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: 2,
      y: 300,
      button: 'left',
      clickCount: 1,
    });
    await window.webContents.debugger.sendCommand('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: 2,
      y: 300,
      button: 'left',
      clickCount: 1,
    });
    await wait(async () => !(await helpVisible()));
  }
  window.webContents.debugger.detach();
  for (const width of [1440, 1000, 900]) {
    window.setContentSize(width, 900);
    await js(
      'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
    );
    for (let i = 0; i < 6; i++) {
      await click(`[data-db-step="${i}"]`);
      assert.equal(
        await js('document.documentElement.scrollWidth <= innerWidth'),
        true,
      );
      assert.equal(
        await js(
          'document.querySelector("#database-sql").getBoundingClientRect().right <= innerWidth',
        ),
        true,
      );
    }
    await click('[data-db-step="0"]');
    assert.equal(
      await js(
        'getComputedStyle(document.querySelector("#database-content fieldset label")).flexDirection',
      ),
      'row',
    );
    if (width <= 1100)
      assert.ok(
        await js(
          'document.querySelector("#database-steps").getBoundingClientRect().height < 160',
        ),
        await js(
          `JSON.stringify({width:innerWidth, nav:getComputedStyle(document.querySelector('#database-steps')).display, height:document.querySelector('#database-steps').getBoundingClientRect().height, buttons:[...document.querySelectorAll('[data-db-step]')].map(e=>e.getBoundingClientRect().height)})`,
        ),
      );
    await js(
      'window.scrollTo(0, 0); document.querySelector("#main").scrollTo(0, 0)',
    );
    await js(
      'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))',
    );
    await fs.writeFile(
      path.join(directory, `database-${width}.png`),
      (await window.webContents.capturePage()).toPNG(),
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    'Database steps, feedback, persisted SQL, safe rendering, downloads, keyboard help, themes and 3 widths passed:',
    directory,
  );
  app.exit(0);
}
setTimeout(() => app.exit(1), 60000);
run().catch(error => {
  console.error(error);
  app.exit(1);
});
