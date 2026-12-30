import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { actors, story, hints, type Actor, type Choice } from "./story";
import "./style.css";
import "./games.css";
const key = "da-my-nenadolgo-v1";
import {
  Journey,
  Portrait,
  Forest,
  Snow,
  Kia,
  Sprite,
  Icon,
  art,
  type Stop,
} from "./Art";
import { Ticket } from "./Ticket";
const seq = [1, 3, 0, 2, 1, 0];
const gems = [1, 4, 7, 9, 12, 15, 18, 21, 24, 27, 30, 33];
const flowers = [6, 8, 16, 19];
const roadEvents = [
  {
    title: "Через 150 м направо",
    line: "Маша: Слушай, я тебе рассказывала…",
    answers: ["Машик, направо!", "Давай дальше рассказывай", "Ответить Серёге"],
    right: 0,
  },
  {
    title: "Камера впереди",
    line: "Серёга прислал сообщение.",
    answers: [
      "Почитать сообщение",
      "Машик, камера!",
      "Посмотреть остаток маршрута",
    ],
    right: 1,
  },
  {
    title: "Съезд налево",
    line: "Навигатор едва слышен за разговором.",
    answers: ["Продолжить разговор", "Машик, налево!", "Спросить, куда едем"],
    right: 1,
  },
  {
    title: "Участок с ограничением скорости",
    line: "Кофе почти закончился.",
    answers: [
      "Обратить внимание Маши на знак",
      "Искать Шоколадницу",
      "Обсудить планы на лето",
    ],
    right: 0,
  },
];
type Save = {
  node: string;
  visited?: string[];
  badges: string[];
  log: string[];
  help: number;
  road: number;
  roadScore: number;
  mower: number;
  cut: number[];
  mined: number[];
  memory: number;
  doneBox: boolean;
  doneKsk: boolean;
  voucher: boolean;
};
const fresh = (): Save => ({
  node: "start",
  badges: [],
  log: [],
  help: 0,
  road: 0,
  roadScore: 0,
  mower: 0,
  cut: [0],
  mined: [],
  memory: 0,
  doneBox: false,
  doneKsk: false,
  voucher: false,
});
function load(): Save {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    if (
      !story[s.node] &&
      !["road", "mow", "box", "ksk", "final"].includes(s.node)
    )
      return fresh();
    return {
      ...fresh(),
      ...s,
      log: (s.log ?? []).map((line: string) =>
        line.replace("Юля собрала кристаллы.", "Юля собрала изумруды."),
      ),
    };
  } catch {
    return fresh();
  }
}
const chapter = (n: string) =>
  ["start", "sergeyStart", "coffee"].includes(n)
    ? 0
    : ["road", "junction"].includes(n)
      ? 1
      : [
            "dacha",
            "mow",
            "raspberry",
            "dachaDeal",
            "tver",
            "tverWrong",
            "moscow",
            "moscowWrong",
            "parcel",
          ].includes(n)
        ? 2
        : ["crystal", "box", "ksk"].includes(n)
          ? 3
          : [
                "international",
                "minsk",
                "minskLate",
                "horse",
                "tbilisi",
                "kupavna",
              ].includes(n)
            ? 4
            : [
                  "verify",
                  "wrongVerify",
                  "selfVerify",
                  "assisted",
                  "last",
                ].includes(n)
              ? 5
              : 6;

const badgeAdd = (s: Save, b?: string) =>
  b && !s.badges.includes(b) ? [...s.badges, b] : s.badges;

