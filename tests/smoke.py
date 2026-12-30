"""Optional end-to-end smoke test. Run with Python Playwright and a local Vite server."""
from playwright.sync_api import sync_playwright
from collections import deque
import os,tempfile
BASE=os.environ.get('GAME_URL','http://127.0.0.1:5173')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
    page=ctx.new_page()
    errs=[]; page.on('pageerror',lambda e: errs.append(str(e)))
    page.goto(BASE)
    def click(text): page.get_by_role('button',name=text,exact=False).first.click()
    def state(): return page.evaluate("JSON.parse(localStorage.getItem('da-my-nenadolgo-v1'))")
    click('Поехали');click('Я уже выхожу');click('Ну поехали');click('Машик, направо!');click('Машик, камера!');click('Машик, налево!');click('Обратить внимание')
    assert state()['roadScore']==4
    click('Продолжить поездку');click('Через Владимир');click('Давай косить')
    assert state()['node']=='mow'
    obstacles={6,8,16,19}
    def adjacent(i):
        return [j for j in range(25) if j not in obstacles and abs(j%5-i%5)+abs(j//5-i//5)==1]
    while len(state()['cut'])<21:
        st=state();seen={st['mower']};q=deque([(st['mower'],[])])
        while q:
            i,path=q.popleft()
            if i not in st['cut']:
                for j in path: page.get_by_role('button',name=f'Клетка {j+1} трава',exact=True).click() if j not in state()['cut'] else page.get_by_role('button',name=f'Клетка {j+1} скошено',exact=True).click()
                break
            for j in adjacent(i):
                if j not in seen:seen.add(j);q.append((j,path+[j]))
        else: raise AssertionError('unreachable grass')
    click('Забрать накладную');click('Позвонить Серёге');click('Начать с бедроковой')
    for _ in range(8): page.get_by_role('button',name='Изумруд',exact=True).first.click()
    click('Испытание пройдено');click('Запомнила')
    for label in ['Треугольник','Звезда','Ромб','Круг','Треугольник','Ромб']:page.get_by_role('button',name=label,exact=True).click()
    click('Координаты восстановлены')
    click('Минск');click('31 декабря');click('Машик, помоги');click('В машину');click('Хорошо провести время')
    click('Получить талон')
    assert state()['voucher']
    page.reload();click('Продолжить');assert state()['voucher']
    with page.expect_download() as dl:click('Сохранить талон')
    d=dl.value;assert d.suggested_filename.endswith('.png')
    d.save_as(os.path.join(tempfile.gettempdir(),'game-voucher.png'))
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    page.screenshot(path=os.path.join(tempfile.gettempdir(),'game-mobile.png'),full_page=True)
    click('Главное меню');click('Начать заново');click('Да, начать с кофе');assert state()['node']=='start'
    page.set_viewport_size({'width':1440,'height':1000});page.screenshot(path=os.path.join(tempfile.gettempdir(),'game-desktop.png'),full_page=True)
    click('А Серёгу берём');click('Ладно');click('Давай сначала')
    click('Помощь Машика');click('Машик, сделай за меня');click('В сторону Твери');click('В Тверь');click('Фиг пойми куда');click('Позвонить Серёге');click('Сначала КСК')
    click('Помощь Машика');click('Машик, сделай за меня')
    click('Помощь Машика');click('Машик, сделай за меня')
    click('Абхазия');click('Лошадь');click('Ввести ник');click('Едем за заказом');click('Купить кофе')
    assert state()['node']=='final'
    click('Главное меню');click('Начать заново');click('Да, начать с кофе')
    click('Я уже выхожу');click('Ну поехали');click('Давай дальше рассказывай');click('Почитать сообщение');click('Продолжить разговор');click('Искать Шоколадницу');click('Продолжить поездку')
    assert state()['node']=='tver'
    click('Главное меню');click('Начать заново');click('Да, начать с кофе')
    click('Я уже выхожу');click('Ну поехали');click('Помощь Машика');click('Машик, сделай за меня');click('Останемся в Москве');click('Шоколадница на Кутузовском');click('Позвонить Серёге');click('Сначала КСК');click('Помощь Машика');click('Машик, сделай за меня');click('Помощь Машика');click('Машик, сделай за меня');click('Старая Купавна');click('Запланировать на лето');click('Ввести dochka33');click('Ввести u_rascheska');click('Едем за заказом');click('Забрать загадочный заказ')
    assert state()['node']=='final'
    assert not errs,errs
    print('PASS: mobile layout, lawn, road, emeralds, memory, three routes, help, persistence, downloadable PNG, reset. No uncaught page errors.')
    browser.close()