function routeFor(s: Save): Stop[] {
  const ids = [...(s.visited || []), s.node];
  const stage = chapter(s.node);
  const branch = ids.some((n) => ["raspberry", "mow", "dachaDeal"].includes(n))
    ? "dacha"
    : ids.includes("tverWrong")
      ? "tver"
      : ids.includes("moscowWrong")
        ? "moscow"
        : ids.find((n) => ["dacha", "tver", "moscow"].includes(n)) ||
          (s.log.some((x) => x.includes("Твер"))
            ? "tver"
            : s.log.includes("Дачный маршрут выбран.")
              ? "dacha"
              : s.log.includes("Выбран городской маршрут.")
                ? "moscow"
                : "");
  const trip = ids.includes("minskLate")
    ? "minsk"
    : ids.find((n) => ["minsk", "horse", "tbilisi", "kupavna"].includes(n));
  const stops = [{ name: "Москва · Кутузовский", art: 0 }];
  if (stage >= 1) stops.push({ name: "Трасса", art: 1 });
  if (branch)
    stops.push({
      name:
        branch === "dacha"
          ? "Дача"
          : branch === "tver"
            ? "Тверское направление"
            : "Москва",
      art: story[branch].art,
    });
  if (stage >= 3) stops.push({ name: "Кристаликс", art: 3 });
  if (stage >= 4) stops.push({ name: "Пересадка", art: 1 });
  if (trip) stops.push({ name: story[trip].place, art: story[trip].art });
  if (stage >= 5) stops.push({ name: "Проверка получателя", art: 1 });
  if (stage === 6) stops.push({ name: "Пункт выдачи", art: 5 });
  return stops;
}
function App() {
  const [s, setS] = useState<Save>(load);
  const [modal, setModal] = useState<
    "help" | "log" | "reset" | "crew" | "map" | null
  >(null);
  const [msg, setMsg] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  const [memoryShown, setMemoryShown] = useState(
    s.node === "ksk" && s.memory > 0,
  );
  const [flash, setFlash] = useState(-1);

  const [home, setHome] = useState(true),
    [saved, setSaved] = useState(() => {
      try {
        return !!localStorage.getItem(key);
      } catch {
        return false;
      }
    });
  const [letter, setLetter] = useState(false);
  const [award, setAward] = useState("");
  const lastCount = React.useRef(s.badges.length);
  useEffect(() => {
    if (s.badges.length > lastCount.current) {
      setAward(s.badges.at(-1)!);
      const id = setTimeout(() => setAward(""), 2200);
      lastCount.current = s.badges.length;
      return () => clearTimeout(id);
    }
    lastCount.current = s.badges.length;
    setAward("");
  }, [s.badges.length]);
  useEffect(() => {
    if (home) return;
    setSaved(true);
    try {
      localStorage.setItem(key, JSON.stringify(s));
      setStorageOk(true);
    } catch {
      setStorageOk(false);
    }
  }, [s, home]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [home, letter]);
  useEffect(() => {
    setMsg("");
    setMemoryShown(s.node === "ksk" && s.memory > 0);
    setFlash(-1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [s.node]);
  const go = (next: string, note?: string, badge?: string) =>
    setS((p) => ({
      ...p,
      visited: [...(p.visited || []), p.node],
      node: next,
      badges: badgeAdd(p, badge),
      log: note ? [...p.log, note] : p.log,
    }));
  const choose = (c: Choice) => go(c.next, c.note, c.badge);
  function finishGame(which: "box" | "ksk") {
    setS((p) => ({
      ...p,
      doneBox: p.doneBox || which === "box",
      doneKsk: p.doneKsk || which === "ksk",
      badges: badgeAdd(p, which === "box" ? "Босс коробки" : "Командный игрок"),
      log: [
        ...p.log,
        which === "box"
          ? "Юля собрала изумруды. Маша накопала бесполезных блоков."
          : "Серёга помог восстановить последовательность.",
      ],
      node:
        which === "box"
          ? p.doneKsk
            ? "international"
            : "ksk"
          : p.doneBox
            ? "international"
            : "box",
    }));
  }
  function help() {
    setS((p) => ({
      ...p,
      help: p.help + 1,
      badges: badgeAdd(p, p.help >= 4 ? "Машик 24/7" : undefined),
    }));
    setModal("help");
  }
  const node = s.node,
    scene = story[node],
    minigame = ["road", "mow", "box", "ksk"].includes(node),
    final = node === "final";
  const miniMeta: Record<
    string,
    { art: number; place: string; time: string; title: string }
  > = {
    road: {
      art: 1,
      place: "В машине · задание штурмана",
      time: "18:20",
      title: "Не проедь поворот",
    },
    mow: {
      art: 2,
      place: "Дача · участок",
      time: "19:30",
      title: "Покос в декабре",
    },
    box: {
      art: 3,
      place: "Кристаликс · испытание 1",
      time: "20:20",
      title: "Кристальная коробка",
    },
    ksk: {
      art: 3,
      place: "Кристаликс · испытание 2",
      time: "20:45",
      title: "Командный шифр",
    },
    final: {
      art: 5,
      place: "Пункт выдачи · маршрут завершён",
      time: "23:59",
      title: "Заказ найден",
    },
  };
  const meta = scene || miniMeta[node];
  const gemCount = s.mined.filter((i) => gems.includes(i)).length;
  const moveMower = (i: number) => {
    if (flowers.includes(i)) {
      setMsg("Клумба! Обойди её.");
      return;
    }
    if (
      Math.abs((i % 5) - (s.mower % 5)) +
        Math.abs(Math.floor(i / 5) - Math.floor(s.mower / 5)) !==
      1
    ) {
      setMsg("Газонокосилка умеет ездить только на соседние клетки.");
      return;
    }
    setMsg("");
    setS((p) => ({
      ...p,
      mower: i,
      cut: p.cut.includes(i) ? p.cut : [...p.cut, i],
    }));
  };
  useEffect(() => {
    if (home || modal || node !== "mow") return;
    const listener = (e: KeyboardEvent) => {
      const delta: Record<string, number> = {
        ArrowUp: -5,
        ArrowDown: 5,
        ArrowLeft: -1,
        ArrowRight: 1,
      };
      if (!(e.key in delta)) return;
      e.preventDefault();
      const i = s.mower + delta[e.key];
      if (i >= 0 && i < 25) moveMower(i);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [node, s.mower, home, modal]);
  function memoryTap(i: number) {
    setFlash(i);
    window.setTimeout(() => setFlash(-1), 200);
    if (i === seq[s.memory]) {
      setS((p) => ({ ...p, memory: p.memory + 1 }));
      setMsg("Верно!");
    } else {
      setS((p) => ({ ...p, memory: 0 }));
      setMsg("Не та руна. Серёга: ещё раз, спокойно.");
      setMemoryShown(false);
    }
  }

  const ticket = final && s.voucher && !letter;
  const actor = scene?.actor || "masha";
  const dialog = React.useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
  }, [modal]);
  return (
    <div className="app">
      {home ? (
        <main className="cover">
          <div className="mast">
            <small>Новогодняя поездка</small>
            <h1>
              Да мы
              <br />
              <span>ненадолго</span>
            </h1>
            <Forest />
          </div>
          <div className="moscow">
            <Snow />
          </div>
          <div className="depart">
            <button className="primary" onClick={() => setHome(false)}>
              {saved ? "Продолжить" : "Поехали"} <Icon id="arrow" />
            </button>
            {saved ? (
              <button className="quiet" onClick={() => setModal("reset")}>
                Начать заново
              </button>
            ) : (
              <small>Москва · 31 декабря 2026</small>
            )}
          </div>
        </main>
      ) : (
        <>
          <header>
            <button
              aria-label="Главное меню"
              onClick={() => {
                setHome(true);
                setAward("");
              }}
            >
              <Icon id="home" />
            </button>
            <div>
              <strong>Да мы ненадолго</strong>
              <small>
                {storageOk ? "Новогодняя поездка" : "Без сохранения"}
              </small>
            </div>
            <Forest />
          </header>
          <main
            className={
              "game " +
              node +
              (minigame ? " miniGame" : "") +
              (ticket ? " reward" : "")
            }
            key={node + (ticket ? "gift" : "")}
          >
            <section
              className={"scene art" + meta.art + " " + actor}
              aria-label={meta.title}
            >
              <img className="backdrop" src={art + meta.art + ".webp"} alt="" />
              {![3, 7, 8].includes(meta.art) && <Snow />}
              <div className="location">
                {actor === "sergey" && <Icon id="phone" />}
                {meta.place} · {meta.time}
              </div>
              {!minigame && !ticket && <Portrait actor={actor} />}
              {final && !s.voucher && <Kia />}
              {node === "road" && s.road < 4 && (
                <div className={"sign sign" + s.road}>
                  <Icon id={s.road === 1 ? "camera" : "turn"} />
                  {s.road === 3 && <b>60</b>}
                  <strong>{roadEvents[s.road].title}</strong>
                </div>
              )}
            </section>
            {scene && (
              <section className="dialogue">
                <b className="name">{actors[actor].name}</b>
                <p className="speech">{scene.text}</p>
                <div className="choices">
                  {scene.choices.map((c) => (
                    <button
                      key={c.label}
                      className="choice"
                      onClick={() => choose(c)}
                    >
                      {c.label}
                      <Icon id="arrow" />
                    </button>
                  ))}
                </div>
              </section>
            )}
            {minigame && (
              <div className="dialogue mini">
                <h2>{meta.title}</h2>
                {node === "road" && (
                  <>
                    <div className="mini-head">
                      <span>Штурман</span>
                      <span>
                        {s.road}/4 · {s.roadScore} верно
                      </span>
                    </div>
                    {s.road < 4 ? (
                      <>
                        <div className="road-sign">
                          <div>
                            <small>{roadEvents[s.road].line}</small>
                          </div>
                        </div>
                        <div className="choices">
                          {roadEvents[s.road].answers.map((a, i) => (
                            <button
                              className="choice"
                              key={a}
                              onClick={() => {
                                const correct = i === roadEvents[s.road].right;
                                setMsg(
                                  correct
                                    ? "Отлично, штурман!"
                                    : "Маршрут перестроен. +17 виртуальных км.",
                                );
                                setS((p) => ({
                                  ...p,
                                  road: p.road + 1,
                                  roadScore: p.roadScore + (correct ? 1 : 0),
                                }));
                              }}
                            >
                              {a}
                              <Icon id="arrow" />
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <h2>
                          {s.roadScore === 4
                            ? "Штурман высшей категории"
                            : s.roadScore >= 2
                              ? "Штурман с особенностями"
                              : "Штурман декоративный"}
                        </h2>
                        <p>
                          Повороты и камеры: {s.roadScore} из 4.{" "}
                          {s.roadScore === 4
                            ? "Машик довольна."
                            : "Навигатор немного устал."}
                        </p>
                        <button
                          className="primary"
                          onClick={() =>
                            go(
                              s.roadScore < 2 ? "tver" : "junction",
                              "Штурман: " +
                                s.roadScore +
                                "/4" +
                                (s.roadScore < 2
                                  ? " · пропущенные повороты вывели экипаж на Тверское направление."
                                  : ""),
                              s.roadScore === 4
                                ? "Антиштраф"
                                : s.roadScore === 0
                                  ? "Хреновый штурман"
                                  : "Штурман года",
                            )
                          }
                        >
                          Продолжить поездку →
                        </button>
                      </>
                    )}
                  </>
                )}
                {node === "mow" && (
                  <>
                    <div className="mini-head">
                      <span>Участок</span>
                      <span>{s.cut.length}/21</span>
                    </div>
                    <p>
                      Покоси весь участок. Веди пальцем, нажимай на клетки или
                      используй стрелки. Клумбы не трогай.
                    </p>
                    <div
                      className="lawn"
                      onPointerMove={(e) => {
                        if (!e.buttons) return;
                        const cell = document
                          .elementFromPoint(e.clientX, e.clientY)
                          ?.closest("button.tile");
                        if (cell) {
                          const i = Number(cell.getAttribute("data-i"));
                          if (i !== s.mower) moveMower(i);
                        }
                      }}
                    >
                      {Array.from({ length: 25 }, (_, i) => (
                        <button
                          data-i={i}
                          key={i}
                          aria-label={
                            "Клетка " +
                            (i + 1) +
                            (flowers.includes(i)
                              ? " клумба"
                              : s.cut.includes(i)
                                ? " скошено"
                                : " трава")
                          }
                          className={
                            "tile " +
                            (flowers.includes(i)
                              ? "flower"
                              : s.cut.includes(i)
                                ? "cut"
                                : "grass") +
                            (s.mower === i ? " mower" : "")
                          }
                          onClick={() => {
                            if (i !== s.mower) moveMower(i);
                          }}
                        >
                          <Sprite
                            kind={
                              s.mower === i
                                ? "mower"
                                : flowers.includes(i)
                                  ? "flower"
                                  : ""
                            }
                          />
                        </button>
                      ))}
                    </div>
                    <div className="progress">
                      <div style={{ width: (s.cut.length / 21) * 100 + "%" }} />
                    </div>
                    {s.cut.length === 21 ? (
                      <button
                        className="primary"
                        onClick={() =>
                          go(
                            "parcel",
                            "Юля покосила участок. Шебур снова ликвидировала малину.",
                            "Газонокосильщик Владимирской области",
                          )
                        }
                      >
                        Забрать накладную →
                      </button>
                    ) : (
                      <button
                        className="quiet"
                        onClick={() => {
                          setS((p) => ({ ...p, mower: 0, cut: [0] }));
                          setMsg("Начинаем покос заново.");
                        }}
                      >
                        Начать покос заново
                      </button>
                    )}
                  </>
                )}
                {node === "box" && (
                  <>
                    <div className="mini-head">
                      <span>Изумруды</span>
                      <span>{gemCount}/8</span>
                    </div>
                    <p>
                      Юля, собери 8 сияющих изумрудов. Серые блоки — для Маши. У
                      неё свой «Копатель онлайн».
                    </p>
                    <div className="blocks">
                      {Array.from({ length: 36 }, (_, i) => (
                        <button
                          key={i}
                          aria-label={
                            s.mined.includes(i)
                              ? "Пустая клетка"
                              : gems.includes(i)
                                ? "Изумруд"
                                : "Камень"
                          }
                          disabled={s.mined.includes(i) || gemCount >= 8}
                          className={
                            "block " +
                            (s.mined.includes(i)
                              ? "empty"
                              : gems.includes(i)
                                ? "gem"
                                : "stone")
                          }
                          onClick={() => {
                            setS((p) => ({ ...p, mined: [...p.mined, i] }));
                            setMsg(
                              gems.includes(i)
                                ? "Изумруд получен!"
                                : "Маша: +1 бесполезный блок.",
                            );
                          }}
                        >
                          <Sprite
                            kind={
                              !s.mined.includes(i) && gems.includes(i)
                                ? "gem"
                                : ""
                            }
                          />
                        </button>
                      ))}
                    </div>
                    {gemCount >= 8 && (
                      <button
                        className="primary"
                        onClick={() => finishGame("box")}
                      >
                        Испытание пройдено →
                      </button>
                    )}
                  </>
                )}
                {node === "ksk" && (
                  <>
                    <div className="mini-head">
                      <span>Руны</span>
                      <span>{s.memory}/6</span>
                    </div>
                    <p>
                      Серёга расшифровал руны. Запомни порядок, затем повтори
                      его.
                    </p>
                    {!memoryShown && s.memory < 6 ? (
                      <>
                        <div className="code-seq">
                          {seq.map((v, i) => (
                            <span className={"rune r" + v} key={i}>
                              {["◆", "▲", "●", "✦"][v]}
                            </span>
                          ))}
                        </div>
                        <button
                          className="primary"
                          onClick={() => {
                            setMemoryShown(true);
                            setMsg("Повтори последовательность.");
                            setS((p) => ({ ...p, memory: 0 }));
                          }}
                        >
                          Запомнила — скрыть шифр
                        </button>
                      </>
                    ) : s.memory < 6 ? (
                      <>
                        <div className="runes">
                          {[0, 1, 2, 3].map((i) => (
                            <button
                              className={
                                "rune r" + i + (flash === i ? " flash" : "")
                              }
                              key={i}
                              onClick={() => memoryTap(i)}
                              aria-label={
                                ["Ромб", "Треугольник", "Круг", "Звезда"][i]
                              }
                            >
                              {["◆", "▲", "●", "✦"][i]}
                            </button>
                          ))}
                        </div>
                        <button
                          className="quiet"
                          onClick={() => {
                            setMemoryShown(false);
                            setS((p) => ({ ...p, memory: 0 }));
                          }}
                        >
                          Показать шифр снова
                        </button>
                      </>
                    ) : (
                      <button
                        className="primary"
                        onClick={() => finishGame("ksk")}
                      >
                        Координаты восстановлены →
                      </button>
                    )}
                  </>
                )}
                {msg && (
                  <div className="feedback" role="status">
                    {msg}
                  </div>
                )}
              </div>
            )}

            {final && (
              <div className="dialogue ending">
                {!s.voucher ? (
                  <>
                    <b className="name">Шебур</b>
                    <h2>Ну что, Баб Юля, доехали.</h2>
                    <p>
                      Выезд за кофе завершён. Как обычно, примерно по плану.
                      Терминал сообщает: подарок зарезервирован, но доставка до
                      получателя невозможна. Забрать можно только у Машика.
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        setS((p) => ({
                          ...p,
                          voucher: true,
                          badges: badgeAdd(p, "Да мы ненадолго"),
                        }))
                      }
                    >
                      Получить талон на подарок
                    </button>
                  </>
                ) : ticket ? (
                  <>
                    <Ticket />
                    <button className="quiet" onClick={() => setLetter(true)}>
                      Читать письмо Шебура →
                    </button>
                  </>
                ) : (
                  <>
                    <div className="greeting">
                      <h2>С Новым годом, Баб Юля!</h2>
                      <p>
                        Желаю нам ещё больше поездок фиг пойми куда, новых
                        стран, кофе на Кутузовском и всякой совместной фигни.
                        Чтобы в театры приходили вовремя, на дачу хотя бы иногда
                        приезжали отдыхать, а я когда-нибудь научилась нормально
                        играть в бедроковую коробку.
                      </p>
                      <p>
                        Спасибо, что ты у меня есть. Очень ценю нашу дружбу. И
                        если что — ты знаешь, к кому идти.
                      </p>
                      <b>Твой Шебур ♥</b>
                    </div>
                    <button
                      className="primary"
                      onClick={() => setLetter(false)}
                    >
                      Вернуться к талону
                    </button>
                  </>
                )}
              </div>
            )}
          </main>
          <nav>
            {(["map", "crew", "log", "help"] as const).map((id, i) => (
              <button
                key={id}
                onClick={() => (id === "help" ? help() : setModal(id))}
                aria-label={["Маршрут", "Экипаж", "Журнал", "Помощь Машика"][i]}
              >
                <Icon id={id} />
                {["Маршрут", "Экипаж", "Журнал", "Помощь"][i]}
              </button>
            ))}
          </nav>
          {award && (
            <div className="award" role="status">
              ★ {award}
            </div>
          )}
        </>
      )}
      {modal && (
        <dialog
          ref={dialog}
          onCancel={() => setModal(null)}
          className={modal}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          {modal === "map" ? (
            <Journey stops={routeFor(s)} close={() => setModal(null)} />
          ) : (
            <div className="modal">
              <button
                className="close"
                onClick={() => setModal(null)}
                aria-label="Закрыть"
              >
                ×
              </button>
              {modal === "help" && (
                <>
                  <div className="speaker">
                    <Portrait actor="masha" />
                    <div>
                      <b>Машик на связи</b>
                      <small>al_sails · в сети</small>
                    </div>
                  </div>
                  <p>{hints[node] || hints.default}</p>
                  {minigame && (
                    <button
                      className="primary"
                      onClick={() => {
                        setModal(null);
                        if (node === "road")
                          go(
                            "junction",
                            "Машик взяла навигатор под контроль.",
                            "Машик 24/7",
                          );
                        else if (node === "mow")
                          go(
                            "parcel",
                            "Машик помогла докосить участок.",
                            "Машик 24/7",
                          );
                        else finishGame(node as "box" | "ksk");
                      }}
                    >
                      Машик, сделай за меня
                    </button>
                  )}
                  <button className="quiet" onClick={() => setModal(null)}>
                    Разобралась, спасибо
                  </button>
                </>
              )}
              {modal === "log" && (
                <>
                  <h2>Бортовой журнал</h2>
                  <h3>Достижения · {s.badges.length}</h3>
                  {s.badges.length ? (
                    s.badges.map((b) => (
                      <div className="badge" key={b}>
                        ★ {b}
                      </div>
                    ))
                  ) : (
                    <p>Пока ни одного. Впереди ещё много всего.</p>
                  )}
                  <h3>События маршрута</h3>
                  {scene && (
                    <p>
                      {scene.time} · {scene.title}
                    </p>
                  )}
                  {s.log.length ? (
                    s.log.map((b, i) => (
                      <p className="event" key={i}>
                        {b}
                      </p>
                    ))
                  ) : (
                    <p>Запись начинается с первой остановки.</p>
                  )}
                </>
              )}
              {modal === "crew" && (
                <>
                  <h2>Экипаж</h2>
                  {(["yulia", "masha", "sergey"] as Actor[]).map((a) => (
                    <div className="crew-member" key={a}>
                      <Portrait actor={a} />
                      <div>
                        <b>
                          {a === "masha"
                            ? "Маша · Шебур"
                            : a === "yulia"
                              ? "Юля · Баб Юля"
                              : actors[a].name}
                        </b>
                        <small>{actors[a].nick}</small>
                      </div>
                    </div>
                  ))}
                  <p>
                    <Kia /> Белая Kia Rio III · 2012
                  </p>
                  <button className="quiet" onClick={() => setModal("reset")}>
                    Начать заново
                  </button>
                </>
              )}
              {modal === "reset" && (
                <>
                  <h2>Начать заново?</h2>
                  <p>
                    Текущий маршрут, достижения и талон будут сброшены в этом
                    браузере.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      setS(fresh());
                      setLetter(false);
                      setHome(false);
                      setModal(null);
                      setMsg("");
                    }}
                  >
                    Да, начать с кофе
                  </button>
                  <button className="quiet" onClick={() => setModal(null)}>
                    Отмена
                  </button>
                </>
              )}
            </div>
          )}
        </dialog>
      )}{" "}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
